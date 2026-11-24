/**
 * Idiomark Storage - Memory Adapter
 *
 * In-memory storage adapter for Idiomark files (for testing and development)
 */

import type {
  StorageAdapter,
  StorageType,
  StorageOptions,
  StorageResult,
  IdiomarkFile,
  StorageVersion,
  StorageHealth
} from '../types.js'
import { BaseAdapter, BaseAdapterConfig } from './base.js'

// ============================================================================
// Memory Configuration
// ============================================================================

/**
 * Memory-specific configuration
 */
export interface MemoryAdapterConfig extends BaseAdapterConfig {
  /**
   * Maximum number of files to store
   */
  maxFiles?: number

  /**
   * Maximum total size in bytes
   */
  maxSize?: number

  /**
   * Persist to localStorage (browser) or file system (Node)
   */
  persist?: boolean

  /**
   * Storage key for persistence
   */
  storageKey?: string
}

// ============================================================================
// Memory Adapter
// ============================================================================

/**
 * In-memory storage adapter for Idiomark files
 */
export class MemoryAdapter extends BaseAdapter {
  readonly name = 'memory' as const
  readonly type = 'local' as StorageType

  private readonly files = new Map<string, { file: IdiomarkFile; versions: StorageVersion[] }>()
  private readonly versions = new Map<string, StorageVersion[]>()
  // Narrowed view of BaseAdapter's config (assigned once by the base constructor)
  protected declare readonly config: MemoryAdapterConfig

  private totalSize = 0
  private fileCount = 0

  constructor(config: MemoryAdapterConfig = {}) {
    super(config)
    this.config = config

    // Load from persistence if enabled
    if (config.persist) {
      this.loadFromPersistence()
    }

    // Listen for storage events (for persistence)
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => this.saveToPersistence())
    } else if (typeof process !== 'undefined') {
      process.on('beforeExit', () => this.saveToPersistence())
    }
  }

  // ========================================================================
  // Storage Operations
  // ========================================================================

  /**
   * Read a Idiomark file by ID
   */
  async read(id: string): Promise<IdiomarkFile | null> {
    try {
      // Check cache first
      const cached = this.getCached<IdiomarkFile>(id)
      if (cached) return cached

      const stored = this.files.get(id)

      if (!stored) {
        this.emit('file:read:error', { id, error: 'File not found' })
        return null
      }

      const file = stored.file

      // Cache the result
      this.setCached(id, file)

      this.emit('file:read', { id, size: JSON.stringify(file).length })

      return file
    } catch (error) {
      this.emit('file:read:error', { id, error })
      throw new Error(`Failed to read file ${id}: ${(error as Error).message}`)
    }
  }

  /**
   * Write/create a Idiomark file
   */
  async write(file: IdiomarkFile, options?: StorageOptions): Promise<StorageResult> {
    try {
      const id = (file as any).id || this.generateFileId()
      const content = JSON.stringify(file, null, 2)
      const size = new Blob([content]).size

      // Check limits
      if (this.config.maxFiles && this.fileCount >= this.config.maxFiles) {
        throw new Error('Maximum file limit reached')
      }

      if (this.config.maxSize && this.totalSize + size > this.config.maxSize) {
        throw new Error('Maximum size limit reached')
      }

      // Create new version entry
      const version: StorageVersion = {
        version: `v_${Date.now()}`,
        etag: this.hashContent(content),
        createdAt: new Date(),
        size
      }

      // Store file and versions
      this.files.set(id, { file, versions: [version] })
      this.versions.set(id, [version])

      // Update stats
      this.fileCount++
      this.totalSize += size

      // Cache the result
      this.setCached(id, file)

      // Increment rate limit
      this.incrementRateLimit()

      this.emit('file:written', { id, size })

      return {
        id,
        version: version.version,
        etag: version.etag,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    } catch (error) {
      this.emit('file:write:error', { id: file.id, error })
      throw new Error(`Failed to write file ${file.id}: ${(error as Error).message}`)
    }
  }

  /**
   * Delete a Idiomark file by ID
   */
  async delete(id: string): Promise<boolean> {
    try {
      const stored = this.files.get(id)

      if (!stored) {
        this.emit('file:delete:error', { id, error: 'File not found' })
        return false
      }

      // Remove file and versions
      this.files.delete(id)
      this.versions.delete(id)

      // Update stats
      const size = JSON.stringify(stored.file).length
      this.totalSize -= size
      this.fileCount--

      // Remove from cache
      this.deleteCached(id)

      // Increment rate limit
      this.incrementRateLimit()

      this.emit('file:deleted', { id })

      return true
    } catch (error) {
      this.emit('file:delete:error', { id, error })
      throw new Error(`Failed to delete file ${id}: ${(error as Error).message}`)
    }
  }

  /**
   * List Idiomark files with optional filtering
   */
  async list(options?: { limit?: number; offset?: number; sort?: 'updated' | 'created' | 'name' }): Promise<IdiomarkFile[]> {
    try {
      // Check cache first
      const cacheKey = `list:${JSON.stringify(options || {})}`
      const cached = this.getCached<IdiomarkFile[]>(cacheKey)
      if (cached) return cached

      const files = Array.from(this.files.values()).map(v => v.file)

      // Sort if requested
      if (options?.sort === 'updated') {
        files.sort((a, b) => {
          const dateA = new Date(a.updated || a.created || 0)
          const dateB = new Date(b.updated || b.created || 0)
          return dateB.getTime() - dateA.getTime()
        })
      } else if (options?.sort === 'created') {
        files.sort((a, b) => {
          const dateA = new Date(a.created || 0)
          const dateB = new Date(b.created || 0)
          return dateB.getTime() - dateA.getTime()
        })
      } else if (options?.sort === 'name') {
        files.sort((a, b) => {
          const nameA = ((a as any).id || a.id || '').toString()
          const nameB = ((b as any).id || b.id || '').toString()
          return nameA.localeCompare(nameB)
        })
      }

      // Apply offset
      const offset = options?.offset || 0
      const limited = files.slice(offset, offset + (options?.limit || files.length))

      // Cache the result
      this.setCached(cacheKey, limited)

      this.emit('file:list', { count: limited.length })

      return limited
    } catch (error) {
      this.emit('file:list:error', { options, error })
      throw new Error(`Failed to list files: ${(error as Error).message}`)
    }
  }

  /**
   * Check if a file exists
   */
  async exists(id: string): Promise<boolean> {
    try {
      // Check cache first
      if (this.getCached(id)) return true

      return this.files.has(id)
    } catch {
      return false
    }
  }

  /**
   * Get ETag for cache validation
   */
  async getETag(id: string): Promise<string | null> {
    try {
      const stored = this.files.get(id)

      if (!stored) {
        return null
      }

      const latest = stored.versions[stored.versions.length - 1]

      return latest?.etag || null
    } catch {
      return null
    }
  }

  /**
   * Get version history for a file
   */
  async getVersions(id: string): Promise<StorageVersion[]> {
    try {
      const stored = this.files.get(id)

      if (!stored) {
        return []
      }

      return stored.versions
    } catch (error) {
      this.emit('file:versions:error', { id, error })
      throw new Error(`Failed to get file versions: ${(error as Error).message}`)
    }
  }

  /**
   * Health check for memory adapter
   */
  async healthCheck(): Promise<StorageHealth> {
    return {
      healthy: true,
      latency: 0
    }
  }

  /**
   * Clear all stored data
   */
  async clear(): Promise<void> {
    this.files.clear()
    this.versions.clear()
    this.totalSize = 0
    this.fileCount = 0

    this.emit('storage:cleared')

    // Clear persistence
    if (this.config.persist) {
      this.clearPersistence()
    }
  }

  /**
   * Get storage statistics
   */
  getStats(): { fileCount: number; totalSize: number } {
    return {
      fileCount: this.fileCount,
      totalSize: this.totalSize
    }
  }

  // ========================================================================
  // Persistence
  // ========================================================================

  /**
   * Save to persistence layer
   */
  private saveToPersistence(): void {
    if (!this.config.persist) return

    const data = {
      files: Array.from(this.files.entries()),
      versions: Array.from(this.versions.entries())
    }

    const key = this.config.storageKey || 'idiomark-storage'

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(data))
    } else if (typeof require !== 'undefined') {
      const fs = require('fs')
      const path = require('path')
      const os = require('os')

      const tmpDir = os.tmpdir()
      const filePath = path.join(tmpDir, `idiomark-storage-${Date.now()}.json`)

      fs.writeFileSync(filePath, JSON.stringify(data))
    }
  }

  /**
   * Load from persistence layer
   */
  private loadFromPersistence(): void {
    if (!this.config.persist) return

    const key = this.config.storageKey || 'idiomark-storage'

    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(key)
      if (stored) {
        try {
          const data = JSON.parse(stored)
          if (data.files) {
            for (const [id, entry] of data.files) {
              this.files.set(id, entry)
              this.fileCount++
              this.totalSize += JSON.stringify(entry.file).length
            }
          }
          if (data.versions) {
            for (const [id, versions] of data.versions) {
              this.versions.set(id, versions)
            }
          }
        } catch {
          // Ignore invalid data
        }
      }
    } else if (typeof require !== 'undefined') {
      const fs = require('fs')
      const path = require('path')
      const os = require('os')
      const glob = require('glob') as any

      const tmpDir = os.tmpdir()
      const pattern = path.join(tmpDir, 'idiomark-storage-*.json')

      const matches = glob.sync(pattern)

      for (const filePath of matches) {
        try {
          const content = fs.readFileSync(filePath, 'utf-8')
          const data = JSON.parse(content)

          if (data.files) {
            for (const [id, entry] of data.files) {
              this.files.set(id, entry)
              this.fileCount++
              this.totalSize += JSON.stringify(entry.file).length
            }
          }
          if (data.versions) {
            for (const [id, versions] of data.versions) {
              this.versions.set(id, versions)
            }
          }
        } catch {
          // Ignore invalid files
        }
      }

      // Clean up old temp files
      for (const filePath of matches) {
        try {
          fs.unlinkSync(filePath)
        } catch {
          // Ignore cleanup errors
        }
      }
    }
  }

  /**
   * Clear persistence
   */
  private clearPersistence(): void {
    const key = this.config.storageKey || 'idiomark-storage'

    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key)
    } else if (typeof require !== 'undefined') {
      const fs = require('fs')
      const path = require('path')
      const os = require('os')
      const glob = require('glob') as any

      const tmpDir = os.tmpdir()
      const pattern = path.join(tmpDir, 'idiomark-storage-*.json')

      const matches = glob.sync(pattern)

      for (const filePath of matches) {
        try {
          fs.unlinkSync(filePath)
        } catch {
          // Ignore cleanup errors
        }
      }
    }
  }

  // ========================================================================
  // Private Helpers
  // ========================================================================

  /**
   * Generate unique file ID
   */
  private generateFileId(): string {
    return `idiomark_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  }

  /**
   * Hash content for ETag
   */
  private hashContent(content: string): string {
    let hash = 0
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return hash.toString(16)
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a memory storage adapter
 */
export function createMemoryAdapter(config: MemoryAdapterConfig = {}): MemoryAdapter {
  return new MemoryAdapter(config)
}

/**
 * Create memory adapter for testing
 */
export function createTestAdapter(): MemoryAdapter {
  return new MemoryAdapter({
    persist: false,
    maxFiles: 1000,
    maxSize: 100 * 1024 * 1024 // 100 MB
  })
}
