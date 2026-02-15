/**
 * Tests for AES-256-GCM Encryption Utilities
 */

import { describe, it, expect, beforeAll } from 'vitest'
import {
  generateKey,
  generateIV,
  encrypt,
  decrypt,
  encryptProfile,
  decryptProfile,
  generateUserKey,
  isValidKey,
  type EncryptedData,
} from '../../utils/aes-gcm'

describe('AES-256-GCM Encryption Utilities', () => {
  describe('generateKey', () => {
    it('should generate a base64-encoded key', () => {
      const key = generateKey()
      expect(key).toBeTruthy()
      expect(typeof key).toBe('string')
    })

    it('should generate a different key each time', () => {
      const key1 = generateKey()
      const key2 = generateKey()
      expect(key1).not.toBe(key2)
    })

    it('should generate a valid 32-byte key when decoded', () => {
      const key = generateKey()
      const keyBuffer = Buffer.from(key, 'base64')
      expect(keyBuffer.length).toBe(32)
    })
  })

  describe('generateIV', () => {
    it('should generate a base64-encoded IV', () => {
      const iv = generateIV()
      expect(iv).toBeTruthy()
      expect(typeof iv).toBe('string')
    })

    it('should generate a different IV each time', () => {
      const iv1 = generateIV()
      const iv2 = generateIV()
      expect(iv1).not.toBe(iv2)
    })

    it('should generate a valid 12-byte IV when decoded', () => {
      const iv = generateIV()
      const ivBuffer = Buffer.from(iv, 'base64')
      expect(ivBuffer.length).toBe(12)
    })
  })

  describe('encrypt', () => {
    let key: string
    let testData: any

    beforeAll(() => {
      key = generateKey()
      testData = {
        message: 'Hello, World!',
        timestamp: Date.now(),
        nested: {
          value: 42,
          array: [1, 2, 3],
        },
      }
    })

    it('should encrypt data successfully', () => {
      const encrypted = encrypt(testData, key)
      expect(encrypted).toHaveProperty('iv')
      expect(encrypted).toHaveProperty('ciphertext')
      expect(encrypted).toHaveProperty('tag')
    })

    it('should generate different ciphertext for same data', () => {
      const encrypted1 = encrypt(testData, key)
      const encrypted2 = encrypt(testData, key)
      expect(encrypted1.ciphertext).not.toBe(encrypted2.ciphertext)
      expect(encrypted1.iv).not.toBe(encrypted2.iv)
    })

    it('should produce valid base64 outputs', () => {
      const encrypted = encrypt(testData, key)
      expect(() => Buffer.from(encrypted.iv, 'base64')).not.toThrow()
      expect(() => Buffer.from(encrypted.ciphertext, 'base64')).not.toThrow()
      expect(() => Buffer.from(encrypted.tag, 'base64')).not.toThrow()
    })

    it('should throw error for invalid key length', () => {
      const shortKey = Buffer.from('short').toString('base64')
      expect(() => encrypt(testData, shortKey)).toThrow('Invalid key length')
    })

    it('should encrypt string data', () => {
      const testData = 'Plain text message'
      const encrypted = encrypt(testData, key)
      expect(encrypted.ciphertext).toBeTruthy()
      expect(encrypted.tag).toBeTruthy()
    })
  })

  describe('decrypt', () => {
    let key: string
    let testData: any
    let encrypted: EncryptedData

    beforeAll(() => {
      key = generateKey()
      testData = {
        message: 'Hello, World!',
        timestamp: Date.now(),
        nested: {
          value: 42,
          array: [1, 2, 3],
        },
      }
      encrypted = encrypt(testData, key)
    })

    it('should decrypt data successfully', () => {
      const decrypted = decrypt(encrypted, key)
      expect(decrypted).toEqual(testData)
    })

    it('should decrypt to object when JSON was encrypted', () => {
      const decrypted = decrypt(encrypted, key)
      expect(typeof decrypted).toBe('object')
      expect(decrypted).toHaveProperty('message')
      expect(decrypted).toHaveProperty('nested')
    })

    it('should decrypt to string when string was encrypted', () => {
      const testString = 'Plain text message'
      const encryptedString = encrypt(testString, key)
      const decrypted = decrypt(encryptedString, key)
      expect(decrypted).toBe(testString)
    })

    it('should throw error for wrong key', () => {
      const wrongKey = generateKey()
      expect(() => decrypt(encrypted, wrongKey)).toThrow('Decryption failed')
    })

    it('should throw error for tampered ciphertext', () => {
      const tampered = {
        ...encrypted,
        ciphertext: Buffer.from(encrypted.ciphertext, 'base64')
          .slice(0, -10)
          .toString('base64'),
      }
      expect(() => decrypt(tampered, key)).toThrow('Decryption failed')
    })

    it('should throw error for tampered tag', () => {
      const tagBuffer = Buffer.from(encrypted.tag, 'base64')
      // Tamper with tag by flipping bits (keep same length)
      tagBuffer[0] = tagBuffer[0] ^ 0xff
      const tampered = {
        ...encrypted,
        tag: tagBuffer.toString('base64'),
      }
      expect(() => decrypt(tampered, key)).toThrow('Decryption failed')
    })

    it('should throw error for invalid key length', () => {
      const shortKey = Buffer.from('short').toString('base64')
      expect(() => decrypt(encrypted, shortKey)).toThrow('Invalid key length')
    })

    it('should throw error for invalid IV length', () => {
      const invalidEncrypted = {
        ...encrypted,
        iv: Buffer.from('short').toString('base64'),
      }
      expect(() => decrypt(invalidEncrypted, key)).toThrow('Invalid IV length')
    })
  })

  describe('encryptProfile and decryptProfile', () => {
    let key: string
    let pcpData: any

    beforeAll(() => {
      key = generateKey()
      pcpData = {
        pcp: '1.0.0',
        id: 'pcp_test123',
        personality: {
          voice: {
            tone: 'casual',
            formality: 0.3,
          },
          values: [{ name: 'privacy', sentiment: 'positive' }],
        },
      }
    })

    it('should encrypt profile with metadata', () => {
      const result = encryptProfile(pcpData, key)
      expect(result).toHaveProperty('encrypted')
      expect(result).toHaveProperty('encryptedAt')
      expect(result).toHaveProperty('version')
      expect(result.version).toBe('1.0.0')
      expect(result.encrypted).toHaveProperty('iv')
      expect(result.encrypted).toHaveProperty('ciphertext')
      expect(result.encrypted).toHaveProperty('tag')
    })

    it('should decrypt profile successfully', () => {
      const encrypted = encryptProfile(pcpData, key)
      const decrypted = decryptProfile(encrypted, key)
      expect(decrypted).toEqual(pcpData)
    })

    it('should include ISO timestamp', () => {
      const result = encryptProfile(pcpData, key)
      expect(result.encryptedAt).toBeTruthy()
      expect(() => new Date(result.encryptedAt).toISOString()).not.toThrow()
    })
  })

  describe('generateUserKey', () => {
    it('should generate unique key per user', () => {
      const key1 = generateUserKey('user1')
      const key2 = generateUserKey('user2')
      expect(key1).not.toBe(key2)
    })

    it('should generate different keys for same user at different times', () => {
      const userId = 'user123'
      const key1 = generateUserKey(userId)
      // Wait a bit to ensure different timestamp
      const start = Date.now()
      while (Date.now() - start < 10) {
        // Wait
      }
      const key2 = generateUserKey(userId)
      expect(key1).not.toBe(key2)
    })

    it('should generate valid 32-byte keys', () => {
      const key = generateUserKey('user1')
      const keyBuffer = Buffer.from(key, 'base64')
      expect(keyBuffer.length).toBe(32)
    })
  })

  describe('isValidKey', () => {
    it('should return true for valid 32-byte key', () => {
      const validKey = generateKey()
      expect(isValidKey(validKey)).toBe(true)
    })

    it('should return false for short key', () => {
      const shortKey = Buffer.from('too-short').toString('base64')
      expect(isValidKey(shortKey)).toBe(false)
    })

    it('should return false for invalid base64', () => {
      const invalidBase64 = 'not-valid-base64!!!'
      expect(isValidKey(invalidBase64)).toBe(false)
    })

    it('should return false for empty string', () => {
      expect(isValidKey('')).toBe(false)
    })
  })

  describe('round-trip encryption', () => {
    it('should handle complex nested objects', () => {
      const key = generateKey()
      const complex = {
        string: 'test',
        number: 42,
        boolean: true,
        null: null,
        array: [1, 'two', { three: 3 }],
        nested: {
          deep: {
            value: 'nesting',
          },
        },
        empty: {},
        emptyArray: [],
      }

      const encrypted = encrypt(complex, key)
      const decrypted = decrypt(encrypted, key)
      expect(decrypted).toEqual(complex)
    })

    it('should handle unicode strings', () => {
      const key = generateKey()
      const unicode = {
        message: 'Hello 世界 🌍',
        emoji: '🔐🔑🗝️',
        special: '‹‹‹››⁇',
      }

      const encrypted = encrypt(unicode, key)
      const decrypted = decrypt(encrypted, key)
      expect(decrypted).toEqual(unicode)
    })

    it('should handle large data', () => {
      const key = generateKey()
      const large = {
        data: 'x'.repeat(10000), // 10KB of data
        array: Array.from({ length: 1000 }, (_, i) => ({ index: i, value: `item-${i}` })),
      }

      const encrypted = encrypt(large, key)
      const decrypted = decrypt(encrypted, key)
      expect(decrypted).toEqual(large)
    })
  })
})
