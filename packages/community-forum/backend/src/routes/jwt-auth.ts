/**
 * JWT Authentication Routes
 *
 * Provides endpoints for validating JWT tokens issued by the main PCP API.
 * Tokens can be provided via:
 * - Authorization: Bearer <token> header
 * - session_token cookie
 */

import { Hono } from 'hono'
import { createHonoAuthMiddleware } from '@idiomark/shared-auth/hono'
import {
  verifyToken,
  extractToken,
  type AuthConfig,
  type AuthUser,
} from '@idiomark/shared-auth'

// ============================================================================
// Types
// ============================================================================

interface JwtAuthVariables {
  user?: AuthUser
}

// ============================================================================
// Configuration
// ============================================================================

// JWT secret from environment - must match the main API's JWT_SECRET
const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET not set. JWT authentication will not work.')
}

// Auth configuration for the shared-auth middleware
const authConfig: AuthConfig = {
  jwtSecret: JWT_SECRET,
}

// ============================================================================
// Middleware
// ============================================================================

/**
 * JWT authentication middleware
 * Validates tokens from Authorization header or session_token cookie
 * Attaches user info to context if valid
 */
export const jwtAuthMiddleware = createHonoAuthMiddleware({
  ...authConfig,
  publicRoutes: [
    '/health',
    '/api/auth/verify', // verify endpoint handles its own auth
  ],
})

/**
 * Optional JWT authentication - extracts user if present but doesn't require it
 */
export async function optionalJwtAuth(c: any, next: any) {
  const authHeader = c.req.header('Authorization')
  const cookieHeader = c.req.header('Cookie')
  const token = extractToken(authHeader, cookieHeader, 'session_token')

  if (token && JWT_SECRET) {
    try {
      const user = await verifyToken(token, authConfig)
      c.set('user', user)
    } catch {
      // Token invalid - continue without user
    }
  }

  await next()
}

// ============================================================================
// Routes
// ============================================================================

export const jwtAuthRouter = new Hono<{ Variables: JwtAuthVariables }>()

/**
 * GET /api/auth/verify
 *
 * Verifies the JWT token and returns the authenticated user's info.
 * Used by other forum routes to check authentication status.
 *
 * Headers:
 * - Authorization: Bearer <token> (optional)
 * - Cookie: session_token=<token> (optional)
 *
 * Response:
 * - 200: { authenticated: true, user: { userId, email, oauthProvider } }
 * - 401: { authenticated: false, error: "message" }
 */
jwtAuthRouter.get('/verify', async (c) => {
  const authHeader = c.req.header('Authorization')
  const cookieHeader = c.req.header('Cookie')
  const token = extractToken(authHeader, cookieHeader, 'session_token')

  if (!token) {
    return c.json({
      authenticated: false,
      error: 'No token provided',
    }, 401)
  }

  if (!JWT_SECRET) {
    console.error('JWT_SECRET not configured')
    return c.json({
      authenticated: false,
      error: 'Server configuration error',
    }, 500)
  }

  try {
    const user = await verifyToken(token, authConfig)
    return c.json({
      authenticated: true,
      user: {
        userId: user.userId,
        email: user.email,
        oauthProvider: user.oauthProvider,
      },
    })
  } catch (error: any) {
    return c.json({
      authenticated: false,
      error: error.message || 'Invalid or expired token',
    }, 401)
  }
})

/**
 * GET /api/auth/me
 *
 * Returns the current authenticated user's info.
 * Requires valid JWT token.
 *
 * Headers:
 * - Authorization: Bearer <token>
 * - OR Cookie: session_token=<token>
 *
 * Response:
 * - 200: { userId, email, oauthProvider }
 * - 401: { error: "message" }
 */
jwtAuthRouter.get('/me', optionalJwtAuth, async (c) => {
  const user = c.get('user')

  if (!user) {
    return c.json({
      error: 'Unauthorized',
      message: 'Authentication required',
    }, 401)
  }

  return c.json({
    userId: user.userId,
    email: user.email,
    oauthProvider: user.oauthProvider,
  })
})

export default jwtAuthRouter
