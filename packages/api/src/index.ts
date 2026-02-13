/**
 * PCP Cloud API - Main Server
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import postgres from '@fastify/postgres';
import redis from '@fastify/redis';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import cookie from '@fastify/cookie';

import { authRoutes } from './routes/auth.routes';
import { profileRoutes } from './routes/profile.routes';
import { healthRoutes } from './routes/health.routes';
import { guestSessionRoutes } from './routes/api/guest-session';
import { initDatabase } from './utils/database';
import { initEncryption } from './utils/encryption';
import { initGuestSessionStore } from './lib/session-store';

const PORT = parseInt(process.env.PORT || '3000');
const HOST = process.env.HOST || '0.0.0.0';

async function buildServer() {
  const server = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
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
    origin: true, // Allow all origins for browser extension
    credentials: true,
  });

  await server.register(cookie, {
    secret: process.env.COOKIE_SECRET || 'development-cookie-secret-change-in-production',
  });

  await server.register(jwt, {
    secret: process.env.JWT_SECRET || 'development-secret-key-change-in-production',
  });

  await server.register(postgres, {
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/pcp_cloud',
  });

  await server.register(redis, {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  });

  // Register Swagger documentation
  await server.register(swagger, {
    openapi: {
      info: {
        title: 'PCP Cloud API',
        description: 'Backend service for PCP profile storage and authentication',
        version: '1.0.0',
      },
      servers: [
        {
          url: 'http://localhost:3000',
          description: 'Development server',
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
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });

  // Initialize encryption
  await initEncryption();

  // Initialize database tables
  try {
    await initDatabase(server.pg);
  } catch (error) {
    server.log.error('Failed to initialize database tables:', error);
    // Continue anyway - tables might already exist
  }

  // Initialize guest session store with Redis
  try {
    initGuestSessionStore(server.redis);
    server.log.info('Guest session store initialized');
  } catch (error) {
    server.log.error('Failed to initialize guest session store:', error);
    // Continue anyway - Redis might be unavailable in development
  }

  // Register routes
  await server.register(healthRoutes, { prefix: '/health' });
  await server.register(authRoutes, { prefix: '/api/v1/auth' });
  await server.register(profileRoutes, { prefix: '/api/v1/profiles' });
  await server.register(guestSessionRoutes, { prefix: '/api/v1' });

  // Root endpoint
  server.get('/', async (request, reply) => {
    reply.send({
      name: 'PCP Cloud API',
      version: '1.0.0',
      status: 'running',
      endpoints: {
        health: '/health',
        docs: '/docs',
        auth: '/api/v1/auth',
        profiles: '/api/v1/profiles',
        guestSessions: '/api/v1/guest-sessions',
      },
    });
  });

  // Error handler
  server.setErrorHandler((error, request, reply) => {
    request.log.error(error);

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
  const server = await buildServer();

  try {
    await server.listen({ port: PORT, host: HOST });
    console.log(`Server listening on http://${HOST}:${PORT}`);
    console.log(`API Documentation available at http://${HOST}:${PORT}/docs`);
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
}

// Start server if running directly
if (require.main === module) {
  start();
}

export { buildServer };
