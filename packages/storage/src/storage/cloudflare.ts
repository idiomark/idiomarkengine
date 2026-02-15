/**
 * PCP Storage - Cloudflare R2 Adapter
 *
 * Cloudflare R2 storage adapter for PCP files (S3-compatible)
 */

import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3'

import type {
  StorageAdapter,
  StorageType,
  StorageOptions,
  StorageResult,
  PCPFile,
  StorageVersion,
  StorageHealth
} from '../types.js'
import { BaseAdapter, BaseAdapterConfig } from './base.js'

// ============================================================================
// R2 Configuration
// ============================================================================

/**
 * Cloudflare R2-specific configuration
 */
export interface R2AdapterConfig extends BaseAdapterConfig {
  /**
   * R2 credentials
   */
  credentials: {
    accountId: string
    accessKeyId: string
    secretAccessKey: string
  }

  /**
   * R2 bucket name
   */
  bucket: string

  /**
   * Key prefix for all PCP files
   */
  prefix?: string

  /**
   * R2 endpoint URL
   */
  endpoint?: string

  /**
   * Use ACL for uploaded objects
   */
  acl?: 'private' | 'public-read'
}

// ============================================================================
// R2 Adapter
// ============================================================================

/**
 * Cloudflare R2 storage adapter for PCP files
 */
export class R2Adapter extends BaseAdapter {
  readonly name = 'cloudflare' as const
  readonly type = 'cloudflare' as StorageType

  private readonly client: S3Client
  private readonly config: R2AdapterConfig
  private readonly bucket: string
  private readonly prefix: string

  constructor(config: R2AdapterConfig) {
    super(config)

    this.config = config
    this.bucket = config.bucket
    this.prefix = config.prefix || 'pcp/'

    // Initialize S3-compatible client for R2
    const endpoint = config.endpoint || 'https://r2.cloudflarestorage.com'

    const clientConfig: any = {
      region: 'auto',
      credentials: {
        accessKeyId: config.credentials.accountId, // R2 uses Account ID as access key
        secretAccessKey: config.credentials.secretAccessKey
      },
      endpoint
    }

    this.client = new S3Client(clientConfig)
  }

  // ========================================================================
  // Storage Operations
  // ========================================================================

  /**
   * Read a PCP file by ID
   */
  async read(id: string): Promise<PCPFile | null> {
    try {
      // Check cache first
      const cached = this.getCached<PCPFile>(id)
      if (cached) return cached

      const key = this.getKey(id)

      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key
      })

      const response = await this.retry(async () => {
        return await this.client.send(command)
      }, `r2:read:${id}`)

      const body = await response.Body?.transformToString()

      if (!body) {
        return null
      }

      const pcpFile = JSON.parse(body) as PCPFile

      // Cache the result
      this.setCached(id, pcpFile)

      this.emit('file:read', { id, size: body.length })

      return pcpFile
    } catch (error) {
      this.emit('file:read:error', { id, error })
      throw new Error(`Failed to read file ${id}: ${(error as Error).message}`)
    }
  }

  /**
   * Write/create a PCP file
   */
  async write(file: PCPFile, options?: StorageOptions): Promise<StorageResult> {
    try {
      const id = (file as any).id || this.generateFileId()

      const content = JSON.stringify(file, null, 2)
      const key = this.getKey(id)

      const putCommand = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: content,
        ContentType: 'application/json',
        Metadata: {
          'pcp-version': file.pcp || '1.0.0',
          'created-at': file.created || new Date().toISOString(),
          'updated-at': file.updated || new Date().toISOString()
        },
        ACL: this.config.acl || 'private'
      })

      // Apply retry logic
      const result = await this.retry(async () => {
        return await this.client.send(putCommand)
      }, `r2:write:${id}`)

      const eTag = result.result.ETag

      // Cache the result
      this.setCached(id, file)

      // Increment rate limit
      this.incrementRateLimit()

      this.emit('file:written', { id, size: content.length })

      return {
        id,
        etag: eTag,
        location: `${this.bucket}/${key}`,
        version: (file as any).version,
        created: new Date(),
        storageType: this.type
      }
    } catch (error) {
      this.emit('file:write:error', { id: file.id, error })
      throw new Error(`Failed to write file ${file.id}: ${(error as Error).message}`)
    }
  }

  /**
   * Delete a PCP file by ID
   */
  async delete(id: string): Promise<boolean> {
    try {
      const key = this.getKey(id)

      const deleteCommand = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key
      })

      await this.retry(async () => {
        return await this.client.send(deleteCommand)
      }, `r2:delete:${id}`)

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
   * List PCP files with optional filtering
   */
  async list(options?: { limit?: number; offset?: number; sort?: 'updated' | 'created' | 'name' }): Promise<PCPFile[]> {
    try {
      // Check cache first
      const cacheKey = `list:${JSON.stringify(options || {})}`
      const cached = this.getCached<PCPFile[]>(cacheKey)
      if (cached) return cached

      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: this.prefix,
        MaxKeys: options?.limit || 1000,
        StartAfter: options?.offset ? undefined : undefined
      })

      const result = await this.retry(async () => {
        return await this.client.send(listCommand)
      }, 'r2:list')

      const files: PCPFile[] = []

      for (const object of result.Contents || []) {
        try {
          // Get object content
          const getObject = new GetObjectCommand({
            Bucket: this.bucket,
            Key: object.Key
          })

          const objResult = await this.client.send(getObject)
          const body = await objResult.Body?.transformToString()

          if (body) {
            const pcpFile = JSON.parse(body) as PCPFile
            files.push(pcpFile)
          }
        } catch {
          // Skip invalid objects
          continue
        }
      }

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
      }

      // Cache the result
      this.setCached(cacheKey, files)

      this.emit('file:list', { count: files.length })

      return files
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
      const key = this.getKey(id)

      // Check cache first
      if (this.getCached(id)) return true

      const headCommand = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key
      })

      await this.client.send(headCommand)

      return true
    } catch {
      return false
    }
  }

  /**
   * Get ETag for cache validation
   */
  async getETag(id: string): Promise<string | null> {
    try {
      const key = this.getKey(id)

      const headCommand = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key
      })

      const response = await this.client.send(headCommand)

      return response.ETag || null
    } catch {
      return null
    }
  }

  /**
   * Get version history for a file
   */
  async getVersions(id: string): Promise<StorageVersion[]> {
    try {
      const key = this.getKey(id)

      // List object versions (R2 doesn't support versions, so we simulate)
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: key,
        MaxKeys: 100
      })

      const result = await this.client.send(listCommand)

      const versions: StorageVersion[] = []

      // R2 doesn't support versioning, return single "latest" version
      for (const object of result.Contents || []) {
        versions.push({
          versionId: 'latest',
          eTag: object.ETag || '',
          size: object.Size || 0,
          lastModified: object.LastModified || new Date(),
          isLatest: true
        })
      }

      return versions
    } catch (error) {
      this.emit('file:versions:error', { id, error })
      throw new Error(`Failed to get file versions: ${(error as Error).message}`)
    }
  }

  /**
   * Health check for R2 adapter
   */
  async healthCheck(): Promise<StorageHealth> {
    const start = Date.now()

    try {
      // Check if we can access the bucket
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: this.prefix,
        MaxKeys: 1
      })

      const result = await this.client.send(listCommand)
      const latency = Date.now() - start

      return {
        status: 'healthy',
        latency,
        region: 'auto',
        bucket: this.bucket,
        endpoint: this.config.endpoint || 'https://r2.cloudflarestorage.com'
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        error: (error as Error).message,
        region: 'auto',
        bucket: this.bucket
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
    return `pcp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  }

  /**
   * Get R2 key for a file ID
   */
  private getKey(id: string): string {
    // Remove 'pcp_' prefix if already present
    const cleanId = id.replace(/^pcp_/, '')
    return `${this.prefix}${cleanId}.json`
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a Cloudflare R2 storage adapter
 */
export function createR2Adapter(config: R2AdapterConfig): R2Adapter {
  return new R2Adapter(config)
}

/**
 * Create R2 adapter from environment variables
 */
export function createR2AdapterFromEnv(): R2Adapter {
  return new R2Adapter({
    credentials: {
      accountId: process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || '',
      accessKeyId: process.env.R2_ACCESS_KEY_ID || process.env.CLOUDFLARE_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || process.env.CLOUDFLARE_SECRET_ACCESS_KEY || ''
    },
    bucket: process.env.R2_BUCKET || 'pcp-files',
    prefix: process.env.R2_PREFIX || 'pcp/',
    endpoint: process.env.R2_ENDPOINT,
    retry: {
      maxAttempts: 3,
      baseDelay: 100,
      maxDelay: 10000
    },
    cache: {
      ttl: 60000, // 1 minute
      maxSize: 1000
    }
  })
}
