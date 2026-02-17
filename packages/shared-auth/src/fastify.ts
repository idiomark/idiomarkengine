/**
 * Fastify Authentication Middleware
 *
 * JWT verification middleware for Fastify-based services.
 */

import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify'
import { verifyToken, extractBearerToken, AuthConfig, AuthUser } from './index'

// Extend FastifyRequest with user property
declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthUser
  }
}

export interface FastifyAuthOptions extends AuthConfig {
  // Routes that don't require authentication
  publicRoutes?: string[]
  // Routes that allow optional authentication
  optionalRoutes?: string[]
  // Custom error handler
  onError?: (request: FastifyRequest, reply: FastifyReply, error: Error) => void
}

/**
 * Create Fastify authentication middleware
 */
export function createFastifyAuthMiddleware(options: FastifyAuthOptions) {
  const publicRoutes = new Set(options.publicRoutes || [])
  const optionalRoutes = new Set(options.optionalRoutes || [])

  return async function authMiddleware(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const path = request.url

    // Skip public routes
    if (publicRoutes.has(path)) {
      return
    }

    // Extract token
    const token = extractBearerToken(request.headers.authorization)

    // Handle optional routes
    if (optionalRoutes.has(path)) {
      if (token) {
        try {
          request.user = await verifyToken(token, options)
        } catch (error) {
          // Token invalid but optional - just continue without user
          request.user = undefined
        }
      }
      return
    }

    // Required authentication
    if (!token) {
      const error = new Error('Missing authorization token')
      if (options.onError) {
        options.onError(request, reply, error)
      } else {
        reply.code(401).send({
          error: 'Unauthorized',
          message: 'Missing authorization token',
        })
      }
      return
    }

    try {
      request.user = await verifyToken(token, options)
    } catch (error: any) {
      if (options.onError) {
        options.onError(request, reply, error)
      } else {
        reply.code(401).send({
          error: 'Unauthorized',
          message: error.message || 'Invalid token',
        })
      }
    }
  }
}

/**
 * Require authentication - use as a route hook
 */
export function requireAuth(
  request: FastifyRequest,
  reply: FastifyReply,
  done: HookHandlerDoneFunction
) {
  if (!request.user) {
    reply.code(401).send({
      error: 'Unauthorized',
      message: 'Authentication required',
    })
    return
  }
  done()
}

/**
 * Optional authentication - use as a route hook
 * Sets user if token is valid, but doesn't require it
 */
export function optionalAuth(
  _request: FastifyRequest,
  _reply: FastifyReply,
  done: HookHandlerDoneFunction
) {
  // User is already set by middleware if token was valid
  // Just continue regardless
  done()
}

export default createFastifyAuthMiddleware
