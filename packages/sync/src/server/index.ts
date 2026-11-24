/**
 * Idiomark Sync - WebSocket Server
 *
 * Real-time synchronization server for Idiomark files
 * Handles client connections, broadcasts, and presence
 */

import { EventEmitter } from 'events'
import { createServer, IncomingMessage } from 'http'
import { WebSocketServer, WebSocket } from 'ws'

import { SYNC_PROTOCOL_VERSION } from '../types.js'
import type {
  SyncServerConfig,
  ClientInfo,
  DeviceInfo,
  SyncMessage,
  ServerSyncMessage,
  ClientSyncMessage,
} from '../types.js'

// ============================================================================
// Sync Server
// ============================================================================

/**
 * Internal connected-client record: public ClientInfo plus live socket
 */
interface ConnectedClient extends ClientInfo {
  ws: WebSocket
}

/**
 * Main sync server class
 */
export class SyncServer extends EventEmitter {
  /**
   * Connected clients
   */
  private readonly clients = new Map<string, ConnectedClient>()

  /**
   * Server configuration
   */
  private readonly config: SyncServerConfig

  /**
   * HTTP server
   */
  private httpServer?: ReturnType<typeof createServer>

  /**
   * WebSocket server
   */
  private wsServer?: WebSocketServer

  /**
   * Heartbeat intervals
   */
  private readonly heartbeatIntervals = new Map<string, NodeJS.Timeout>()

  constructor(config: SyncServerConfig = {}) {
    super()
    this.config = config
  }

  /**
   * Start the sync server
   */
  async start(): Promise<void> {
    const { port, host, path } = this.config

    this.emit('server:starting', { port, host })

    // Create HTTP server for WebSocket upgrade
    this.httpServer = createServer((req, res) => {
      // Upgrade WebSocket requests
      if ((req.url?.endsWith?.(path || '/') && req.headers?.upgrade?.toLowerCase() === 'websocket')) {
        this.handleUpgrade(req, res.socket!, req.headers)
        return
      }

      // Reject non-WebSocket requests
      res.writeHead(426, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Not a WebSocket request' }))
    })

    this.httpServer.listen(port, host)

    // Create WebSocket server
    this.wsServer = new WebSocketServer({ noServer: true, path })

    this.wsServer.on('connection', this.handleConnection.bind(this))
    this.wsServer.on('error', (error: Error) => {
      this.emit('server:error', { error })
    })

    this.emit('server:started', { port, host })
  }

  /**
   * Stop the sync server
   */
  async stop(): Promise<void> {
    this.emit('server:stopping')

    // Close all WebSocket connections
    for (const [clientId, client] of this.clients) {
      client.ws.close()
    }

    // Close WebSocket server
    if (this.wsServer) {
      this.wsServer.close()
    }

    // Close HTTP server
    const httpServer = this.httpServer
    if (httpServer) {
      return new Promise<void>((resolve) => {
        httpServer.close(() => resolve())
      })
    }

    this.clients.clear()
    this.emit('server:stopped')
  }

  /**
   * Broadcast message to all connected clients
   */
  broadcast<T extends SyncMessage>(event: T): void {
    const message = JSON.stringify(event)

    for (const [clientId, client] of this.clients) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message)
      }
    }

    this.emit('broadcast', event)
  }

  /**
   * Send message to specific client
   */
  send(clientId: string, event: SyncMessage): void {
    const client = this.clients.get(clientId)

    if (client && client.ws.readyState === WebSocket.OPEN) {
      const message = JSON.stringify(event)
      client.ws.send(message)
      this.emit('message:sent', { clientId, event })
    }
  }

  /**
   * Get all connected clients
   */
  getConnectedClients(): ClientInfo[] {
    return Array.from(this.clients.values())
  }

  // ========================================================================
  // Connection Handler
  // ========================================================================

  /**
   * Handle new WebSocket connection
   */
  private handleConnection(ws: WebSocket, req: IncomingMessage): void {
    // Extract auth token from query string
    const url = new URL(req.url || '/', 'http://localhost')
    const token = url.searchParams.get('token')

    if (!token) {
      ws.close(1008, 'Authentication required')
      this.emit('connection:rejected', { reason: 'No token provided' })
      return
    }

    // Validate JWT token (if configured)
    if (this.config.auth) {
      try {
        const decoded = this.validateToken(token)

        if (!decoded) {
          ws.close(1008, 'Invalid token')
          this.emit('connection:rejected', { reason: 'Invalid token' })
          return
        }

        // Token valid - proceed with connection
      } catch (error) {
        ws.close(1008, 'Authentication failed')
        this.emit('connection:rejected', { reason: 'Auth error', error })
        return
      }
    }

    // Generate client ID
    const clientId = this.generateClientId()

    // Create client info
    const clientInfo: ClientInfo = {
      id: clientId,
      userId: token ? this.getUserIdFromToken(token) : undefined,
      connectedAt: new Date(),
      lastHeartbeat: new Date(),
      device: this.parseDeviceHeader(req.headers['user-agent'])
    }

    // Store client
    this.clients.set(clientId, {
      ...clientInfo,
      ws
    })

    // Setup heartbeat
    this.startHeartbeat(clientId)

    ws.on('message', (data: WebSocket.Data) => this.handleMessage(clientId, data))
    ws.on('close', () => this.handleDisconnect(clientId))
    ws.on('error', (error: Error) => this.handleError(clientId, error))
    ws.on('pong', () => this.handlePong(clientId))

    this.emit('client:connected', clientInfo)
  }

  /**
   * Handle WebSocket disconnection
   */
  private handleDisconnect(clientId: string): void {
    this.stopHeartbeat(clientId)

    const client = this.clients.get(clientId)
    if (client) {
      this.emit('client:disconnected', { id: clientId, userId: client.userId })
      this.clients.delete(clientId)
    }
  }

  /**
   * Handle incoming messages from clients
   */
  private async handleMessage(clientId: string, data: WebSocket.Data): Promise<void> {
    try {
      const message: SyncMessage = JSON.parse(data.toString())

      // Validate message structure
      if (!this.isValidMessage(message)) {
        this.send(clientId, {
          version: SYNC_PROTOCOL_VERSION,
          type: 'error',
          payload: 'Invalid message format'
        })
        return
      }

      // Route message to handler
      switch (message.type) {
        case 'subscribe':
          await this.handleSubscribe(clientId, message.payload)
          break

        case 'sync:pull':
          await this.handleSyncPull(clientId, message.payload)
          break

        case 'presence:update':
          this.handlePresenceUpdate(clientId, message.payload)
          break

        default:
          this.send(clientId, {
            version: SYNC_PROTOCOL_VERSION,
            type: 'error',
            payload: `Unknown message type: ${message.type}`
          })
      }
    } catch (error) {
      this.handleError(clientId, error)
    }
  }

  /**
   * Handle subscription request
   */
  private async handleSubscribe(clientId: string, payload: unknown): Promise<void> {
    const { channels, since, presence } = payload as any

    // Register subscription
    const subscription = {
      channels: channels || [],
      since,
      presence: presence || false
    }

    this.send(clientId, {
      version: SYNC_PROTOCOL_VERSION,
      type: 'sync:push',
      payload: subscription
    })

    this.emit('client:subscribed', { clientId, subscription })
  }

  /**
   * Handle sync pull request
   */
  private async handleSyncPull(clientId: string, payload: unknown): Promise<void> {
    const { since, fileId } = payload as any

    // Fetch files since timestamp
    // This would integrate with Storage API
    // For now, acknowledge the request
    this.send(clientId, {
      version: SYNC_PROTOCOL_VERSION,
      type: 'sync:push',
      payload: {
        files: [],
        deleted: [],
        since
      }
    })

    this.emit('sync:pulled', { clientId, since, fileId })
  }

  /**
   * Handle presence update
   */
  private handlePresenceUpdate(clientId: string, payload: unknown): void {
    this.broadcast({
      version: SYNC_PROTOCOL_VERSION,
      type: 'presence:update',
      payload: {
        userId: this.clients.get(clientId)?.userId,
        ...(payload as Record<string, unknown>)
      }
    })
  }

  // ========================================================================
  // Heartbeat Management
  // ========================================================================

  /**
   * Start heartbeat for client
   */
  private startHeartbeat(clientId: string): void {
    const interval = this.config.heartbeatInterval || 30000

    const timeout = setTimeout(() => {
      const client = this.clients.get(clientId)
      if (client && client.ws.readyState === WebSocket.OPEN) {
        client.ws.ping()
      }
    }, interval)

    this.heartbeatIntervals.set(clientId, timeout)
  }

  /**
   * Stop heartbeat for client
   */
  private stopHeartbeat(clientId: string): void {
    const interval = this.heartbeatIntervals.get(clientId)

    if (interval) {
      clearTimeout(interval)
      this.heartbeatIntervals.delete(clientId)
    }
  }

  /**
   * Handle pong from client
   */
  private handlePong(clientId: string): void {
    // Clear heartbeat timeout and restart
    this.stopHeartbeat(clientId)
    this.startHeartbeat(clientId)
  }

  // ========================================================================
  // Authentication
  // ========================================================================

  /**
   * Validate JWT token
   */
  private validateToken(token: string): any {
    // Simple validation for now
    // In production, use proper JWT verification
    try {
      const parts = token.split('.')
      return JSON.parse(Buffer.from(parts[1], 'base64').toString())
    } catch {
      return null
    }
  }

  /**
   * Extract user ID from JWT
   */
  private getUserIdFromToken(token: string): string {
    // Simple extraction - in production, use proper JWT decoding
    try {
      const payload = token.split('.')[1]
      const decoded = JSON.parse(Buffer.from(payload, 'base64').toString())
      return decoded.userId || 'unknown'
    } catch {
      return 'anonymous'
    }
  }

  /**
   * Parse device info from user agent
   */
  private parseDeviceHeader(userAgent?: string): DeviceInfo {
    if (!userAgent) {
      return { type: 'unknown', platform: 'unknown', userAgent: '' }
    }

    const ua = userAgent.toLowerCase()

    // Detect browser
    if (ua.includes('chrome/') || ua.includes('chromium')) {
      return { type: 'browser', platform: 'chrome', userAgent }
    }

    // Detect mobile
    if (ua.includes('android') || ua.includes('iphone') || ua.includes('ipad') || ua.includes('mobile')) {
      return { type: 'mobile', platform: 'mobile', userAgent }
    }

    // Detect desktop
    return { type: 'desktop', platform: 'desktop', userAgent }
  }

  /**
   * Generate unique client ID
   */
  private generateClientId(): string {
    return `client_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  }

  /**
   * Handle WebSocket upgrade request (noServer mode)
   */
  private handleUpgrade(
    req: IncomingMessage,
    socket: import('net').Socket | undefined,
    headers: IncomingMessage['headers']
  ): void {
    if (!this.wsServer || !socket) {
      return
    }
    this.wsServer.handleUpgrade(req, socket, Buffer.alloc(0), (ws: WebSocket) => {
      this.wsServer?.emit('connection', ws, req)
    })
  }

  /**
   * Handle client connection error
   */
  private handleError(clientId: string, error: unknown): void {
    const message = error instanceof Error ? error.message : String(error)
    this.emit('client:error', { id: clientId, error: message })
    this.handleDisconnect(clientId)
  }

  /**
   * Validate sync message structure
   */
  private isValidMessage(message: unknown): message is SyncMessage {
    if (typeof message !== 'object' || message === null) {
      return false
    }
    const msg = message as Record<string, unknown>
    return typeof msg.version === 'string' && typeof msg.type === 'string'
  }
}
