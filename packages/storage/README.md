# @idiomark/storage

Multi-provider cloud storage for Idiomark files with encryption and sync support.

## Features

- 🔄 **Multi-Provider Support** - S3, Cloudflare R2, Filesystem, In-memory
- 🔐 **Client-Side Encryption** - AES-256-GCM with Web Crypto API
- ✅ **Validation** - Zod schemas for all configurations
- 📦 **Storage Manager** - Unified interface across providers
- 🔄 **Diff Generation** - JSON diff for sync conflict detection

## Installation

```bash
pnpm add @idiomark/storage
```

## Quick Start

### Using a Storage Adapter

```typescript
import { S3Adapter } from '@idiomark/storage'

// Initialize S3 adapter
const adapter = new S3Adapter({
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  },
  region: 'us-east-1',
  bucket: 'my-idiomark-files'
})

// Write a file
await adapter.write({
  id: 'idiomark_user_123',
  idiomark: '1.0.0',
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
  personality: { traits: {} }
})

// Read a file
const file = await adapter.read('idiomark_user_123')
```

### Using Storage Manager

```typescript
import { createStorageManager, S3Adapter, R2Adapter } from '@idiomark/storage'

// Create manager with multiple providers
const manager = createStorageManager([
  { name: 's3-primary', adapter: new S3Adapter(s3Config) },
  { name: 'r2-backup', adapter: new R2Adapter(r2Config) }
])

// Read from specific provider
const file = await manager.read('idiomark_user_123', 's3-primary')

// Write to default provider
await manager.write(myIdiomarkFile)
```

## Storage Adapters

### S3Adapter

AWS S3 storage with retry, caching, and rate limiting.

```typescript
import { S3Adapter } from '@idiomark/storage'

const s3 = new S3Adapter({
  credentials: {
    accessKeyId: 'AKIA...',
    secretAccessKey: '...',
    sessionToken: '...' // Optional for temporary credentials
  },
  region: 'us-east-1',
  bucket: 'my-bucket',
  prefix: 'idiomark-files/', // Optional prefix
  acl: 'private' // Canned ACL
})

// Environment variable initialization
const s3FromEnv = S3Adapter.fromEnv()
```

### R2Adapter

Cloudflare R2 storage (S3-compatible).

```typescript
import { R2Adapter } from '@idiomark/storage'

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
import { MemoryAdapter } from '@idiomark/storage'

const memory = new MemoryAdapter({
  maxFiles: 1000,    // Maximum number of files
  maxSize: 10485760, // Maximum total size (10MB)
  persist: true,     // Persist to localStorage
  storageKey: 'idiomark-files'
})
```

### FilesystemAdapter

Local filesystem storage (default for CLI). Files are stored as
`<rootDir>/<id>.json`; writes are atomic (temp file + rename).

```typescript
import { FilesystemAdapter } from '@idiomark/storage'

const fs = new FilesystemAdapter({
  rootDir: './.idiomark', // Storage root directory (default: ~/.idiomark)
  createDir: true    // Create the root directory if it doesn't exist
})
```

## Encryption

Encrypt Idiomark files before storage with AES-256-GCM (Web Crypto API). Keys are
managed under caller-chosen key IDs and exchanged as JWK, so they can be
persisted and re-imported.

```typescript
import { EncryptionManager } from '@idiomark/storage'

const encryption = new EncryptionManager()

// Generate a key (returned as JWK) and store it under a caller-chosen key ID
const key = await encryption.generateKey() // → JsonWebKey
await encryption.importKey('master-key', key)

// Encrypt a file (JSON-serialized before encryption)
const encrypted = await encryption.encryptFile(myIdiomarkFile, 'master-key')
// → { encryptedData: "<base64>", iv: "<base64>", authTag: "<base64>" }

// Decrypt a file — never throws; failures come back on the result
const decrypted = await encryption.decryptFile(encrypted, 'master-key')
if (decrypted.success) {
  console.log(decrypted.data) // → the original Idiomark file
} else {
  console.error(decrypted.error) // e.g. "Integrity check failed: ..."
}
```

Decryption is non-throwing: a missing key, tampered ciphertext (GCM
authentication failure), or malformed payload is reported as
`{ success: false, error }`. The same contract applies to `decrypt()`
(string payloads) and `decryptFile()` (Idiomark files).

### Key Management

```typescript
// Import an existing JWK under a key ID
await encryption.importKey('my-key', jwk)

// Export / inspect / remove keys
const jwk = await encryption.exportKey('my-key') // throws if the ID is unknown
encryption.hasKey('my-key') // → boolean
encryption.deleteKey('my-key')

// Derive a key from a password (PBKDF2 → SHA-256) and store it under a key ID
await encryption.deriveKey('password-key', 'correct horse battery staple', salt)
```

### Encryption Options

The algorithm is configured per manager, not per call:

```typescript
// AES-256-GCM (default, recommended — authenticated encryption)
const gcm = new EncryptionManager({ algorithm: 'aes-256-gcm' })

// AES-256-CBC
const cbc = new EncryptionManager({ algorithm: 'aes-256-cbc' })

// String payloads use the same key-ID model
const payload = await gcm.encrypt('sensitive data', 'key-id')
// → { ciphertext, iv, authTag? }
const result = await gcm.decrypt(payload, 'key-id')
// → { success: true, data } | { success: false, error }
```

Note: `chacha20-poly1305` is accepted by the `EncryptionAlgorithm` type but
is not provided by the Web Crypto API; using it throws at the first crypto
operation.

## Validation

Validate storage configurations with Zod schemas.

```typescript
import { StorageValidator } from '@idiomark/storage'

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

- `validateFileId(id)` - Validate Idiomark file ID format
- `validateIdiomarkFile(file)` - Validate Idiomark file structure
- `validateS3Config(config)` - Validate S3 configuration
- `validateR2Config(config)` - Validate R2 configuration
- `validateMemoryConfig(config)` - Validate memory adapter config
- `validateEncryptionConfig(config)` - Validate encryption options
- `validateOptions(options)` - Validate storage list options

## Diff Generation

Generate diffs between Idiomark files for sync.

```typescript
import { createDiffGenerator } from '@idiomark/storage'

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
import { StorageManager, S3Adapter, R2Adapter } from '@idiomark/storage'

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

  read(id: string): Promise<IdiomarkFile | null>
  write(file: IdiomarkFile): Promise<StorageResult>
  delete(id: string): Promise<boolean>
  list(options?: ListOptions): Promise<IdiomarkFile[]>
  exists(id: string): Promise<boolean>
  getETag(id: string): Promise<string | null>
  getVersions(id: string): Promise<StorageVersion[]>
  healthCheck(): Promise<StorageHealth>
}
```

### ListOptions

```typescript
interface ListOptions {
  limit?: number                    // Max results
  offset?: number                   // Skip N results
  sortBy?: 'created' | 'updated' | 'name'
  sortOrder?: 'asc' | 'desc'        // Default: 'desc'
  filter?: {
    fromDate?: Date                 // Filter by creation date
    toDate?: Date                   // Filter by update date
    source?: string                 // Filter by source platform
  }
}
```

## License

MIT
