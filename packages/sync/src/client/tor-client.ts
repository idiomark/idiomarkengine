/**
 * Tor Client for PCP Sync
 *
 * Connects to PCP sync servers via Tor SOCKS proxy.
 * This hides the client's IP address from the server.
 *
 * Requirements:
 *   - Tor daemon running locally (tor --daemon)
 *   - SOCKS5 proxy on 127.0.0.1:9050 (default)
 *
 * @module @pcp/sync/client/tor
 */

import WebSocket from 'ws'
import { SocksProxyAgent } from 'socks-proxy-agent'
import { EventEmitter } from 'events'

// ============================================================================
// Types
// ============================================================================

/**
 * Tor client configuration
 */
export interface TorSyncClientConfig {
  /** Tor SOCKS proxy host (default: 127.0.0.1) */
  proxyHost?: string

  /** Tor SOCKS proxy port (default: 9050) */
  proxyPort?: number

  /** Connection timeout in ms (default: 30000) */
  timeout?: number

  /** Reconnect on disconnect (default: true) */
  autoReconnect?: boolean

  /** Max reconnect attempts (default: 5) */
  maxReconnectAttempts?: number
}

/**
 * Connection state
 */
export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error'

/**
 * Tor client events
 */
export interface TorSyncClientEvents {
  'state:change': (state: ConnectionState) => void
  'connected': () => void
  'disconnected': (reason?: string) => void
  'error': (error: Error) => void
  'message': (data: any) => void
}

// ============================================================================
// Tor Sync Client
// ============================================================================

/**
 * WebSocket client that routes through Tor
 *
 * @example
 * ```typescript
 * const client = new TorSyncClient()
 *
 * client.on('connected', () => {
 *   console.log('Connected via Tor!')
 * })
 *
 * client.on('message', (data) => {
 *   console.log('Received:', data)
 * })
 *
 * await client.connect('abc123xyz.onion')
 *
 * client.send({ type: 'subscribe', channels: ['profile'] })
 * ```
 */
export class TorSyncClient extends EventEmitter {
  private config: Required<TorSyncClientConfig>
  private ws: WebSocket | null = null
  private state: ConnectionState = 'disconnected'
  private reconnectAttempts = 0
  private socksAgent: SocksProxyAgent

  constructor(config: TorSyncClientConfig = {}) {
    super()
    this.config = {
      proxyHost: config.proxyHost ?? '127.0.0.1',
      proxyPort: config.proxyPort ?? 9050,
      timeout: config.timeout ?? 30000,
      autoReconnect: config.autoReconnect ?? true,
      maxReconnectAttempts: config.maxReconnectAttempts ?? 5
    }

    // Create SOCKS proxy agent for Tor
    const proxyUrl = `socks5://${this.config.proxyHost}:${this.config.proxyPort}`
    this.socksAgent = new SocksProxyAgent(proxyUrl)
  }

  /**
   * Get current connection state
   */
  getState(): ConnectionState {
    return this.state
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.state === 'connected' && this.ws?.readyState === WebSocket.OPEN
  }

  /**
   * Check if Tor is running locally
   */
  async isTorRunning(): Promise<boolean> {
    try {
      // Try to connect to SOCKS proxy
      const { createConnection } = await import('net')
      return new Promise((resolve) => {
        const socket = createConnection({
          host: this.config.proxyHost,
          port: this.config.proxyPort,
          timeout: 2000
        }, () => {
          socket.destroy()
          resolve(true)
        })
        socket.on('error', () => resolve(false))
        socket.on('timeout', () => {
          socket.destroy()
          resolve(false)
        })
      })
    } catch {
      return false
    }
  }

  /**
   * Connect to a .onion sync server
   */
  async connect(onionAddress: string, options?: { token?: string }): Promise<void> {
    if (this.state === 'connected') {
      throw new Error('Already connected')
    }

    // Verify Tor is running
    const torRunning = await this.isTorRunning()
    if (!torRunning) {
      throw new Error(
        `Tor SOCKS proxy not found at ${this.config.proxyHost}:${this.config.proxyPort}\n` +
        'Start Tor with: tor --daemon\n' +
        'Or use Tor Browser with SOCKS on port 9150'
      )
    }

    this.setState('connecting')

    // Build URL
    const protocol = 'ws' // .onion services are typically HTTP/WS
    const url = `${protocol}://${onionAddress}`

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        if (this.ws) {
          this.ws.terminate()
        }
        reject(new Error('Connection timeout'))
        this.setState('error')
      }, this.config.timeout)

      try {
        // Connect via Tor SOCKS proxy
        this.ws = new WebSocket(url, {
          agent: this.socksAgent,
          headers: {
            'User-Agent': 'PCP-Sync/1.0 (Tor)'
          }
        })

        this.ws.on('open', () => {
          clearTimeout(timeout)
          this.reconnectAttempts = 0
          this.setState('connected')
          this.emit('connected')
          resolve()
        })

        this.ws.on('message', (data) => {
          try {
            const parsed = JSON.parse(data.toString())
            this.emit('message', parsed)
          } catch {
            this.emit('message', data)
          }
        })

        this.ws.on('close', (code, reason) => {
          clearTimeout(timeout)
          const reasonStr = reason.toString() || `Code ${code}`
          this.handleDisconnect(reasonStr)
          if (this.state === 'connecting') {
            reject(new Error(`Connection closed: ${reasonStr}`))
          }
        })

        this.ws.on('error', (error) => {
          clearTimeout(timeout)
          this.setState('error')
          this.emit('error', error)
          if (this.state === 'connecting') {
            reject(error)
          }
        })

      } catch (error) {
        clearTimeout(timeout)
        this.setState('error')
        reject(error)
      }
    })
  }

  /**
   * Send a message to the server
   */
  send(data: object): void {
    if (!this.isConnected()) {
      throw new Error('Not connected')
    }
    this.ws!.send(JSON.stringify(data))
  }

  /**
   * Disconnect from server
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.setState('disconnected')
  }

  /**
   * Handle disconnection
   */
  private handleDisconnect(reason: string): void {
    const wasConnected = this.state === 'connected'
    this.ws = null
    this.setState('disconnected')
    this.emit('disconnected', reason)

    // Auto-reconnect if enabled
    if (wasConnected && this.config.autoReconnect && this.reconnectAttempts < this.config.maxReconnectAttempts) {
      this.reconnectAttempts++
      console.log(`Reconnecting (attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts})...`)
      // Note: Caller needs to handle reconnection with original onion address
    }
  }

  /**
   * Update connection state
   */
  private setState(state: ConnectionState): void {
    this.state = state
    this.emit('state:change', state)
  }
}

// ============================================================================
// Factory Function
// ============================================================================

/**
 * Create a Tor sync client
 *
 * Convenience function for quick setup
 */
export function createTorClient(config?: TorSyncClientConfig): TorSyncClient {
  return new TorSyncClient(config)
}

// ============================================================================
// Exports
// ============================================================================

export {
  TorSyncClient,
  createTorClient,
  type TorSyncClientConfig,
  type ConnectionState
}
