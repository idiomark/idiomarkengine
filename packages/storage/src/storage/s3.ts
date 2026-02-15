/**
 * PCP Storage - S3 Adapter
 *
 * AWS S3 storage adapter for PCP files
 */

import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'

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
// S3 Configuration
// ============================================================================

/**
 * S3-specific configuration
 */
export interface S3AdapterConfig extends BaseAdapterConfig {
  /**
   * AWS credentials
   */
  credentials: {
    accessKeyId: string
    secretAccessKey: string
    sessionToken?: string
  }

  /**
   * S3 region
   */
  region?: string

  /**
   * S3 bucket name
   */
  bucket: string

  /**
   * Key prefix for all PCP files
   */
  prefix?: string

  /**
   * Custom endpoint (for S3-compatible services)
   */
  endpoint?: string

  /**
   * Force path style (virtual-hosted-style vs path-style)
   */
  forcePathStyle?: boolean

  /**
   * Use ACL for uploaded objects
   */
  acl?: 'private' | 'public-read' | 'public-read-write' | 'authenticated-read' | 'aws-exec-read' | 'bucket-owner-read' | 'bucket-owner-full-control'
}

// ============================================================================
// S3 Adapter
// ============================================================================

/**
 * AWS S3 storage adapter for PCP files
 */
export class S3Adapter extends BaseAdapter {
  readonly name = 's3' as const
  readonly type = 's3' as StorageType

  private readonly client: S3Client
  private readonly config: S3AdapterConfig
  private readonly bucket: string
  private readonly prefix: string

  constructor(config: S3AdapterConfig) {
    super(config)

    this.config = config
    this.bucket = config.bucket
    this.prefix = config.prefix || 'pcp/'

    // Initialize S3 client
    const clientConfig: any = {
      region: config.region || 'us-east-1',
      credentials: {
        accessKeyId: config.credentials.accessKeyId,
        secretAccessKey: config.credentials.secretAccessKey,
        sessionToken: config.credentials.sessionToken
      }
    }

    if (config.endpoint) {
      clientConfig.endpoint = config.endpoint
    }

    if (config.forcePathStyle) {
      clientConfig.forcePathStyle = config.forcePathStyle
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

      const response = await this.client.send(command)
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
      }, `s3:write:${id}`)

      const eTag = result.result.ETag

      // Cache the result
      this.setCached(id, file)

      // Increment rate limit
      this.incrementRateLimit()

      this.emit('file:written', { id, size: content.length })

      return {
        id,
        etag: eTag,
        location: result.result.$metadata?.['http-headers']?.['x-amz-location'] || `s3://${this.bucket}/${key}`,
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
      }, `s3:delete:${id}`)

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
      }, 's3:list')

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

      // List object versions
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: key,
        MaxKeys: 100
      })

      const result = await this.client.send(listCommand)

      const versions: StorageVersion[] = []

      for (const object of result.Versions || []) {
        versions.push({
          versionId: object.VersionId || 'latest',
          eTag: object.ETag || '',
          size: object.Size || 0,
          lastModified: object.LastModified || new Date(),
          isLatest: object.IsLatest || false
        })
      }

      return versions
    } catch (error) {
      this.emit('file:versions:error', { id, error })
      throw new Error(`Failed to get file versions: ${(error as Error).message}`)
    }
  }

  /**
   * Health check for S3 adapter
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
        region: this.config.region || 'us-east-1',
        bucket: this.bucket,
        endpoint: this.config.endpoint || 'https://s3.amazonaws.com'
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        error: (error as Error).message,
        region: this.config.region || 'us-east-1',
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
   * Get S3 key for a file ID
   */
  private getKey(id: string): string {
    // Remove 'pcp_' prefix if already present
    const cleanId = id.replace(/^pcp_/, '')
    return `${this.prefix}${cleanId}.json`
  }

  /**
   * Extract file ID from S3 key
   */
  private extractId(key: string): string {
    const cleanKey = key.replace(this.prefix, '').replace('.json', '')
    return cleanKey.startsWith('pcp_') ? cleanKey : `pcp_${cleanKey}`
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create an S3 storage adapter
 */
export function createS3Adapter(config: S3AdapterConfig): S3Adapter {
  return new S3Adapter(config)
}

/**
 * Create S3 adapter from environment variables
 */
export function createS3AdapterFromEnv(): S3Adapter {
  return new S3Adapter({
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      sessionToken: process.env.AWS_SESSION_TOKEN
    },
    bucket: process.env.S3_BUCKET || 'pcp-files',
    prefix: process.env.S3_PREFIX || 'pcp/',
    region: process.env.S3_REGION || 'us-east-1',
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
