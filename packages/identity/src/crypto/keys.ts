/**
 * Idiomark Identity Crypto - Key Management
 *
 * Key generation, signing, and verification using ed25519 and secp256k1
 */

import * as nacl from 'tweetnacl'
import { sha256 } from '@noble/hashes/sha256'
import { randomBytes } from '@noble/hashes/utils'
import { ed25519 } from '@noble/curves/ed25519'
import { secp256k1 } from '@noble/curves/secp256k1'
import { bytesToHex, hexToBytes, concatBytes } from '@noble/hashes/utils'
import { v4 as uuidv4 } from 'uuid'
import type { KeyPair, DIDDocument, VerificationMethod } from '../types.js'

// ============================================================================
// Key Types
// ============================================================================

export type KeyType = 'ed25519' | 'secp256k1' | 'rsa'

export interface KeyGenerationOptions {
  type?: KeyType
  extractable?: boolean
}

export interface SigningResult {
  signature: string
  timestamp: Date
  publicKey: string
}

// ============================================================================
// Key Generation
// ============================================================================

/**
 * Generate a new key pair
 */
export async function generateKeyPair(options: KeyGenerationOptions = {}): Promise<KeyPair> {
  const type = options.type ?? 'ed25519'

  switch (type) {
    case 'ed25519':
      return generateEd25519KeyPair()
    case 'secp256k1':
      return generateSecp256k1KeyPair()
    default:
      throw new Error(`Unsupported key type: ${type}`)
  }
}

/**
 * Generate ed25519 key pair (preferred for Idiomark)
 */
function generateEd25519KeyPair(): KeyPair {
  const privateKey = randomBytes(32)
  const publicKey = ed25519.getPublicKey(privateKey)

  const keyId = bytesToHex(sha256(publicKey)).substring(0, 16)

  return {
    publicKey: bytesToHex(publicKey),
    privateKey: bytesToHex(privateKey), // In production, encrypt this!
    keyType: 'ed25519',
    keyId,
    createdAt: new Date()
  }
}

/**
 * Generate secp256k1 key pair (for Ethereum compatibility)
 */
function generateSecp256k1KeyPair(): KeyPair {
  const privateKey = randomBytes(32)
  const publicKey = secp256k1.getPublicKey(privateKey, true) // Compressed

  const keyId = bytesToHex(sha256(publicKey)).substring(0, 16)

  return {
    publicKey: bytesToHex(publicKey),
    privateKey: bytesToHex(privateKey),
    keyType: 'secp256k1',
    keyId,
    createdAt: new Date()
  }
}

/**
 * Generate key pair from seed (deterministic)
 */
export async function generateKeyPairFromSeed(
  seed: string,
  type: KeyType = 'ed25519'
): Promise<KeyPair> {
  const seedHash = sha256(new TextEncoder().encode(seed))

  switch (type) {
    case 'ed25519':
      const edPrivateKey = seedHash
      const edPublicKey = ed25519.getPublicKey(edPrivateKey)
      return {
        publicKey: bytesToHex(edPublicKey),
        privateKey: bytesToHex(edPrivateKey),
        keyType: 'ed25519',
        keyId: bytesToHex(sha256(edPublicKey)).substring(0, 16),
        createdAt: new Date()
      }

    case 'secp256k1':
      const secPrivateKey = seedHash
      const secPublicKey = secp256k1.getPublicKey(secPrivateKey, true)
      return {
        publicKey: bytesToHex(secPublicKey),
        privateKey: bytesToHex(secPrivateKey),
        keyType: 'secp256k1',
        keyId: bytesToHex(sha256(secPublicKey)).substring(0, 16),
        createdAt: new Date()
      }

    default:
      throw new Error(`Unsupported key type: ${type}`)
  }
}

// ============================================================================
// Signing
// ============================================================================

/**
 * Sign a message with a private key
 */
export async function sign(
  message: string,
  privateKeyHex: string,
  keyType: KeyType = 'ed25519'
): Promise<SigningResult> {
  const messageBytes = new TextEncoder().encode(message)
  const privateKeyBytes = hexToBytes(privateKeyHex)

  let signature: Uint8Array
  let publicKey: Uint8Array

  switch (keyType) {
    case 'ed25519':
      signature = ed25519.sign(messageBytes, privateKeyBytes).slice(0, 64)
      publicKey = ed25519.getPublicKey(privateKeyBytes)
      break

    case 'secp256k1':
      // For secp256k1, we use a simpler approach with the message hash
      const messageHash = sha256(messageBytes)
      signature = secp256k1.sign(messageHash, privateKeyBytes).toCompactRawBytes()
      publicKey = secp256k1.getPublicKey(privateKeyBytes, true)
      break

    default:
      throw new Error(`Unsupported key type for signing: ${keyType}`)
  }

  return {
    signature: bytesToHex(signature),
    timestamp: new Date(),
    publicKey: bytesToHex(publicKey)
  }
}

/**
 * Sign a Idiomark file (canonicalized JSON)
 */
export async function signIdiomarkFile(
  idiomarkFile: unknown,
  privateKeyHex: string,
  keyType: KeyType = 'ed25519'
): Promise<SigningResult> {
  // Canonicalize the Idiomark file (sorted keys, no whitespace)
  const canonical = canonicalizeJSON(idiomarkFile)
  return sign(canonical, privateKeyHex, keyType)
}

/**
 * Sign a claim
 */
export async function signClaim(
  claim: Record<string, unknown>,
  privateKeyHex: string,
  keyType: KeyType = 'ed25519'
): Promise<SigningResult> {
  // Remove signature field before signing
  const { signature, ...claimToSign } = claim as { signature?: string }
  const canonical = canonicalizeJSON(claimToSign)
  return sign(canonical, privateKeyHex, keyType)
}

// ============================================================================
// Verification
// ============================================================================

/**
 * Verify a signature
 */
export async function verify(
  message: string,
  signatureHex: string,
  publicKeyHex: string,
  keyType: KeyType = 'ed25519'
): Promise<boolean> {
  const messageBytes = new TextEncoder().encode(message)
  const signatureBytes = hexToBytes(signatureHex)
  const publicKeyBytes = hexToBytes(publicKeyHex)

  switch (keyType) {
    case 'ed25519':
      return ed25519.verify(signatureBytes, messageBytes, publicKeyBytes)

    case 'secp256k1':
      const messageHash = sha256(messageBytes)
      try {
        return secp256k1.verify(signatureBytes, messageHash, publicKeyBytes)
      } catch {
        return false
      }

    default:
      throw new Error(`Unsupported key type for verification: ${keyType}`)
  }
}

/**
 * Verify a Idiomark file signature
 */
export async function verifyIdiomarkFile(
  idiomarkFile: unknown,
  signatureHex: string,
  publicKeyHex: string,
  keyType: KeyType = 'ed25519'
): Promise<boolean> {
  const canonical = canonicalizeJSON(idiomarkFile)
  return verify(canonical, signatureHex, publicKeyHex, keyType)
}

/**
 * Verify a claim signature
 */
export async function verifyClaim(
  claim: Record<string, unknown>,
  publicKeyHex: string,
  keyType: KeyType = 'ed25519'
): Promise<boolean> {
  const signature = (claim as { signature: string }).signature
  const { signature: _, ...claimToVerify } = claim
  const canonical = canonicalizeJSON(claimToVerify)
  return verify(canonical, signature, publicKeyHex, keyType)
}

// ============================================================================
// DID (Decentralized Identifier)
// ============================================================================

/**
 * Generate a DID from a public key
 *
 * Format: did:idiomark:{keyId}
 */
export function generateDID(publicKeyHex: string): string {
  const publicKeyBytes = hexToBytes(publicKeyHex)
  const keyId = bytesToHex(sha256(publicKeyBytes)).substring(0, 16)
  return `did:idiomark:${keyId}`
}

/**
 * Create a DID document from a key pair
 */
export function createDIDDocument(keyPair: KeyPair): DIDDocument {
  const did = generateDID(keyPair.publicKey)
  const keyId = `${did}#keys-${keyPair.keyId}`

  return {
    id: did,
    verificationMethod: [
      {
        id: keyId,
        type: keyPair.keyType === 'ed25519' ? 'Ed25519VerificationKey2018' : 'EcdsaSecp256k1VerificationKey2019',
        controller: did,
        publicKeyBase58: keyPair.publicKey
      }
    ],
    authentication: [keyId],
    assertionMethod: [keyId],
    service: [
      {
        id: `${did}#idiomark-identity`,
        type: 'IdiomarkIdentityService',
        serviceEndpoint: `https://api.idiomark.protocol/identity/${keyPair.keyId}`
      }
    ]
  }
}

/**
 * Resolve a DID to a document (for demo purposes)
 *
 * In production, this would query a DID resolver or blockchain
 */
export async function resolveDID(did: string): Promise<DIDDocument | null> {
  const keyId = did.replace('did:idiomark:', '')

  // In production, fetch from storage or blockchain
  // For now, return a mock document
  return {
    id: did,
    verificationMethod: [],
    authentication: [],
    assertionMethod: []
  }
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Canonicalize JSON for consistent signing
 *
 * - Sorted keys
 * - No whitespace
 * - No trailing commas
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

/**
 * Hash a message (SHA-256)
 */
export function hashMessage(message: string): string {
  const messageBytes = new TextEncoder().encode(message)
  return bytesToHex(sha256(messageBytes))
}

/**
 * Generate a random nonce
 */
export function generateNonce(): string {
  return bytesToHex(randomBytes(16))
}

/**
 * Derive a shared secret (for encrypted communication)
 */
export async function deriveSharedSecret(
  privateKeyHex: string,
  publicKeyHex: string
): Promise<string> {
  const privateKey = hexToBytes(privateKeyHex)
  const publicKey = hexToBytes(publicKeyHex)

  // Using X25519 for Diffie-Hellman key exchange
  const sharedSecret = nacl.box.before(publicKey, privateKey)
  return bytesToHex(sharedSecret)
}
