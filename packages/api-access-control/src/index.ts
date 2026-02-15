/**
 * PCP Access Control API - Main Server
 *
 * Provides granular permissions, team management, and enterprise SSO
 */

import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import postgres from '@fastify/postgres';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';

import { permissionsRoutes } from './routes/permissions.routes.js';
import { teamsRoutes } from './routes/teams.routes.js';
import { profilesRoutes } from './routes/profiles.routes.js';
import { enterpriseRoutes } from './routes/enterprise.routes.js';
import { runMigration } from './database/schema.js';
import { getEnforcer } from './casbin/index.js';

const PORT = parseInt(process.env.PORT || '3001');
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

  await server.register(jwt, {
    secret: process.env.JWT_SECRET || 'dev-jwt-secret-do-not-use-in-prod',
  });

  await server.register(postgres, {
    connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/pcp_access_control',
  });

  // Register Swagger documentation
  await server.register(swagger, {
    openapi: {
      info: {
        title: 'PCP Access Control API',
        description: 'API for managing permissions, teams, profile ACLs, and enterprise SSO',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://${HOST}:${PORT}`,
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
      tags: [
        { name: 'permissions', description: 'Permission management endpoints' },
        { name: 'teams', description: 'Team management endpoints' },
        { name: 'profiles', description: 'Profile ACL endpoints' },
        { name: 'acl', description: 'Access Control List endpoints' },
        { name: 'disclosure', description: 'Selective disclosure endpoints' },
        { name: 'enterprise', description: 'Enterprise SSO endpoints' },
        { name: 'sso', description: 'Single Sign-On endpoints' },
      ],
    },
  });

  await server.register(swaggerUI, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });

  // Initialize database
  try {
    await runMigration(server.pg);
    server.log.info('Database initialized successfully');
  } catch (error) {
    server.log.error('Failed to initialize database:', error);
    throw error;
  }

  // Initialize Casbin enforcer
  try {
    const enforcer = getEnforcer();
    await enforcer.initialize();
    server.log.info('Casbin enforcer initialized');
  } catch (error) {
    server.log.warn('Casbin enforcer initialization failed (may not be critical):', error);
  }

  // Health check endpoint
  server.get('/health', async (request, reply) => {
    try {
      // Check database connection
      await server.pg.query('SELECT 1');

      return reply.send({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
          database: 'connected',
          casbin: 'initialized',
        },
      });
    } catch (error) {
      return reply.status(503).send({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // Root endpoint
  server.get('/', async (request, reply) => {
    reply.send({
      name: 'PCP Access Control API',
      version: '1.0.0',
      status: 'running',
      endpoints: {
        health: '/health',
        docs: '/docs',
        permissions: '/api/v1/permissions',
        teams: '/api/v1/teams',
        profiles: '/api/v1/profiles',
        enterprise: '/api/v1/enterprise',
      },
    });
  });

  // Register API routes
  await server.register(permissionsRoutes, { prefix: '/api/v1/permissions' });
  await server.register(teamsRoutes, { prefix: '/api/v1/teams' });
  await server.register(profilesRoutes, { prefix: '/api/v1/profiles' });
  await server.register(enterpriseRoutes, { prefix: '/api/v1/enterprise' });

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
    console.log(`PCP Access Control API listening on http://${HOST}:${PORT}`);
    console.log(`API Documentation available at http://${HOST}:${PORT}/docs`);
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
}

// Start server if running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  start();
}

export { buildServer };
