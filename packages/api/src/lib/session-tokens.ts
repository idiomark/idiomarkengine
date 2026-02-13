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
 * This is a placeholder - actual token creation is done by Fastify JWT
 * @param userId - User's UUID
 * @param email - User's email
 * @returns JWT session token (placeholder - use Fastify JWT in routes)
 */
export function createSessionToken(userId: string, email: string): string {
  // This is a placeholder for compatibility
  // Actual JWT tokens are created by Fastify JWT in the routes
  const payload = `${userId}:${email}:${Date.now()}`
  return Buffer.from(payload).toString('base64')
}

/**
 * Verify a session token
 * This is a placeholder - actual verification is done by Fastify JWT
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

/**
 * Helper to get token expiration time in seconds
 * @param days - Number of days until expiration
 * @returns Seconds until expiration
 */
export function getExpirationTime(days: number = 7): number {
  return Math.floor(Date.now() / 1000) + days * 24 * 60 * 60
}
