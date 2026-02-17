/**
 * PCP Sync Package
 *
 * Real-time synchronization service for PCP files via WebSocket
 */

// ============================================================================
// Types
// ============================================================================

export type {
  SyncEventType,
  SyncMessage,
  ClientSyncMessage,
  ClientMessagePayload,
  SubscribeChannels,
  SyncPullRequest,
  PresenceUpdate,
  ServerSyncMessage,
  ServerMessagePayload,
  FileChangeEvent,
  SyncPushData,
  FileDiff,
  DiffChange,
  SyncConflict,
  ConflictResolution,
  PresenceBroadcast,
  ClientInfo,
  DeviceInfo,
  ClientState,
  SyncServerConfig,
  SyncClientConfig,
  ChannelName,
  ChannelSubscription
} from './types'

export { SYNC_PROTOCOL_VERSION } from './types'

// ============================================================================
// Sync Orchestration
// ============================================================================

export { SyncOrchestrator } from './sync/index'
export { MerkleTreeBuilder } from './sync/merkle'

// ============================================================================
// Protocol Validation
// ============================================================================

export { SyncProtocolValidator } from './protocol/validation'

// ============================================================================
// Backpressure Handler
// ============================================================================

export { BackpressureHandler } from './utils/backpressure'

// ============================================================================
// Offline Queue
// ============================================================================

export { OfflineQueue } from './client/queue'
export type { QueueOperation, QueueStats } from './client/queue'

// ============================================================================
// Server
// ============================================================================

export { SyncServer } from './server/index'

// ============================================================================
// Client
// ============================================================================

export { SyncClient } from './client/index'

// ============================================================================
// Secure Sync (Forward Secrecy)
// ============================================================================

export { SecureSyncSession } from './secure-sync'
export type {
  SecureSessionState,
  EncryptedSyncMessage,
  SyncPayload,
  SecureSyncOptions
} from './secure-sync'
