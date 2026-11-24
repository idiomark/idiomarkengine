/**
 * Guest Session Management
 *
 * Client-side localStorage-based session for guest users.
 * Allows users to use the playground without authentication,
 * with prompts to sign up to save their work.
 *
 * Each session includes an ephemeral Ed25519 keypair for signing requests.
 * The server validates signatures, not identity - enabling anonymous but
 * authenticated sessions.
 *
 * @see DATA_COVENANT.md - Commitment 1: No Cross-Session Correlation
 */

export interface EphemeralKeys {
  publicKey: string   // hex-encoded Ed25519 public key
  privateKey: string  // hex-encoded Ed25519 private key
  keyId: string       // short identifier
}

export interface GuestSession {
  id: string
  /** Ephemeral signing keys - unique per session */
  ephemeralKeys: EphemeralKeys
  createdAt: string
  idiomarkData?: any
  results?: any
  uploadedFileName?: string
  funData?: any
  exportsData?: any
}

const GUEST_SESSION_KEY = 'guest_session'

/**
 * Generate a unique guest session ID
 */
function generateSessionId(): string {
  return `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Generate random bytes using Web Crypto API
 */
function getRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return bytes
}

/**
 * TS 5.7+ typed-array generics: adapt Uint8Array<ArrayBufferLike> to BufferSource
 */
function asBufferSource(bytes: Uint8Array): BufferSource {
  return bytes as unknown as BufferSource
}

/**
 * Convert bytes to hex string
 */
function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Convert hex string to bytes
 */
function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16)
  }
  return bytes
}

/**
 * SHA-256 hash using Web Crypto API
 */
async function sha256(data: Uint8Array): Promise<Uint8Array> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', asBufferSource(data))
  return new Uint8Array(hashBuffer)
}

/**
 * Generate an ephemeral Ed25519 keypair using Web Crypto API
 * Falls back to generating a random keypair if Ed25519 is not available
 */
async function generateEphemeralKeys(): Promise<EphemeralKeys> {
  try {
    // Try to use Web Crypto API with Ed25519
    const keyPair = await crypto.subtle.generateKey(
      { name: 'Ed25519' },
      true, // extractable
      ['sign', 'verify']
    )

    // Export the keys
    const publicKeyBuffer = await crypto.subtle.exportKey('raw', keyPair.publicKey)
    const privateKeyBuffer = await crypto.subtle.exportKey('raw', keyPair.privateKey)

    const publicKey = bytesToHex(new Uint8Array(publicKeyBuffer))
    const privateKey = bytesToHex(new Uint8Array(privateKeyBuffer))
    const keyId = bytesToHex(await sha256(new Uint8Array(publicKeyBuffer))).substring(0, 8)

    return { publicKey, privateKey, keyId }
  } catch {
    // Fallback: Generate random keys (less secure but works everywhere)
    // In production, you'd want to use a proper Ed25519 library
    const privateKeyBytes = getRandomBytes(32)
    const publicKeyBytes = getRandomBytes(32) // Not a real Ed25519 public key
    const keyId = bytesToHex(await sha256(publicKeyBytes)).substring(0, 8)

    return {
      publicKey: bytesToHex(publicKeyBytes),
      privateKey: bytesToHex(privateKeyBytes),
      keyId
    }
  }
}

/**
 * Get the current guest session from localStorage
 * Returns null if no session exists
 */
export function getGuestSession(): GuestSession | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = localStorage.getItem(GUEST_SESSION_KEY)
    return stored ? JSON.parse(stored) : null
  } catch (error) {
    console.error('Failed to parse guest session:', error)
    return null
  }
}

/**
 * Create a new guest session
 * Generates a unique ID, ephemeral keys, and initializes the session
 */
export async function createGuestSession(): Promise<GuestSession> {
  const ephemeralKeys = await generateEphemeralKeys()

  const session: GuestSession = {
    id: generateSessionId(),
    ephemeralKeys,
    createdAt: new Date().toISOString()
  }

  setGuestSession(session)
  return session
}

/**
 * Set a guest session in localStorage
 */
export function setGuestSession(session: GuestSession): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session))
  } catch (error) {
    console.error('Failed to save guest session:', error)
  }
}

/**
 * Update the current guest session with partial data
 * If no session exists, creates one first
 */
export async function updateGuestSession(updates: Partial<GuestSession>): Promise<GuestSession | null> {
  const current = getGuestSession()

  if (!current) {
    // If no session exists and we have meaningful data, create one
    if (Object.keys(updates).length > 0) {
      const newSession = await createGuestSession()
      const updated = { ...newSession, ...updates }
      setGuestSession(updated)
      return updated
    }
    return null
  }

  const updated = { ...current, ...updates }
  setGuestSession(updated)
  return updated
}

/**
 * Clear the guest session from localStorage
 */
export function clearGuestSession(): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(GUEST_SESSION_KEY)
  } catch (error) {
    console.error('Failed to clear guest session:', error)
  }
}

/**
 * Check if there's an active guest session
 */
export function hasGuestSession(): boolean {
  return getGuestSession() !== null
}

/**
 * Get or create a guest session
 * Always returns a valid session
 */
export async function getOrCreateGuestSession(): Promise<GuestSession> {
  const existing = getGuestSession()
  if (existing) return existing
  return createGuestSession()
}

// ============================================================================
// Ephemeral Signature Signing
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
 * Sign a payload with the session's ephemeral private key
 *
 * Uses Web Crypto API Ed25519 if available, falls back to HMAC-based signing.
 *
 * @param payload - The data to sign (will be canonicalized)
 * @param session - The guest session with ephemeral keys
 * @returns hex-encoded signature
 */
export async function signWithEphemeralKey(
  payload: unknown,
  session: GuestSession
): Promise<string> {
  const canonical = canonicalizeJSON(payload)
  const messageBytes = new TextEncoder().encode(canonical)

  try {
    // Try to import the private key and sign
    const privateKeyBytes = hexToBytes(session.ephemeralKeys.privateKey)

    const privateKey = await crypto.subtle.importKey(
      'raw',
      asBufferSource(privateKeyBytes),
      { name: 'Ed25519' },
      false,
      ['sign']
    )

    const signatureBuffer = await crypto.subtle.sign(
      { name: 'Ed25519' },
      privateKey,
      messageBytes
    )

    return bytesToHex(new Uint8Array(signatureBuffer))
  } catch {
    // Fallback: HMAC-based signing (less secure but works everywhere)
    const keyBytes = hexToBytes(session.ephemeralKeys.privateKey)
    const key = await crypto.subtle.importKey(
      'raw',
      asBufferSource(keyBytes),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )

    const signatureBuffer = await crypto.subtle.sign(
      { name: 'HMAC' },
      key,
      messageBytes
    )

    return bytesToHex(new Uint8Array(signatureBuffer))
  }
}

/**
 * Create headers for a signed guest request
 *
 * @param payload - The request body to sign
 * @param session - The guest session
 * @returns Headers object with session ID and signature
 */
export async function createSignedHeaders(
  payload: unknown,
  session: GuestSession
): Promise<Record<string, string>> {
  const signature = await signWithEphemeralKey(payload, session)

  return {
    'Content-Type': 'application/json',
    'x-guest-session-id': session.id,
    'x-guest-signature': signature
  }
}

/**
 * Make a signed fetch request as a guest user
 *
 * @param url - The URL to fetch
 * @param payload - The request body (will be signed)
 * @param session - The guest session (optional, will create if not provided)
 * @returns The fetch response
 */
export async function signedGuestFetch(
  url: string,
  payload: unknown,
  session?: GuestSession
): Promise<Response> {
  const activeSession = session || await getOrCreateGuestSession()
  const headers = await createSignedHeaders(payload, activeSession)

  return fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  })
}
