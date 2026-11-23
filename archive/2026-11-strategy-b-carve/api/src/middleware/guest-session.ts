/**
 * Guest Session Middleware
 *
 * Fastify middleware for managing guest sessions in requests.
 * Provides session attachment and validation for routes.
 *
 * Supports ephemeral key signing for authenticated but anonymous requests:
 * - Each session gets a unique Ed25519 keypair
 * - Clients can sign requests with their private key
 * - Server validates signature, not identity
 *
 * @see DATA_COVENANT.md - Commitment 1: No Cross-Session Correlation
 */

import { FastifyRequest, FastifyReply } from 'fastify'
import {
  createGuestSession,
  getGuestSession,
  updateGuestSession,
  verifySessionSignature,
  GuestSession
} from '../lib/session-store'

declare module 'fastify' {
  interface FastifyRequest {
    guestSession?: GuestSession
    /** True if the request was verified with ephemeral key signature */
    guestSignatureVerified?: boolean
  }
}

const GUEST_SESSION_HEADER = 'x-guest-session-id'
const GUEST_SESSION_COOKIE = 'guest_session_id'
const GUEST_SIGNATURE_HEADER = 'x-guest-signature'

/**
 * Extract guest session ID from request (header or cookie)
 */
function extractSessionId(request: FastifyRequest): string | undefined {
  // First check header
  const headerId = request.headers[GUEST_SESSION_HEADER] as string | undefined
  if (headerId) {
    return headerId
  }

  // Then check cookie
  const cookieId = request.cookies[GUEST_SESSION_COOKIE]
  if (cookieId) {
    return cookieId
  }

  return undefined
}

/**
 * Guest session middleware
 * - Creates a new session if none exists
 * - Loads existing session if ID is provided
 * - Attaches session to request object
 * - Sets session ID cookie
 */
export async function guestSessionMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const sessionId = extractSessionId(request)

  if (sessionId) {
    // Try to load existing session
    const session = await getGuestSession(sessionId)
    if (session) {
      request.guestSession = session
      // Refresh TTL by updating the session
      await updateGuestSession(sessionId, {})
      return
    }
  }

  // Create new session
  const newSession = await createGuestSession()
  request.guestSession = newSession

  // Set cookie for subsequent requests
  reply.cookie(GUEST_SESSION_COOKIE, newSession.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 3600, // 1 hour
    path: '/',
  })
}

/**
 * Optional guest session middleware
 * Loads session if exists but doesn't create a new one
 */
export async function optionalGuestSessionMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const sessionId = extractSessionId(request)

  if (sessionId) {
    const session = await getGuestSession(sessionId)
    if (session) {
      request.guestSession = session
      await updateGuestSession(sessionId, {})
      reply.cookie(GUEST_SESSION_COOKIE, session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 3600,
        path: '/',
      })
    }
  }
}

/**
 * Ephemeral signature verification middleware
 *
 * Use this for routes that require authenticated requests from guest sessions.
 * Verifies that the request was signed with the session's ephemeral private key.
 *
 * The signature should be in the `x-guest-signature` header.
 * The payload to sign is the canonicalized request body.
 *
 * @example
 * ```ts
 * // Client side:
 * const payload = { platform: 'github', username: 'octocat' }
 * const signature = signWithEphemeralKey(payload, privateKey)
 * fetch('/api/extract', {
 *   method: 'POST',
 *   headers: {
 *     'x-guest-session-id': sessionId,
 *     'x-guest-signature': signature,
 *     'Content-Type': 'application/json'
 *   },
 *   body: JSON.stringify(payload)
 * })
 * ```
 */
export async function guestSignatureMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  if (!request.guestSession) {
    // No session - run regular session middleware first
    await guestSessionMiddleware(request, reply)
  }

  const sessionId = request.guestSession?.id
  const signature = request.headers[GUEST_SIGNATURE_HEADER] as string | undefined

  if (!sessionId || !signature) {
    // No signature provided - not verified, but still allowed
    request.guestSignatureVerified = false
    return
  }

  // Get the request body as the payload
  const payload = request.body

  // Verify the signature
  const isValid = await verifySessionSignature(sessionId, payload, signature)
  request.guestSignatureVerified = isValid

  if (!isValid) {
    // Log invalid signature attempt (but don't reject - let route decide)
    request.log.warn({
      msg: 'Invalid guest signature',
      sessionId,
      path: request.url
    })
  }
}

/**
 * Require verified guest signature
 *
 * Use this for routes that MUST have a verified signature.
 * Returns 401 if signature is missing or invalid.
 */
export async function requireGuestSignature(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  await guestSignatureMiddleware(request, reply)

  if (!request.guestSignatureVerified) {
    await reply.status(401).send({
      error: 'Unauthorized',
      message: 'Valid guest signature required. Sign your request body with your session key.'
    })
    return
  }
}
