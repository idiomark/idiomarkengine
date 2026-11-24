/**
 * Idiomark Sync - Real-time synchronization types
 *
 * Provides WebSocket-based real-time sync for:
 * - Browser extensions (profile updates)
 * - Mobile SDKs (cross-device sync)
 * - Storage integration (trigger sync on mutations)
 */

import type { IdiomarkFile } from '@idiomark/core'

// ============================================================================
// Sync Protocol Types
// ============================================================================

/**
 * WebSocket message version for protocol negotiation
 */
export const SYNC_PROTOCOL_VERSION = '1.0.0'

/**
 * Sync event types
 */
export type SyncEventType =
  // File events
  | 'file:created'
  | 'file:updated'
  | 'file:deleted'

  // Sync lifecycle events
  | 'sync:started'
  | 'sync:completed'
  | 'sync:failed'
  | 'sync:conflict'

  // Presence events
  | 'presence:online'
  | 'presence:offline'
  | 'presence:typing'

  // Control events
  | 'client:connected'
  | 'client:disconnected'
  | 'error'

  // Client requests
  | 'subscribe'
  | 'sync:pull'
  | 'sync:push'

  // Presence updates
  | 'presence:update'

/**
 * Base sync message interface
 */
export interface SyncMessage {
  /**
   * Protocol version
   */
  version: string

  /**
   * Message type
   */
  type: SyncEventType

  /**
   * Message payload
   */
  payload: unknown

  /**
   * Unique message ID
   */
  id?: string

  /**
   * ISO timestamp
   */
  timestamp?: string

  /**
   * Optional checksum for validation
   */
  checksum?: string
}

/**
 * Client-specific sync message (sent to server)
 */
export interface ClientSyncMessage extends SyncMessage {
  type:
    | 'subscribe'
    | 'sync:pull'
    | 'presence:update'

  payload: ClientMessagePayload
}

/**
 * Client message payload types
 */
export type ClientMessagePayload =
  | SubscribeChannels
  | SyncPullRequest
  | PresenceUpdate

/**
 * Subscribe to specific channels
 */
export interface SubscribeChannels {
  /**
   * Array of channel names to subscribe to
   */
  channels: string[]

  /**
   * Last sync timestamp (optional)
   */
  since?: string

  /**
   * Whether to receive presence events on these channels
   */
  presence?: boolean
}

/**
 * Request sync from server (pull changes since timestamp)
 */
export interface SyncPullRequest {
  /**
   * Last sync timestamp
   */
  since?: string

  /**
   * Specific Idiomark file ID to sync
   */
  fileId?: string
}

/**
 * Update presence status
 */
export interface PresenceUpdate {
  /**
   * User's presence status
   */
  status: 'online' | 'offline' | 'typing'

  /**
   * Optional device info
   */
  device?: DeviceInfo
}

/**
 * Server-specific sync message (sent to clients)
 */
export interface ServerSyncMessage extends SyncMessage {
  type:
    | 'file:created'
    | 'file:updated'
    | 'file:deleted'
    | 'sync:push'
    | 'sync:conflict'
    | 'presence:online'
    | 'presence:offline'
    | 'presence:typing'

  payload: ServerMessagePayload
}

/**
 * Server message payload types
 */
export type ServerMessagePayload =
  | FileChangeEvent
  | SyncPushData
  | SyncConflict
  | PresenceBroadcast

/**
 * File change event payload
 */
export interface FileChangeEvent {
  /**
   * The Idiomark file that changed
   */
  file: IdiomarkFile

  /**
   * Change type
   */
  change: 'created' | 'updated' | 'deleted'
}

/**
 * Sync push data (files to sync to client)
 */
export interface SyncPushData {
  /**
   * Files to create/update
   */
  files: IdiomarkFile[]

  /**
   * Files to delete (IDs only)
   */
  deleted: string[]

  /**
   * Optional diff for updated files
   */
  diff?: FileDiff
}

/**
 * File diff for incremental sync
 */
export interface FileDiff {
  /**
   * Changed sections
   */
  changes: DiffChange[]

  /**
   * Summary of changes
   */
  summary: {
    totalChanges: number
    bySection: Record<string, number>
  }
}

/**
 * Individual diff change
 */
export interface DiffChange {
  /**
   * JSON path to changed field
   */
  path: string

  /**
   * Type of change
   */
  type: 'modified' | 'added' | 'removed'

  /**
   * Old value
   */
  oldValue?: unknown

  /**
   * New value
   */
  newValue?: unknown
}

/**
 * Sync conflict event
 */
export interface SyncConflict {
  /**
   * Conflict ID
   */
  id: string

  /**
   * Local version info
   */
  localVersion: {
    version: string
    file: IdiomarkFile
  }

  /**
   * Remote version info
   */
  remoteVersion: {
    version: string
    file: IdiomarkFile
  }

  /**
   * Suggested resolution
   */
  resolution?: ConflictResolution
}

/**
 * Conflict resolution strategy
 */
export type ConflictResolution = 'local' | 'remote' | 'merge'

/**
 * Presence broadcast payload
 */
export interface PresenceBroadcast {
  /**
   * User ID
   */
  userId?: string

  /**
   * Presence status
   */
  status: 'online' | 'offline' | 'typing'

  /**
   * Device information
   */
  device?: DeviceInfo
}

// ============================================================================
// Client Types
// ============================================================================

/**
 * Connected client information
 */
export interface ClientInfo {
  /**
   * Unique client ID
   */
  id: string

  /**
   * Associated user ID (if authenticated)
   */
  userId?: string

  /**
   * Connection timestamp
   */
  connectedAt: Date

  /**
   * Last heartbeat timestamp
   */
  lastHeartbeat: Date

  /**
   * Device information
   */
  device?: DeviceInfo
}

/**
 * Device information
 */
export interface DeviceInfo {
  /**
   * Device type
   */
  type: 'browser' | 'mobile' | 'desktop' | 'unknown'

  /**
   * Platform identifier
   */
  platform: string

  /**
   * User agent string
   */
  userAgent: string
}

/**
 * Client state
 */
export interface ClientState {
  /**
   * Connection status
   */
  connected: boolean

  /**
   * Currently reconnecting
   */
  reconnecting: boolean

  /**
   * Number of pending events to send
   */
  pendingEvents: number

  /**
   * Last successful sync timestamp
   */
  lastSyncAt?: Date
}

// ============================================================================
// Server Types
// ============================================================================

/**
 * Sync server configuration
 */
export interface SyncServerConfig {
  /**
   * Port to listen on
   */
  port?: number

  /**
   * Host to bind to
   */
  host?: string

  /**
   * Path for WebSocket upgrade route
   */
  path?: string

  /**
   * Authentication configuration
   */
  auth?: {
    /**
     * JWT secret for token validation
     */
    secret?: string

    /**
     * Token issuer
     */
    issuer?: string

    /**
     * Token audience
     */
    audience?: string

    /**
     * Token expiration time in seconds
     */
    expiresIn?: number
  }

  /**
   * Maximum concurrent connections
   */
  maxConnections?: number

  /**
   * Heartbeat interval in milliseconds
   */
  heartbeatInterval?: number

  /**
   * Enable debug logging
   */
  debug?: boolean
}

/**
 * Sync client configuration
 */
export interface SyncClientConfig {
  /**
   * WebSocket server URL
   */
  url: string

  /**
   * Enable automatic reconnection
   */
  reconnect?: boolean

  /**
   * Reconnection interval in milliseconds
   */
  reconnectInterval?: number

  /**
   * Maximum reconnection attempts
   */
  maxReconnectAttempts?: number

  /**
   * Heartbeat interval in milliseconds
   */
  heartbeatInterval?: number

  /**
   * Queue offline events until reconnection
   */
  queueOfflineEvents?: boolean

  /**
   * Authentication configuration
   */
  auth?: {
    /**
     * Authentication token
     */
    token?: string

    /**
     * Token refresh callback
     */
    refreshFn?: () => Promise<string>
  }
}

// ============================================================================
// Channel Types
// ============================================================================

/**
 * Channel name patterns
 */
export type ChannelName =
  | `idiomark:${string}`  // Individual Idiomark file
  | `user:${string}`  // All files for a user
  | `presence:${string}`  // Presence status
  | 'sync:global'  // Global sync events

/**
 * Channel subscription
 */
export interface ChannelSubscription {
  /**
   * Channel name
   */
  channel: ChannelName

  /**
   * Subscription options
   */
  options?: {
    /**
     * Since timestamp for pull sync
     */
    since?: Date

    /**
     * Subscribe to presence events
     */
    presence?: boolean
  }
}
