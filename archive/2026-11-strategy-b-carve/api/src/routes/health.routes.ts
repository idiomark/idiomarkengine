/**
 * Health check routes
 */

import { FastifyInstance } from 'fastify';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/', async (request, reply) => {
    const { pg, redis } = fastify as any;

    // Redis is optional - only enabled if REDIS_ENABLED=true
    const redisEnabled = process.env.REDIS_ENABLED === 'true';

    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        database: 'unknown',
        redis: redisEnabled ? 'unknown' : 'disabled',
      },
    };

    // Check database (required)
    try {
      await pg.query('SELECT 1');
      health.services.database = 'connected';
    } catch (error) {
      health.services.database = 'disconnected';
      health.status = 'degraded';
    }

    // Check Redis only if explicitly enabled
    if (redisEnabled) {
      try {
        await redis.ping();
        health.services.redis = 'connected';
      } catch (error) {
        health.services.redis = 'disconnected';
        health.status = 'degraded';
      }
    }

    const statusCode = health.status === 'ok' ? 200 : 503;
    reply.status(statusCode).send(health);
  });
}
