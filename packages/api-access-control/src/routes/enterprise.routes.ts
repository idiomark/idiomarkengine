/**
 * Enterprise SSO Routes
 * API endpoints for enterprise SSO configuration and authentication
 */

import { FastifyInstance } from 'fastify';
import { authenticateToken, extractUserId } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { SSOService } from '../services/sso.service.js';

export async function enterpriseRoutes(fastify: FastifyInstance) {
  const ssoService = new SSOService(fastify.pg, fastify);

  // Schema definitions
  const createSSOConfigSchema = {
    tags: ['enterprise', 'sso'],
    summary: 'Create SSO configuration',
    security: [{ bearerAuth: [] }],
    body: {
      type: 'object',
      required: ['provider', 'organizationId', 'config'],
      properties: {
        provider: { type: 'string', enum: ['okta', 'auth0', 'azuread', 'google', 'saml'] },
        organizationId: { type: 'string', format: 'uuid' },
        config: { type: 'object' },
        enabled: { type: 'boolean' },
      },
    },
  };

  const updateSSOConfigSchema = {
    tags: ['enterprise', 'sso'],
    summary: 'Update SSO configuration',
    security: [{ bearerAuth: [] }],
    params: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', format: 'uuid' },
      },
    },
    body: {
      type: 'object',
      properties: {
        config: { type: 'object' },
        enabled: { type: 'boolean' },
      },
    },
  };

  const ssoLoginSchema = {
    tags: ['enterprise', 'sso'],
    summary: 'Initiate SSO login',
    security: [{ bearerAuth: [] }],
    params: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', format: 'uuid' },
      },
    },
    querystring: {
      type: 'object',
      properties: {
        redirect_uri: { type: 'string' },
        state: { type: 'string' },
      },
    },
  };

  const ssoCallbackSchema = {
    tags: ['enterprise', 'sso'],
    summary: 'SSO callback endpoint',
    params: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', format: 'uuid' },
      },
    },
    querystring: {
      type: 'object',
      properties: {
        code: { type: 'string' },
        state: { type: 'string' },
        error: { type: 'string' },
        error_description: { type: 'string' },
      },
    },
  };

  // GET /api/v1/enterprise/sso/config - Get SSO configurations
  fastify.get('/sso/config', {
    preHandler: [authenticateToken, requirePermission({ resource: 'sso', action: 'read' })],
    schema: {
      tags: ['enterprise', 'sso'],
      summary: 'Get SSO configurations',
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          organizationId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    const { organizationId } = request.query as { organizationId?: string };

    if (organizationId) {
      const configs = await ssoService.getSSOConfigByOrganization(organizationId);
      return reply.send(configs);
    }

    // Return all configs for admins (limited query)
    return reply.send([]);
  });

  // POST /api/v1/enterprise/sso/config - Create SSO configuration
  fastify.post('/sso/config', {
    preHandler: [authenticateToken, requirePermission({ resource: 'sso', action: 'create' })],
    schema: createSSOConfigSchema,
  }, async (request, reply) => {
    const userId = extractUserId(request);
    const dto = request.body as any;

    const config = await ssoService.createSSOConfig(dto);

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId,
        'create_sso_config',
        'sso_config',
        config.id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ provider: dto.provider, organizationId: dto.organizationId }),
      ]
    );

    return reply.status(201).send(config);
  });

  // GET /api/v1/enterprise/sso/config/:id - Get SSO configuration by ID
  fastify.get('/sso/config/:id', {
    preHandler: [authenticateToken, requirePermission({ resource: 'sso', action: 'read' })],
    schema: {
      tags: ['enterprise', 'sso'],
      summary: 'Get SSO configuration by ID',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const config = await ssoService.getSSOConfig(id);

    if (!config) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'SSO configuration not found',
        statusCode: 404,
      });
    }

    return reply.send(config);
  });

  // PUT /api/v1/enterprise/sso/config/:id - Update SSO configuration
  fastify.put('/sso/config/:id', {
    preHandler: [authenticateToken, requirePermission({ resource: 'sso', action: 'update' })],
    schema: updateSSOConfigSchema,
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = extractUserId(request);
    const dto = request.body as any;

    const config = await ssoService.updateSSOConfig(id, dto);

    if (!config) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'SSO configuration not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        'update_sso_config',
        'sso_config',
        id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.send(config);
  });

  // DELETE /api/v1/enterprise/sso/config/:id - Delete SSO configuration
  fastify.delete('/sso/config/:id', {
    preHandler: [authenticateToken, requirePermission({ resource: 'sso', action: 'delete' })],
    schema: {
      tags: ['enterprise', 'sso'],
      summary: 'Delete SSO configuration',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = extractUserId(request);

    const deleted = await ssoService.deleteSSOConfig(id);

    if (!deleted) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'SSO configuration not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        'delete_sso_config',
        'sso_config',
        id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.status(204).send();
  });

  // GET /api/v1/enterprise/sso/:id/login - Get SSO authorization URL
  fastify.get('/sso/:id/login', {
    preHandler: [authenticateToken],
    schema: ssoLoginSchema,
  }, async (request, reply) => {
    const { id: ssoConfigId } = request.params as { id: string };
    const { state } = request.query as { state?: string };

    const result = await ssoService.getAuthorizationUrl(ssoConfigId, state);

    if (!result) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'SSO configuration not found',
        statusCode: 404,
      });
    }

    return reply.send(result);
  });

  // GET /api/v1/enterprise/sso/:id/callback - SSO callback handler
  fastify.get('/sso/:id/callback', {
    schema: ssoCallbackSchema,
  }, async (request, reply) => {
    const { id: ssoConfigId } = request.params as { id: string };
    const { code, state, error, error_description } = request.query as {
      code?: string;
      state?: string;
      error?: string;
      error_description?: string;
    };

    // Handle errors from SSO provider
    if (error) {
      return reply.status(400).send({
        error: 'SSO Error',
        message: error_description || error,
        statusCode: 400,
      });
    }

    if (!code) {
      return reply.status(400).send({
        error: 'Bad Request',
        message: 'Missing authorization code',
        statusCode: 400,
      });
    }

    const result = await ssoService.handleSSOCallback(ssoConfigId, code);

    if (!result) {
      return reply.status(400).send({
        error: 'SSO Error',
        message: 'Failed to process SSO callback',
        statusCode: 400,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        result.userId,
        'sso_login',
        'sso',
        'allowed',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ ssoConfigId, isNewUser: result.isNewUser }),
      ]
    );

    // Return the JWT token
    return reply.send({
      token: result.token,
      userId: result.userId,
      isNewUser: result.isNewUser,
    });
  });

  // GET /api/v1/enterprise/sso/config/:id/users - Get SSO user mappings
  fastify.get('/sso/config/:id/users', {
    preHandler: [authenticateToken, requirePermission({ resource: 'sso', action: 'read' })],
    schema: {
      tags: ['enterprise', 'sso'],
      summary: 'Get SSO user mappings',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', format: 'uuid' },
        },
      },
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'number', default: 1 },
          limit: { type: 'number', default: 20 },
        },
      },
    },
  }, async (request, reply) => {
    const { id: ssoConfigId } = request.params as { id: string };
    const query = request.query as { page?: number; limit?: number };

    const result = await ssoService.getUserMappings(ssoConfigId, query);
    return reply.send(result);
  });

  // GET /api/v1/enterprise/sso/user - Get current user's SSO info
  fastify.get('/sso/user', {
    preHandler: [authenticateToken],
    schema: {
      tags: ['enterprise', 'sso'],
      summary: 'Get current user SSO info',
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    const userId = extractUserId(request);
    const ssoInfo = await ssoService.getUserSSOInfo(userId);
    return reply.send(ssoInfo);
  });

  // POST /api/v1/enterprise/sso/config/:id/disconnect/:externalUserId - Disconnect SSO user
  fastify.post('/sso/config/:id/disconnect/:externalUserId', {
    preHandler: [authenticateToken, requirePermission({ resource: 'sso', action: 'delete' })],
    schema: {
      tags: ['enterprise', 'sso'],
      summary: 'Disconnect SSO user',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id', 'externalUserId'],
        properties: {
          id: { type: 'string', format: 'uuid' },
          externalUserId: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const { id: ssoConfigId, externalUserId } = request.params as { id: string; externalUserId: string };
    const userId = extractUserId(request);

    const disconnected = await ssoService.disconnectUser(ssoConfigId, externalUserId);

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        'disconnect_sso',
        'sso',
        disconnected ? 'allowed' : 'denied',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ ssoConfigId, externalUserId }),
      ]
    );

    return reply.status(disconnected ? 204 : 404).send();
  });
}
