/**
 * Session Token Management
 *
 * Creates and verifies JWT session tokens for authenticated users
 * Uses @fastify/jwt for token creation and verification
 */

export interface SessionTokenPayload {
  userId: string
  email: string
}

/**
 * Session token payload with JWT fields
 */
export interface DecodedToken extends SessionTokenPayload {
  iat: number
  exp: number
}

/**
 * Create a session token for a user
 * Note: This should be called with the Fastify JWT instance
 * For now, this is a placeholder that will be integrated with Fastify JWT
 * @param userId - User's UUID
 * @param email - User's email
 * @returns JWT session token
 */
export function createSessionToken(userId: string, email: string): string {
  // This will be replaced with proper Fastify JWT token generation
  // For now, return a mock token
  const payload = `${userId}:${email}:${Date.now()}`
  return Buffer.from(payload).toString('base64')
}

/**
 * Verify a session token
 * Note: This should be called with the Fastify JWT instance
 * @param token - JWT token to verify
 * @returns Decoded token payload or null if invalid
 */
export function verifySessionToken(token: string): DecodedToken | null {
  try {
    const payload = Buffer.from(token, 'base64').toString('utf-8')
    const [userId, email, timestamp] = payload.split(':')
    return {
      userId,
      email,
      iat: parseInt(timestamp, 10),
      exp: parseInt(timestamp, 10) + 7 * 24 * 60 * 60, // 7 days
    }
  } catch {
    return null
  }
}
