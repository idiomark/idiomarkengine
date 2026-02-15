# @pcp/storage

Multi-provider cloud storage for PCP files with encryption and sync support.

## Features

- 🔄 **Multi-Provider Support** - S3, Cloudflare R2, Filesystem, In-memory
- 🔐 **Client-Side Encryption** - AES-256-GCM with Web Crypto API
- ✅ **Validation** - Zod schemas for all configurations
- 📦 **Storage Manager** - Unified interface across providers
- 🔄 **Diff Generation** - JSON diff for sync conflict detection

## Installation

```bash
pnpm add @pcp/storage
```

## Quick Start

### Using a Storage Adapter

```typescript
import { S3Adapter } from '@pcp/storage'

// Initialize S3 adapter
const adapter = new S3Adapter({
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  },
  region: 'us-east-1',
  bucket: 'my-pcp-files'
})

// Write a file
await adapter.write({
  id: 'pcp_user_123',
  pcp: '1.0.0',
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
  personality: { traits: {} }
})

// Read a file
const file = await adapter.read('pcp_user_123')
```

### Using Storage Manager

```typescript
import { createStorageManager, S3Adapter, R2Adapter } from '@pcp/storage'

// Create manager with multiple providers
const manager = createStorageManager([
  { name: 's3-primary', adapter: new S3Adapter(s3Config) },
  { name: 'r2-backup', adapter: new R2Adapter(r2Config) }
])

// Read from specific provider
const file = await manager.read('pcp_user_123', 's3-primary')

// Write to default provider
await manager.write(myPcpFile)
```

## Storage Adapters

### S3Adapter

AWS S3 storage with retry, caching, and rate limiting.

```typescript
import { S3Adapter } from '@pcp/storage'

const s3 = new S3Adapter({
  credentials: {
    accessKeyId: 'AKIA...',
    secretAccessKey: '...',
    sessionToken: '...' // Optional for temporary credentials
  },
  region: 'us-east-1',
  bucket: 'my-bucket',
  prefix: 'pcp-files/', // Optional prefix
  acl: 'private' // Canned ACL
})

// Environment variable initialization
const s3FromEnv = S3Adapter.fromEnv()
```

### R2Adapter

Cloudflare R2 storage (S3-compatible).

```typescript
import { R2Adapter } from '@pcp/storage'

const r2 = new R2Adapter({
  credentials: {
    accountId: 'your-account-id',
    accessKeyId: 'your-access-key',
    secretAccessKey: 'your-secret-key'
  },
  bucket: 'my-bucket',
  endpoint: 'https://your-account.r2.cloudflarestorage.com'
})

// Environment variable initialization
const r2FromEnv = R2Adapter.fromEnv()
```

### MemoryAdapter

In-memory storage for testing and development.

```typescript
import { MemoryAdapter } from '@pcp/storage'

const memory = new MemoryAdapter({
  maxFiles: 1000,    // Maximum number of files
  maxSize: 10485760, // Maximum total size (10MB)
  persist: true,     // Persist to localStorage
  storageKey: 'pcp-files'
})
```

### FilesystemAdapter

Local filesystem storage (default for CLI).

```typescript
import { FilesystemAdapter } from '@pcp/storage'

const fs = new FilesystemAdapter({
  basePath: './.pcp',
  createDirectory: true
})
```

## Encryption

Encrypt PCP files before storage with AES-256-GCM.

```typescript
import { EncryptionManager } from '@pcp/storage'

const encryption = new EncryptionManager()

// Generate and store a key
const key = await encryption.generateKey()
await encryption.importKey('master-key', key)

// Encrypt a file
const encrypted = await encryption.encryptFile(
  myPcpFile,
  'master-key'
)
// → { encrypted: "...", metadata: { encryption: {...} } }

// Decrypt a file
const decrypted = await encryption.decryptFile(
  encrypted,
  'master-key'
)
// → { data: { ...pcpFile }, verified: true }
```

### Encryption Options

```typescript
// AES-256-GCM (default, recommended)
const encrypted = await encryption.encrypt(
  'sensitive data',
  'key-id',
  { algorithm: 'aes-256-gcm' }
)

// AES-256-CBC
const encrypted = await encryption.encrypt(
  'sensitive data',
  'key-id',
  { algorithm: 'aes-256-cbc' }
)

// ChaCha20-Poly1305
const encrypted = await encryption.encrypt(
  'sensitive data',
  'key-id',
  { algorithm: 'chacha20-poly1305' }
)
```

## Validation

Validate storage configurations with Zod schemas.

```typescript
import { StorageValidator } from '@pcp/storage'

const validator = new StorageValidator()

// Validate S3 configuration
const result = validator.validateS3Config({
  credentials: {
    accessKeyId: 'AKIA...',
    secretAccessKey: '...'
  },
  region: 'us-east-1',
  bucket: 'my-bucket'
})

if (!result.success) {
  console.error('Invalid config:', result.errors)
}
```

### Available Validations

- `validateFileId(id)` - Validate PCP file ID format
- `validatePCPFile(file)` - Validate PCP file structure
- `validateS3Config(config)` - Validate S3 configuration
- `validateR2Config(config)` - Validate R2 configuration
- `validateMemoryConfig(config)` - Validate memory adapter config
- `validateEncryptionConfig(config)` - Validate encryption options
- `validateOptions(options)` - Validate storage list options

## Diff Generation

Generate diffs between PCP files for sync.

```typescript
import { createDiffGenerator } from '@pcp/storage'

const diffGen = createDiffGenerator()

const diff = await diffGen.generateDiff(oldFile, newFile)
// → {
//     changes: [
//       { path: 'personality.traits', type: 'modified', ... }
//     ],
//     summary: { filesChanged: 1, additions: 2, deletions: 0, ... }
//   }

// Check equality
const isEqual = diffGen.areEqual(file1, file2)
```

## Storage Manager

Orchestrate multiple storage providers.

```typescript
import { StorageManager, S3Adapter, R2Adapter } from '@pcp/storage'

const manager = new StorageManager()

// Register providers
manager.registerProvider('primary', new S3Adapter(s3Config))
manager.registerProvider('backup', new R2Adapter(r2Config))

// Use specific provider
await manager.write(file, 'primary')

// Use default provider
await manager.write(file)

// Health check
const health = await manager.healthCheck('primary')
// → { healthy: true, type: 's3', latency: 123 }
```

## Environment Variables

### S3 Adapter
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AWS_SESSION_TOKEN` - AWS session token (optional)
- `AWS_REGION` - AWS region (default: `us-east-1`)
- `AWS_BUCKET` - S3 bucket name
- `AWS_ENDPOINT` - Custom endpoint (optional)

### R2 Adapter
- `R2_ACCOUNT_ID` - Cloudflare account ID
- `R2_ACCESS_KEY_ID` - R2 access key
- `R2_SECRET_ACCESS_KEY` - R2 secret key
- `R2_BUCKET` - R2 bucket name
- `R2_ENDPOINT` - R2 endpoint URL

## API Reference

### StorageAdapter Interface

All adapters implement this interface:

```typescript
interface StorageAdapter {
  readonly name: string
  readonly type: StorageType

  read(id: string): Promise<PCPFile | null>
  write(file: PCPFile, options?: StorageOptions): Promise<StorageResult>
  delete(id: string): Promise<boolean>
  list(options?: ListOptions): Promise<PCPFile[]>
  exists(id: string): Promise<boolean>
  getETag?(id: string): Promise<string | null>
  healthCheck(): Promise<StorageHealth>
}
```

### ListOptions

```typescript
interface ListOptions {
  limit?: number   // Max results (default: 50)
  offset?: number  // Skip N results
  sort?: 'updated' | 'created' | 'name'
  filter?: {
    field: string
    operator: 'eq' | 'ne' | 'gt' | 'contains'
    value: string | number | boolean
  }
}
```

## License

MIT
