/**
 * Encrypted Profile Routes
 *
 * API routes for encrypted profile storage with per-user encryption keys
 */

import { FastifyInstance } from 'fastify'
import { ProfileEncryptedService } from '../services/profile-encrypted.service'
import { authenticateToken } from '../middleware/auth.middleware'

export async function profileEncryptedRoutes(fastify: FastifyInstance) {
  // All profile routes require authentication
  fastify.addHook('onRequest', authenticateToken)

  // List all profiles
  fastify.get('/', async (request, reply) => {
    await ProfileEncryptedService.listProfiles(request, reply)
  })

  // Get a specific profile
  fastify.get('/:id', async (request, reply) => {
    await ProfileEncryptedService.getProfile(request, reply)
  })

  // Create a new profile
  fastify.post('/', async (request, reply) => {
    await ProfileEncryptedService.createProfile(request, reply)
  })

  // Update a profile
  fastify.put('/:id', async (request, reply) => {
    await ProfileEncryptedService.updateProfile(request, reply)
  })

  // Delete a profile
  fastify.delete('/:id', async (request, reply) => {
    await ProfileEncryptedService.deleteProfile(request, reply)
  })

  // Generate share token
  fastify.post('/:id/share', async (request, reply) => {
    await ProfileEncryptedService.generateShareToken(request, reply)
  })

  // Import shared profile (no auth required for import, but we need to know who to import for)
  fastify.register(async (fastify: FastifyInstance) => {
    fastify.addHook('onRequest', authenticateToken)
    fastify.get('/import/:token', async (request, reply) => {
      await ProfileEncryptedService.importProfile(request, reply)
    })
  })
}
