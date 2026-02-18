/**
 * Guest Session Management
 *
 * Manages temporary sessions for guest users with Redis-based persistence.
 * Sessions have a 1-hour TTL and store PCP data and results temporarily.
 *
 * Each session includes an ephemeral Ed25519 keypair for signing requests.
 * The server validates signatures, not identity - enabling anonymous but
 * authenticated sessions.
 *
 * @see DATA_COVENANT.md - Commitment 1: No Cross-Session Correlation
 */

import { Redis } from 'ioredis'
import { randomBytes } from '@noble/hashes/utils'
import { ed25519 } from '@noble/curves/ed25519'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils'
import { sha256 } from '@noble/hashes/sha256'

// Get Redis connection - will be initialized when Redis plugin is registered
let redis: Redis | null = null

const GUEST_TTL = 3600 // 1 hour in seconds

/**
 * Ephemeral keypair for signing requests
 * Generated per-session, never reused
 */
export interface EphemeralKeys {
  publicKey: string   // hex-encoded Ed25519 public key
  privateKey: string  // hex-encoded Ed25519 private key (encrypted at rest)
  keyId: string       // short identifier derived from public key
}

export interface GuestSession {
  id: string
  /** Ephemeral signing keys - unique per session */
  ephemeralKeys: EphemeralKeys
  pcpData?: any
  results?: any
  createdAt: number
}

/**
 * Initialize Redis connection for guest sessions
 * This should be called when the Fastify Redis plugin is ready
 */
export function initGuestSessionStore(redisClient: Redis): void {
  redis = redisClient
}

/**
 * Get the Redis instance, throwing if not initialized
 */
function getRedis(): Redis {
  if (!redis) {
    throw new Error('Redis not initialized. Call initGuestSessionStore() first.')
  }
  return redis
}

/**
 * Generate an ephemeral Ed25519 keypair for session signing
 */
function generateEphemeralKeys(): EphemeralKeys {
  const privateKey = randomBytes(32)
  const publicKey = ed25519.getPublicKey(privateKey)
  const keyId = bytesToHex(sha256(publicKey)).substring(0, 8)

  return {
    publicKey: bytesToHex(publicKey),
    privateKey: bytesToHex(privateKey),
    keyId
  }
}

/**
 * Create a new guest session with a unique ID, ephemeral keys, and TTL
 * @returns Promise<GuestSession> The created session
 */
export async function createGuestSession(): Promise<GuestSession> {
  const id = `guest_${crypto.randomUUID()}`
  const ephemeralKeys = generateEphemeralKeys()

  const session: GuestSession = {
    id,
    ephemeralKeys,
    createdAt: Date.now()
  }

  await getRedis().setex(id, GUEST_TTL, JSON.stringify(session))
  return session
}

/**
 * Retrieve a guest session by ID
 * @param id - The session ID
 * @returns Promise<GuestSession | null> The session if found, null otherwise
 */
export async function getGuestSession(id: string): Promise<GuestSession | null> {
  const data = await getRedis().get(id)
  return data ? JSON.parse(data) : null
}

/**
 * Update a guest session with new data
 * @param id - The session ID
 * @param updates - Partial session data to update
 * @throws Error if session not found
 */
export async function updateGuestSession(id: string, updates: Partial<GuestSession>): Promise<void> {
  const current = await getGuestSession(id)
  if (!current) {
    throw new Error('Session not found')
  }
  const updated = { ...current, ...updates }
  await getRedis().setex(id, GUEST_TTL, JSON.stringify(updated))
}

/**
 * Expire/delete a guest session immediately
 * @param id - The session ID to expire
 */
export async function expireGuestSession(id: string): Promise<void> {
  await getRedis().del(id)
}

// ============================================================================
// Ephemeral Signature Verification
// ============================================================================

/**
 * Canonicalize JSON for consistent signing (sorted keys, no whitespace)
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
 * Sign a request payload with the session's ephemeral private key
 *
 * @param payload - The data to sign (will be canonicalized)
 * @param privateKeyHex - The ephemeral private key
 * @returns hex-encoded signature
 */
export function signWithEphemeralKey(payload: unknown, privateKeyHex: string): string {
  const canonical = canonicalizeJSON(payload)
  const messageBytes = new TextEncoder().encode(canonical)
  const privateKeyBytes = hexToBytes(privateKeyHex)

  const signature = ed25519.sign(messageBytes, privateKeyBytes)
  return bytesToHex(signature)
}

/**
 * Verify a signature from an ephemeral key
 *
 * @param payload - The data that was signed
 * @param signatureHex - The hex-encoded signature
 * @param publicKeyHex - The ephemeral public key
 * @returns true if signature is valid
 */
export function verifyEphemeralSignature(
  payload: unknown,
  signatureHex: string,
  publicKeyHex: string
): boolean {
  try {
    const canonical = canonicalizeJSON(payload)
    const messageBytes = new TextEncoder().encode(canonical)
    const signatureBytes = hexToBytes(signatureHex)
    const publicKeyBytes = hexToBytes(publicKeyHex)

    return ed25519.verify(signatureBytes, messageBytes, publicKeyBytes)
  } catch {
    return false
  }
}

/**
 * Verify that a signed request is from the session owner
 *
 * This is the main entry point for verifying guest session requests.
 * It checks that:
 * 1. The session exists
 * 2. The signature was created with the session's ephemeral private key
 *
 * @param sessionId - The guest session ID
 * @param payload - The request payload that was signed
 * @param signatureHex - The signature from the request header
 * @returns true if the signature is valid for this session
 */
export async function verifySessionSignature(
  sessionId: string,
  payload: unknown,
  signatureHex: string
): Promise<boolean> {
  const session = await getGuestSession(sessionId)
  if (!session) {
    return false
  }

  return verifyEphemeralSignature(payload, signatureHex, session.ephemeralKeys.publicKey)
}

/**
 * Get only the public key for a session (safe to expose to clients)
 */
export async function getSessionPublicKey(sessionId: string): Promise<string | null> {
  const session = await getGuestSession(sessionId)
  if (!session) {
    return null
  }
  return session.ephemeralKeys.publicKey
}
