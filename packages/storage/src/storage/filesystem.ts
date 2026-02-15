/**
 * Filesystem Storage Adapter
 *
 * Local filesystem storage for PCP files
 * Refactored from existing @pcp/core loader.ts
 */

import { createReadStream, createWriteStream, existsSync, mkdirSync, readdirSync, readFile, statSync, unlinkSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

import type {
  StorageAdapter,
  StorageOptions,
  StorageResult,
  ListOptions,
  PCPFile
} from '../types.js'

import type { BaseAdapterConfig } from './base.js'

// ============================================================================
// Configuration
// ============================================================================

/**
 * Filesystem adapter configuration
 */
export interface FilesystemAdapterConfig extends BaseAdapterConfig {
  /**
   * Root directory for PCP files
   * Default: ~/.pcp
   */
  rootDir?: string

  /**
   * Create directory if it doesn't exist
   */
  createDir?: boolean
}

// ============================================================================
// Filesystem Adapter
// ============================================================================

/**
 * Filesystem storage adapter implementation
 */
export class FilesystemAdapter implements StorageAdapter {
  /**
   * Adapter name
   */
  readonly name = 'filesystem' as const

  /**
   * Adapter type
   */
  readonly type = 'local' as const

  /**
   * Root directory for PCP files
   */
  private readonly rootDir: string

  /**
   * Event emitter for lifecycle events
   */
  public readonly emitter = Map<string, Set<Function>>()

  constructor(config: FilesystemAdapterConfig = {}) {
    const rootDir = config.rootDir ?? join(process.env.HOME || process.env.USERPROFILE || '.', '.pcp')

    // Create root directory if it doesn't exist
    if (config.createDir && !existsSync(rootDir)) {
      mkdirSync(rootDir, { recursive: true, mode: 0o755 })
    }
  }

  // ========================================================================
  // CRUD Operations
  // ========================================================================

  async read(id: string): Promise<PCPFile | null> {
    const filePath = join(this.rootDir, `${id}.json`)

    // Check rate limit (1000 ops/min as reasonable limit)
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    // Check cache
    const cached = this.getCached<PCPFile>(id)
    if (cached) {
      this.emit('cache:hit', { key: id })
      return cached
    }

    // Check if file exists
    if (!existsSync(filePath)) {
      this.emit('file:notfound', { id, path: filePath })
      return null
    }

    try {
      const data = readFile(filePath, 'utf-8')
      const file: PCPFile = JSON.parse(data)

      // Validate structure
      if (!file.pcp || !file.personality) {
        throw new Error('Invalid PCP file structure')
      }

      this.emit('file:read', { id, file, size: data.length })

      return file
    } catch (error) {
      this.emit('file:error', { id, error: error.message })
      throw error
    }
  }

  async write(file: PCPFile): Promise<StorageResult> {
    // Validate input
    if (!file.id || !file.pcp) {
      throw new Error('Invalid PCP file: missing id or pcp version')
    }

    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    const id = file.id || randomUUID()
    const filePath = join(this.rootDir, `${id}.json`)

    this.emit('file:before-write', { id, path: filePath })

    try {
      // Ensure directory exists
      const dir = dirname(filePath)
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true, mode: 0o755 })
      }

      // Write file atomically
      const tempPath = `${filePath}.tmp`
      writeFileSync(tempPath, JSON.stringify(file, null, 2), 'utf-8')
      renameSync(tempPath, filePath)

      const result: StorageResult = {
        id,
        version: 'v1',
        etag: this.generateETag(file),
        createdAt: new Date(),
        updatedAt: new Date()
      }

      this.emit('file:written', { id, result })
      this.setCached(id, result)
      this.emit('file:created', { file })
      this.incrementRateLimit()

      return result
    } catch (error) {
      this.emit('file:error', { id, error: error.message })
      throw error
    }
  }

  async delete(id: string): Promise<boolean> {
    const filePath = join(this.rootDir, `${id}.json`)

    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    this.emit('file:before-delete', { id, path: filePath })

    // Check if file exists
    if (!existsSync(filePath)) {
      this.emit('file:notfound', { id, path: filePath })
      return false
    }

    try {
      unlinkSync(filePath)
      this.deleteCached(id)
      this.emit('file:deleted', { id })
      this.incrementRateLimit()
      return true
    } catch (error) {
      this.emit('file:error', { id, error: error.message })
      throw error
    }
  }

  async list(options: ListOptions = {}): Promise<PCPFile[]> {
    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    this.emit('file:list:start', { options })

    try {
      const files = await this.readdir(options)

      // Sort if requested
      let sorted = files
      if (options.sortBy) {
        sorted.sort(this.getSortFunction(options.sortBy, options.sortOrder))
      }

      // Apply offset
      let result = sorted
      if (options.offset) {
        result = result.slice(options.offset)
      }

      // Apply limit
      if (options.limit) {
        result = result.slice(0, options.limit)
      }

      this.emit('file:list', { options, count: result.length, files: result })

      return result
    } catch (error) {
      this.emit('file:error', { error: error.message })
      throw error
    }
  }

  async exists(id: string): Promise<boolean> {
    const filePath = join(this.rootDir, `${id}.json`)

    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    // Check cache
    const cached = this.getCached<boolean>(id)
    if (cached !== undefined) {
      return cached
    }

    const exists = existsSync(filePath)
    this.setCached(id, exists)
    return exists
  }

  async getETag(id: string): Promise<string | null> {
    const filePath = join(this.rootDir, `${id}.json`)

    if (!existsSync(filePath)) {
      return null
    }

    // Use file modification time as simple ETag
    const stats = await stat(filePath)
    return stats.mtimeMs.toString()
  }

  async getVersions(id: string): Promise<StorageVersion[]> {
    // Filesystem doesn't support versioning
    // Return single current version
    const file = await this.read(id)

    if (!file) {
      return []
    }

    return [{
      version: 'v1',
      etag: await this.getETag(id),
      createdAt: new Date(),
      size: 0 // Would need to track actual file size
    }]
  }

  async healthCheck(): Promise<import('../types.js').StorageHealth> {
    try {
      const stats = await stat(this.rootDir)

      // Calculate directory size
      const { size } = await this.readdir({})

      return {
        healthy: true,
        latency: 0,
        capacity: {
          used: size,
          total: stats.size
        }
      }
    } catch (error) {
      return {
        healthy: false,
        error: error.message
      }
    }
  }

  // ========================================================================
  // Helper Methods
  // ========================================================================

  /**
   * List directory contents recursively
   */
  private async readdir(options: ListOptions = {}): Promise<PCPFile[]> {
    const entries: string[] = readdirSync(this.rootDir, { withFileTypes: true })

    const files: PCPFile[] = []

    for (const entry of entries) {
      const fullPath = join(this.rootDir, entry.name)

      // Skip hidden files
      if (entry.name.startsWith('.')) continue

      // Get file stats
      try {
        const stats = await stat(fullPath)

        if (stats.isDirectory()) {
          // Recursively read subdirectories (for now, just return files)
          continue
        }

        if (stats.isFile() && entry.name.endsWith('.json')) {
          const file = await this.read(entry.name.replace('.json', ''))
          if (file) {
            files.push(file)
          }
        }
      } catch (error) {
        // Skip files we can't read
        continue
      }
    }

    return files
  }

  /**
   * Get sort function based on sort field
   */
  private getSortFunction(
    sortBy: ListOptions['sortBy'] | undefined,
    sortOrder: ListOptions['sortOrder'] | undefined
  ): (a: PCPFile, b: PCPFile) => number {
    const getField = (file: PCPFile) => {
      switch (sortBy) {
        case 'created':
          return new Date(file.createdAt).getTime()
        case 'updated':
          return new Date(file.updatedAt).getTime()
        case 'name':
          return file.id
        default:
          return new Date(file.createdAt).getTime()
      }
    }

    return (a: PCPFile, b: PCPFile) => {
      const aVal = getField(a)
      const bVal = getField(b)

      if (sortOrder === 'asc') {
        return aVal - bVal
      } else {
        return bVal - aVal
      }
    }
  }

  /**
   * Generate ETag from file content
   */
  private generateETag(file: PCPFile): string {
    // Simple hash using JSON.stringify
    return require('crypto')
      .createHash('md5')
      .update(JSON.stringify(file))
      .digest('hex')
  }

  /**
   * Check rate limit (1000 operations per minute)
   */
  private checkRateLimit(): boolean {
    // Simple rate limiting could be implemented here
    // For now, always return true
    return true
  }

  /**
   * Increment rate limit counter
   */
  private incrementRateLimit(): void {
    this.emit('rateLimit:increment', { count: 1 })
  }

  // ========================================================================
  // Constructor
  // ========================================================================

  constructor(config: FilesystemAdapterConfig = {}) {
    super(config)

    // Initialize event emitter maps
    this.emitter.set('file:before-write', new Set())
    this.emitter.set('file:written', new Set())
    this.emitter.set('file:before-delete', new Set())
    this.emitter.set('file:deleted', new Set())
    this.emitter.set('file:notfound', new Set())
    this.emitter.set('file:error', new Set())
    this.emitter.set('file:list', new Set())
    this.emitter.set('cache:hit', new Set())
    this.emitter.set('cache:set', new Set())
    this.emitter.set('cache:delete', new Set())
    this.emitter.set('cache:clear', new Set())
    this.emitter.set('rateLimit:increment', new Set())
    this.emitter.set('rateLimit:exceeded', new Set())
    this.emitter.set('retry:attempt', new Set())
    this.emitter.set('retry:delay', new Set())
    this.emitter.set('retry:success', new Set())
    this.emitter.set('retry:failed', new Set())
  }
}
