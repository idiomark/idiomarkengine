/**
 * Idiomark Sync - WebSocket Client
 *
 * Client library for real-time Idiomark file synchronization
 * Handles: reconnection, offline queue, heartbeat
 */

import { EventEmitter } from 'events'
import { SYNC_PROTOCOL_VERSION } from '../types.js'
import type {
  SyncClientConfig,
  ClientState,
  SyncMessage,
  ClientSyncMessage,
  ServerSyncMessage,
} from '../types.js'

// ============================================================================
// Sync Client
// ============================================================================

/**
 * WebSocket sync client
 */
export class SyncClient extends EventEmitter {
  /**
   * Client configuration
   */
  private readonly config: SyncClientConfig

  /**
   * WebSocket connection
   */
  private ws: WebSocket | null = null

  /**
   * Current client state
   */
  private state: ClientState = {
    connected: false,
    reconnecting: false,
    pendingEvents: 0
  }

  /**
   * Message queue for offline events
   */
  private offlineQueue: Array<{ event: SyncMessage; timestamp: number }> = []

  /**
   * Auth token
   */
  private authToken: string | null = null

  /**
   * Reconnection timer
   */
  private reconnectTimer: NodeJS.Timeout | null = null

  /**
   * Heartbeat interval
   */
  private heartbeatInterval: NodeJS.Timeout | null = null

  /**
   * Manual close flag
   */
  private manuallyClosed = false

  // ========================================================================
  // Constructor
  // ========================================================================

  constructor(config: SyncClientConfig) {
    super()
    this.config = config
    this.state.pendingEvents = 0
  }

  // ========================================================================
  // Connection Methods
  // ========================================================================

  /**
   * Connect to sync server
   */
  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.emit('debug', { message: 'Already connected' })
      return
    }

    this.emit('connecting', { url: this.config.url })

    try {
      this.ws = new WebSocket(this.config.url)
      this.ws.binaryType = 'arraybuffer'

      this.ws.onopen = () => {
        this.state.connected = true
        this.state.reconnecting = false
        this.state.pendingEvents = 0
        this.offlineQueue = []

        this.flushOfflineQueue()

        // Send authentication
        this.sendAuth()

        // Start heartbeat
        this.startHeartbeat()

        this.emit('connected')
      }

      this.ws.onmessage = (event: MessageEvent) => {
        this.handleMessage(event.data)
      }

      this.ws.onclose = (event: CloseEvent) => {
        if (!this.manuallyClosed) {
          this.handleDisconnect()
        }
      }

      this.ws.onerror = (error: Event) => {
        this.emit('error', { error })
        this.scheduleReconnect()
      }
    } catch (error) {
      this.emit('error', { error })
      this.scheduleReconnect()
    }
  }

  /**
   * Disconnect from sync server
   */
  async disconnect(): Promise<void> {
    this.manuallyClosed = true

    this.stopHeartbeat()

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.close()
    }

    this.state = {
      connected: false,
      reconnecting: false,
      pendingEvents: this.offlineQueue.length
    }

    this.emit('disconnected')
  }

  /**
   * Send message to server
   */
  send<T extends SyncMessage>(event: T): void {
    if (!this.state.connected) {
      // Queue for offline
      this.offlineQueue.push({ event, timestamp: Date.now() })
      this.state.pendingEvents++
      this.emit('message:queued', { event })
      return
    }

    const message = JSON.stringify({
      ...event,
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      timestamp: new Date().toISOString(),
    })

    try {
      this.ws?.send(message)
      this.emit('message:sent', { event })
    } catch (error) {
      this.emit('message:error', { event, error })
    }
  }

  /**
   * Subscribe to channels
   */
  subscribe(channels: string[], options?: { since?: string; presence?: boolean }): void {
    this.send<ClientSyncMessage>({
      version: SYNC_PROTOCOL_VERSION,
      type: 'subscribe',
      payload: { channels, ...options }
    })
  }

  /**
   * Request sync from server
   */
  syncPull(options?: { since?: string; fileId?: string }): void {
    this.send<ClientSyncMessage>({
      version: SYNC_PROTOCOL_VERSION,
      type: 'sync:pull',
      payload: options ?? {}
    })
  }

  /**
   * Update presence status
   */
  updatePresence(status: 'online' | 'offline' | 'typing'): void {
    this.send<ClientSyncMessage>({
      version: SYNC_PROTOCOL_VERSION,
      type: 'presence:update',
      payload: { status }
    })
  }

  /**
   * Get current client state
   */
  getState(): Readonly<ClientState> {
    return { ...this.state }
  }

  // ========================================================================
  // Message Handling
  // ========================================================================

  /**
   * Handle incoming message from server
   */
  private handleMessage(data: ArrayBuffer): void {
    let text = ''
    try {
      text = new TextDecoder().decode(data)
      const message: ServerSyncMessage = JSON.parse(text)

      this.emit('message', message)

      // Route to handler
      switch (message.type) {
        case 'file:created':
        case 'file:updated':
        case 'file:deleted':
        case 'sync:push':
        case 'sync:conflict':
        case 'presence:online':
        case 'presence:offline':
        case 'presence:typing':
        default:
          this.emit('unknown', message)
      }
    } catch (error) {
      this.emit('error', { error, data: text })
    }
  }

  /**
   * Handle pong from server
   */
  private handlePong(): void {
    // Reset heartbeat timer
    this.startHeartbeat()
  }

  // ========================================================================
  // Offline Queue
  // ========================================================================

  /**
   * Flush all queued messages when connected
   */
  private flushOfflineQueue(): void {
    if (this.offlineQueue.length === 0) return

    this.emit('queue:flush', { count: this.offlineQueue.length })

    for (const { event, timestamp } of this.offlineQueue) {
      // Update timestamp to now
      event.timestamp = new Date().toISOString()

      this.send(event)
    }

    this.offlineQueue = []
    this.state.pendingEvents = 0
  }

  // ========================================================================
  // Authentication
  // ========================================================================

  /**
   * Send authentication token
   */
  private sendAuth(): void {
    if (this.config.auth?.token) {
      this.ws?.send(JSON.stringify({
        type: 'auth',
        payload: this.config.auth.token
      }))
    }
  }

  /**
   * Set auth token
   */
  setAuthToken(token: string): void {
    this.authToken = token
    this.sendAuth()
  }

  // ========================================================================
  // Reconnection Logic
  // ========================================================================

  /**
   * Schedule reconnection attempt
   */
  /**
   * Handle unexpected disconnection
   */
  private handleDisconnect(): void {
    this.state.connected = false
    this.state.reconnecting = true
    this.emit('disconnected')
    this.scheduleReconnect()
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return

    const config = this.config
    const delay = config.reconnectInterval ?? 5000

    this.state.reconnecting = true
    this.emit('reconnecting', { delay })

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch((error) => {
        this.emit('reconnect:failed', { error, delay })
      })
    }, delay)
  }

  // ========================================================================
  // Heartbeat
  // ========================================================================

  /**
   * Start heartbeat
   */
  private startHeartbeat(): void {
    this.stopHeartbeat()

    const config = this.config
    const interval = config.heartbeatInterval ?? 30000

    this.heartbeatInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws?.send(JSON.stringify({ type: 'ping' }))
      }
    }, interval)

    this.emit('heartbeat:started', { interval })
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }

    this.emit('heartbeat:stopped')
  }

  // ========================================================================
  // Event Handlers
  // ========================================================================

  /**
   * Handle connection established
   */
  private onConnected(): void {
    this.flushOfflineQueue()
    this.emit('state:connected')
  }

  /**
   * Handle reconnection success
   */
  private onReconnected(): void {
    this.state.reconnecting = false
    this.emit('state:reconnected')
  }

  /**
   * Handle connection lost
   */
  private onDisconnected(): void {
    this.state.connected = false

    // Attempt reconnection if enabled
    if (this.config.reconnect !== false) {
      this.scheduleReconnect()
    }

    this.emit('state:disconnected')
  }
}
