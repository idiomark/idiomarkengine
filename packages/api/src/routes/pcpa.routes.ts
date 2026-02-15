/**
 * PCPA Analytics Routes
 *
 * REST API for PCP Analytics (PCPA) service
 */

import { FastifyInstance } from 'fastify';
import { PCPAService } from '../services/pcpa.service';

export async function pcpaRoutes(fastify: FastifyInstance): Promise<void> {
  // Record an interaction event
  fastify.post('/api/v1/pcpa/events', async (request, reply) => {
    await PCPAService.recordEvent(request, reply);
  });

  // Get events for a human
  fastify.get('/api/v1/pcpa/events/:human_pcp_id', async (request, reply) => {
    await PCPAService.getEvents(request, reply);
  });

  // Get aggregated analytics
  fastify.get('/api/v1/pcpa/analytics/:human_pcp_id', async (request, reply) => {
    await PCPAService.getAnalytics(request, reply);
  });

  // Update robot effectiveness score
  fastify.post('/api/v1/pcpa/robots/:robot_id/effectiveness', async (request, reply) => {
    await PCPAService.updateEffectiveness(request, reply);
  });
}
