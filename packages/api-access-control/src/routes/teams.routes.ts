/**
 * Teams Routes
 * API endpoints for team management
 */

import { FastifyInstance } from 'fastify';
import { authenticateToken, extractUserId } from '../middleware/auth.middleware.js';
import {
  requirePermission,
  requireTeamMember,
  requireTeamMembership,
} from '../middleware/rbac.middleware.js';
import { TeamService } from '../services/team.service.js';

export async function teamsRoutes(fastify: FastifyInstance) {
  const teamService = new TeamService(fastify.pg);

  // Schema definitions
  const createTeamSchema = {
    tags: ['teams'],
    summary: 'Create a new team',
    security: [{ bearerAuth: [] }],
    body: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 255 },
        description: { type: 'string' },
        settings: { type: 'object' },
      },
    },
  };

  const updateTeamSchema = {
    tags: ['teams'],
    summary: 'Update a team',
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
        name: { type: 'string', minLength: 1, maxLength: 255 },
        description: { type: 'string' },
        settings: { type: 'object' },
      },
    },
  };

  const addMemberSchema = {
    tags: ['teams'],
    summary: 'Add member to team',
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
      required: ['userId'],
      properties: {
        userId: { type: 'string', format: 'uuid' },
        role: { type: 'string', enum: ['owner', 'admin', 'member', 'viewer'] },
        permissions: { type: 'object' },
      },
    },
  };

  const updateMemberSchema = {
    tags: ['teams'],
    summary: 'Update team member',
    security: [{ bearerAuth: [] }],
    params: {
      type: 'object',
      required: ['id', 'userId'],
      properties: {
        id: { type: 'string', format: 'uuid' },
        userId: { type: 'string', format: 'uuid' },
      },
    },
    body: {
      type: 'object',
      properties: {
        role: { type: 'string', enum: ['owner', 'admin', 'member', 'viewer'] },
        permissions: { type: 'object' },
      },
    },
  };

  const querySchema = {
    tags: ['teams'],
    summary: 'List teams',
    security: [{ bearerAuth: [] }],
    querystring: {
      type: 'object',
      properties: {
        page: { type: 'number', default: 1 },
        limit: { type: 'number', default: 20 },
        sortBy: { type: 'string', default: 'created_at' },
        sortOrder: { type: 'string', enum: ['ASC', 'DESC'], default: 'DESC' },
      },
    },
  };

  // POST /api/v1/teams - Create team
  fastify.post('/', {
    preHandler: [authenticateToken, requirePermission({ resource: 'team', action: 'create' })],
    schema: createTeamSchema,
  }, async (request, reply) => {
    const userId = extractUserId(request);
    const dto = request.body as any;

    const team = await teamService.createTeam({
      ownerId: userId,
      ...dto,
    });

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        'create_team',
        'team',
        team.id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.status(201).send(team);
  });

  // GET /api/v1/teams - List user's teams
  fastify.get('/', {
    preHandler: [authenticateToken],
    schema: querySchema,
  }, async (request, reply) => {
    const userId = extractUserId(request);
    const query = request.query as any;
    const result = await teamService.getUserTeams(userId, query);
    return reply.send(result);
  });

  // GET /api/v1/teams/:id - Get team by ID
  fastify.get('/:id', {
    preHandler: [authenticateToken, requireTeamMember()],
    schema: {
      tags: ['teams'],
      summary: 'Get team by ID',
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
    const team = await teamService.getTeamById(id);

    if (!team) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Team not found',
        statusCode: 404,
      });
    }

    return reply.send(team);
  });

  // PUT /api/v1/teams/:id - Update team
  fastify.put('/:id', {
    preHandler: [
      authenticateToken,
      requireTeamMember({ roles: ['owner', 'admin'] }),
    ],
    schema: updateTeamSchema,
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const dto = request.body as any;
    const team = await teamService.updateTeam(id, dto);

    if (!team) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Team not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        extractUserId(request),
        'update_team',
        'team',
        id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.send(team);
  });

  // DELETE /api/v1/teams/:id - Delete team
  fastify.delete('/:id', {
    preHandler: [
      authenticateToken,
      requireTeamMember({ roles: ['owner'] }),
    ],
    schema: {
      tags: ['teams'],
      summary: 'Delete team',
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
    const deleted = await teamService.deleteTeam(id);

    if (!deleted) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Team not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        extractUserId(request),
        'delete_team',
        'team',
        id,
        'allowed',
        request.ip,
        request.headers['user-agent'],
      ]
    );

    return reply.status(204).send();
  });

  // POST /api/v1/teams/:id/members - Add team member
  fastify.post('/:id/members', {
    preHandler: [
      authenticateToken,
      requireTeamMember({ roles: ['owner', 'admin'] }),
    ],
    schema: addMemberSchema,
  }, async (request, reply) => {
    const { id: teamId } = request.params as { id: string };
    const dto = request.body as any;

    const member = await teamService.addMember(teamId, dto);

    if (!member) {
      return reply.status(400).send({
        error: 'Bad Request',
        message: 'Failed to add member',
        statusCode: 400,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        extractUserId(request),
        'add_team_member',
        'team',
        teamId,
        'allowed',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ addedUserId: dto.userId }),
      ]
    );

    return reply.status(201).send(member);
  });

  // GET /api/v1/teams/:id/members - Get team members
  fastify.get('/:id/members', {
    preHandler: [authenticateToken, requireTeamMember()],
    schema: {
      tags: ['teams'],
      summary: 'Get team members',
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
          sortBy: { type: 'string', default: 'joined_at' },
          sortOrder: { type: 'string', enum: ['ASC', 'DESC'], default: 'ASC' },
        },
      },
    },
  }, async (request, reply) => {
    const { id: teamId } = request.params as { id: string };
    const query = request.query as any;
    const result = await teamService.getTeamMembers(teamId, query);
    return reply.send(result);
  });

  // PUT /api/v1/teams/:id/members/:userId - Update team member
  fastify.put('/:id/members/:userId', {
    preHandler: [
      authenticateToken,
      requireTeamMember({ roles: ['owner', 'admin'] }),
    ],
    schema: updateMemberSchema,
  }, async (request, reply) => {
    const { id: teamId, userId } = request.params as { id: string; userId: string };
    const dto = request.body as any;

    const member = await teamService.updateMember(teamId, userId, dto);

    if (!member) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Team member not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        extractUserId(request),
        'update_team_member',
        'team',
        teamId,
        'allowed',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ updatedUserId: userId }),
      ]
    );

    return reply.send(member);
  });

  // DELETE /api/v1/teams/:id/members/:userId - Remove team member
  fastify.delete('/:id/members/:userId', {
    preHandler: [
      authenticateToken,
      requireTeamMember({ roles: ['owner', 'admin'] }),
    ],
    schema: {
      tags: ['teams'],
      summary: 'Remove team member',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id', 'userId'],
        properties: {
          id: { type: 'string', format: 'uuid' },
          userId: { type: 'string', format: 'uuid' },
        },
      },
    },
  }, async (request, reply) => {
    const { id: teamId, userId } = request.params as { id: string; userId: string };
    const deleted = await teamService.removeMember(teamId, userId);

    if (!deleted) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Team member not found',
        statusCode: 404,
      });
    }

    await fastify.pg.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, result, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        extractUserId(request),
        'remove_team_member',
        'team',
        teamId,
        'allowed',
        request.ip,
        request.headers['user-agent'],
        JSON.stringify({ removedUserId: userId }),
      ]
    );

    return reply.status(204).send();
  });
}
