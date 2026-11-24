/**
 * Idiomark Storage Package - Unit Tests
 *
 * Tests for storage adapters and utilities
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { S3Adapter } from '../storage/s3'
import { R2Adapter } from '../storage/cloudflare'
import { MemoryAdapter } from '../storage/memory'
import { EncryptionManager } from '../utils/encryption'
import { StorageValidator } from '../utils/validation'
import type { IdiomarkFile } from '../types'

// ============================================================================
// Test Data
// ============================================================================

const mockIdiomarkFile = {
  id: 'idiomark_test_123',
  idiomark: '1.0.0',
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
  metadata: {
    name: 'Test Personality',
    version: '1.0.0'
  },
  personality: {
    traits: {},
    responses: []
  }
} as unknown as IdiomarkFile

// ============================================================================
// Memory Adapter Tests
// ============================================================================

describe('MemoryAdapter', () => {
  let adapter: MemoryAdapter

  beforeEach(() => {
    adapter = new MemoryAdapter({ maxFiles: 100, maxSize: 1024 * 1024 })
  })

  afterEach(async () => {
    await adapter.clear()
  })

  describe('basic operations', () => {
    it('should write a file successfully', async () => {
      const result = await adapter.write(mockIdiomarkFile)

      // StorageResult contract (types.ts): { id, version, etag, createdAt, updatedAt }
      expect(result.id).toBe(mockIdiomarkFile.id)
    })

    it('should read a file successfully', async () => {
      await adapter.write(mockIdiomarkFile)
      const file = await adapter.read(mockIdiomarkFile.id)

      expect(file).not.toBeNull()
      expect(file?.id).toBe(mockIdiomarkFile.id)
    })

    it('should return null for non-existent file', async () => {
      const file = await adapter.read('non_existent')

      expect(file).toBeNull()
    })

    it('should delete a file successfully', async () => {
      await adapter.write(mockIdiomarkFile)
      const deleted = await adapter.delete(mockIdiomarkFile.id)

      expect(deleted).toBe(true)
      expect(await adapter.exists(mockIdiomarkFile.id)).toBe(false)
    })

    it('should check file existence', async () => {
      await adapter.write(mockIdiomarkFile)

      expect(await adapter.exists(mockIdiomarkFile.id)).toBe(true)
      expect(await adapter.exists('non_existent')).toBe(false)
    })
  })

  describe('list operations', () => {
    beforeEach(async () => {
      await adapter.write(mockIdiomarkFile)
      await adapter.write({ ...mockIdiomarkFile, id: 'idiomark_test_456' })
      await adapter.write({ ...mockIdiomarkFile, id: 'idiomark_test_789' })
    })

    it('should list all files', async () => {
      const files = await adapter.list()

      expect(files).toHaveLength(3)
    })

    it('should respect limit option', async () => {
      const files = await adapter.list({ limit: 2 })

      expect(files).toHaveLength(2)
    })

    it('should respect offset option', async () => {
      const files = await adapter.list({ offset: 1 })

      expect(files).toHaveLength(2)
    })
  })

  describe('limits', () => {
    // write() signals failure by rejecting (StorageResult has no success/error
    // fields; the filesystem reference adapter throws on failure too).
    it('should enforce maxFiles limit', async () => {
      const smallAdapter = new MemoryAdapter({ maxFiles: 2 })

      await smallAdapter.write(mockIdiomarkFile)
      await smallAdapter.write({ ...mockIdiomarkFile, id: 'idiomark_2' })

      await expect(
        smallAdapter.write({ ...mockIdiomarkFile, id: 'idiomark_3' })
      ).rejects.toThrow('Maximum file limit reached')
    })

    it('should enforce maxSize limit', async () => {
      const tinyAdapter = new MemoryAdapter({ maxSize: 100 })

      const largeFile = {
        ...mockIdiomarkFile,
        personality: {
          traits: { x: 'y'.repeat(200) }
        }
      } as unknown as IdiomarkFile

      await expect(tinyAdapter.write(largeFile)).rejects.toThrow('Maximum size limit reached')
    })
  })

  describe('health check', () => {
    it('should return healthy status', async () => {
      const health = await adapter.healthCheck()

      // StorageHealth contract (types.ts): { healthy, latency?, error?, capacity? }
      expect(health.healthy).toBe(true)
      expect(health.error).toBeUndefined()
    })
  })
})

// ============================================================================
// Encryption Manager Tests
// ============================================================================

describe('EncryptionManager', () => {
  let manager: EncryptionManager
  let testKeyId: string

  beforeEach(async () => {
    manager = new EncryptionManager()
    const key = await manager.generateKey()
    testKeyId = `test_key_${Date.now()}`
    await manager.importKey(testKeyId, key)
  })

  describe('key management', () => {
    it('should generate a new key', async () => {
      const key = await manager.generateKey()

      expect(key).toBeDefined()
      expect(key.kty).toBe('oct')
      expect(key.k).toBeDefined()
    })

    it('should import and export keys', async () => {
      const key = await manager.generateKey()
      const keyId = 'import_test'

      await manager.importKey(keyId, key)
      const exported = await manager.exportKey(keyId)

      expect(exported).toEqual(key)
    })

    it('should derive key from password', async () => {
      const password = 'test_password_123'
      const salt = crypto.getRandomValues(new Uint8Array(16))
      const keyId = 'derived_key'

      await manager.deriveKey(keyId, password, salt)

      const keyExists = await manager.hasKey(keyId)
      expect(keyExists).toBe(true)
    })
  })

  describe('encryption/decryption', () => {
    it('should encrypt and decrypt data', async () => {
      const plaintext = 'Sensitive personality data'

      const encrypted = await manager.encrypt(plaintext, testKeyId)
      const decrypted = await manager.decrypt(encrypted, testKeyId)

      expect(decrypted.success).toBe(true)
      expect(decrypted.data).toBe(plaintext)
    })

    it('should fail to decrypt with wrong key', async () => {
      const plaintext = 'Secret data'
      const wrongKeyId = 'wrong_key'

      const encrypted = await manager.encrypt(plaintext, testKeyId)
      const decrypted = await manager.decrypt(encrypted, wrongKeyId)

      expect(decrypted.success).toBe(false)
    })

    it('should produce different ciphertext for same plaintext', async () => {
      const plaintext = 'Same plaintext'

      const encrypted1 = await manager.encrypt(plaintext, testKeyId)
      const encrypted2 = await manager.encrypt(plaintext, testKeyId)

      expect(encrypted1.ciphertext).not.toBe(encrypted2.ciphertext)
    })
  })

  describe('file encryption', () => {
    it('should encrypt and decrypt Idiomark files', async () => {
      const encrypted = await manager.encryptFile(mockIdiomarkFile, testKeyId)

      expect(encrypted.encryptedData).toBeDefined()
      expect(encrypted.iv).toBeDefined()
      expect(encrypted.authTag).toBeDefined()

      const decrypted = await manager.decryptFile(encrypted, testKeyId)

      expect(decrypted.success).toBe(true)
      expect(decrypted.data?.id).toBe(mockIdiomarkFile.id)
    })

    it('should verify integrity on decrypt', async () => {
      const encrypted = await manager.encryptFile(mockIdiomarkFile, testKeyId)

      // Tamper with encrypted data
      encrypted.encryptedData = encrypted.encryptedData.slice(0, -1) + 'X'

      const decrypted = await manager.decryptFile(encrypted, testKeyId)

      expect(decrypted.success).toBe(false)
      expect(decrypted.error).toContain('Integrity check failed')
    })
  })
})

// ============================================================================
// Storage Validator Tests
// ============================================================================

describe('StorageValidator', () => {
  let validator: StorageValidator

  beforeEach(() => {
    validator = new StorageValidator()
  })

  describe('file ID validation', () => {
    it('should validate correct Idiomark file ID', () => {
      const result = validator.validateFileId('idiomark_test_user_123')

      expect(result.success).toBe(true)
      expect(result.data).toBe('idiomark_test_user_123')
    })

    it('should validate UUID file ID', () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'
      const result = validator.validateFileId(uuid)

      expect(result.success).toBe(true)
    })

    it('should reject invalid file ID', () => {
      const result = validator.validateFileId('invalid@id!')

      expect(result.success).toBe(false)
      expect(result.errors).toBeDefined()
    })

    it('should reject empty file ID', () => {
      const result = validator.validateFileId('')

      expect(result.success).toBe(false)
    })
  })

  describe('Idiomark file validation', () => {
    it('should validate correct Idiomark file', () => {
      const result = validator.validateIdiomarkFile(mockIdiomarkFile)

      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockIdiomarkFile)
    })

    it('should reject file without required fields', () => {
      const invalidFile = { id: 'test' } as any
      const result = validator.validateIdiomarkFile(invalidFile)

      expect(result.success).toBe(false)
      expect(result.errors?.length).toBeGreaterThan(0)
    })

    it('should reject invalid Idiomark version', () => {
      const invalidFile = { ...mockIdiomarkFile, idiomark: 'invalid' }
      const result = validator.validateIdiomarkFile(invalidFile)

      expect(result.success).toBe(false)
    })
  })

  describe('S3 configuration validation', () => {
    it('should validate correct S3 config', () => {
      const config = {
        credentials: {
          accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
          secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'
        },
        region: 'us-east-1',
        bucket: 'my-bucket'
      }

      const result = validator.validateS3Config(config)

      expect(result.success).toBe(true)
    })

    it('should reject invalid region', () => {
      const config = {
        credentials: {
          accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
          secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'
        },
        region: 'invalid-region'
      }

      const result = validator.validateS3Config(config)

      expect(result.success).toBe(false)
    })

    it('should reject invalid bucket name', () => {
      const config = {
        credentials: {
          accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
          secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'
        },
        bucket: 'Invalid_Bucket_Name'
      }

      const result = validator.validateS3Config(config)

      expect(result.success).toBe(false)
    })
  })

  describe('encryption configuration validation', () => {
    it('should validate correct encryption config', () => {
      const config = {
        algorithm: 'aes-256-gcm',
        keyIterations: 100000,
        authenticated: true
      }

      const result = validator.validateEncryptionConfig(config)

      expect(result.success).toBe(true)
    })

    it('should reject invalid algorithm', () => {
      const config = {
        algorithm: 'invalid-algo'
      }

      const result = validator.validateEncryptionConfig(config)

      expect(result.success).toBe(false)
    })

    it('should reject iterations out of range', () => {
      const config = {
        keyIterations: 1000 // Below minimum 10000
      }

      const result = validator.validateEncryptionConfig(config)

      expect(result.success).toBe(false)
    })
  })

  describe('storage options validation', () => {
    it('should validate correct options', () => {
      const options = {
        limit: 50,
        offset: 0,
        sort: 'updated'
      }

      const result = validator.validateOptions(options)

      expect(result.success).toBe(true)
    })

    it('should reject negative limit', () => {
      const options = {
        limit: -1
      }

      const result = validator.validateOptions(options)

      expect(result.success).toBe(false)
    })

    it('should reject limit above maximum', () => {
      const options = {
        limit: 2000 // Above max 1000
      }

      const result = validator.validateOptions(options)

      expect(result.success).toBe(false)
    })
  })
})

// ============================================================================
// Mock S3/R2 Tests (with mocked clients)
// ============================================================================

describe('S3Adapter (mocked)', () => {
  it('should be constructable with config', () => {
    const config = {
      credentials: {
        accessKeyId: 'test',
        secretAccessKey: 'test'
      },
      region: 'us-east-1',
      bucket: 'test-bucket'
    }

    const adapter = new S3Adapter(config)

    expect(adapter.name).toBe('s3')
    expect(adapter.type).toBe('s3')
  })
})

describe('R2Adapter (mocked)', () => {
  it('should be constructable with config', () => {
    const config = {
      credentials: {
        accountId: 'test-account',
        accessKeyId: 'test',
        secretAccessKey: 'test'
      },
      bucket: 'test-bucket'
    }

    const adapter = new R2Adapter(config)

    expect(adapter.name).toBe('cloudflare')
    expect(adapter.type).toBe('cloudflare')
  })
})
