/**
 * Idiomark Teams - Resource Sharing
 *
 * Share Idiomark files and other resources within teams
 */

import { v4 as uuidv4 } from 'uuid'
import type {
  Team,
  SharedResource,
  ResourceScope,
  ResourceMetadata,
  ResourceType,
  AuditLogEntry
} from '../types.js'

// ============================================================================
// Resource Manager
// ============================================================================

/**
 * Resource manager
 *
 * Handles sharing and unsharing resources within teams
 */
export class ResourceManager {
  private teamStore: TeamStore
  private auditLogger?: AuditLogger

  constructor(teamStore: TeamStore, auditLogger?: AuditLogger) {
    this.teamStore = teamStore
    this.auditLogger = auditLogger
  }

  // ========================================================================
  // Share Resources
  // ========================================================================

  /**
   * Share a resource with a team
   */
  async shareResource(
    teamId: string,
    type: ResourceType,
    resourceId: string,
    name: string,
    options: ShareResourceOptions = {}
  ): Promise<SharedResource> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    if (!team.active) {
      throw new Error('Cannot share resources to inactive teams')
    }

    // Check if already shared
    const existing = team.resources.find(
      r => r.type === type && r.resourceId === resourceId && r.teamId === teamId
    )
    if (existing) {
      // Update existing resource
      if (options.name !== undefined) existing.name = options.name
      if (options.scope !== undefined) existing.scope = options.scope
      if (options.allowedRoles !== undefined) existing.allowedRoles = options.allowedRoles
      if (options.allowedUsers !== undefined) existing.allowedUsers = options.allowedUsers
      if (options.deniedUsers !== undefined) existing.deniedUsers = options.deniedUsers
      if (options.metadata !== undefined) existing.metadata = { ...existing.metadata, ...options.metadata }
      existing.updatedAt = new Date()

      await this.teamStore.save(team)

      await this.logAudit(teamId, {
        eventType: 'resource:shared',
        actor: options.actor ?? 'system',
        action: 'update_resource',
        resourceType: type,
        resourceId: existing.id,
        timestamp: new Date(),
        success: true,
        metadata: { resourceName: name, scope: existing.scope }
      })

      return existing
    }

    // Check team limits
    const canAdd = await this.canAddResource(team)
    if (!canAdd) {
      throw new Error('Team has reached maximum resource limit')
    }

    // Create shared resource
    const now = new Date()
    const sharedResource: SharedResource = {
      id: uuidv4(),
      teamId,
      type,
      resourceId,
      name: name.trim(),
      scope: options.scope ?? 'team',
      allowedRoles: options.allowedRoles ?? [],
      allowedUsers: options.allowedUsers ?? [],
      deniedUsers: options.deniedUsers ?? [],
      createdBy: options.actor ?? 'system',
      createdAt: now,
      updatedAt: now,
      metadata: {
        description: options.description,
        tags: options.tags ?? [],
        attributes: options.attributes ?? {}
      }
    }

    team.resources.push(sharedResource)
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'resource:shared',
      actor: options.actor ?? 'system',
      action: 'share_resource',
      resourceType: type,
      resourceId: sharedResource.id,
      timestamp: now,
      success: true,
      metadata: {
        resourceName: name,
        scope: sharedResource.scope,
        actualResourceId: resourceId
      }
    })

    return sharedResource
  }

  /**
   * Bulk share resources
   */
  async shareResources(
    teamId: string,
    resources: Array<{
      type: ResourceType
      resourceId: string
      name: string
      options?: ShareResourceOptions
    }>
  ): Promise<SharedResource[]> {
    const results: SharedResource[] = []

    for (const resource of resources) {
      const shared = await this.shareResource(
        teamId,
        resource.type,
        resource.resourceId,
        resource.name,
        resource.options
      )
      results.push(shared)
    }

    return results
  }

  // ========================================================================
  // Unshare Resources
  // ========================================================================

  /**
   * Unshare a resource
   */
  async unshareResource(
    teamId: string,
    sharedResourceId: string,
    actor: string
  ): Promise<boolean> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const index = team.resources.findIndex(r => r.id === sharedResourceId)
    if (index === -1) {
      throw new Error('Shared resource not found')
    }

    const resource = team.resources[index]

    // Log audit before removing
    await this.logAudit(teamId, {
      eventType: 'resource:unshared',
      actor,
      action: 'unshare_resource',
      resourceType: resource.type,
      resourceId: resource.id,
      timestamp: new Date(),
      success: true,
      metadata: {
        resourceName: resource.name,
        actualResourceId: resource.resourceId
      }
    })

    team.resources.splice(index, 1)
    await this.teamStore.save(team)

    return true
  }

  /**
   * Unshare all resources of a specific type
   */
  async unshareResourcesByType(
    teamId: string,
    type: ResourceType,
    actor: string
  ): Promise<number> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const toRemove = team.resources.filter(r => r.type === type)

    for (const resource of toRemove) {
      await this.logAudit(teamId, {
        eventType: 'resource:unshared',
        actor,
        action: 'unshare_resource',
        resourceType: type,
        resourceId: resource.id,
        timestamp: new Date(),
        success: true,
        metadata: {
          resourceName: resource.name,
          actualResourceId: resource.resourceId
        }
      })
    }

    team.resources = team.resources.filter(r => r.type !== type)
    await this.teamStore.save(team)

    return toRemove.length
  }

  // ========================================================================
  // Update Shared Resources
  // ========================================================================

  /**
   * Update a shared resource
   */
  async updateResource(
    teamId: string,
    sharedResourceId: string,
    updates: Partial<ResourceUpdate>,
    actor: string
  ): Promise<SharedResource> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const resource = team.resources.find(r => r.id === sharedResourceId)
    if (!resource) {
      throw new Error('Shared resource not found')
    }

    // Apply updates
    if (updates.name !== undefined) resource.name = updates.name.trim()
    if (updates.scope !== undefined) resource.scope = updates.scope
    if (updates.allowedRoles !== undefined) resource.allowedRoles = updates.allowedRoles
    if (updates.allowedUsers !== undefined) resource.allowedUsers = updates.allowedUsers
    if (updates.deniedUsers !== undefined) resource.deniedUsers = updates.deniedUsers
    if (updates.metadata !== undefined) {
      resource.metadata = { ...resource.metadata, ...updates.metadata }
    }

    resource.updatedAt = new Date()
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'resource:shared',
      actor,
      action: 'update_resource',
      resourceType: resource.type,
      resourceId: resource.id,
      timestamp: new Date(),
      success: true,
      metadata: { updates }
    })

    return resource
  }

  // ========================================================================
  // Resource Access
  // ========================================================================

  /**
   * Check if a user can access a resource
   */
  async canAccessResource(
    teamId: string,
    userId: string,
    resourceId: string,
    userRoles: string[]
  ): Promise<AccessResult> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      return { allowed: false, reason: 'Team not found' }
    }

    // Find the shared resource
    const resource = team.resources.find(r => r.resourceId === resourceId)
    if (!resource) {
      return { allowed: false, reason: 'Resource not shared with team' }
    }

    // Check denied users (hard deny)
    if (resource.deniedUsers.includes(userId)) {
      return { allowed: false, reason: 'User explicitly denied access' }
    }

    // Check allowed users (explicit allow)
    if (resource.allowedUsers.includes(userId)) {
      return { allowed: true, reason: 'User explicitly allowed' }
    }

    // Check scope-based access
    switch (resource.scope) {
      case 'public':
        return { allowed: true, reason: 'Resource is public' }

      case 'team':
        // All team members can access
        const isMember = team.members.some(
          m => m.userId === userId && m.status === 'active'
        )
        return isMember
          ? { allowed: true, reason: 'Team member access' }
          : { allowed: false, reason: 'Not a team member' }

      case 'roles':
        // Check if user has any of the allowed roles
        const hasRole = resource.allowedRoles.some(role => userRoles.includes(role))
        return hasRole
          ? { allowed: true, reason: 'Has required role' }
          : { allowed: false, reason: 'Missing required role' }

      case 'specific':
        // Only explicitly allowed users
        return { allowed: false, reason: 'Not in allowed users list' }

      default:
        return { allowed: false, reason: 'Unknown resource scope' }
    }
  }

  /**
   * Log resource access
   */
  async logAccess(
    teamId: string,
    userId: string,
    resourceId: string,
    success: boolean,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    await this.logAudit(teamId, {
      eventType: 'resource:accessed',
      actor: userId,
      action: 'access_resource',
      resourceType: 'idiomark:files',
      resourceId,
      timestamp: new Date(),
      success,
      metadata: metadata ?? {}
    })
  }

  // ========================================================================
  // Resource Queries
  // ========================================================================

  /**
   * Get a shared resource by ID
   */
  async getResource(teamId: string, sharedResourceId: string): Promise<SharedResource | null> {
    const team = await this.teamStore.get(teamId)
    if (!team) return null

    return team.resources.find(r => r.id === sharedResourceId) ?? null
  }

  /**
   * Get a shared resource by actual resource ID
   */
  async getResourceByActualId(
    teamId: string,
    type: ResourceType,
    resourceId: string
  ): Promise<SharedResource | null> {
    const team = await this.teamStore.get(teamId)
    if (!team) return null

    return team.resources.find(
      r => r.type === type && r.resourceId === resourceId
    ) ?? null
  }

  /**
   * List all shared resources for a team
   */
  async listResources(
    teamId: string,
    options: ListResourcesOptions = {}
  ): Promise<SharedResource[]> {
    const team = await this.teamStore.get(teamId)
    if (!team) return []

    let resources = [...team.resources]

    // Filter by type
    if (options.type) {
      resources = resources.filter(r => r.type === options.type)
    }

    // Filter by scope
    if (options.scope) {
      resources = resources.filter(r => r.scope === options.scope)
    }

    // Filter by created by
    if (options.createdBy) {
      resources = resources.filter(r => r.createdBy === options.createdBy)
    }

    // Filter by tag
    if (options.tag) {
      resources = resources.filter(r => r.metadata.tags.includes(options.tag!))
    }

    // Search by name
    if (options.search) {
      const query = options.search.toLowerCase()
      resources = resources.filter(r =>
        r.name.toLowerCase().includes(query) ||
        r.metadata.description?.toLowerCase().includes(query)
      )
    }

    // Sort
    resources.sort((a, b) => {
      const sortBy = options.sortBy ?? 'createdAt'
      const order = options.order ?? 'desc'

      const aVal = a[sortBy]
      const bVal = b[sortBy]

      if (aVal instanceof Date && bVal instanceof Date) {
        return order === 'asc'
          ? aVal.getTime() - bVal.getTime()
          : bVal.getTime() - aVal.getTime()
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return order === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal)
      }

      return 0
    })

    // Paginate
    const offset = options.offset ?? 0
    const limit = options.limit ?? resources.length

    return resources.slice(offset, offset + limit)
  }

  /**
   * List resources accessible to a specific user
   */
  async listAccessibleResources(
    teamId: string,
    userId: string,
    userRoles: string[],
    options: ListResourcesOptions = {}
  ): Promise<SharedResource[]> {
    const allResources = await this.listResources(teamId, options)

    // Filter by accessibility
    return allResources.filter(resource => {
      // Check denied users
      if (resource.deniedUsers.includes(userId)) {
        return false
      }

      // Check allowed users
      if (resource.allowedUsers.includes(userId)) {
        return true
      }

      // Check scope
      switch (resource.scope) {
        case 'public':
        case 'team':
          return true

        case 'roles':
          return resource.allowedRoles.some(role => userRoles.includes(role))

        case 'specific':
          return false

        default:
          return false
      }
    })
  }

  /**
   * Get resource statistics
   */
  async getResourceStats(teamId: string): Promise<ResourceStats | null> {
    const team = await this.teamStore.get(teamId)
    if (!team) return null

    const byType: Record<ResourceType, number> = {
      '*': 0,
      'idiomark:files': 0,
      'idiomark:profiles': 0,
      'team:members': 0,
      'billing:info': 0,
      'team:settings': 0,
      'audit:logs': 0
    }

    const byScope: Record<ResourceScope, number> = {
      team: 0,
      roles: 0,
      specific: 0,
      public: 0
    }

    for (const resource of team.resources) {
      byType[resource.type]++
      byScope[resource.scope]++
    }

    return {
      teamId,
      total: team.resources.length,
      byType,
      byScope,
      lastShared: team.resources.length > 0
        ? new Date(Math.max(...team.resources.map(r => r.createdAt.getTime())))
        : null
    }
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private async canAddResource(team: Team): Promise<boolean> {
    return team.resources.length < 1000 // Reasonable default limit
  }

  private async logAudit(teamId: string, entry: Omit<AuditLogEntry, 'id' | 'teamId'>): Promise<void> {
    if (this.auditLogger) {
      await this.auditLogger.log(teamId, entry)
    }
  }
}

// ============================================================================
// Store Interface
// ============================================================================

/**
 * Team store interface
 */
export interface TeamStore {
  /** Get team by ID */
  get(teamId: string): Promise<Team | null>

  /** Save team (create or update) */
  save(team: Team): Promise<void>
}

/**
 * Audit logger interface
 */
export interface AuditLogger {
  /** Log an audit entry */
  log(teamId: string, entry: Omit<AuditLogEntry, 'id' | 'teamId'>): Promise<void>
}

// ============================================================================
// Types
// ============================================================================

/**
 * Share resource options
 */
export interface ShareResourceOptions {
  /** Resource display name */
  name?: string

  /** Sharing scope */
  scope?: ResourceScope

  /** Roles that can access */
  allowedRoles?: string[]

  /** Specific users that can access */
  allowedUsers?: string[]

  /** Users explicitly denied */
  deniedUsers?: string[]

  /** Resource description */
  description?: string

  /** Resource metadata overrides */
  metadata?: Partial<ResourceMetadata>

  /** Resource tags */
  tags?: string[]

  /** Custom attributes */
  attributes?: Record<string, unknown>

  /** Actor (for audit) */
  actor?: string
}

/**
 * Resource update options
 */
export interface ResourceUpdate {
  name?: string
  scope?: ResourceScope
  allowedRoles?: string[]
  allowedUsers?: string[]
  deniedUsers?: string[]
  metadata?: Partial<ResourceMetadata>
}

/**
 * List resources options
 */
export interface ListResourcesOptions {
  /** Filter by type */
  type?: ResourceType

  /** Filter by scope */
  scope?: ResourceScope

  /** Filter by creator */
  createdBy?: string

  /** Filter by tag */
  tag?: string

  /** Search query */
  search?: string

  /** Sort field */
  sortBy?: 'createdAt' | 'updatedAt' | 'name'

  /** Sort order */
  order?: 'asc' | 'desc'

  /** Pagination offset */
  offset?: number

  /** Pagination limit */
  limit?: number
}

/**
 * Access result
 */
export interface AccessResult {
  allowed: boolean
  reason: string
}

/**
 * Resource statistics
 */
export interface ResourceStats {
  teamId: string
  total: number
  byType: Record<ResourceType, number>
  byScope: Record<ResourceScope, number>
  lastShared: Date | null
}
