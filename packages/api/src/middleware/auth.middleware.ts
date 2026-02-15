/**
 * Authentication middleware
 */

import { FastifyRequest, FastifyReply } from 'fastify';

/**
 * Verify JWT authentication middleware
 */
export async function authenticateToken(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    await request.jwtVerify();
  } catch (error) {
    reply.status(401).send({
      error: 'Unauthorized',
      message: 'Invalid or expired token',
    });
  }
}
