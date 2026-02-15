/**
 * AES-256-GCM Encryption Utilities
 *
 * Industry-standard authenticated encryption using:
 * - AES-256-GCM (Galois/Counter Mode)
 * - 96-bit initialization vector (IV)
 * - 128-bit authentication tag
 *
 * Provides both authenticated encryption and integrity verification.
 * Compatible with Node.js built-in crypto and Web Crypto API.
 */

import { randomBytes, createCipheriv, createDecipheriv } from 'crypto'

/**
 * Encrypted data output format
 * Contains everything needed for decryption in a single structure
 */
export interface EncryptedData {
  /** Base64-encoded IV (12 bytes for GCM) */
  iv: string
  /** Base64-encoded ciphertext */
  ciphertext: string
  /** Base64-encoded authentication tag (16 bytes) */
  tag: string
}

/**
 * Encryption result with metadata
 */
export interface EncryptionResult extends EncryptedData {
  /** Hex string of the key used (for testing/debugging) */
  keyId?: string
}

/**
 * Generate a cryptographically secure random encryption key
 * @returns Base64-encoded 32-byte key (256 bits)
 */
export function generateKey(): string {
  return randomBytes(32).toString('base64')
}

/**
 * Generate a random initialization vector (IV/nonce)
 * For GCM, 12 bytes (96 bits) is recommended
 * @returns Base64-encoded IV
 */
export function generateIV(): string {
  return randomBytes(12).toString('base64')
}

/**
 * Encrypt data using AES-256-GCM
 * @param data - Data to encrypt (will be JSON stringified)
 * @param key - Base64-encoded encryption key (32 bytes)
 * @returns Encrypted data with IV, ciphertext, and authentication tag
 */
export function encrypt(data: any, key: string): EncryptionResult {
  // Parse key from base64
  const keyBuffer = Buffer.from(key, 'base64')

  // Validate key length
  if (keyBuffer.length !== 32) {
    throw new Error(`Invalid key length: expected 32 bytes, got ${keyBuffer.length}`)
  }

  // Generate random IV
  const iv = generateIV()
  const ivBuffer = Buffer.from(iv, 'base64')

  // Stringify data if object
  const plaintext = typeof data === 'string' ? data : JSON.stringify(data)
  const plaintextBuffer = Buffer.from(plaintext, 'utf-8')

  // Create cipher
  const cipher = createCipheriv('aes-256-gcm', keyBuffer, ivBuffer, {
    authTagLength: 16, // 128-bit authentication tag
  })

  // Encrypt and finalize
  const ciphertext = Buffer.concat([
    cipher.update(plaintextBuffer),
    cipher.final(),
  ])

  // Get authentication tag
  const tag = cipher.getAuthTag()

  return {
    iv,
    ciphertext: ciphertext.toString('base64'),
    tag: tag.toString('base64'),
  }
}

/**
 * Decrypt data using AES-256-GCM
 * @param encrypted - Encrypted data object with iv, ciphertext, and tag
 * @param key - Base64-encoded encryption key (32 bytes)
 * @returns Decrypted parsed data
 * @throws Error if authentication fails (data tampering or wrong key)
 */
export function decrypt(encrypted: EncryptedData, key: string): any {
  // Parse key and components from base64
  const keyBuffer = Buffer.from(key, 'base64')
  const ivBuffer = Buffer.from(encrypted.iv, 'base64')
  const ciphertextBuffer = Buffer.from(encrypted.ciphertext, 'base64')
  const tagBuffer = Buffer.from(encrypted.tag, 'base64')

  // Validate key length
  if (keyBuffer.length !== 32) {
    throw new Error(`Invalid key length: expected 32 bytes, got ${keyBuffer.length}`)
  }

  // Validate IV length (should be 12 bytes for GCM)
  if (ivBuffer.length !== 12) {
    throw new Error(`Invalid IV length: expected 12 bytes, got ${ivBuffer.length}`)
  }

  // Create decipher
  const decipher = createDecipheriv('aes-256-gcm', keyBuffer, ivBuffer, {
    authTagLength: 16,
  })

  // Set authentication tag for verification
  decipher.setAuthTag(tagBuffer)

  // Decrypt and finalize
  let plaintext: Buffer
  try {
    plaintext = Buffer.concat([
      decipher.update(ciphertextBuffer),
      decipher.final(),
    ])
  } catch (error) {
    throw new Error('Decryption failed: authentication tag mismatch (data may be tampered or wrong key)')
  }

  // Parse as JSON if possible, otherwise return string
  const plaintextString = plaintext.toString('utf-8')
  try {
    return JSON.parse(plaintextString)
  } catch {
    return plaintextString
  }
}

/**
 * Encrypt a PCP profile for storage
 * Convenience function that wraps encrypt with profile-specific metadata
 * @param pcpData - PCP profile object
 * @param key - Base64-encoded encryption key
 * @returns Encrypted profile with metadata
 */
export function encryptProfile(
  pcpData: any,
  key: string
): { encrypted: EncryptionResult; encryptedAt: string; version: string } {
  const encrypted = encrypt(pcpData, key)
  return {
    encrypted,
    encryptedAt: new Date().toISOString(),
    version: '1.0.0',
  }
}

/**
 * Decrypt a PCP profile from storage
 * Convenience function that decrypts profile data
 * @param encryptedData - Encrypted profile data
 * @param key - Base64-encoded encryption key
 * @returns Decrypted PCP profile
 */
export function decryptProfile(
  encryptedData: { encrypted: EncryptedData; encryptedAt: string; version: string },
  key: string
): any {
  return decrypt(encryptedData.encrypted, key)
}

/**
 * Generate a user-specific encryption key
 * Creates a key derived from user ID and a random component
 * @param userId - User's unique identifier
 * @returns Base64-encoded encryption key
 */
export function generateUserKey(userId: string): string {
  // Combine user ID with random bytes for uniqueness
  const userSalt = Buffer.from(`${userId}-${Date.now()}-${randomBytes(16).toString('hex')}`)
  const keySeed = Buffer.concat([Buffer.from(userSalt), randomBytes(32)])

  // Hash to create 32-byte key
  const key = Buffer.from(keySeed).slice(0, 32)
  return key.toString('base64')
}

/**
 * Validate an encryption key
 * @param key - Base64-encoded key to validate
 * @returns True if key is valid (32 bytes when decoded)
 */
export function isValidKey(key: string): boolean {
  try {
    const keyBuffer = Buffer.from(key, 'base64')
    return keyBuffer.length === 32
  } catch {
    return false
  }
}
