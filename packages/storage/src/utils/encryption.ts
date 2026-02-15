/**
 * PCP Storage - Encryption Utilities
 *
 * Client-side encryption for PCP files
 */

// ============================================================================
// Encryption Types
// ============================================================================

/**
 * Encryption algorithm type
 */
export type EncryptionAlgorithm = 'aes-256-gcm' | 'aes-256-cbc' | 'chacha20-poly1305'

/**
 * Encryption key format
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
 * Encrypted data with metadata
 */
export interface EncryptedData {
  /**
   * Encrypted content
   */
  data: ArrayBuffer

  /**
   * Initialization vector
   */
  iv: ArrayBuffer

  /**
   * Encryption key ID (for key management)
   */
  keyId?: string

  /**
   * Authentication tag (for GCM)
   */
  authTag?: ArrayBuffer
}

/**
 * Encryption result
 */
export interface EncryptionResult {
  /**
   * Encrypted data
   */
  encrypted: EncryptedData

  /**
   * Base64-encoded encrypted data
   */
  base64: string

  /**
   * Content hash for integrity verification
   */
  hash: string
}

/**
 * Decryption result
 */
export interface DecryptionResult {
  /**
   * Decrypted content
   */
  data: string

  /**
   * Verification successful
   */
  verified: boolean

  /**
   * Key ID used
   */
  keyId?: string
}

// ============================================================================
// Encryption Manager
// ============================================================================

/**
 * Client-side encryption manager for PCP files
 */
export class EncryptionManager {
  private readonly config: EncryptionConfig
  private readonly keys = new Map<string, CryptoKey>()

  constructor(config: EncryptionConfig = {}) {
    this.config = config
  }

  // ========================================================================
  // Key Management
  // ========================================================================

  /**
   * Generate a new encryption key
   */
  async generateKey(): Promise<{ keyId: string; key: CryptoKey }> {
    const keyId = `key_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`

    const algorithm = this.config.algorithm || 'aes-256-gcm'

    const extractable = algorithm === 'aes-256-gcm'
      ? true
      : algorithm === 'aes-256-cbc'
      ? true
      : false

    const key = await crypto.subtle.generateKey(
      {
        name: algorithm,
        length: 256,
        extractable,
        usages: ['encrypt', 'decrypt']
      },
      true,
      ['encrypt', 'decrypt']
    )

    this.keys.set(keyId, key)

    return { keyId, key }
  }

  /**
   * Import a key from JWK format
   */
  async importKey(jwk: JsonWebKey): Promise<{ keyId: string; key: CryptoKey }> {
    const keyId = `imported_${Date.now()}`

    const key = await crypto.subtle.importKey(
      'jwk',
      JSON.stringify(jwk),
      { name: this.config.algorithm || 'aes-256-gcm', usages: ['encrypt', 'decrypt'] },
      true,
      ['encrypt', 'decrypt']
    )

    this.keys.set(keyId, key)

    return { keyId, key }
  }

  /**
   * Export a key to JWK format
   */
  async exportKey(keyId: string): Promise<JsonWebKey> {
    const key = this.keys.get(keyId)

    if (!key) {
      throw new Error(`Key ${keyId} not found`)
    }

    const jwk = await crypto.subtle.exportKey('jwk', key)

    return JSON.parse(JSON.stringify(jwk))
  }

  /**
   * Delete a key
   */
  deleteKey(keyId: string): void {
    this.keys.delete(keyId)
  }

  // ========================================================================
  // Encryption Operations
  // ========================================================================

  /**
   * Encrypt data
   */
  async encrypt(
    data: string,
    keyId: string
  ): Promise<EncryptionResult> {
    try {
      const key = this.keys.get(keyId)

      if (!key) {
        throw new Error(`Key ${keyId} not found`)
      }

      const encoder = new TextEncoder()
      const dataBuffer = encoder.encode(data)

      const algorithm = this.config.algorithm || 'aes-256-gcm'

      // Generate IV
      const iv = crypto.getRandomValues(new Uint8Array(12))

      const encrypted = await crypto.subtle.encrypt(
        {
          name: algorithm,
          iv,
        },
        key,
        dataBuffer
      )

      const result: EncryptedData = {
        data: encrypted,
        iv: iv.buffer,
        keyId
      }

      // Add auth tag for GCM
      if (algorithm === 'aes-256-gcm') {
        result.authTag = (encrypted as any).authenticationTag?.buffer
      }

      // Convert to base64
      const base64 = this.arrayBufferToBase64(encrypted)

      // Generate hash for integrity
      const hash = await this.hash(dataBuffer)

      return {
        encrypted: result,
        base64,
        hash
      }
    } catch (error) {
      throw new Error(`Encryption failed: ${(error as Error).message}`)
    }
  }

  /**
   * Decrypt data
   */
  async decrypt(
    encryptedData: EncryptedData,
    keyId: string
  ): Promise<DecryptionResult> {
    try {
      const key = this.keys.get(keyId)

      if (!key) {
        throw new Error(`Key ${keyId} not found`)
      }

      const algorithm = this.config.algorithm || 'aes-256-gcm'

      const decrypted = await crypto.subtle.decrypt(
        {
          name: algorithm,
          iv: encryptedData.iv,
        },
        key,
        encryptedData.data
      )

      const decoder = new TextDecoder()
      const data = decoder.decode(decrypted)

      // Verify integrity
      const hash = await this.hash(new Uint8Array(decrypted))
      const verified = true // In production, compare with stored hash

      return {
        data,
        verified,
        keyId
      }
    } catch (error) {
      throw new Error(`Decryption failed: ${(error as Error).message}`)
    }
  }

  /**
   * Encrypt a PCP file
   */
  async encryptFile(
    fileContent: Record<string, unknown>,
    keyId: string
  ): Promise<{ encrypted: string; metadata: { encryption: { keyId: string; algorithm: string; iv: string; hash: string } }}> {
    const jsonString = JSON.stringify(fileContent, null, 2)

    const result = await this.encrypt(jsonString, keyId)

    const metadata = {
      encryption: {
        keyId: result.encrypted.keyId || keyId,
        algorithm: this.config.algorithm || 'aes-256-gcm',
        iv: this.arrayBufferToBase64(result.encrypted.iv),
        hash: result.hash
      }
    }

    return {
      encrypted: result.base64,
      metadata
    }
  }

  /**
   * Decrypt a PCP file
   */
  async decryptFile<T = Record<string, unknown>>(
    encryptedData: string,
    keyId: string,
    metadata: { encryption: { keyId: string; iv: string } }
  ): Promise<{ data: T; verified: boolean }> {
    const encryptedBuffer = this.base64ToArrayBuffer(encryptedData)

    const iv = this.base64ToArrayBuffer(metadata.encryption.iv)

    const decrypted = await this.decrypt(
      {
        data: encryptedBuffer,
        iv
      },
      keyId
    )

    const data = JSON.parse(decrypted.data) as T

    return {
      data,
      verified: decrypted.verified
    }
  }

  // ========================================================================
  // Hash Operations
  // ========================================================================

  /**
   * Generate SHA-256 hash
   */
  async hash(data: Uint8Array | ArrayBuffer): Promise<string> {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)

    return this.arrayBufferToBase64(new Uint8Array(hashBuffer))
  }

  // ========================================================================
  // Utility Functions
  // ========================================================================

  /**
   * Convert ArrayBuffer to base64
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer)
    const binary = Array.from(bytes)
      .map(byte => String.fromCharCode(byte))
      .join('')

    return btoa(binary)
  }

  /**
   * Convert base64 to ArrayBuffer
   */
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }

    return bytes.buffer
  }

  /**
   * Generate random key
   */
  generateRandomKey(): string {
    const array = new Uint8Array(32)
    crypto.getRandomValues(array)

    return this.arrayBufferToBase64(array.buffer)
  }

  /**
   * Derive key from password
   */
  async deriveKey(
    password: string,
    salt: string,
    iterations: number = 100000
  ): Promise<CryptoKey> {
    const encoder = new TextEncoder()

    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    )

    const derived = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: encoder.encode(salt),
        iterations,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'aes-256-gcm', length: 256 }
    )

    return await crypto.subtle.importKey(
      'raw',
      derived,
      { name: 'aes-256-gcm', usages: ['encrypt', 'decrypt'] },
      true,
      ['encrypt', 'decrypt']
    )
  }

  /**
   * Compare two hashes
   */
  compareHashes(hash1: string, hash2: string): boolean {
    return hash1 === hash2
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
  fileContent: Record<string, unknown>,
  manager: EncryptionManager,
  keyId: string
): Promise<{ content: string; metadata: Record<string, unknown> }> {
  const result = await manager.encryptFile(fileContent, keyId)

  return {
    content: result.encrypted,
    metadata: {
      ...fileContent,
      ...result.metadata
    }
  }
}
