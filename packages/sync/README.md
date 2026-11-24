# @idiomark/sync

Real-time synchronization service using WebSockets for Idiomark files.

## Features

- 🔄 **WebSocket Server** - Broadcast changes to connected clients
- 🔌 **WebSocket Client** - Auto-reconnecting with offline queue
- 📡 **Event Broadcasting** - File changes, presence, sync status
- 🌳 **Merkle Tree** - Efficient diff detection for sync
- ⚡ **Backpressure Handler** - Flow control for high-throughput scenarios
- 📦 **Offline Queue** - Queue events while disconnected

## Installation

```bash
pnpm add @idiomark/sync
```

## Quick Start

### Server

```typescript
import { SyncServer } from '@idiomark/sync'

const server = new SyncServer({
  port: 8080,
  auth: {
    secret: 'your-jwt-secret'
  },
  heartbeatInterval: 30000
})

// Start server
await server.start()

// Listen for events
server.on('connection', (client) => {
  console.log('Client connected:', client.id)
})

server.on('file:created', (data) => {
  console.log('File created:', data.fileId)
})
```

### Client

```typescript
import { SyncClient } from '@idiomark/sync'

const client = new SyncClient({
  url: 'wss://api.idiomark.protocol/sync',
  token: userToken,
  reconnect: true,
  heartbeatInterval: 30000
})

// Connect
await client.connect()

// Subscribe to file updates
await client.subscribe('idiomark:file-id')

// Listen for events
client.on('file:updated', (data) => {
  console.log('File updated:', data.file)
  // Update local cache
})

client.on('sync:completed', (data) => {
  console.log(`Synced ${data.files} files`)
})
```

## Sync Orchestrator

Manage bidirectional sync between local and remote state.

```typescript
import { SyncOrchestrator } from '@idiomark/sync'

const orchestrator = new SyncOrchestrator(storage, {
  maxRetries: 3,
  retryDelay: 1000,
  timeout: 30000
})

// Pull changes from server
const result = await orchestrator.pull('file-id', {
  since: new Date(Date.now() - 3600000), // Last hour
  limit: 100
})

// Push local changes to server
const pushResult = await orchestrator.push('file-id')

// Get current sync state
const state = await orchestrator.getState('file-id')
console.log(state.status) // 'synced' | 'behind' | 'ahead' | 'conflict'
```

## Merkle Tree

Efficient diff detection and verification for large file sets.

```typescript
import { MerkleTreeBuilder } from '@idiomark/sync'

const builder = new MerkleTreeBuilder()

// Add leaves (file content)
await builder.addLeaf('file1', 'content1')
await builder.addLeaf('file2', 'content2')
await builder.addLeaf('file3', 'content3')

// Build tree
const tree = await builder.build()

// Get statistics
const stats = tree.getStatistics()
console.log(stats)
// { leafCount: 3, depth: 2, nodeCount: 5, efficiency: 1.0 }

// Generate proof
const proof = await tree.getProof('file1')

// Verify proof
const isValid = await tree.verifyProof(proof, tree.rootHash)
console.log(isValid) // true
```

## Backpressure Handler

Flow control for managing high-throughput scenarios.

```typescript
import { BackpressureHandler } from '@idiomark/sync'

const handler = new BackpressureHandler({
  maxQueueSize: 100,
  strategy: 'buffer',  // 'drop' | 'buffer' | 'throttle'
  throttleRate: 100    // ms between items (throttle only)
})

// Add items to queue
const accepted = await handler.enqueue({
  type: 'file:update',
  data: { /* ... */ }
})

// Process queue
await handler.process(async (item) => {
  // Handle item
  console.log('Processing:', item)
})

// Get statistics
const stats = handler.getStatistics()
console.log(stats)
// { pending: 5, processing: 2, processed: 100, dropped: 0 }
```

## Offline Queue

Queue operations while offline and retry on reconnect.

```typescript
import { OfflineQueue } from '@idiomark/sync'

const queue = new OfflineQueue()
await queue.initialize()

// Add operation
const opId = await queue.add({
  type: 'write',
  fileId: 'file1',
  data: { content: 'new data' }
})

// Get operation
const op = queue.get(opId)

// Complete operation
await queue.complete(opId, { result: 'success' })

// Fail operation (will retry)
await queue.fail(opId, 'Network error')

// Process queue when online
const result = await queue.process(
  true, // online
  async (op) => {
    // Handle operation
    await api.write(op.fileId, op.data)
  }
)

// Get statistics
const stats = queue.getStatistics()
console.log(stats)
// { total: 10, pending: 5, failed: 1, completed: 4 }
```

## Protocol Validation

Validate WebSocket messages with Zod schemas.

```typescript
import { SyncProtocolValidator } from '@idiomark/sync'

const validator = new SyncProtocolValidator()

// Validate client event
const clientResult = validator.validateClientEvent({
  type: 'subscribe',
  channels: ['idiomark:file1', 'presence:user1'],
  timestamp: Date.now()
})

if (!clientResult.valid) {
  console.error('Invalid message:', clientResult.errors)
}

// Validate server event
const serverResult = validator.validateServerEvent({
  type: 'file:updated',
  fileId: 'file1',
  file: { /* IdiomarkFile */ },
  timestamp: Date.now()
})
```

## Sync Protocol

### Client → Server Messages

```typescript
// Subscribe to channels
{
  type: 'subscribe',
  channels: ['idiomark:file-id', 'presence:user-id'],
  timestamp: 1234567890
}

// Pull sync request
{
  type: 'sync:pull',
  since: 1234567890,
  timestamp: 1234567890
}

// Presence update
{
  type: 'presence:update',
  status: 'online' | 'offline' | 'typing',
  device: { type: 'browser', platform: 'windows' },
  timestamp: 1234567890
}
```

### Server → Client Messages

```typescript
// File created
{
  type: 'file:created',
  payload: {
    file: { /* IdiomarkFile */ },
    change: 'created'
  },
  timestamp: 1234567890
}

// File updated
{
  type: 'file:updated',
  payload: {
    file: { /* IdiomarkFile */ },
    change: 'updated'
  },
  timestamp: 1234567890
}

// Sync push data
{
  type: 'sync:push',
  payload: {
    files: [{ /* IdiomarkFile */ }],
    deleted: ['file-id'],
    diff: {
      changes: [
        { path: 'personality.traits', type: 'modified', oldValue: ..., newValue: ... }
      ],
      summary: { totalChanges: 5, bySection: { personality: 3 } }
    }
  },
  timestamp: 1234567890
}

// Presence broadcast
{
  type: 'presence:online',
  payload: {
    userId: 'user-id',
    status: 'online',
    device: { type: 'browser', platform: 'windows' }
  },
  timestamp: 1234567890
}
```

## Channels

| Channel Pattern | Description | Example |
|----------------|-------------|---------|
| `idiomark:{fileId}` | Updates for a specific file | `idiomark:user_123` |
| `user:{userId}` | Updates for all user's files | `user:alice` |
| `presence:{userId}` | User presence updates | `presence:bob` |
| `sync:global` | Global sync events | `sync:global` |

## Event Types

| Event | Direction | Description |
|-------|-----------|-------------|
| `file:created` | Server → Client | New file created |
| `file:updated` | Server → Client | File modified |
| `file:deleted` | Server → Client | File deleted |
| `sync:started` | Server → Client | Sync operation started |
| `sync:completed` | Server → Client | Sync completed |
| `sync:failed` | Server → Client | Sync failed |
| `sync:conflict` | Server → Client | Conflict detected |
| `presence:online` | Bidirectional | User came online |
| `presence:offline` | Bidirectional | User went offline |
| `presence:typing` | Bidirectional | User typing indicator |
| `client:connected` | Server → Client | Client connected |
| `client:disconnected` | Server → Client | Client disconnected |
| `error` | Bidirectional | Error occurred |

## API Reference

### SyncServer

```typescript
class SyncServer {
  constructor(config: SyncServerConfig)

  start(): Promise<void>
  stop(): Promise<void>
  broadcast(event: ServerEvent): void
  send(clientId: string, event: ServerEvent): void
  getConnectedClients(): ClientInfo[]
  on(event: string, listener: Function): void
}
```

### SyncClient

```typescript
class SyncClient {
  constructor(config: SyncClientConfig)

  connect(): Promise<void>
  disconnect(): Promise<void>
  subscribe(channel: string): Promise<void>
  unsubscribe(channel: string): Promise<void>
  send(event: ClientEvent): Promise<void>
  on(event: string, listener: Function): void
  getState(): ClientState
}
```

### SyncOrchestrator

```typescript
class SyncOrchestrator {
  constructor(storage: any, options?: SyncOptions)

  pull(fileId: string, options?: SyncPullOptions): Promise<SyncPullResult>
  push(fileId: string): Promise<SyncPushResult>
  syncFiles(fileIds: string[]): Promise<{ success: number; failed: number }>
  getState(fileId: string): Promise<SyncState>
  compareStates(local: any, remote: any): Promise<SyncDiff>
  detectConflicts(local: any, remote: any): Promise<ConflictInfo[]>
}
```

## Configuration

### SyncServerConfig

```typescript
interface SyncServerConfig {
  port?: number              // Default: 8080
  host?: string              // Default: '0.0.0.0'
  path?: string              // WebSocket path, default: '/sync'
  auth?: {
    secret?: string          // JWT secret
    issuer?: string          // Token issuer
    audience?: string        // Token audience
    expiresIn?: number       // Token expiration (seconds)
  }
  maxConnections?: number    // Default: 1000
  heartbeatInterval?: number // Default: 30000ms
  debug?: boolean
}
```

### SyncClientConfig

```typescript
interface SyncClientConfig {
  url: string                // WebSocket URL
  reconnect?: boolean        // Default: true
  reconnectInterval?: number // Default: 5000ms
  maxReconnectAttempts?: number
  heartbeatInterval?: number // Default: 30000ms
  queueOfflineEvents?: boolean // Default: true
  auth?: {
    token?: string
    refreshFn?: () => Promise<string>
  }
}
```

## License

MIT
