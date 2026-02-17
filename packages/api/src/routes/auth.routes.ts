/**
 * Authentication routes
 */

import { FastifyInstance } from 'fastify';
import { AuthService } from '../services/auth.service';
import { signupRoutes, initSignupRoute } from './api/auth/signup';
import { loginRoutes, initLoginRoute } from './api/auth/login';
import { logoutRoutes } from './api/auth/logout';
import { meRoutes } from './api/auth/me';
import { githubOAuthRoutes } from './api/auth/oauth-github';
import { serviceTokenRoutes } from './api/auth/service-token';
import { adapterSignupRoutes } from './api/auth/adapter-signup';
import { challengeRoutes } from './api/auth/challenge';

export async function authRoutes(fastify: FastifyInstance) {
  // Initialize user store with database connection
  if (fastify.pg) {
    initSignupRoute(fastify.pg);
    initLoginRoute(fastify.pg);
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

  // GitHub OAuth routes
  await fastify.register(githubOAuthRoutes);

  // Email/password auth routes
  await fastify.register(signupRoutes);
  await fastify.register(loginRoutes);
  await fastify.register(logoutRoutes);

  // Current user endpoint (optional auth - returns guest status if not authenticated)
  await fastify.register(meRoutes);

  // Service-to-service authentication routes
  await fastify.register(serviceTokenRoutes);

  // Adapter-based signup with identity generation
  await fastify.register(adapterSignupRoutes);

  // Challenge-based authentication for self-sovereign identity
  await fastify.register(challengeRoutes);
}
