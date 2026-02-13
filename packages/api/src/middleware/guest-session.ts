/**
 * Guest Session Middleware
 *
 * Fastify middleware for managing guest sessions in requests.
 * Provides session attachment and validation for routes.
 */

import { FastifyRequest, FastifyReply } from 'fastify'
import { createGuestSession, getGuestSession, updateGuestSession, GuestSession } from '../lib/guest-session'

declare module 'fastify' {
  interface FastifyRequest {
    guestSession?: GuestSession
  }
}

const GUEST_SESSION_HEADER = 'x-guest-session-id'
const GUEST_SESSION_COOKIE = 'guest_session_id'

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
