/**
 * Hono Authentication Middleware
 *
 * JWT verification middleware for Hono-based services.
 * Supports token from:
 * - Authorization: Bearer <token> header
 * - session_token cookie
 */

import { Context, Next } from 'hono'
import { verifyToken, extractToken, AuthConfig, AuthUser } from './index'

export interface HonoAuthOptions extends AuthConfig {
  // Routes that don't require authentication (prefixes)
  publicRoutes?: string[]
  // Cookie name to check for token (default: 'session_token')
  cookieName?: string
  // Custom error handler
  onError?: (c: Context, error: Error) => Response
}

/**
 * Create Hono authentication middleware
 */
export function createHonoAuthMiddleware(options: HonoAuthOptions) {
  const publicRoutes = options.publicRoutes || []
  const cookieName = options.cookieName || 'session_token'

  return async function authMiddleware(c: Context, next: Next) {
    const path = c.req.path

    // Check if route is public
    const isPublic = publicRoutes.some(route => path.startsWith(route))
    if (isPublic) {
      return next()
    }

    // Extract token from Authorization header or cookie
    const authHeader = c.req.header('Authorization')
    const cookieHeader = c.req.header('Cookie')
    const token = extractToken(authHeader, cookieHeader, cookieName)

    if (!token) {
      if (options.onError) {
        return options.onError(c, new Error('Missing authorization token'))
      }
      return c.json(
        {
          error: 'Unauthorized',
          message: 'Missing authorization token',
        },
        401
      )
    }

    try {
      const user = await verifyToken(token, options)
      c.set('user' as any, user)
      return next()
    } catch (error: any) {
      if (options.onError) {
        return options.onError(c, error)
      }
      return c.json(
        {
          error: 'Unauthorized',
          message: error.message || 'Invalid token',
        },
        401
      )
    }
  }
}

/**
 * Get authenticated user from context
 */
export function getAuthUser(c: Context): AuthUser | undefined {
  return c.get('user' as any)
}

/**
 * Require authentication - throws if not authenticated
 */
export function requireAuthUser(c: Context): AuthUser {
  const user = getAuthUser(c)
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}

/**
 * Create a middleware that requires specific OAuth provider
 */
export function requireOAuthProvider(provider: string) {
  return async function (c: Context, next: Next) {
    const user = getAuthUser(c)

    if (!user) {
      return c.json(
        {
          error: 'Unauthorized',
          message: 'Authentication required',
        },
        401
      )
    }

    if (user.oauthProvider !== provider) {
      return c.json(
        {
          error: 'Forbidden',
          message: `${provider} authentication required`,
        },
        403
      )
    }

    return next()
  }
}

export default createHonoAuthMiddleware
