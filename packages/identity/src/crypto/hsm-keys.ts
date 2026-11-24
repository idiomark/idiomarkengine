/**
 * Idiomark Identity - HSM-backed Key Management
 *
 * Provides cryptographic operations backed by Hardware Security Modules.
 * Use this for production deployments requiring FIPS compliance or
 * enhanced key protection.
 *
 * @module @idiomark/identity/crypto/hsm-keys
 */

import {
  createKeyProvider,
  SoftwareKeyProvider,
  type KeyProvider,
  type KeyReference,
  type KeyProviderConfig
} from '@idiomark/core/crypto'
import { sha256 } from '@noble/hashes/sha256'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils'
import type { KeyPair, DIDDocument } from '../types.js'

// ============================================================================
// Types
// ============================================================================

export type KeyType = 'ed25519' | 'secp256k1'

export interface HSMKeyPair {
  /** Key reference for HSM operations */
  keyRef: KeyReference
  /** Public key in hex format */
  publicKey: string
  /** DID generated from public key */
  did: string
  /** Key type */
  keyType: KeyType
  /** Whether backed by hardware */
  hsmBacked: boolean
  /** Creation timestamp */
  createdAt: Date
}

export interface HSMSigningResult {
  signature: string
  timestamp: Date
  publicKey: string
  keyRef: KeyReference
}

export interface HSMConfig {
  /** Provider configuration */
  provider?: KeyProviderConfig
  /** Use HSM if available, fall back to software */
  preferHSM?: boolean
}

// ============================================================================
// HSM Identity Provider
// ============================================================================

/**
 * HSM-backed identity provider for Idiomark
 *
 * @example
 * ```typescript
 * // Create with environment config
 * const hsm = new HSMIdentityProvider()
 *
 * // Or explicit config
 * const hsm = new HSMIdentityProvider({
 *   provider: { type: 'aws-kms', aws: { region: 'us-east-1' } }
 * })
 *
 * // Generate key
 * const key = await hsm.generateKey('ed25519')
 *
 * // Sign
 * const sig = await hsm.sign(key, 'Hello, world!')
 *
 * // Verify
 * const valid = await hsm.verify(key, sig.signature, 'Hello, world!')
 * ```
 */
export class HSMIdentityProvider {
  private provider: KeyProvider | null = null
  private config: HSMConfig

  constructor(config: HSMConfig = {}) {
    this.config = config
  }

  /**
   * Get the underlying key provider (lazy initialization)
   */
  private async getProvider(): Promise<KeyProvider> {
    if (!this.provider) {
      this.provider = await createKeyProvider(this.config.provider)
    }
    return this.provider
  }

  /**
   * Check if HSM is available and being used
   */
  async isHSMBacked(): Promise<boolean> {
    const provider = await this.getProvider()
    return provider.isHSMBacked()
  }

  /**
   * Get provider type
   */
  async getProviderType(): Promise<string> {
    const provider = await this.getProvider()
    return (provider as any).type || 'unknown'
  }

  // ============================================================================
  // Key Generation
  // ============================================================================

  /**
   * Generate a new HSM-backed key pair
   */
  async generateKey(type: KeyType = 'ed25519'): Promise<HSMKeyPair> {
    const provider = await this.getProvider()

    // Generate key in HSM
    const keyRef = await provider.generateKey(type, ['sign', 'verify'])

    // Get public key
    const publicKey = keyRef.publicKeyHex!
    const did = this.generateDID(publicKey)

    return {
      keyRef,
      publicKey,
      did,
      keyType: type,
      hsmBacked: provider.isHSMBacked(),
      createdAt: new Date()
    }
  }

  /**
   * Import existing key pair into HSM
   *
   * Note: Software provider allows import, cloud HSMs typically don't
   */
  async importKey(
    privateKeyHex: string,
    publicKeyHex: string,
    type: KeyType = 'ed25519'
  ): Promise<HSMKeyPair | null> {
    const provider = await this.getProvider()

    if (!provider.supportsKeyImport()) {
      console.warn('HSM provider does not support key import')
      return null
    }

    // The provider derives the public key from the private key material
    const privateKey = hexToBytes(privateKeyHex)

    const keyRef = await provider.importKey!(
      privateKey,
      type,
      ['sign', 'verify']
    )

    const did = this.generateDID(publicKeyHex)

    return {
      keyRef,
      publicKey: publicKeyHex,
      did,
      keyType: type,
      hsmBacked: provider.isHSMBacked(),
      createdAt: new Date()
    }
  }

  // ============================================================================
  // Signing
  // ============================================================================

  /**
   * Sign a message with HSM-backed key
   */
  async sign(key: HSMKeyPair | KeyReference, message: string): Promise<HSMSigningResult> {
    const provider = await this.getProvider()
    const keyRef = 'keyRef' in key ? key.keyRef : key

    const data = new TextEncoder().encode(message)
    const result = await provider.sign(keyRef, data)

    return {
      signature: bytesToHex(result.signature),
      timestamp: result.timestamp,
      publicKey: keyRef.publicKeyHex!,
      keyRef: result.keyReference
    }
  }

  /**
   * Sign a Idiomark file (canonicalized JSON)
   */
  async signIdiomarkFile(idiomarkFile: unknown, key: HSMKeyPair): Promise<HSMSigningResult> {
    const canonical = canonicalizeJSON(idiomarkFile)
    return this.sign(key, canonical)
  }

  /**
   * Sign a claim
   */
  async signClaim(
    claim: Record<string, unknown>,
    key: HSMKeyPair
  ): Promise<HSMSigningResult> {
    const { signature, ...claimToSign } = claim as { signature?: string }
    const canonical = canonicalizeJSON(claimToSign)
    return this.sign(key, canonical)
  }

  // ============================================================================
  // Verification
  // ============================================================================

  /**
   * Verify a signature
   */
  async verify(
    key: HSMKeyPair | KeyReference | string,
    signatureHex: string,
    message: string
  ): Promise<boolean> {
    const provider = await this.getProvider()

    let keyRef: KeyReference
    if (typeof key === 'string') {
      // Key is a public key hex - create a fake key ref for software provider
      // HSM providers need the actual key reference
      if (provider instanceof SoftwareKeyProvider) {
        // For software provider, we can verify with just the public key
        const data = new TextEncoder().encode(message)
        const signature = hexToBytes(signatureHex)
        // Software provider needs the key ref, so we can't verify with just public key
        // This is a limitation - caller must keep the key reference
        throw new Error('Verification with public key only not supported - use key reference')
      }
      throw new Error('HSM verification requires key reference')
    } else {
      keyRef = 'keyRef' in key ? key.keyRef : key
    }

    const data = new TextEncoder().encode(message)
    const signature = hexToBytes(signatureHex)

    return provider.verify(keyRef, signature, data)
  }

  // ============================================================================
  // DID Operations
  // ============================================================================

  /**
   * Generate a DID from a public key
   */
  generateDID(publicKeyHex: string): string {
    const publicKeyBytes = hexToBytes(publicKeyHex)
    const keyId = bytesToHex(sha256(publicKeyBytes)).substring(0, 16)
    return `did:idiomark:${keyId}`
  }

  /**
   * Create a DID document from an HSM key pair
   */
  createDIDDocument(key: HSMKeyPair): DIDDocument {
    const keyId = `${key.did}#keys-${key.keyRef.id.substring(0, 8)}`

    return {
      id: key.did,
      verificationMethod: [
        {
          id: keyId,
          type: key.keyType === 'ed25519'
            ? 'Ed25519VerificationKey2018'
            : 'EcdsaSecp256k1VerificationKey2019',
          controller: key.did,
          publicKeyBase58: key.publicKey
        }
      ],
      authentication: [keyId],
      assertionMethod: [keyId],
      service: [
        {
          id: `${key.did}#idiomark-identity`,
          type: 'IdiomarkIdentityService',
          serviceEndpoint: `https://api.idiomark.protocol/identity/${key.keyRef.id.substring(0, 8)}`
        }
      ]
    }
  }

  // ============================================================================
  // Migration
  // ============================================================================

  /**
   * Migrate from legacy KeyPair to HSM
   */
  async migrateFromLegacy(legacy: KeyPair): Promise<HSMKeyPair | null> {
    return this.importKey(
      legacy.privateKey,
      legacy.publicKey,
      legacy.keyType as KeyType
    )
  }

  /**
   * Export to legacy KeyPair format (software provider only)
   */
  async exportToLegacy(key: HSMKeyPair): Promise<KeyPair | null> {
    const provider = await this.getProvider()

    if (!provider.supportsKeyImport()) {
      return null
    }

    // Only software provider allows export
    if (!(provider instanceof SoftwareKeyProvider)) {
      return null
    }

    // Would need to implement export in KeyProvider interface
    // For now, return null
    return null
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

let defaultProvider: HSMIdentityProvider | null = null

/**
 * Get the default HSM identity provider
 */
export function getHSMProvider(config?: HSMConfig): HSMIdentityProvider {
  if (!defaultProvider || config) {
    defaultProvider = new HSMIdentityProvider(config)
  }
  return defaultProvider
}

/**
 * Reset the default provider (for testing)
 */
export function resetHSMProvider(): void {
  defaultProvider = null
}

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * Generate an HSM-backed key pair
 */
export async function generateHSMKey(type: KeyType = 'ed25519'): Promise<HSMKeyPair> {
  return getHSMProvider().generateKey(type)
}

/**
 * Sign with HSM
 */
export async function signWithHSM(key: HSMKeyPair, message: string): Promise<HSMSigningResult> {
  return getHSMProvider().sign(key, message)
}

/**
 * Verify with HSM
 */
export async function verifyWithHSM(
  key: HSMKeyPair,
  signature: string,
  message: string
): Promise<boolean> {
  return getHSMProvider().verify(key, signature, message)
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Canonicalize JSON for consistent signing
 */
function canonicalizeJSON(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj)
  }

  if (Array.isArray(obj)) {
    return `[${obj.map(item => canonicalizeJSON(item)).join(',')}]`
  }

  const sortedKeys = Object.keys(obj as Record<string, unknown>).sort()
  const pairs = sortedKeys.map(key => {
    const value = (obj as Record<string, unknown>)[key]
    return `"${key}":${canonicalizeJSON(value)}`
  })

  return `{${pairs.join(',')}}`
}
