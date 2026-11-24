/**
 * Idiomark Storage - Encryption Utilities
 *
 * Client-side encryption for Idiomark files backed by the Web Crypto API.
 *
 * Key material is managed under caller-chosen key IDs and exchanged as
 * JWK (JSON Web Key), so keys can be persisted and re-imported.
 * Data is encrypted with authenticated ciphers; the GCM authentication
 * tag is carried alongside the ciphertext and verified on decryption.
 */

// ============================================================================
// Encryption Types
// ============================================================================

/**
 * Encryption algorithm type
 */
export type EncryptionAlgorithm = 'aes-256-gcm' | 'aes-256-cbc' | 'chacha20-poly1305'

/**
 * Key format
 */
export type KeyFormat = 'raw' | 'jwk' | 'base64'

/**
 * Encryption configuration
 */
export interface EncryptionConfig {
  /**
   * Encryption algorithm
   */
  algorithm?: EncryptionAlgorithm

  /**
   * Key derivation iterations
   */
  keyIterations?: number

  /**
   * Use authenticated encryption
   */
  authenticated?: boolean
}

/**
 * Encrypted payload for a string of data.
 *
 * For AES-GCM the authentication tag is stored separately from the
 * ciphertext; both are required to decrypt.
 */
export interface EncryptedPayload {
  /**
   * Base64-encoded ciphertext (GCM tag excluded)
   */
  ciphertext: string

  /**
   * Base64-encoded initialization vector
   */
  iv: string

  /**
   * Base64-encoded authentication tag (AES-GCM only)
   */
  authTag?: string
}

/**
 * Encrypted payload for a Idiomark file (JSON-serialized before encryption)
 */
export interface EncryptedFilePayload {
  /**
   * Base64-encoded ciphertext (GCM tag excluded)
   */
  encryptedData: string

  /**
   * Base64-encoded initialization vector
   */
  iv: string

  /**
   * Base64-encoded authentication tag (AES-GCM only)
   */
  authTag?: string
}

/**
 * Result of decrypting a string payload.
 *
 * Decryption never throws: failures (missing key, tampered data) are
 * reported through `success: false` with an `error` message.
 */
export interface DecryptResult {
  /**
   * Whether decryption succeeded
   */
  success: boolean

  /**
   * Decrypted plaintext (on success)
   */
  data?: string

  /**
   * Error message (on failure)
   */
  error?: string
}

/**
 * Result of decrypting an encrypted Idiomark file
 */
export interface FileDecryptResult<T = Record<string, unknown>> {
  /**
   * Whether decryption and integrity verification succeeded
   */
  success: boolean

  /**
   * Decrypted Idiomark file (on success)
   */
  data?: T

  /**
   * Error message (on failure)
   */
  error?: string
}

// ============================================================================
// Encryption Manager
// ============================================================================

/**
 * Client-side encryption manager for Idiomark files
 */
export class EncryptionManager {
  private readonly config: EncryptionConfig
  private readonly keys = new Map<string, CryptoKey>()

  constructor(config: EncryptionConfig = {}) {
    this.config = config
  }

  // ========================================================================
  // Algorithm Resolution
  // ========================================================================

  /**
   * Map the configured algorithm name to the Web Crypto algorithm name.
   *
   * Web Crypto algorithm identifiers are 'AES-GCM'/'AES-CBC' — the
   * config-level names ('aes-256-gcm', ...) are not valid Web Crypto
   * algorithm names and would throw NotSupportedError at runtime.
   */
  private resolveAlgorithm(): 'AES-GCM' | 'AES-CBC' {
    switch (this.config.algorithm) {
      case undefined:
      case 'aes-256-gcm':
        return 'AES-GCM'
      case 'aes-256-cbc':
        return 'AES-CBC'
      default:
        throw new Error(
          `Algorithm "${this.config.algorithm}" is not supported by the Web Crypto API in this runtime`
        )
    }
  }

  // ========================================================================
  // Key Management
  // ========================================================================

  /**
   * Generate a new encryption key, returned in JWK format so it can be
   * stored and re-imported with {@link importKey}.
   */
  async generateKey(): Promise<JsonWebKey> {
    const algorithm = this.resolveAlgorithm()

    const key = await crypto.subtle.generateKey(
      { name: algorithm, length: 256 },
      true,
      ['encrypt', 'decrypt']
    ) as CryptoKey // AES algorithms always produce a CryptoKey, never a key pair

    return await crypto.subtle.exportKey('jwk', key)
  }

  /**
   * Import a key from JWK format under a caller-chosen key ID
   */
  async importKey(keyId: string, jwk: JsonWebKey): Promise<void> {
    const algorithm = this.resolveAlgorithm()

    const key = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: algorithm },
      true,
      ['encrypt', 'decrypt']
    )

    this.keys.set(keyId, key)
  }

  /**
   * Export the key stored under a key ID to JWK format
   */
  async exportKey(keyId: string): Promise<JsonWebKey> {
    const key = this.keys.get(keyId)

    if (!key) {
      throw new Error(`Key ${keyId} not found`)
    }

    return await crypto.subtle.exportKey('jwk', key)
  }

  /**
   * Check whether a key exists under the given key ID
   */
  hasKey(keyId: string): boolean {
    return this.keys.has(keyId)
  }

  /**
   * Delete a key
   */
  deleteKey(keyId: string): void {
    this.keys.delete(keyId)
  }

  /**
   * Derive a key from a password (PBKDF2 -> SHA-256) and store it under
   * a caller-chosen key ID
   */
  async deriveKey(
    keyId: string,
    password: string,
    salt: Uint8Array | string,
    iterations?: number
  ): Promise<void> {
    const algorithm = this.resolveAlgorithm()
    const encoder = new TextEncoder()

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new Uint8Array(encoder.encode(password)),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    )

    const saltBytes = typeof salt === 'string'
      ? new Uint8Array(encoder.encode(salt))
      : new Uint8Array(salt)

    const derived = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: iterations ?? this.config.keyIterations ?? 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      256
    )

    const key = await crypto.subtle.importKey(
      'raw',
      derived,
      { name: algorithm },
      true,
      ['encrypt', 'decrypt']
    )

    this.keys.set(keyId, key)
  }

  // ========================================================================
  // Encryption Operations
  // ========================================================================

  /**
   * Encrypt a string with the key stored under a key ID
   */
  async encrypt(data: string, keyId: string): Promise<EncryptedPayload> {
    const key = this.keys.get(keyId)

    if (!key) {
      throw new Error(`Key ${keyId} not found`)
    }

    const algorithm = this.resolveAlgorithm()
    const ivLength = algorithm === 'AES-GCM' ? 12 : 16
    const iv = crypto.getRandomValues(new Uint8Array(ivLength))
    const dataBytes = new Uint8Array(new TextEncoder().encode(data))

    const encrypted = await crypto.subtle.encrypt(
      { name: algorithm, iv },
      key,
      dataBytes
    )

    const combined = new Uint8Array(encrypted)

    if (algorithm === 'AES-GCM') {
      // Web Crypto appends the 128-bit GCM authentication tag to the
      // ciphertext — split it out so both parts round-trip explicitly.
      const tagLength = 16
      const ciphertextBytes = combined.slice(0, combined.length - tagLength)
      const tagBytes = combined.slice(combined.length - tagLength)

      return {
        ciphertext: this.uint8ArrayToBase64(ciphertextBytes),
        iv: this.uint8ArrayToBase64(iv),
        authTag: this.uint8ArrayToBase64(tagBytes)
      }
    }

    return {
      ciphertext: this.uint8ArrayToBase64(combined),
      iv: this.uint8ArrayToBase64(iv)
    }
  }

  /**
   * Decrypt a payload produced by {@link encrypt}.
   *
   * Never throws: a missing key, tampered data, or an invalid payload is
   * reported as `{ success: false, error }`.
   */
  async decrypt(payload: EncryptedPayload, keyId: string): Promise<DecryptResult> {
    try {
      const key = this.keys.get(keyId)

      if (!key) {
        return { success: false, error: `Key ${keyId} not found` }
      }

      const algorithm = this.resolveAlgorithm()
      const iv = new Uint8Array(this.base64ToUint8Array(payload.iv))
      let combined: Uint8Array<ArrayBuffer>

      if (algorithm === 'AES-GCM') {
        const ciphertextBytes = this.base64ToUint8Array(payload.ciphertext)
        const tagBytes = payload.authTag
          ? this.base64ToUint8Array(payload.authTag)
          : new Uint8Array(0)

        combined = new Uint8Array(ciphertextBytes.length + tagBytes.length)
        combined.set(ciphertextBytes, 0)
        combined.set(tagBytes, ciphertextBytes.length)
      } else {
        combined = new Uint8Array(this.base64ToUint8Array(payload.ciphertext))
      }

      const decrypted = await crypto.subtle.decrypt(
        { name: algorithm, iv },
        key,
        combined
      )

      const data = new TextDecoder().decode(decrypted)

      return { success: true, data }
    } catch (error) {
      return {
        success: false,
        error: `Decryption failed: ${(error as Error).message}`
      }
    }
  }

  /**
   * Encrypt a Idiomark file (JSON-serialized, pretty-printed)
   */
  async encryptFile(
    fileContent: unknown,
    keyId: string
  ): Promise<EncryptedFilePayload> {
    const jsonString = JSON.stringify(fileContent, null, 2)

    const payload = await this.encrypt(jsonString, keyId)

    return {
      encryptedData: payload.ciphertext,
      iv: payload.iv,
      authTag: payload.authTag
    }
  }

  /**
   * Decrypt a Idiomark file encrypted with {@link encryptFile}.
   *
   * GCM authentication verifies the ciphertext before it is parsed, so a
   * tampered payload fails with an integrity error rather than yielding
   * attacker-modified plaintext.
   */
  async decryptFile<T = Record<string, unknown>>(
    payload: EncryptedFilePayload,
    keyId: string
  ): Promise<FileDecryptResult<T>> {
    const result = await this.decrypt(
      {
        ciphertext: payload.encryptedData,
        iv: payload.iv,
        authTag: payload.authTag
      },
      keyId
    )

    if (!result.success || result.data === undefined) {
      return {
        success: false,
        error: `Integrity check failed: ${result.error || 'unknown error'}`
      }
    }

    try {
      const data = JSON.parse(result.data) as T

      return { success: true, data }
    } catch (error) {
      return {
        success: false,
        error: `Integrity check failed: plaintext is not valid JSON (${(error as Error).message})`
      }
    }
  }

  // ========================================================================
  // Hash Operations
  // ========================================================================

  /**
   * Generate SHA-256 hash, base64-encoded
   */
  async hash(data: Uint8Array | ArrayBuffer): Promise<string> {
    const hashBuffer = await crypto.subtle.digest('SHA-256', new Uint8Array(data))

    return this.uint8ArrayToBase64(new Uint8Array(hashBuffer))
  }

  /**
   * Compare two hashes
   */
  compareHashes(hash1: string, hash2: string): boolean {
    return hash1 === hash2
  }

  // ========================================================================
  // Utility Functions
  // ========================================================================

  /**
   * Generate a random base64-encoded 256-bit key
   */
  generateRandomKey(): string {
    const array = crypto.getRandomValues(new Uint8Array(32))

    return this.uint8ArrayToBase64(array)
  }

  /**
   * Convert bytes to base64
   */
  private uint8ArrayToBase64(bytes: Uint8Array): string {
    let binary = ''

    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i])
    }

    return btoa(binary)
  }

  /**
   * Convert base64 to bytes
   */
  private base64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }

    return bytes
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create an encryption manager
 */
export function createEncryptionManager(config?: EncryptionConfig): EncryptionManager {
  return new EncryptionManager(config)
}

/**
 * Create encryption manager with default configuration
 */
export function createDefaultEncryption(): EncryptionManager {
  return new EncryptionManager({
    algorithm: 'aes-256-gcm',
    authenticated: true
  })
}

/**
 * Generate encryption metadata from file
 */
export async function addEncryptionMetadata(
  fileContent: unknown,
  manager: EncryptionManager,
  keyId: string
): Promise<{ content: string; metadata: Record<string, unknown> }> {
  const encrypted = await manager.encryptFile(fileContent, keyId)

  return {
    content: encrypted.encryptedData,
    metadata: {
      encryption: {
        keyId,
        iv: encrypted.iv,
        authTag: encrypted.authTag
      }
    }
  }
}
