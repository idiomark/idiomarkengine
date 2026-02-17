/**
 * Challenge-Based Authentication Route
 *
 * Self-sovereign authentication using Ed25519 key pairs.
 * Flow:
 * 1. Client requests a challenge with their public key (POST /challenge)
 * 2. Server issues a unique challenge string with 5-minute expiration
 * 3. Client signs the challenge with their private key
 * 4. Client sends the signed challenge (POST /verify-challenge)
 * 5. Server verifies signature and issues JWT
 *
 * This allows passwordless authentication where users prove
 * ownership of their identity key.
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { verifyIdentity } from '../../../lib/identity'
import { randomUUID } from 'crypto'

// ============================================================================
// Types
// ============================================================================

/**
 * Challenge request body
 */
interface ChallengeRequest {
  publicKey: string
}

/**
 * Challenge response
 */
interface ChallengeResponse {
  challenge: string
  expiresIn: number // seconds
}

/**
 * Verify challenge request body
 */
interface VerifyChallengeRequest {
  publicKey: string
  signature: string
}

/**
 * Verify challenge response (success)
 */
interface VerifyChallengeSuccessResponse {
  success: true
  token: string
  userId?: string
}

/**
 * Verify challenge response (failure)
 */
interface VerifyChallengeFailureResponse {
  success: false
  error: string
}

// ============================================================================
// Challenge Store (In-Memory)
// ============================================================================

/**
 * Stored challenge data
 */
interface StoredChallenge {
  challenge: string
  publicKey: string
  createdAt: number // timestamp in ms
  expiresAt: number // timestamp in ms
}

// In-memory store for challenges
// Key: publicKey, Value: StoredChallenge
// TODO: Replace with Redis for production
const challengeStore = new Map<string, StoredChallenge>()

// Challenge expiration time in milliseconds (5 minutes)
const CHALLENGE_TTL_MS = 5 * 60 * 1000

// Cleanup interval for expired challenges (every minute)
const CLEANUP_INTERVAL_MS = 60 * 1000

// Start cleanup interval
let cleanupInterval: NodeJS.Timeout | null = null

/**
 * Initialize the challenge store cleanup
 */
export function initChallengeStore(): void {
  if (cleanupInterval) {
    clearInterval(cleanupInterval)
  }

  cleanupInterval = setInterval(() => {
    const now = Date.now()
    for (const [publicKey, stored] of challengeStore.entries()) {
      if (stored.expiresAt < now) {
        challengeStore.delete(publicKey)
      }
    }
  }, CLEANUP_INTERVAL_MS)
}

/**
 * Generate a random challenge string
 */
function generateChallengeString(): string {
  // Use UUID + timestamp + random bytes for uniqueness
  const uuid = randomUUID()
  const timestamp = Date.now().toString(36)
  const random = Buffer.from(randomUUID()).toString('base64')
  return `pcp-challenge-${timestamp}-${uuid}-${random}`
}

/**
 * Store a challenge for a public key
 */
function storeChallenge(publicKey: string, challenge: string): StoredChallenge {
  const now = Date.now()
  const stored: StoredChallenge = {
    challenge,
    publicKey,
    createdAt: now,
    expiresAt: now + CHALLENGE_TTL_MS,
  }
  challengeStore.set(publicKey, stored)
  return stored
}

/**
 * Get and consume a challenge for a public key
 * Returns null if not found or expired
 */
function consumeChallenge(publicKey: string): StoredChallenge | null {
  const stored = challengeStore.get(publicKey)
  if (!stored) {
    return null
  }

  // Remove the challenge (single-use)
  challengeStore.delete(publicKey)

  // Check if expired
  if (stored.expiresAt < Date.now()) {
    return null
  }

  return stored
}

// ============================================================================
// User Lookup
// ============================================================================

/**
 * Find user by public key in profiles table
 */
async function findUserByPublicKey(
  pgClient: any,
  publicKey: string
): Promise<{ id: string; email?: string } | null> {
  try {
    const result = await pgClient.query(
      `SELECT u.id, u.email
       FROM profiles p
       JOIN users u ON p.user_id = u.id
       WHERE p.public_key = $1
       LIMIT 1`,
      [publicKey]
    )

    if (result.rows.length > 0) {
      return {
        id: result.rows[0].id,
        email: result.rows[0].email,
      }
    }
  } catch (error) {
    // Table might not exist yet, or query failed
    console.warn('Failed to lookup user by public key:', error)
  }

  return null
}

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * Handle challenge request
 *
 * POST /api/v1/auth/challenge
 */
async function handleChallenge(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const body = request.body as ChallengeRequest

  // Validate required fields
  if (!body.publicKey) {
    return reply.status(400).send({
      error: 'publicKey is required',
    })
  }

  // Validate public key format (base64)
  if (typeof body.publicKey !== 'string' || body.publicKey.length < 10) {
    return reply.status(400).send({
      error: 'Invalid publicKey format',
    })
  }

  // Generate and store challenge
  const challenge = generateChallengeString()
  storeChallenge(body.publicKey, challenge)

  const response: ChallengeResponse = {
    challenge,
    expiresIn: Math.floor(CHALLENGE_TTL_MS / 1000), // Convert to seconds
  }

  return reply.status(200).send(response)
}

/**
 * Handle challenge verification
 *
 * POST /api/v1/auth/verify-challenge
 */
async function handleVerifyChallenge(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const body = request.body as VerifyChallengeRequest

  // Validate required fields
  if (!body.publicKey || !body.signature) {
    return reply.status(400).send({
      success: false,
      error: 'publicKey and signature are required',
    } as VerifyChallengeFailureResponse)
  }

  // Get and consume the challenge
  const stored = consumeChallenge(body.publicKey)
  if (!stored) {
    return reply.status(401).send({
      success: false,
      error: 'No valid challenge found. Request a new challenge first.',
    } as VerifyChallengeFailureResponse)
  }

  // Verify the signature
  const isValid = await verifyIdentity(
    stored.challenge,
    body.signature,
    body.publicKey
  )

  if (!isValid) {
    return reply.status(401).send({
      success: false,
      error: 'Invalid signature',
    } as VerifyChallengeFailureResponse)
  }

  // Signature is valid - find or create user
  let userId: string
  let email: string | undefined

  // Try to find existing user by public key
  if (request.server.pg) {
    let pgClient: any = null
    try {
      pgClient = await request.server.pg.connect()
      const user = await findUserByPublicKey(pgClient, body.publicKey)

      if (user) {
        userId = user.id
        email = user.email

        // Update last active
        try {
          await pgClient.query(
            'UPDATE users SET last_active_at = NOW() WHERE id = $1',
            [userId]
          )
        } catch {
          // Ignore update errors
        }
      } else {
        // No user found - create a transient user ID based on public key
        // In production, this might require a separate registration step
        userId = `identity:${body.publicKey.substring(0, 16)}`
      }
    } catch (dbError) {
      // DB connection/query failed, use transient ID
      console.warn('DB lookup failed, using transient ID:', dbError)
      userId = `identity:${body.publicKey.substring(0, 16)}`
    } finally {
      if (pgClient) {
        try {
          pgClient.release()
        } catch {
          // Ignore release errors
        }
      }
    }
  } else {
    // No database - use transient ID
    userId = `identity:${body.publicKey.substring(0, 16)}`
  }

  // Generate JWT token
  const tokenPayload: Record<string, any> = {
    userId,
    publicKey: body.publicKey,
    authMethod: 'challenge',
  }

  if (email) {
    tokenPayload.email = email
  }

  const token = request.server.jwt.sign(tokenPayload, { expiresIn: '7d' })

  // Set session cookie
  reply.cookie('session_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  })

  const response: VerifyChallengeSuccessResponse = {
    success: true,
    token,
    userId,
  }

  request.log.info({ userId, publicKeyPrefix: body.publicKey.substring(0, 16) }, 'Challenge authentication successful')

  return reply.status(200).send(response)
}

// ============================================================================
// Route Registration
// ============================================================================

/**
 * Register challenge authentication routes
 */
export async function challengeRoutes(fastify: FastifyInstance): Promise<void> {
  // Initialize challenge store cleanup
  initChallengeStore()

  // POST /challenge - Issue a challenge for a public key
  fastify.post('/challenge', handleChallenge)

  // POST /verify-challenge - Verify signed challenge and return JWT
  fastify.post('/verify-challenge', handleVerifyChallenge)
}
