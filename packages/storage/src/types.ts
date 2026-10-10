/**
 * PCP Storage - Core storage interfaces and types
 *
 * Provides abstract storage layer for PCP files with support for:
 * - Local filesystem storage
 * - AWS S3 cloud storage
 * - Cloudflare R2 storage
 * - In-memory testing storage
 * - Sync integration
 * - Encryption support
 */

import type { PCPFile } from '@pcp/core'

// Re-export so consumers of this package can import PCPFile from here
export type { PCPFile } from '@pcp/core'

// ============================================================================
// Storage Types
// ============================================================================

/**
 * Supported storage adapter types
 */
export type StorageType = 'local' | 's3' | 'cloudflare' | 'memory'

/**
 * Storage adapter configuration options
 */
export interface StorageOptions {
  /**
   * Enable client-side encryption before upload
   * Default: false
   */
  encryption?: boolean

  /**
   * Enable compression for reduced storage costs
   * Default: true for cloud, false for local
   */
  compression?: boolean

  /**
   * Enable automatic versioning of files
   * Default: false
   */
  versioning?: boolean

  /**
   * Maximum file size in bytes (default: 10MB)
   */
  maxFileSize?: number

  /**
   * Maximum number of files to store (default: 1000)
   */
  maxFiles?: number
}

/**
 * Storage operation result
 */
export interface StorageResult {
  /**
   * Unique file identifier
   */
  id: string

  /**
   * Storage version identifier
   */
  version: string

  /**
   * ETag for cache validation
   */
  etag: string

  /**
   * When the file was created
   */
  createdAt: Date

  /**
   * When the file was last updated
   */
  updatedAt: Date
}

/**
 * Options for listing files
 */
export interface ListOptions {
  /**
   * Maximum number of files to return
   */
  limit?: number

  /**
   * Number of files to skip
   */
  offset?: number

  /**
   * Sort field
   */
  sortBy?: 'created' | 'updated' | 'name'

  /**
   * Sort order
   */
  sortOrder?: 'asc' | 'desc'

  /**
   * Filter options
   */
  filter?: {
    /**
     * Filter by creation date
     */
    fromDate?: Date

    /**
     * Filter by update date
     */
    toDate?: Date

    /**
     * Filter by source platform
     */
    source?: string
  }
}

/**
 * Storage version information
 */
export interface StorageVersion {
  /**
   * Version identifier (commit hash, version number, etc.)
   */
  version: string

  /**
   * ETag for the version
   */
  etag: string

  /**
   * When the version was created
   */
  createdAt: Date

  /**
   * Size of the file in bytes
   */
  size: number
}

/**
 * Storage health check result
 */
export interface StorageHealth {
  /**
   * Whether the storage is healthy
   */
  healthy: boolean

  /**
   * Operation latency in milliseconds
   */
  latency?: number

  /**
   * Error message if unhealthy
   */
  error?: string

  /**
   * Capacity information
   */
  capacity?: {
    /**
     * Used bytes
     */
    used: number

    /**
     * Total available bytes
     */
    total: number
  }
}

// ============================================================================
// Sync Types
// ============================================================================

/**
 * Sync state for tracking file synchronization
 */
export interface SyncState {
  /**
   * Last successful sync timestamp
   */
  lastSyncAt: Date

  /**
   * Pending changes to sync
   */
  pendingChanges: PendingChange[]

  /**
   * Detected conflicts
   */
  conflicts: SyncConflict[]

  /**
   * Merkle root for efficient diff detection
   */
  merkleRoot?: string
}

/**
 * Pending change waiting to be synced
 */
export interface PendingChange {
  /**
   * Unique change identifier
   */
  id: string

  /**
   * Type of change
   */
  type: 'create' | 'update' | 'delete'

  /**
   * The PCP file to sync
   */
  file: PCPFile

  /**
   * When the change occurred
   */
  timestamp: Date
}

/**
 * Sync conflict between local and remote
 */
export interface SyncConflict {
  /**
   * Conflict identifier
   */
  id: string

  /**
   * Local version info
   */
  localVersion: StorageVersion

  /**
   * Remote version info
   */
  remoteVersion: StorageVersion

  /**
   * Local PCP file
   */
  localFile: PCPFile

  /**
   * Remote PCP file
   */
  remoteFile: PCPFile

  /**
   * How the conflict was (or should be) resolved
   */
  resolution?: ConflictResolution
}

/**
 * Conflict resolution strategy
 */
export type ConflictResolution = 'local' | 'remote' | 'merge'

// ============================================================================
// Main Storage Adapter Interface
// ============================================================================

/**
 * Abstract storage adapter interface
 * All storage adapters must implement this interface
 */
export interface StorageAdapter {
  /**
   * Adapter name (e.g., 'filesystem', 's3', 'cloudflare')
   */
  readonly name: string

  /**
   * Storage type
   */
  readonly type: StorageType

  // ========================================================================
  // CRUD Operations
  // ========================================================================

  /**
   * Read a PCP file by ID
   * @param id - File identifier
   * @returns The PCP file or null if not found
   */
  read(id: string): Promise<PCPFile | null>

  /**
   * Write/create a PCP file
   * @param file - The PCP file to write
   * @returns Storage result with ID, version, ETag
   */
  write(file: PCPFile): Promise<StorageResult>

  /**
   * Delete a PCP file by ID
   * @param id - File identifier
   * @returns true if deleted, false otherwise
   */
  delete(id: string): Promise<boolean>

  /**
   * List PCP files with optional filtering
   * @param options - List options (limit, offset, sort, filter)
   * @returns Array of PCP files
   */
  list(options?: ListOptions): Promise<PCPFile[]>

  /**
   * Check if a file exists
   * @param id - File identifier
   * @returns true if file exists
   */
  exists(id: string): Promise<boolean>

  // ========================================================================
  // Sync Operations
  // ========================================================================

  /**
   * Get ETag for cache validation
   * @param id - File identifier
   * @returns ETag string or null
   */
  getETag(id: string): Promise<string | null>

  /**
   * Get version history for a file
   * @param id - File identifier
   * @returns Array of versions
   */
  getVersions(id: string): Promise<StorageVersion[]>

  // ========================================================================
  // Health Check
  // ========================================================================

  /**
   * Check storage health and get status
   * @returns Health status with latency, capacity info
   */
  healthCheck(): Promise<StorageHealth>
}

// ============================================================================
// Storage Manager Interface
// ============================================================================

/**
 * Storage manager configuration
 */
export interface StorageConfig {
  /**
   * Which adapter to use
   */
  adapter: StorageType

  /**
   * Adapter-specific options
   */
  options?: {
    /**
     * S3-specific options
     */
    s3?: {
      region: string
      bucket: string
      accessKeyId: string
      secretAccessKey: string
      endpoint?: string
    }

    /**
     * Cloudflare R2-specific options
     */
    cloudflare?: {
      accountId: string
      accessKeyId: string
      secretAccessKey: string
      bucket: string
    }

    /**
     * Local filesystem options
     */
    local?: {
      directory: string
    }
  }

  /**
   * Fallback storage if primary fails
   */
  fallback?: StorageConfig

  /**
   * Encryption configuration
   */
  encryption?: {
    /**
     * Enable encryption
     */
    enabled: boolean

    /**
     * Encryption key (defaults to env var)
     */
    key?: string
  }

  /**
   * Sync configuration
   */
  sync?: {
    /**
     * Enable automatic sync
     */
    enabled: boolean

    /**
     * Sync interval in milliseconds
     */
    interval?: number
  }
}

/**
 * Main storage manager class
 * Provides unified interface to different storage backends
 */
export abstract class StorageManager extends EventEmitter {
  protected config: StorageConfig

  abstract getAdapter(): StorageAdapter

  // ========================================================================
  // Core Operations
  // ========================================================================

  /**
   * Read a PCP file by ID
   */
  async read(id: string): Promise<PCPFile | null> {
    const adapter = this.getAdapter()
    return await adapter.read(id)
  }

  /**
   * Write/create a PCP file
   */
  async write(file: PCPFile): Promise<StorageResult> {
    const adapter = this.getAdapter()

    // Emit before write for sync listeners
    this.emit('file:before-write', { file })

    const result = await adapter.write(file)

    // Emit after write for sync listeners
    this.emit('file:written', { result })

    return result
  }

  /**
   * Delete a PCP file by ID
   */
  async delete(id: string): Promise<boolean> {
    const adapter = this.getAdapter()

    this.emit('file:before-delete', { id })

    const result = await adapter.delete(id)

    this.emit('file:deleted', { id, success: result })

    return result
  }

  /**
   * List PCP files with optional filtering
   */
  async list(options?: ListOptions): Promise<PCPFile[]> {
    const adapter = this.getAdapter()
    return await adapter.list(options)
  }

  /**
   * Check if a file exists
   */
  async exists(id: string): Promise<boolean> {
    const adapter = this.getAdapter()
    return await adapter.exists(id)
  }

  // ========================================================================
  // Sync Operations
  // ========================================================================

  /**
   * Get ETag for cache validation
   */
  async getETag(id: string): Promise<string | null> {
    const adapter = this.getAdapter()
    return await adapter.getETag(id)
  }

  /**
   * Get version history for a file
   */
  async getVersions(id: string): Promise<StorageVersion[]> {
    const adapter = this.getAdapter()
    return await adapter.getVersions(id)
  }

  // ========================================================================
  // Health Check
  // ========================================================================

  /**
   * Check storage health
   */
  async healthCheck(): Promise<StorageHealth> {
    const adapter = this.getAdapter()
    return await adapter.healthCheck()
  }
}

// ============================================================================
// Encryption Utilities
// ============================================================================

/**
 * Encrypt data using AES-256-GCM
 * @param data - Data to encrypt
 * @param key - Encryption key
 * @returns Encrypted data with IV
 */
export async function encryptData(
  data: string,
  key: string
): Promise<{ encrypted: string; iv: string }> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    base64ToUint8Array(key),
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt']
  )

  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encoded = new TextEncoder().encode(data)

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    cryptoKey,
    encoded
  )

  return {
    encrypted: arrayBufferToBase64(encrypted),
    iv: arrayBufferToBase64(iv)
  }
}

/**
 * Decrypt data using AES-256-GCM
 * @param encrypted - Encrypted data
 * @param iv - Initialization vector
 * @param key - Decryption key
 * @returns Decrypted string
 */
export async function decryptData(
  encrypted: string,
  iv: string,
  key: string
): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    base64ToUint8Array(key),
    { name: 'AES-GCM', length: 256 },
    true,
    ['decrypt']
  )

  const cipherText = base64ToUint8Array(encrypted)
  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: base64ToUint8Array(iv),
    },
    cryptoKey,
    cipherText
  )

  const decoded = new TextDecoder().decode(decrypted)
  return decoded
}

// Helper functions
function arrayBufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = new Uint8Array(buffer)
  const binary = Array.from(bytes)
  return btoa(binary.join(''))
}

function base64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}
