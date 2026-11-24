/**
 * Idiomark Teams - Permission Engine
 *
 * Role-Based Access Control (RBAC) implementation
 */

import { v4 as uuidv4 } from 'uuid'
import type {
  Permission,
  PermissionCheckRequest,
  PermissionCheckResponse,
  PermissionResult,
  Role,
  Team,
  TeamMember,
  SharedResource,
  ResourceType,
  ActionType
} from '../types.js'

// ============================================================================
// Permission Checker
// ============================================================================

/**
 * Permission checker
 *
 * Evaluates whether a user has permission to perform an action
 */
export class PermissionChecker {
  /**
   * Check if a user has permission
   */
  async check(
    request: PermissionCheckRequest,
    context: PermissionContext
  ): Promise<PermissionCheckResponse> {
    const { userId, teamId, resource, action, context: resourceContext } = request

    try {
      // Get team
      const team = await context.getTeam(teamId)
      if (!team || !team.active) {
        return {
          result: 'not_found',
          matchedPermissions: [],
          userRoles: []
        }
      }

      // Get member
      const member = await context.getMember(teamId, userId)
      if (!member || member.status !== 'active') {
        return {
          result: 'denied',
          matchedPermissions: [],
          userRoles: [],
          error: 'User is not an active member of this team'
        }
      }

      // Owner always has access
      if (team.owner === userId) {
        return {
          result: 'allowed',
          matchedPermissions: this.getOwnerPermissions(),
          userRoles: member.roles
        }
      }

      // Get roles and their permissions
      const roles = await this.getRolesForMember(team, member, context)
      const allPermissions = this.collectPermissions(roles)

      // Find matching permissions
      const matchedPermissions = this.findMatchingPermissions(
        allPermissions,
        resource,
        action,
        resourceContext
      )

      // Check resource-specific access
      const resourceAccess = await this.checkResourceAccess(
        team,
        userId,
        member.roles,
        resource,
        resourceContext?.resourceId as string,
        context
      )

      if (resourceAccess === 'denied') {
        return {
          result: 'denied',
          matchedPermissions: [],
          userRoles: member.roles,
          error: 'Access to this specific resource is denied'
        }
      }

      // Evaluate permissions
      const hasPermission = this.evaluatePermissions(
        matchedPermissions,
        resourceContext
      )

      return {
        result: hasPermission ? 'allowed' : 'denied',
        matchedPermissions,
        userRoles: member.roles
      }
    } catch (error) {
      return {
        result: 'error',
        matchedPermissions: [],
        userRoles: [],
        error: (error as Error).message
      }
    }
  }

  /**
   * Batch check permissions
   */
  async batchCheck(
    requests: PermissionCheckRequest[],
    context: PermissionContext
  ): Promise<PermissionCheckResponse[]> {
    return Promise.all(
      requests.map(req => this.check(req, context))
    )
  }

  /**
   * Check multiple actions at once
   */
  async checkActions(
    userId: string,
    teamId: string,
    resource: ResourceType,
    actions: ActionType[],
    context?: Record<string, unknown>,
    serviceContext?: PermissionContext
  ): Promise<Map<ActionType, PermissionResult>> {
    const results = new Map<ActionType, PermissionResult>()

    const checks = await Promise.all(
      actions.map(action =>
        this.check(
          { userId, teamId, resource, action, context },
          serviceContext ?? this.createMockContext()
        )
      )
    )

    for (let i = 0; i < actions.length; i++) {
      results.set(actions[i], checks[i].result)
    }

    return results
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private async getRolesForMember(
    team: Team,
    member: TeamMember,
    context: PermissionContext
  ): Promise<Role[]> {
    const roles: Role[] = []

    for (const roleId of member.roles) {
      const role = await context.getRole(team.id, roleId)
      if (role) {
        roles.push(role)
      }
    }

    return roles
  }

  private collectPermissions(roles: Role[]): Permission[] {
    const permissions = new Map<string, Permission>()

    // Sort by priority (highest first)
    const sortedRoles = [...roles].sort((a, b) => b.priority - a.priority)

    for (const role of sortedRoles) {
      for (const permission of role.permissions) {
        const key = `${permission.resource}:${permission.action}`
        // Higher priority roles override lower ones
        if (!permissions.has(key)) {
          permissions.set(key, permission)
        }
      }
    }

    return Array.from(permissions.values())
  }

  private findMatchingPermissions(
    permissions: Permission[],
    resource: ResourceType,
    action: ActionType,
    context?: Record<string, unknown>
  ): Permission[] {
    return permissions.filter(p => {
      // Check resource match (wildcard support)
      const resourceMatch = p.resource === resource || p.resource === '*'
      const actionMatch = p.action === action || p.action === 'admin'

      return resourceMatch && actionMatch
    })
  }

  private async checkResourceAccess(
    team: Team,
    userId: string,
    userRoles: string[],
    resourceType: ResourceType,
    resourceId: string | undefined,
    context: PermissionContext
  ): Promise<'allowed' | 'denied' | 'not_found'> {
    if (!resourceId) {
      return 'allowed'
    }

    // Get shared resource
    const sharedResource = await context.getSharedResource(team.id, resourceType, resourceId)
    if (!sharedResource) {
      return 'not_found'
    }

    // Check denied users (hard deny)
    if (sharedResource.deniedUsers.includes(userId)) {
      return 'denied'
    }

    // Check allowed users (explicit allow)
    if (sharedResource.allowedUsers.includes(userId)) {
      return 'allowed'
    }

    // Check role-based access
    switch (sharedResource.scope) {
      case 'team':
        return 'allowed'

      case 'roles':
        const hasRole = sharedResource.allowedRoles.some(role => userRoles.includes(role))
        return hasRole ? 'allowed' : 'denied'

      case 'specific':
        return sharedResource.allowedUsers.includes(userId) ? 'allowed' : 'denied'

      case 'public':
        return 'allowed'

      default:
        return 'denied'
    }
  }

  private evaluatePermissions(
    permissions: Permission[],
    context?: Record<string, unknown>
  ): boolean {
    if (permissions.length === 0) {
      return false
    }

    // Check if any permission allows the action
    for (const permission of permissions) {
      if (this.evaluatePermission(permission, context)) {
        return true
      }
    }

    return false
  }

  private evaluatePermission(
    permission: Permission,
    context?: Record<string, unknown>
  ): boolean {
    // No condition = always allowed
    if (!permission.condition) {
      return true
    }

    switch (permission.condition.type) {
      case 'owner':
        // Check if user is resource owner
        return context?.ownerId === permission.condition.value

      case 'creator':
        // Check if user is resource creator
        return context?.creatorId === permission.condition.value

      case 'tagged':
        // Check if user is tagged
        const taggedUsers = context?.taggedUsers as string[] | undefined
        return taggedUsers?.includes(permission.condition.value as string) ?? false

      case 'custom':
        // Custom condition evaluation
        return this.evaluateCustomCondition(
          permission.condition.value as Record<string, unknown>,
          context
        )

      default:
        return false
    }
  }

  private evaluateCustomCondition(
    condition: Record<string, unknown>,
    context?: Record<string, unknown>
  ): boolean {
    // Simple custom condition evaluation
    // In production, this could use a expression parser or rules engine
    for (const [key, value] of Object.entries(condition)) {
      if (context?.[key] !== value) {
        return false
      }
    }
    return true
  }

  private getOwnerPermissions(): Permission[] {
    // Owner has all permissions
    return [
      {
        resource: 'idiomark:files',
        action: 'admin',
        condition: null
      },
      {
        resource: 'idiomark:profiles',
        action: 'admin',
        condition: null
      },
      {
        resource: 'team:members',
        action: 'admin',
        condition: null
      },
      {
        resource: 'billing:info',
        action: 'admin',
        condition: null
      },
      {
        resource: 'team:settings',
        action: 'admin',
        condition: null
      },
      {
        resource: 'audit:logs',
        action: 'read',
        condition: null
      }
    ]
  }

  private createMockContext(): PermissionContext {
    return {
      getTeam: async () => null,
      getMember: async () => null,
      getRole: async () => null,
      getSharedResource: async () => null
    }
  }
}

// ============================================================================
// Permission Context Interface
// ============================================================================

/**
 * Context interface for permission checking
 *
 * Implementations connect to your data store
 */
export interface PermissionContext {
  /** Get team by ID */
  getTeam(teamId: string): Promise<Team | null>

  /** Get member by team and user ID */
  getMember(teamId: string, userId: string): Promise<TeamMember | null>

  /** Get role by team and role ID */
  getRole(teamId: string, roleId: string): Promise<Role | null>

  /** Get shared resource */
  getSharedResource(teamId: string, type: ResourceType, resourceId: string): Promise<SharedResource | null>
}

// ============================================================================
// Permission Builder
// ============================================================================

/**
 * Fluent builder for creating permissions
 */
export class PermissionBuilder {
  private permission: Partial<Permission> = {}

  /**
   * Set resource type
   */
  resource(resource: ResourceType): PermissionBuilder {
    this.permission.resource = resource
    return this
  }

  /**
   * Set action type
   */
  action(action: ActionType): PermissionBuilder {
    this.permission.action = action
    return this
  }

  /**
   * Set condition
   */
  condition(condition: Permission['condition']): PermissionBuilder {
    this.permission.condition = condition
    return this
  }

  /**
   * Set owner condition
   */
  mustBeOwner(): PermissionBuilder {
    this.permission.condition = {
      type: 'owner',
      value: true
    }
    return this
  }

  /**
   * Set creator condition
   */
  mustBeCreator(): PermissionBuilder {
    this.permission.condition = {
      type: 'creator',
      value: true
    }
    return this
  }

  /**
   * Set custom condition
   */
  customCondition(attributes: Record<string, unknown>): PermissionBuilder {
    this.permission.condition = {
      type: 'custom',
      value: attributes
    }
    return this
  }

  /**
   * Build permission
   */
  build(): Permission {
    if (!this.permission.resource || !this.permission.action) {
      throw new Error('Permission must have resource and action')
    }

    return {
      resource: this.permission.resource,
      action: this.permission.action,
      condition: this.permission.condition ?? null
    }
  }
}

// ============================================================================
// Role Presets
// ============================================================================

/**
 * Common role permission presets
 */
export const RolePresets = {
  /**
   * Read-only access
   */
  readonly(): Permission[] {
    return [
      { resource: 'idiomark:files', action: 'read', condition: null },
      { resource: 'idiomark:profiles', action: 'read', condition: null }
    ]
  },

  /**
   * Editor access (can create and edit)
   */
  editor(): Permission[] {
    return [
      { resource: 'idiomark:files', action: 'read', condition: null },
      { resource: 'idiomark:files', action: 'write', condition: null },
      { resource: 'idiomark:profiles', action: 'read', condition: null }
    ]
  },

  /**
   * Contributor access (can share)
   */
  contributor(): Permission[] {
    return [
      { resource: 'idiomark:files', action: 'read', condition: null },
      { resource: 'idiomark:files', action: 'write', condition: null },
      { resource: 'idiomark:files', action: 'share', condition: null },
      { resource: 'idiomark:profiles', action: 'read', condition: null }
    ]
  },

  /**
   * Manager access (can manage members)
   */
  manager(): Permission[] {
    return [
      { resource: 'idiomark:files', action: 'admin', condition: null },
      { resource: 'idiomark:profiles', action: 'admin', condition: null },
      { resource: 'team:members', action: 'read', condition: null },
      { resource: 'team:members', action: 'write', condition: null },
      { resource: 'team:settings', action: 'read', condition: null },
      { resource: 'audit:logs', action: 'read', condition: null }
    ]
  },

  /**
   * Full admin access (excluding billing)
   */
  admin(): Permission[] {
    return [
      { resource: 'idiomark:files', action: 'admin', condition: null },
      { resource: 'idiomark:profiles', action: 'admin', condition: null },
      { resource: 'team:members', action: 'admin', condition: null },
      { resource: 'team:settings', action: 'admin', condition: null },
      { resource: 'audit:logs', action: 'read', condition: null }
    ]
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Create a permission quickly
 */
export function permission(
  resource: ResourceType,
  action: ActionType,
  condition: Permission['condition'] = null
): Permission {
  return { resource, action, condition }
}

/**
 * Check if permission result is allowed
 */
export function isAllowed(result: PermissionResult): boolean {
  return result === 'allowed'
}

/**
 * Check if permission result is denied
 */
export function isDenied(result: PermissionResult): boolean {
  return result === 'denied' || result === 'error'
}

/**
 * Combine multiple permission results (AND logic)
 */
export function combinePermissions(results: PermissionResult[]): PermissionResult {
  if (results.every(r => r === 'allowed')) {
    return 'allowed'
  }
  if (results.some(r => r === 'error')) {
    return 'error'
  }
  return 'denied'
}

/**
 * Combine multiple permission results (OR logic)
 */
export function combinePermissionsAny(results: PermissionResult[]): PermissionResult {
  if (results.some(r => r === 'allowed')) {
    return 'allowed'
  }
  if (results.some(r => r === 'not_found')) {
    return 'not_found'
  }
  if (results.some(r => r === 'error')) {
    return 'error'
  }
  return 'denied'
}
