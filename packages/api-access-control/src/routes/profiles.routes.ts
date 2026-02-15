/**
 * Profile ACL Routes
 * API endpoints for profile access control and selective disclosure
 */

import { FastifyInstance } from 'fastify';
import { authenticateToken, extractUserId } from '../middleware/auth.middleware.js';
import { requirePermission } from '../middleware/rbac.middleware.js';
import { ACLService } from '../services/acl.service.js';

export async function profilesRoutes(fastify: FastifyInstance) {
  const aclService = new ACLService(fastify.pg);

  // Schema definitions
  const setACLSchema = {
    tags: ['profiles', 'acl'],
    summary: 'Set ACL for a profile',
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
      required: ['grantedTo', 'granteeType', 'permissionLevel'],
      properties: {
        grantedTo: { type: 'string' },
        granteeType: { type: 'string', enum: ['user', 'team'] },
        permissionLevel: { type: 'string', enum: ['read', 'write', 'admin', 'owner'] },
        conditions: { type: 'object' },
        expiresAt: { type: 'string', format: 'date-time' },
      },
    },
  };

  const updateACLSchema = {
    tags: ['profiles', 'acl'],
    summary: 'Update ACL entry',
    security: [{ bearerAuth: [] }],
    params: {
      type: 'object',
      required: ['aclId'],
      properties: {
        aclId: { type: 'string', format: 'uuid' },
      },
    },
    body: {
      type: 'object',
      properties: {
        permissionLevel: { type: 'string', enum: ['read', 'write', 'admin', 'owner'] },
        conditions: { type: 'object' },
        expiresAt: { type: 'string', format: 'date-time' },
      },
    },
  };

  const setSelectiveDisclosureSchema = {
    tags: ['profiles', 'disclosure'],
    summary: 'Set selective disclosure for a profile field',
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
      required: ['fieldPath', 'visibility'],
      properties: {
        fieldPath: { type: 'string' },
        visibility: { type: 'string', enum: ['public', 'shared', 'private'] },
        allowedGrantees: { type: 'array', items: { type: 'string' } },
      },
    },
  };

  const checkAccessSchema = {
    tags: ['profiles', 'acl'],
    summary: 'Check profile access',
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
      required: ['action'],
      properties: {
        action: { type: 'string', enum: ['read', 'write', 'admin', 'delete'] },
      },
    },
  };

  // POST /api/v1/profiles/:id/acl - Set profile ACL
  fastify.post('/:id/acl', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'create' })],
    schema: setACLSchema,
  }, async (request, reply) => {
    const { id: profileId } = request.params as { id: string };
    const userId = extractUserId(request);
    const dto = request.body as any;

    const acl = await aclService.setACL({
      profileId,
      grantedTo: dto.grantedTo,
      granteeType: dto.granteeType,
      permissionLevel: dto.permissionLevel,
      conditions: dto.conditions,
      grantedBy: userId,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
    });

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId,
        'set_acl',
        'profile_acl',
        acl.id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ profileId, grantee: dto.grantedTo, permissionLevel: dto.permissionLevel }),
      ]
    );

    return reply.status(201).send(acl);
  });

  // GET /api/v1/profiles/:id/acl - Get profile ACL
  fastify.get('/:id/acl', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'read' })],
    schema: {
      tags: ['profiles', 'acl'],
      summary: 'Get profile ACL',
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
    const { id: profileId } = request.params as { id: string };
    const acl = await aclService.getProfileACL(profileId);
    return reply.send(acl);
  });

  // PUT /api/v1/profiles/acl/:aclId - Update ACL entry
  fastify.put('/acl/:aclId', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'update' })],
    schema: updateACLSchema,
  }, async (request, reply) => {
    const { aclId } = request.params as { aclId: string };
    const userId = extractUserId(request);
    const dto = request.body as any;

    const acl = await aclService.updateACL(aclId, dto);

    if (!acl) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'ACL entry not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        'update_acl',
        'profile_acl',
        aclId,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.send(acl);
  });

  // DELETE /api/v1/profiles/:id/acl - Clear profile ACL
  fastify.delete('/:id/acl', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'delete' })],
    schema: {
      tags: ['profiles', 'acl'],
      summary: 'Clear profile ACL',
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
    const { id: profileId } = request.params as { id: string };
    const userId = extractUserId(request);

    const deleted = await aclService.clearProfileACL(profileId);

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        'clear_acl',
        'profile_acl',
        profileId,
        deleted ? 'allowed' : 'denied',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.status(deleted ? 204 : 404).send();
  });

  // DELETE /api/v1/profiles/acl/:aclId - Delete specific ACL entry
  fastify.delete('/acl/:aclId', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'delete' })],
    schema: {
      tags: ['profiles', 'acl'],
      summary: 'Delete ACL entry',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['aclId'],
        properties: {
          aclId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    const { aclId } = request.params as { aclId: string };
    const userId = extractUserId(request);

    const deleted = await aclService.deleteACL(aclId);

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        'delete_acl',
        'profile_acl',
        aclId,
        deleted ? 'allowed' : 'denied',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.status(deleted ? 204 : 404).send();
  });

  // POST /api/v1/profiles/:id/disclosure - Set selective disclosure
  fastify.post('/:id/disclosure', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'update' })],
    schema: setSelectiveDisclosureSchema,
  }, async (request, reply) => {
    const { id: profileId } = request.params as { id: string };
    const userId = extractUserId(request);
    const dto = request.body as any;

    const disclosure = await aclService.setSelectiveDisclosure({
      profileId,
      fieldPath: dto.fieldPath,
      visibility: dto.visibility,
      allowedGrantees: dto.allowedGrantees || [],
    });

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId,
        'set_disclosure',
        'selective_disclosure',
        disclosure.id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ profileId, fieldPath: dto.fieldPath, visibility: dto.visibility }),
      ]
    );

    return reply.status(201).send(disclosure);
  });

  // GET /api/v1/profiles/:id/disclosure - Get selective disclosures
  fastify.get('/:id/disclosure', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'read' })],
    schema: {
      tags: ['profiles', 'disclosure'],
      summary: 'Get selective disclosures',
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
    const { id: profileId } = request.params as { id: string };
    const disclosures = await aclService.getSelectiveDisclosures(profileId);
    return reply.send(disclosures);
  });

  // DELETE /api/v1/profiles/:id/disclosure - Delete selective disclosure
  fastify.delete('/:id/disclosure', {
    preHandler: [authenticateToken, requirePermission({ resource: 'profile_acl', action: 'delete' })],
    schema: {
      tags: ['profiles', 'disclosure'],
      summary: 'Delete selective disclosure',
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
        required: ['fieldPath'],
        properties: {
          fieldPath: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const { id: profileId } = request.params as { id: string };
    const { fieldPath } = request.query as { fieldPath: string };
    const userId = extractUserId(request);

    const deleted = await aclService.deleteSelectiveDisclosure(profileId, fieldPath);

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId,
        'delete_disclosure',
        'selective_disclosure',
        profileId,
        deleted ? 'allowed' : 'denied',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ profileId, fieldPath }),
      ]
    );

    return reply.status(deleted ? 204 : 404).send();
  });

  // GET /api/v1/profiles/:id/check - Check profile access
  fastify.get('/:id/check', {
    preHandler: [authenticateToken],
    schema: checkAccessSchema,
  }, async (request, reply) => {
    const { id: profileId } = request.params as { id: string };
    const { action } = request.query as { action: 'read' | 'write' | 'admin' | 'delete' };
    const userId = extractUserId(request);

    const allowed = await aclService.checkProfileAccess({
      profileId,
      userId,
      action,
    });

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, reason, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId,
        'check_access',
        'profile',
        profileId,
        allowed ? 'allowed' : 'denied',
        allowed ? 'Access granted' : 'Insufficient permissions',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.send({ allowed });
  });

  // GET /api/v1/profiles/:id/fields - Get visible fields
  fastify.get('/:id/fields', {
    preHandler: [authenticateToken],
    schema: {
      tags: ['profiles', 'disclosure'],
      summary: 'Get visible fields for user',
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
    const { id: profileId } = request.params as { id: string };
    const userId = extractUserId(request);

    const fields = await aclService.getVisibleFields(profileId, userId);
    return reply.send({ fields });
  });

  // GET /api/v1/profiles/:id/fields/:fieldPath/check - Check field visibility
  fastify.get('/:id/fields/:fieldPath/check', {
    preHandler: [authenticateToken],
    schema: {
      tags: ['profiles', 'disclosure'],
      summary: 'Check field visibility',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id', 'fieldPath'],
        properties: {
          id: { type: 'string', format: 'uuid' },
          fieldPath: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const { id: profileId, fieldPath } = request.params as { id: string; fieldPath: string };
    const userId = extractUserId(request);

    const visible = await aclService.canSeeField(profileId, fieldPath, userId);
    return reply.send({ visible });
  });
}
