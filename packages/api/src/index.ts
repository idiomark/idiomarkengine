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
import { threadsRoutes } from './routes/threads.routes';
import { postsRoutes } from './routes/posts.routes';
import { auditRoutes } from './routes/mcl/audit.routes';
import { robotRoutes } from './routes/robot';
import { activityRoutes } from './routes/api/activity';
import { crystalRoutes, crystalAdminRoutes, transferRoutes } from './routes/crystals';
import { initDatabase } from './utils/database';
import { initEncryption } from './utils/encryption';
import { initGuestSessionStore } from './lib/session-store';
import { initGuestRateLimitStore } from './middleware/guest-rate-limit';

const PORT = parseInt(process.env.PORT || '3000');
const HOST = process.env.HOST || '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// CORS: whitelist allowed origins (comma-separated in env)
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000', 'http://localhost:3001'];

// Validate required secrets in production
if (IS_PRODUCTION) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required in production');
  }
  if (!process.env.COOKIE_SECRET) {
    throw new Error('COOKIE_SECRET environment variable is required in production');
  }
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required in production');
  }
}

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
    origin: ALLOWED_ORIGINS,
    credentials: true,
  });

  await server.register(cookie, {
    secret: process.env.COOKIE_SECRET || 'dev-cookie-secret-do-not-use-in-prod',
  });

  await server.register(jwt, {
    secret: process.env.JWT_SECRET || 'dev-jwt-secret-do-not-use-in-prod',
  });

  // Parse DATABASE_URL and add SSL for Neon
  const databaseUrl = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/pcp_cloud';
  const isNeon = databaseUrl.includes('neon.tech');

  await server.register(postgres, {
    connectionString: databaseUrl,
    // Neon requires SSL - add explicit config
    ...(isNeon && {
      ssl: {
        rejectUnauthorized: false,
      },
    }),
  });

  // The service layer (src/services, src/routes/mfa.routes.ts) is written
  // against the DatabaseService contract from src/types/index.ts, which adds
  // `queryOne` (first row or null) on top of the raw pg pool. Provide it here
  // at the composition root so every consumer gets it.
  const pgDb = server.pg as typeof server.pg & {
    queryOne<T>(text: string, params?: unknown[]): Promise<T | null>;
  };
  pgDb.queryOne = async <T>(text: string, params?: unknown[]): Promise<T | null> => {
    const result = await server.pg.query(text, params);
    return (result.rows[0] as T | undefined) ?? null;
  };

  // Redis is optional - used for session caching (disabled by default in development)
  const redisEnabled = process.env.REDIS_ENABLED === 'true';
  if (redisEnabled) {
    try {
      await server.register(redis, {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        closeClient: true,
      });
      server.log.info('Redis connected');
    } catch (error) {
      server.log.warn('Redis not available - session caching disabled');
    }
  } else {
    server.log.info('Redis disabled - using in-memory sessions for development');
  }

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
    server.log.error({ error }, 'Failed to initialize database tables');
    // Continue anyway - tables might already exist
  }

  // Initialize guest session store with Redis (if available)
  if (server.redis) {
    try {
      initGuestSessionStore(server.redis);
      server.log.info('Guest session store initialized with Redis');
    } catch (error) {
      server.log.warn({ error }, 'Failed to initialize Redis guest session store');
    }
  } else {
    server.log.info('Guest session store using in-memory fallback');
  }

  // Initialize guest rate limit store with Redis (if available)
  if (server.redis) {
    try {
      initGuestRateLimitStore(server.redis);
      server.log.info('Guest rate limit store initialized with Redis');
    } catch (error) {
      server.log.warn({ error }, 'Failed to initialize Redis rate limit store');
    }
  } else {
    server.log.info('Guest rate limit store using in-memory fallback');
  }

  // Register routes
  await server.register(healthRoutes, { prefix: '/health' });
  await server.register(authRoutes, { prefix: '/api/v1/auth' });
  await server.register(profileRoutes, { prefix: '/api/v1/profiles' });
  await server.register(guestSessionRoutes, { prefix: '/api/v1' });
  await server.register(threadsRoutes, { prefix: '/api/v1/threads' });
  await server.register(postsRoutes, { prefix: '/api/v1/posts' });
  await server.register(auditRoutes);
  await server.register(robotRoutes, { prefix: '/api/v1/robots' });
  await server.register(activityRoutes, { prefix: '/api/v1/activity' });
  await server.register(crystalRoutes, { prefix: '/api/v1' });
  await server.register(crystalAdminRoutes, { prefix: '/api/v1' });
  await server.register(transferRoutes, { prefix: '/api/v1' });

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
        threads: '/api/v1/threads',
        posts: '/api/v1/posts',
        audit: '/api/v1/mcl/audit',
        robots: '/api/v1/robots',
        activity: '/api/v1/activity',
        crystals: '/api/v1/crystals',
      },
      services: {
        pcpd: process.env.PCPD_API_URL || 'http://localhost:4000/api/v1',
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
    server.log.info(`Server listening on http://${HOST}:${PORT}`);
    server.log.info(`API Documentation available at http://${HOST}:${PORT}/docs`);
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
