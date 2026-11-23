/**
 * Service Authentication Middleware
 *
 * Provides `requireServiceAuth` middleware for validating service JWT tokens.
 * Service tokens are used for service-to-service communication and have a
 * different payload structure than user tokens.
 *
 * Usage:
 *   fastify.get('/internal/endpoint', { preHandler: requireServiceAuth }, handler)
 */

import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from 'fastify';

// ============================================================================
// Types
// ============================================================================

/**
 * Service token payload structure (must match service-token.ts)
 */
export interface ServiceTokenPayload {
  serviceId: string;
  type: 'service';
  iat?: number;
  exp?: number;
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Header name for service token (can use Authorization Bearer or custom header)
 */
const SERVICE_TOKEN_HEADER = 'x-service-token';

// ============================================================================
// Middleware
// ============================================================================

/**
 * Require service authentication middleware
 *
 * Validates a service JWT from either:
 * - Authorization: Bearer <token> header
 * - X-Service-Token custom header
 *
 * Attaches the decoded payload to `request.service` on success.
 * Returns 401 if no token or invalid token.
 *
 * @example
 * ```typescript
 * fastify.get('/internal/data', { preHandler: requireServiceAuth }, async (request, reply) => {
 *   const serviceId = request.service?.serviceId;
 *   return { message: `Hello, ${serviceId}!` };
 * });
 * ```
 */
export function requireServiceAuth(
  request: FastifyRequest,
  reply: FastifyReply,
  done: HookHandlerDoneFunction
): void {
  // Try to get token from Authorization header first, then custom header
  let token: string | null = null;

  const authHeader = request.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  } else if (request.headers[SERVICE_TOKEN_HEADER]) {
    token = request.headers[SERVICE_TOKEN_HEADER] as string;
  }

  if (!token) {
    reply.status(401).send({
      error: 'Unauthorized',
      message: 'No service token provided. Use Authorization: Bearer <token> or X-Service-Token header.',
    });
    return;
  }

  try {
    const decoded = request.server.jwt.verify<ServiceTokenPayload>(token);

    // Verify this is actually a service token (has type: 'service')
    if (decoded.type !== 'service') {
      reply.status(401).send({
        error: 'Unauthorized',
        message: 'Invalid token type. Expected service token.',
      });
      return;
    }

    // Attach service info to request
    request.service = decoded;
    done();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      reply.status(401).send({
        error: 'Unauthorized',
        message: 'Service token has expired.',
      });
    } else if (error.name === 'JsonWebTokenError') {
      reply.status(401).send({
        error: 'Unauthorized',
        message: 'Invalid service token.',
      });
    } else {
      reply.status(401).send({
        error: 'Unauthorized',
        message: 'Service token verification failed.',
      });
    }
  }
}

// ============================================================================
// Optional Service Auth Middleware
// ============================================================================

/**
 * Optional service authentication middleware
 *
 * Similar to requireServiceAuth, but does not reject requests without a token.
 * Useful for endpoints that behave differently for authenticated services.
 *
 * @example
 * ```typescript
 * fastify.get('/public-data', { preHandler: optionalServiceAuth }, async (request, reply) => {
 *   if (request.service) {
 *     // Service-specific response
 *     return { data: 'extended data for services' };
 *   }
 *   return { data: 'public data' };
 * });
 * ```
 */
export function optionalServiceAuth(
  request: FastifyRequest,
  reply: FastifyReply,
  done: HookHandlerDoneFunction
): void {
  // Try to get token from Authorization header first, then custom header
  let token: string | null = null;

  const authHeader = request.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  } else if (request.headers[SERVICE_TOKEN_HEADER]) {
    token = request.headers[SERVICE_TOKEN_HEADER] as string;
  }

  // No token provided - continue without service context
  if (!token) {
    done();
    return;
  }

  try {
    const decoded = request.server.jwt.verify<ServiceTokenPayload>(token);

    // Only attach if it's a valid service token
    if (decoded.type === 'service') {
      request.service = decoded;
    }
  } catch {
    // Ignore errors for optional auth - just don't attach service context
  }

  done();
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Type guard to check if a request has service authentication
 */
export function isServiceRequest(request: FastifyRequest): request is FastifyRequest & { service: ServiceTokenPayload } {
  return request.service !== undefined && request.service.type === 'service';
}

/**
 * Extract service ID from an authenticated request
 * Returns null if the request is not from an authenticated service
 */
export function getServiceId(request: FastifyRequest): string | null {
  return request.service?.serviceId ?? null;
}
