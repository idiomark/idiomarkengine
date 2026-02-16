/**
 * Robot routes
 */

import { FastifyInstance } from 'fastify';
import { RobotService } from '../../services/robot.service';
import { authenticateToken } from '../../middleware/auth.middleware';

export async function robotRoutes(fastify: FastifyInstance) {
  // All robot routes require authentication
  fastify.addHook('onRequest', authenticateToken);

  // List all robots with filtering
  fastify.get('/', async (request, reply) => {
    await RobotService.listRobots(request, reply);
  });

  // Get a specific robot profile
  fastify.get('/:id', async (request, reply) => {
    await RobotService.getRobotProfile(request, reply);
  });

  // Create a new robot profile
  fastify.post('/', async (request, reply) => {
    await RobotService.createRobotProfile(request, reply);
  });

  // Update a robot profile
  fastify.put('/:id', async (request, reply) => {
    await RobotService.updateRobotProfile(request, reply);
  });

  // Delete a robot profile
  fastify.delete('/:id', async (request, reply) => {
    await RobotService.deleteRobotProfile(request, reply);
  });

  // Find matching robots for a human PCP
  fastify.post('/match', async (request, reply) => {
    await RobotService.findMatches(request, reply);
  });

  // Get robot performance metrics
  fastify.get('/:id/metrics', async (request, reply) => {
    await RobotService.getPerformanceMetrics(request, reply);
  });

  // Update robot performance metrics (internal use)
  fastify.post('/:id/metrics', async (request, reply) => {
    await RobotService.updatePerformanceMetrics(request, reply);
  });
}
