/**
 * Profile routes
 */

import { FastifyInstance } from 'fastify';
import { ProfileService } from '../services/profile.service';
import { authenticateToken } from '../middleware/auth.middleware';

export async function profileRoutes(fastify: FastifyInstance) {
  // All profile routes require authentication
  fastify.addHook('onRequest', authenticateToken);

  // List all profiles
  fastify.get('/', async (request, reply) => {
    await ProfileService.listProfiles(request, reply);
  });

  // Get a specific profile
  fastify.get('/:id', async (request, reply) => {
    await ProfileService.getProfile(request, reply);
  });

  // Create a new profile
  fastify.post('/', async (request, reply) => {
    await ProfileService.createProfile(request, reply);
  });

  // Update a profile
  fastify.put('/:id', async (request, reply) => {
    await ProfileService.updateProfile(request, reply);
  });

  // Delete a profile
  fastify.delete('/:id', async (request, reply) => {
    await ProfileService.deleteProfile(request, reply);
  });

  // Generate share token
  fastify.post('/:id/share', async (request, reply) => {
    await ProfileService.generateShareToken(request, reply);
  });

  // Import shared profile (no auth required for import, but we need to know who to import for)
  fastify.register(async (fastify: FastifyInstance) => {
    fastify.addHook('onRequest', authenticateToken);
    fastify.get('/import/:token', async (request, reply) => {
      await ProfileService.importProfile(request, reply);
    });
  });
}
