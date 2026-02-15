/**
 * Threads Routes
 *
 * Routes for Threads.net platform integration
 */

import { FastifyInstance } from 'fastify';
import { ThreadsService } from '../services/threads.service';
import { authenticateToken } from '../middleware/auth.middleware';

export async function threadsRoutes(fastify: FastifyInstance) {
  // All threads routes require authentication
  fastify.addHook('onRequest', authenticateToken);

  // Connect Threads account
  fastify.post('/connect', async (request, reply) => {
    await ThreadsService.connectThreads(request, reply);
  });

  // Get connection status
  fastify.get('/status', async (request, reply) => {
    await ThreadsService.getConnectionStatus(request, reply);
  });

  // Disconnect Threads account
  fastify.delete('/disconnect', async (request, reply) => {
    await ThreadsService.disconnectThreads(request, reply);
  });

  // Fetch threads data from Threads API
  fastify.get('/fetch', async (request, reply) => {
    await ThreadsService.fetchThreads(request, reply);
  });

  // List stored threads
  fastify.get('/', async (request, reply) => {
    await ThreadsService.listThreads(request, reply);
  });

  // Get a specific thread
  fastify.get('/:id', async (request, reply) => {
    await ThreadsService.getThread(request, reply);
  });

  // Delete a thread
  fastify.delete('/:id', async (request, reply) => {
    await ThreadsService.deleteThread(request, reply);
  });
}
