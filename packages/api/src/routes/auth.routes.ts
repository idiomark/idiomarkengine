/**
 * Authentication routes
 */

import { FastifyInstance } from 'fastify';
import { AuthService } from '../services/auth.service';
import { signupRoutes, initSignupRoute } from './api/auth/signup';

export async function authRoutes(fastify: FastifyInstance) {
  // Initialize user store with database connection
  if (fastify.pg) {
    initSignupRoute(fastify.pg);
  }

  // OAuth routes
  fastify.post('/oauth', async (request, reply) => {
    await AuthService.exchangeToken(request, reply);
  });

  fastify.post('/refresh', async (request, reply) => {
    await AuthService.refreshToken(request, reply);
  });

  fastify.get('/verify', async (request, reply) => {
    await AuthService.verifyToken(request, reply);
  });

  // Email/password signup routes
  await fastify.register(signupRoutes);
}
