/**
 * Authentication Middleware
 *
 * Provides `requireAuth` middleware for validating JWT tokens from the
 * `session_token` cookie and attaching user data to `request.user`.
 */

import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';

// ============================================================================
// Types
// ============================================================================

/**
 * Authenticated user payload extracted from JWT token
 */
export interface AuthenticatedUser {
  userId: string;
  email: string;
  oauthProvider?: string;
  iat?: number;
  exp?: number;
}

// ============================================================================
// Middleware
// ============================================================================

/**
 * Require authentication middleware
 *
 * Validates JWT from `session_token` cookie and attaches decoded
 * payload to `request.user`. Returns 401 if no token or invalid token.
 *
 * @example
 * ```typescript
 * fastify.get('/protected', { preHandler: requireAuth }, async (request, reply) => {
 *   return { user: request.user };
 * });
 * ```
 */
export function requireAuth(
  request: FastifyRequest,
  reply: FastifyReply,
  done: HookHandlerDoneFunction
): void {
  const token = request.cookies.session_token;

  if (!token) {
    reply.status(401).send({
      error: 'Unauthorized',
      message: 'No session token provided',
    });
    return;
  }

  try {
    const decoded = request.server.jwt.verify<AuthenticatedUser>(token);
    request.user = decoded;
    done();
  } catch (error) {
    reply.status(401).send({
      error: 'Unauthorized',
      message: 'Invalid or expired session token',
    });
  }
}

// Re-export types for convenience
export type { AuthenticatedUser as User };
