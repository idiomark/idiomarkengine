/**
 * Filesystem Storage Adapter
 *
 * Local filesystem storage for Idiomark files
 * Refactored from existing @idiomark/core loader.ts
 */

import { existsSync, mkdirSync } from 'node:fs'
import { mkdir, readFile, readdir, rename, stat, statfs, unlink, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { createHash, randomUUID } from 'node:crypto'

import type {
  ListOptions,
  IdiomarkFile,
  StorageHealth,
  StorageResult,
  StorageVersion
} from '../types.js'

import type { BaseAdapterConfig } from './base.js'
import { BaseAdapter } from './base.js'

// ============================================================================
// Configuration
// ============================================================================

/**
 * Filesystem adapter configuration
 */
export interface FilesystemAdapterConfig extends BaseAdapterConfig {
  /**
   * Root directory for Idiomark files
   * Default: ~/.idiomark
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
 *
 * Each Idiomark file is stored as `<rootDir>/<id>.json`. Writes are atomic
 * (temp file + rename). Reads, existence checks and written files share
 * the BaseAdapter cache under namespaced keys (`file:<id>`, `exists:<id>`).
 */
export class FilesystemAdapter extends BaseAdapter {
  /**
   * Adapter name
   */
  readonly name = 'filesystem' as const

  /**
   * Adapter type
   */
  readonly type = 'local' as const

  /**
   * Root directory for Idiomark files
   */
  private readonly rootDir: string

  constructor(config: FilesystemAdapterConfig = {}) {
    super(config)

    this.rootDir = config.rootDir ?? join(process.env.HOME ?? process.env.USERPROFILE ?? '.', '.idiomark')

    // Create root directory if it doesn't exist
    if (config.createDir && !existsSync(this.rootDir)) {
      mkdirSync(this.rootDir, { recursive: true, mode: 0o755 })
    }
  }

  // ========================================================================
  // CRUD Operations
  // ========================================================================

  async read(id: string): Promise<IdiomarkFile | null> {
    // Check rate limit (configured via BaseAdapterConfig.rateLimit)
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    // Check cache
    const cached = this.getCached<IdiomarkFile>(`file:${id}`)
    if (cached) {
      this.emit('cache:hit', { key: id })
      return cached
    }

    const filePath = this.filePath(id)

    // Check if file exists
    if (!existsSync(filePath)) {
      this.emit('file:notfound', { id, path: filePath })
      return null
    }

    try {
      const data = await readFile(filePath, 'utf-8')
      const file = JSON.parse(data) as IdiomarkFile

      // Validate structure
      if (!file.idiomark || !file.personality) {
        throw new Error('Invalid Idiomark file structure')
      }

      this.setCached(`file:${id}`, file)

      this.emit('file:read', { id, size: data.length })

      return file
    } catch (error) {
      this.emit('file:error', { id, error: (error as Error).message })
      throw error
    }
  }

  async write(file: IdiomarkFile): Promise<StorageResult> {
    // Validate input
    if (!file.id || !file.idiomark) {
      throw new Error('Invalid Idiomark file: missing id or idiomark version')
    }

    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    const id = file.id
    const filePath = this.filePath(id)

    this.emit('file:before-write', { id, path: filePath })

    try {
      // Ensure directory exists (root may not have been created at construction)
      await mkdir(dirname(filePath), { recursive: true, mode: 0o755 })

      // Write file atomically: serialize to a uniquely-named temp sibling,
      // then rename over the target. The temp name does not end in `.json`,
      // so a crash mid-write never leaves a half-written file visible to
      // read()/list().
      const tempPath = `${filePath}.${randomUUID()}.tmp`
      const content = JSON.stringify(file, null, 2)
      await writeFile(tempPath, content, 'utf-8')
      await rename(tempPath, filePath)

      const now = new Date()
      const result: StorageResult = {
        id,
        // The filesystem adapter keeps a single version per file — no
        // version history is retained (getVersions returns this one entry).
        version: 'v1',
        etag: this.generateETag(content),
        createdAt: now,
        updatedAt: now
      }

      this.setCached(`file:${id}`, file)
      this.deleteCached(`exists:${id}`)
      this.incrementRateLimit()

      this.emit('file:written', { id, result })

      return result
    } catch (error) {
      this.emit('file:error', { id, error: (error as Error).message })
      throw error
    }
  }

  async delete(id: string): Promise<boolean> {
    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    const filePath = this.filePath(id)

    this.emit('file:before-delete', { id, path: filePath })

    // Check if file exists
    if (!existsSync(filePath)) {
      this.emit('file:notfound', { id, path: filePath })
      return false
    }

    try {
      await unlink(filePath)
      this.deleteCached(`file:${id}`)
      this.deleteCached(`exists:${id}`)
      this.incrementRateLimit()
      this.emit('file:deleted', { id })
      return true
    } catch (error) {
      this.emit('file:error', { id, error: (error as Error).message })
      throw error
    }
  }

  async list(options: ListOptions = {}): Promise<IdiomarkFile[]> {
    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    this.emit('file:list:start', { options })

    try {
      const files = await this.readAll()

      // Sort if requested
      if (options.sortBy) {
        files.sort(this.getSortFunction(options.sortBy, options.sortOrder))
      }

      // Apply offset
      let result = files
      if (options.offset !== undefined) {
        result = result.slice(options.offset)
      }

      // Apply limit
      if (options.limit !== undefined) {
        result = result.slice(0, options.limit)
      }

      this.emit('file:list', { options, count: result.length })

      return result
    } catch (error) {
      this.emit('file:error', { error: (error as Error).message })
      throw error
    }
  }

  async exists(id: string): Promise<boolean> {
    // Check rate limit
    if (!this.checkRateLimit()) {
      throw new Error('Rate limit exceeded')
    }

    // Check cache
    const cached = this.getCached<boolean>(`exists:${id}`)
    if (cached !== undefined) {
      return cached
    }

    const exists = existsSync(this.filePath(id))
    this.setCached(`exists:${id}`, exists)
    return exists
  }

  async getETag(id: string): Promise<string | null> {
    const filePath = this.filePath(id)

    if (!existsSync(filePath)) {
      return null
    }

    // Use file modification time as simple ETag
    const stats = await stat(filePath)
    return stats.mtimeMs.toString()
  }

  async getVersions(id: string): Promise<StorageVersion[]> {
    // The filesystem adapter doesn't support versioning —
    // return the single current version
    const file = await this.read(id)

    if (!file) {
      return []
    }

    const etag = await this.getETag(id)

    try {
      const stats = await stat(this.filePath(id))

      return [{
        version: 'v1',
        etag: etag ?? this.generateETag(JSON.stringify(file)),
        createdAt: stats.birthtime,
        size: stats.size
      }]
    } catch {
      return [{
        version: 'v1',
        etag: etag ?? this.generateETag(JSON.stringify(file)),
        createdAt: new Date(),
        size: 0
      }]
    }
  }

  async healthCheck(): Promise<StorageHealth> {
    const start = Date.now()

    try {
      const stats = await stat(this.rootDir)

      if (!stats.isDirectory()) {
        return {
          healthy: false,
          latency: Date.now() - start,
          error: `Storage root is not a directory: ${this.rootDir}`
        }
      }

      const used = await this.usedBytes()

      // statfs reports real disk capacity where the platform supports it;
      // degrade to reporting used bytes only when it doesn't.
      let total = used
      try {
        const fsStats = await statfs(this.rootDir)
        total = fsStats.blocks * fsStats.bsize
      } catch {
        // statfs unavailable — keep total = used
      }

      return {
        healthy: true,
        latency: Date.now() - start,
        capacity: { used, total }
      }
    } catch (error) {
      return {
        healthy: false,
        latency: Date.now() - start,
        error: (error as Error).message
      }
    }
  }

  // ========================================================================
  // Helper Methods
  // ========================================================================

  /**
   * Resolve the storage path for a file ID
   */
  private filePath(id: string): string {
    return join(this.rootDir, `${id}.json`)
  }

  /**
   * Read all Idiomark files in the root directory (non-recursive).
   * Hidden files, temp files and non-JSON entries are skipped, as are
   * files that fail to parse. A missing root directory lists as empty.
   */
  private async readAll(): Promise<IdiomarkFile[]> {
    if (!existsSync(this.rootDir)) {
      return []
    }

    const entries = await readdir(this.rootDir, { withFileTypes: true })

    const files: IdiomarkFile[] = []

    for (const entry of entries) {
      // Skip hidden files, subdirectories and non-.json entries (incl. temp files)
      if (!entry.isFile() || entry.name.startsWith('.') || !entry.name.endsWith('.json')) continue

      const id = entry.name.replace(/\.json$/, '')

      try {
        const file = await this.read(id)
        if (file) {
          files.push(file)
        }
      } catch {
        // Skip files we can't read
        continue
      }
    }

    return files
  }

  /**
   * Sum the byte size of all stored .json files
   */
  private async usedBytes(): Promise<number> {
    if (!existsSync(this.rootDir)) {
      return 0
    }

    const entries = await readdir(this.rootDir, { withFileTypes: true })

    let total = 0

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue

      try {
        total += (await stat(join(this.rootDir, entry.name))).size
      } catch {
        // Skip files we can't stat
        continue
      }
    }

    return total
  }

  /**
   * Get sort function based on sort field
   */
  private getSortFunction(
    sortBy: ListOptions['sortBy'],
    sortOrder: ListOptions['sortOrder']
  ): (a: IdiomarkFile, b: IdiomarkFile) => number {
    // Default order is descending (most recent first)
    const direction = sortOrder === 'asc' ? 1 : -1

    switch (sortBy) {
      case 'name':
        return (a, b) => direction * a.id.localeCompare(b.id)
      case 'updated':
        return (a, b) => direction * (new Date(a.updated).getTime() - new Date(b.updated).getTime())
      case 'created':
      default:
        return (a, b) => direction * (new Date(a.created).getTime() - new Date(b.created).getTime())
    }
  }

  /**
   * Generate ETag from file content
   */
  private generateETag(content: string): string {
    return createHash('md5').update(content).digest('hex')
  }
}
