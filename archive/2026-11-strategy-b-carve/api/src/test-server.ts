/**
 * Test server with mock database for development/testing
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';

import { authRoutes } from './routes/auth.routes';
import { profileRoutes } from './routes/profile.routes';
import { healthRoutes } from './routes/health.routes';
import { createMockPool } from './utils/mock-db';
import { initEncryption } from './utils/encryption';
import { initSignupRoute } from './routes/api/auth/signup';
import { initLoginRoute } from './routes/api/auth/login';
import { initGuestSessionStore } from './lib/session-store';

const PORT = 3001;

async function buildTestServer() {
  const server = Fastify({
    logger: {
      level: 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    },
  });

  // Register plugins
  await server.register(cors, {
    origin: true,
    credentials: true,
  });

  await server.register(jwt, {
    secret: 'test-secret-key',
  });

  // Register Swagger documentation
  await server.register(swagger, {
    openapi: {
      info: {
        title: 'PCP Cloud API - Test',
        description: 'Test environment with mock database',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${PORT}`,
          description: 'Test server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  await server.register(swaggerUI, {
    routePrefix: '/docs',
  });

  // Initialize encryption
  await initEncryption();

  // Set up mock database
  const mockPool = createMockPool();

  // Decorate request with mock pg
  server.decorate('pg', mockPool);

  // Initialize user store with mock database
  initSignupRoute(mockPool);
  initLoginRoute(mockPool);

  // Decorate request with mock redis (basic implementation)
  const mockRedis = {
    async ping() {
      return 'PONG';
    },
    async get(key: string) {
      return null;
    },
    async set(key: string, value: string) {
      return 'OK';
    },
    async setex(key: string, seconds: number, value: string) {
      return 'OK';
    },
    async del(key: string) {
      return 1;
    },
  };
  server.decorate('redis', mockRedis);

  // Initialize guest session store with mock redis
  initGuestSessionStore(mockRedis as any);

  // Register routes
  await server.register(healthRoutes, { prefix: '/health' });
  await server.register(authRoutes, { prefix: '/api/v1/auth' });
  await server.register(profileRoutes, { prefix: '/api/v1/profiles' });

  // Root endpoint
  server.get('/', async (request, reply) => {
    reply.send({
      name: 'PCP Cloud API - Test',
      version: '1.0.0',
      environment: 'test',
      database: 'mock',
      status: 'running',
      endpoints: {
        health: '/health',
        docs: '/docs',
        auth: '/api/v1/auth',
        profiles: '/api/v1/profiles',
      },
    });
  });

  // Error handler
  server.setErrorHandler((error, request, reply) => {
    server.log.error(error);

    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';

    reply.status(statusCode).send({
      error: error.name || 'Error',
      message,
      statusCode,
    });
  });

  // 404 handler
  server.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      error: 'Not Found',
      message: `Route ${request.method} ${request.url} not found`,
      statusCode: 404,
    });
  });

  return server;
}

async function start() {
  const server = await buildTestServer();

  try {
    await server.listen({ port: PORT, host: '127.0.0.1' });
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║                    PCP Cloud API - TEST                       ║
╠════════════════════════════════════════════════════════════════╣
║  Server: http://127.0.0.1:${PORT}                           ║
║  Docs:   http://127.0.0.1:${PORT}/docs                       ║
║                                                                ║
║  Database: MOCK (in-memory, data resets on restart)           ║
║  Status: Ready for testing                                     ║
╚════════════════════════════════════════════════════════════════╝
    `);
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

export { buildTestServer };
