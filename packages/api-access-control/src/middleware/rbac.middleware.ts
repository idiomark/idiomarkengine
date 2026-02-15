/**
 * RBAC Middleware
 * Role-Based Access Control middleware using Casbin for permission evaluation
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import { getEnforcer, AccessContext, PermissionCondition } from '../casbin/index.js';
import { extractUserId } from './auth.middleware.js';

export interface PermissionCheckOptions {
  resource: string;
  action: string;
  conditions?: PermissionCondition;
  getUserId?: (request: FastifyRequest) => string;
  onDenied?: (request: FastifyRequest, reply: FastifyReply) => void;
}

/**
 * Check if user has permission to perform an action
 */
export async function checkPermission(
  request: FastifyRequest,
  reply: FastifyReply,
  options: PermissionCheckOptions
): Promise<boolean> {
  const { resource, action, conditions } = options;

  try {
    // Get user ID from request
    const userId = options.getUserId ? options.getUserId(request) : extractUserId(request);

    // Build access context
    const context: AccessContext = {
      userId,
      timestamp: new Date(),
      ipAddress: request.ip,
      userAgent: request.headers['user-agent'],
      metadata: conditions,
    };

    // Check team membership if team is in the request params
    if ((request.params as any)?.teamId) {
      context.teamId = (request.params as any).teamId;
    }

    // Get enforcer and check permission
    const enforcer = getEnforcer();
    await enforcer.initialize();

    const hasPermission = await enforcer.checkPermission(userId, resource, action, context);

    // Log the permission check
    await logPermissionCheck(request, {
      userId,
      resource,
      action,
      result: hasPermission ? 'allowed' : 'denied',
      reason: hasPermission ? 'Permission granted' : 'Insufficient permissions',
    });

    return hasPermission;
  } catch (error) {
    console.error('Error checking permission:', error);

    // Log the error
    await logPermissionCheck(request, {
      userId: 'unknown',
      resource,
      action,
      result: 'error',
      reason: error instanceof Error ? error.message : 'Unknown error',
    });

    return false;
  }
}

/**
 * Middleware factory for checking permissions
 */
export function requirePermission(options: PermissionCheckOptions) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const hasPermission = await checkPermission(request, reply, options);

    if (!hasPermission) {
      if (options.onDenied) {
        return options.onDenied(request, reply);
      }

      return reply.status(403).send({
        error: 'Forbidden',
        message: `You do not have permission to ${options.action} on ${options.resource}`,
        statusCode: 403,
      });
    }
  };
}

/**
 * Check multiple permissions (AND logic)
 */
export function requireAllPermissions(...permissionOptions: PermissionCheckOptions[]) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    for (const options of permissionOptions) {
      const hasPermission = await checkPermission(request, reply, options);

      if (!hasPermission) {
        return reply.status(403).send({
          error: 'Forbidden',
          message: `You do not have all required permissions`,
          statusCode: 403,
        });
      }
    }
  };
}

/**
 * Check multiple permissions (OR logic)
 */
export function requireAnyPermission(...permissionOptions: PermissionCheckOptions[]) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    let hasAnyPermission = false;

    for (const options of permissionOptions) {
      const hasPermission = await checkPermission(request, reply, options);
      if (hasPermission) {
        hasAnyPermission = true;
        break;
      }
    }

    if (!hasAnyPermission) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: `You do not have any of the required permissions`,
        statusCode: 403,
      });
    }
  };
}

/**
 * Resource ownership check middleware
 * Checks if user owns the resource
 */
export interface OwnershipCheckOptions {
  getResourceOwner: (request: FastifyRequest) => Promise<string | null>;
  resourceType: string;
  resourceId: string;
}

export async function requireOwnership(
  request: FastifyRequest,
  reply: FastifyReply,
  options: OwnershipCheckOptions
): Promise<boolean> {
  try {
    const ownerId = await options.getResourceOwner(request);
    const userId = extractUserId(request);

    if (ownerId === userId) {
      return true;
    }

    // Log the denial
    await logPermissionCheck(request, {
      userId,
      resource: options.resourceType,
      action: 'access',
      result: 'denied',
      reason: 'Not the resource owner',
    });

    return false;
  } catch (error) {
    console.error('Error checking ownership:', error);
    return false;
  }
}

/**
 * Middleware for ownership check
 */
export function requireResourceOwnership(options: OwnershipCheckOptions) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const isOwner = await requireOwnership(request, reply, options);

    if (!isOwner) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'You do not own this resource',
        statusCode: 403,
      });
    }
  };
}

/**
 * Team membership check middleware
 */
export interface TeamMembershipOptions {
  teamIdParam?: string;
  roles?: string[];
}

export async function requireTeamMembership(
  request: FastifyRequest,
  reply: FastifyReply,
  options: TeamMembershipOptions = {}
): Promise<boolean> {
  const teamId = options.teamIdParam
    ? (request.params as any)[options.teamIdParam]
    : (request.params as any)?.teamId;

  if (!teamId) {
    return false;
  }

  try {
    const userId = extractUserId(request);
    const server = request.server as any;

    // Check team membership from database
    const client = await server.pg.connect();
    const result = await client.query(
      `SELECT role FROM team_members WHERE team_id = $1 AND user_id = $2`,
      [teamId, userId]
    );
    client.release();

    if (result.rows.length === 0) {
      return false;
    }

    const memberRole = result.rows[0].role;

    // Check if user has required role
    if (options.roles && options.roles.length > 0) {
      return options.roles.includes(memberRole);
    }

    return true;
  } catch (error) {
    console.error('Error checking team membership:', error);
    return false;
  }
}

/**
 * Middleware for team membership check
 */
export function requireTeamMember(options: TeamMembershipOptions = {}) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const isMember = await requireTeamMembership(request, reply, options);

    if (!isMember) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'You are not a member of this team',
        statusCode: 403,
      });
    }
  };
}

/**
 * Log permission check to audit log
 */
async function logPermissionCheck(
  request: FastifyRequest,
  details: {
    userId: string;
    resource: string;
    action: string;
    result: 'allowed' | 'denied' | 'error';
    reason: string;
  }
): Promise<void> {
  try {
    const server = request.server as any;
    const client = await server.pg.connect();

    await client.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, result, reason, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        details.userId,
        details.action,
        details.resource,
        details.result,
        details.reason,
        request.ip,
        request.headers['user-agent'],
      ]
    );

    client.release();
  } catch (error) {
    console.error('Error logging permission check:', error);
  }
}

/**
 * Helper to extract resource ID from request params
 */
export function getResourceId(request: FastifyRequest, paramName: string = 'id'): string {
  const params = request.params as Record<string, string>;
  const id = params[paramName];

  if (!id) {
    throw new Error(`Resource ID parameter '${paramName}' not found`);
  }

  return id;
}
