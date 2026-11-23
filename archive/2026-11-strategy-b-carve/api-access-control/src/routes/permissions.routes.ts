/**
 * Permissions Routes
 * API endpoints for managing permissions
 */

import { FastifyInstance } from 'fastify';
import { authenticateToken, extractUserId } from '../middleware/auth.middleware.js';
import {
  requirePermission,
  requireAllPermissions,
} from '../middleware/rbac.middleware.js';
import { PermissionService } from '../services/permission.service.js';

export async function permissionsRoutes(fastify: FastifyInstance) {
  const permissionService = new PermissionService(fastify.pg);

  // Schema definitions
  const createPermissionSchema = {
    tags: ['permissions'],
    summary: 'Create a new permission',
    security: [{ bearerAuth: [] }],
    body: {
      type: 'object',
      required: ['userId', 'resource', 'action'],
      properties: {
        userId: { type: 'string', format: 'uuid' },
        resource: { type: 'string' },
        action: { type: 'string' },
        conditions: { type: 'object' },
      },
    },
    response: {
      200: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          userId: { type: 'string' },
          resource: { type: 'string' },
          action: { type: 'string' },
          conditions: { type: 'object' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  };

  const updatePermissionSchema = {
    tags: ['permissions'],
    summary: 'Update a permission',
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
        action: { type: 'string' },
        conditions: { type: 'object' },
      },
    },
  };

  const querySchema = {
    tags: ['permissions'],
    summary: 'List permissions',
    security: [{ bearerAuth: [] }],
    querystring: {
      type: 'object',
      properties: {
        page: { type: 'number', default: 1 },
        limit: { type: 'number', default: 20 },
        sortBy: { type: 'string', default: 'created_at' },
        sortOrder: { type: 'string', enum: ['ASC', 'DESC'], default: 'DESC' },
        userId: { type: 'string' },
        resource: { type: 'string' },
        action: { type: 'string' },
      },
    },
  };

  // POST /api/v1/permissions - Create permission
  fastify.post('/', {
    preHandler: [authenticateToken, requirePermission({ resource: 'permission', action: 'create' })],
    schema: createPermissionSchema,
  }, async (request, reply) => {
    const dto = request.body as any;
    const permission = await permissionService.createPermission(dto);

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        extractUserId(request),
        'create_permission',
        'permission',
        permission.id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.status(201).send(permission);
  });

  // GET /api/v1/permissions - List permissions
  fastify.get('/', {
    preHandler: [authenticateToken, requirePermission({ resource: 'permission', action: 'read' })],
    schema: querySchema,
  }, async (request, reply) => {
    const query = request.query as any;
    const userId = extractUserId(request);

    // Admin can list all permissions, users can only list their own
    const filters = query.userId === userId
      ? query
      : { userId, ...query };

    const result = await permissionService.listPermissions(filters, query);
    return reply.send(result);
  });

  // GET /api/v1/permissions/user - Get current user's permissions
  fastify.get('/user', {
    preHandler: [authenticateToken],
    schema: {
      ...querySchema,
      summary: 'Get current user permissions',
    },
  }, async (request, reply) => {
    const userId = extractUserId(request);
    const query = request.query as any;
    const result = await permissionService.getUserPermissions(userId, query);
    return reply.send(result);
  });

  // GET /api/v1/permissions/:id - Get permission by ID
  fastify.get('/:id', {
    preHandler: [authenticateToken, requirePermission({ resource: 'permission', action: 'read' })],
    schema: {
      tags: ['permissions'],
      summary: 'Get permission by ID',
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
    const permission = await permissionService.getPermissionById(id);

    if (!permission) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Permission not found',
        statusCode: 404,
      });
    }

    return reply.send(permission);
  });

  // PUT /api/v1/permissions/:id - Update permission
  fastify.put('/:id', {
    preHandler: [authenticateToken, requirePermission({ resource: 'permission', action: 'update' })],
    schema: updatePermissionSchema,
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const dto = request.body as any;
    const permission = await permissionService.updatePermission(id, dto);

    if (!permission) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Permission not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        extractUserId(request),
        'update_permission',
        'permission',
        id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.send(permission);
  });

  // DELETE /api/v1/permissions/:id - Delete permission
  fastify.delete('/:id', {
    preHandler: [authenticateToken, requirePermission({ resource: 'permission', action: 'delete' })],
    schema: {
      tags: ['permissions'],
      summary: 'Delete permission',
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
    const deleted = await permissionService.deletePermission(id);

    if (!deleted) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Permission not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        extractUserId(request),
        'delete_permission',
        'permission',
        id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.status(204).send();
  });

  // POST /api/v1/permissions/check - Check permission
  fastify.post('/check', {
    preHandler: [authenticateToken],
    schema: {
      tags: ['permissions'],
      summary: 'Check if user has permission',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['resource', 'action'],
        properties: {
          resource: { type: 'string' },
          action: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            allowed: { type: 'boolean' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const userId = extractUserId(request);
    const { resource, action } = request.body as { resource: string; action: string };

    const allowed = await permissionService.checkUserPermission(userId, resource, action);

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, result, reason, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        action,
        resource,
        allowed ? 'allowed' : 'denied',
        allowed ? 'Permission granted' : 'Insufficient permissions',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.send({ allowed });
  });
}
