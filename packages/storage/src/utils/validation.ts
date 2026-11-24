/**
 * Idiomark Storage - Validation Utilities
 *
 * Validation schemas and utilities for Idiomark storage
 */

import { z } from 'zod'

// ============================================================================
// Validation Schemas
// ============================================================================

/**
 * Storage options validation
 */
export const StorageOptionsSchema = z.object({
  limit: z.number().int().nonnegative().max(1000).optional(),
  offset: z.number().int().nonnegative().optional(),
  sort: z.enum(['updated', 'created', 'name']).optional(),
  filter: z.object({
    field: z.string(),
    operator: z.enum(['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'contains', 'startsWith']),
    value: z.union([z.string(), z.number(), z.boolean()])
  }).optional()
}).strict()

/**
 * Idiomark file ID validation
 */
export const FileIdSchema = z.string()
  .min(1)
  .max(256)
  .regex(/^idiomark_[a-zA-Z0-9_]+$/)
  .or(z.string().uuid())

/**
 * Idiomark file content validation
 */
export const IdiomarkFileSchema = z.object({
  idiomark: z.string().regex(/^\d+\.\d+\.\d+$/),
  id: z.string().min(1).max(256),
  created: z.string().datetime(),
  updated: z.string().datetime(),
  metadata: z.record(z.string(), z.any()).optional(),
  personality: z.record(z.string(), z.any()).optional(),
  signature: z.string().optional()
}).strict()

/**
 * Encryption configuration validation
 */
export const EncryptionConfigSchema = z.object({
  algorithm: z.enum(['aes-256-gcm', 'aes-256-cbc', 'chacha20-poly1305']).optional(),
  keyIterations: z.number().int().min(10000).max(1000000).optional(),
  authenticated: z.boolean().optional()
}).strict()

/**
 * S3 configuration validation
 */
export const S3ConfigSchema = z.object({
  credentials: z.object({
    accessKeyId: z.string().min(16).max(128),
    secretAccessKey: z.string().min(16).max(128),
    sessionToken: z.string().optional()
  }),
  region: z.enum([
    'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
    'eu-west-1', 'eu-west-2', 'eu-west-3', 'eu-south-1', 'eu-south-2',
    'eu-central-1', 'eu-central-2', 'eu-north-1', 'eu-north-2',
    'ap-south-1', 'ap-northeast-1', 'ap-northeast-2', 'ap-northeast-3',
    'ap-southeast-1', 'ap-southeast-2', 'ap-southeast-3',
    'ap-east-1', 'ap-east-2', 'ap-south-1', 'ap-south-2',
    'ca-central-1', 'ca-west-1', 'ca-west-2',
    'sa-east-1', 'sa-east-2', 'sa-east-3',
    'me-south-1', 'me-south-2',
    'af-south-1'
  ]).optional(),
  bucket: z.string().min(3).max(63).regex(/^[a-z0-9.-]+$/).optional(),
  prefix: z.string().min(1).max(1024).regex(/^[a-z0-9/_-]+$/).optional(),
  endpoint: z.string().url().optional(),
  forcePathStyle: z.boolean().optional(),
  acl: z.enum(['private', 'public-read', 'public-read-write', 'authenticated-read', 'aws-exec-read', 'bucket-owner-read', 'bucket-owner-full-control']).optional()
}).strict()

/**
 * R2 configuration validation
 */
export const R2ConfigSchema = z.object({
  credentials: z.object({
    accountId: z.string().min(1).max(64),
    accessKeyId: z.string().regex(/^[0-9a-fA-F]+$/).length(32).optional(),
    secretAccessKey: z.string().min(32).max(64)
  }),
  bucket: z.string().min(3).max(63).regex(/^[a-z0-9.-]+$/).optional(),
  prefix: z.string().min(1).max(1024).regex(/^[a-z0-9/_-]+$/).optional(),
  endpoint: z.string().url().optional(),
  acl: z.enum(['private', 'public-read']).optional()
}).strict()

/**
 * Memory configuration validation
 */
export const MemoryConfigSchema = z.object({
  maxFiles: z.number().int().nonnegative().max(10000).optional(),
  maxSize: z.number().int().nonnegative().max(10 * 1024 * 1024 * 1024).optional(),
  persist: z.boolean().optional(),
  storageKey: z.string().min(1).max(64).optional()
}).strict()

// ============================================================================
// Validation Result Types
// ============================================================================

/**
 * Validation result
 */
export interface ValidationResult<T = z.infer<typeof IdiomarkFileSchema>> {
  success: boolean
  data?: T
  errors?: ValidationError[]
}

/**
 * Validation error
 */
export interface ValidationError {
  field: string
  message: string
  code: string
}

// ============================================================================
// Validator Class
// ============================================================================

/**
 * Storage validator
 */
export class StorageValidator {
  /**
   * Validate storage options
   */
  validateOptions(options: unknown): ValidationResult<z.infer<typeof StorageOptionsSchema>> {
    try {
      const valid = StorageOptionsSchema.parse(options)

      return {
        success: true,
        data: valid
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'options',
          message: (error as z.ZodError).message || 'Invalid options',
          code: 'INVALID_OPTIONS'
        }]
      }
    }
  }

  /**
   * Validate file ID
   */
  validateFileId(id: unknown): ValidationResult<string> {
    try {
      const valid = FileIdSchema.parse(id)

      return {
        success: true,
        data: valid
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'id',
          message: (error as z.ZodError).message || 'Invalid file ID',
          code: 'INVALID_FILE_ID'
        }]
      }
    }
  }

  /**
   * Validate Idiomark file content
   */
  validateIdiomarkFile(file: unknown): ValidationResult<z.infer<typeof IdiomarkFileSchema>> {
    try {
      const valid = IdiomarkFileSchema.parse(file)

      return {
        success: true,
        data: valid
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'file',
          message: (error as z.ZodError).message || 'Invalid Idiomark file',
          code: 'INVALID_IDIOMARK_FILE'
        }]
      }
    }
  }

  /**
   * Validate encryption configuration
   */
  validateEncryptionConfig(config: unknown): ValidationResult<z.infer<typeof EncryptionConfigSchema>> {
    try {
      const valid = EncryptionConfigSchema.parse(config)

      return {
        success: true,
        data: valid
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'encryption',
          message: (error as z.ZodError).message || 'Invalid encryption configuration',
          code: 'INVALID_ENCRYPTION_CONFIG'
        }]
      }
    }
  }

  /**
   * Validate S3 configuration
   */
  validateS3Config(config: unknown): ValidationResult<z.infer<typeof S3ConfigSchema>> {
    try {
      const valid = S3ConfigSchema.parse(config)

      return {
        success: true,
        data: valid
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 's3',
          message: (error as z.ZodError).message || 'Invalid S3 configuration',
          code: 'INVALID_S3_CONFIG'
        }]
      }
    }
  }

  /**
   * Validate R2 configuration
   */
  validateR2Config(config: unknown): ValidationResult<z.infer<typeof R2ConfigSchema>> {
    try {
      const valid = R2ConfigSchema.parse(config)

      return {
        success: true,
        data: valid
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'r2',
          message: (error as z.ZodError).message || 'Invalid R2 configuration',
          code: 'INVALID_R2_CONFIG'
        }]
      }
    }
  }

  /**
   * Validate memory configuration
   */
  validateMemoryConfig(config: unknown): ValidationResult<z.infer<typeof MemoryConfigSchema>> {
    try {
      const valid = MemoryConfigSchema.parse(config)

      return {
        success: true,
        data: valid
      }
    } catch (error) {
      return {
        success: false,
        errors: [{
          field: 'memory',
          message: (error as z.ZodError).message || 'Invalid memory configuration',
          code: 'INVALID_MEMORY_CONFIG'
        }]
      }
    }
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a storage validator
 */
export function createStorageValidator(): StorageValidator {
  return new StorageValidator()
}
