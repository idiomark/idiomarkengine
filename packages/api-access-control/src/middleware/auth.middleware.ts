/**
 * Authentication Middleware
 * JWT-based authentication using tokens from the PCP Cloud API
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import jwt from '@fastify/jwt';

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

declare module 'fastify' {
  interface FastifyRequest {
    user?: JWTPayload;
  }
}

export interface AuthMiddlewareOptions {
  secret?: string;
  optional?: boolean;
  roles?: string[];
}

/**
 * Verify JWT token from Authorization header
 */
export async function authenticateToken(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: 'Missing Authorization header',
        statusCode: 401,
      });
    }

    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: 'Missing token',
        statusCode: 401,
      });
    }

    // Verify token using server's JWT plugin
    const decoded = request.server.jwt.verify<JWTPayload>(token);

    // Attach user to request
    request.user = decoded;
  } catch (error) {
    return reply.status(401).send({
      error: 'Unauthorized',
      message: 'Invalid or expired token',
      statusCode: 401,
    });
  }
}

/**
 * Optional authentication - attaches user if token is present
 */
export async function optionalAuth(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return;
    }

    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      return;
    }

    const decoded = request.server.jwt.verify<JWTPayload>(token);
    request.user = decoded;
  } catch (error) {
    // Silently fail for optional auth
  }
}

/**
 * Check if user has required role
 */
export async function requireRole(...roles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    if (!request.user) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: 'Authentication required',
        statusCode: 401,
      });
    }

    // Get user roles from database
    const userRoles = await getUserRoles(request.server as any, request.user.userId);

    const hasRole = roles.some(role => userRoles.includes(role));

    if (!hasRole) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: `Required role: ${roles.join(' or ')}`,
        statusCode: 403,
      });
    }
  };
}

/**
 * Helper function to get user roles from database
 */
async function getUserRoles(server: any, userId: string): Promise<string[]> {
  try {
    const client = await server.pg.connect();
    const result = await client.query(
      'SELECT DISTINCT unnest($1::text[]) as role',
      [['user']] // Default role - would query actual roles from DB
    );
    client.release();

    return result.rows.map((row: any) => row.role);
  } catch (error) {
    console.error('Error getting user roles:', error);
    return ['user'];
  }
}

/**
 * Factory function to create auth middleware with options
 */
export function createAuthMiddleware(options: AuthMiddlewareOptions = {}) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    if (options.optional) {
      await optionalAuth(request, reply);
    } else {
      await authenticateToken(request, reply);
    }

    // If authentication succeeded and roles are required
    if (request.user && options.roles && options.roles.length > 0) {
      const userRoles = await getUserRoles(request.server as any, request.user.userId);
      const hasRole = options.roles.some(role => userRoles.includes(role));

      if (!hasRole) {
        return reply.status(403).send({
          error: 'Forbidden',
          message: `Required role: ${options.roles.join(' or ')}`,
          statusCode: 403,
        });
      }
    }
  };
}

/**
 * Extract user ID from request
 */
export function extractUserId(request: FastifyRequest): string {
  if (!request.user?.userId) {
    throw new Error('User not authenticated');
  }
  return request.user.userId;
}

/**
 * Generate JWT token for a user
 */
export async function generateToken(
  server: any,
  payload: JWTPayload,
  expiresIn: string = '7d'
): Promise<string> {
  return server.jwt.sign(payload, { expiresIn });
}
