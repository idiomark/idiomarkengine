/**
 * Idiomark Teams - Team Manager
 *
 * Team CRUD operations and management
 */

import { v4 as uuidv4 } from 'uuid'
import { customAlphabet } from 'nanoid'
import type {
  Team,
  TeamSettings,
  TeamTier,
  Role,
  AuditLogEntry,
  AuditEventType
} from '../types.js'
import { SYSTEM_ROLES, TEAM_LIMITS } from '../types.js'

// ============================================================================
// Team Manager
// ============================================================================

/**
 * Team manager
 *
 * Handles team creation, updates, deletion, and queries
 */
export class TeamManager {
  private store: TeamStore
  private auditLogger?: AuditLogger

  constructor(store: TeamStore, auditLogger?: AuditLogger) {
    this.store = store
    this.auditLogger = auditLogger
  }

  // ========================================================================
  // Team CRUD
  // ========================================================================

  /**
   * Create a new team
   */
  async create(
    name: string,
    owner: string,
    options: Partial<CreateTeamOptions> = {}
  ): Promise<Team> {
    // Check owner's team limits
    const ownerTeamCount = await this.store.countTeamsByOwner(owner)
    const tier = options.tier ?? 'free'
    const limits = TEAM_LIMITS[tier]

    if (limits.maxMembers > 0 && ownerTeamCount >= limits.maxMembers) {
      throw new Error('Maximum team limit reached for this account')
    }

    // Generate slug
    const slug = await this.generateSlug(options.slug ?? name)

    // Create team
    const now = new Date()
    const teamId = uuidv4()
    const team: Team = {
      id: teamId,
      name: name.trim(),
      slug,
      description: options.description?.trim(),
      createdAt: now,
      updatedAt: now,
      owner,
      settings: { ...this.getDefaultSettings(), ...(options.settings ?? {}) },
      members: [],
      roles: this.createSystemRoles(teamId),
      resources: [],
      invitations: [],
      active: true,
      tier
    }

    // Add owner as a member
    const ownerMember = {
      id: uuidv4(),
      teamId: team.id,
      userId: owner,
      roles: ['owner'],
      status: 'active' as const,
      joinedAt: now,
      lastActive: now,
      metadata: {
        displayName: options.ownerDisplayName,
        email: options.ownerEmail,
        avatarUrl: options.ownerAvatarUrl,
        attributes: {}
      }
    }
    team.members.push(ownerMember)

    // Save team
    await this.store.save(team)

    // Log audit
    await this.logAudit(team.id, {
      eventType: 'team:created',
      actor: owner,
      action: 'create_team',
      resourceType: 'team:settings',
      resourceId: team.id,
      timestamp: now,
      success: true,
      metadata: { teamName: name, teamSlug: slug }
    })

    return team
  }

  /**
   * Get a team by ID
   */
  async get(teamId: string): Promise<Team | null> {
    return this.store.get(teamId)
  }

  /**
   * Get a team by slug
   */
  async getBySlug(slug: string): Promise<Team | null> {
    return this.store.getBySlug(slug)
  }

  /**
   * Update a team
   */
  async update(
    teamId: string,
    updates: Partial<TeamUpdate>,
    actor: string
  ): Promise<Team> {
    const team = await this.store.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    if (team.owner !== actor) {
      throw new Error('Only team owner can update team settings')
    }

    // Apply updates
    if (updates.name !== undefined) {
      team.name = updates.name.trim()
    }
    if (updates.description !== undefined) {
      team.description = updates.description.trim()
    }
    if (updates.slug !== undefined) {
      team.slug = await this.generateSlug(updates.slug, teamId)
    }
    if (updates.settings !== undefined) {
      team.settings = { ...team.settings, ...updates.settings }
    }
    if (updates.tier !== undefined) {
      team.tier = updates.tier
    }

    team.updatedAt = new Date()

    await this.store.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'settings:changed',
      actor,
      action: 'update_team',
      resourceType: 'team:settings',
      resourceId: teamId,
      timestamp: new Date(),
      success: true,
      metadata: { updates }
    })

    return team
  }

  /**
   * Delete a team
   */
  async delete(teamId: string, actor: string): Promise<boolean> {
    const team = await this.store.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    if (team.owner !== actor) {
      throw new Error('Only team owner can delete the team')
    }

    // Mark as inactive (soft delete)
    team.active = false
    team.updatedAt = new Date()

    await this.store.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'team:deleted',
      actor,
      action: 'delete_team',
      resourceType: 'team:settings',
      resourceId: teamId,
      timestamp: new Date(),
      success: true,
      metadata: { teamName: team.name }
    })

    return true
  }

  /**
   * Permanently remove a team
   */
  async permanentlyDelete(teamId: string, actor: string): Promise<boolean> {
    const team = await this.store.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    if (team.owner !== actor) {
      throw new Error('Only team owner can permanently delete the team')
    }

    await this.store.delete(teamId)
    return true
  }

  // ========================================================================
  // Team Queries
  // ========================================================================

  /**
   * List teams for a user
   */
  async listByUser(userId: string, options: ListOptions = {}): Promise<Team[]> {
    return this.store.listByUser(userId, options)
  }

  /**
   * List all teams (admin only)
   */
  async listAll(options: ListOptions = {}): Promise<Team[]> {
    return this.store.listAll(options)
  }

  /**
   * Search teams by name
   */
  async search(query: string, options: ListOptions = {}): Promise<Team[]> {
    return this.store.search(query, options)
  }

  // ========================================================================
  // Team Stats
  // ========================================================================

  /**
   * Get team statistics
   */
  async getStats(teamId: string): Promise<TeamStats | null> {
    const team = await this.store.get(teamId)
    if (!team) return null

    const activeMembers = team.members.filter(m => m.status === 'active').length
    const pendingInvitations = team.invitations.filter(i => i.status === 'pending').length

    return {
      teamId,
      memberCount: activeMembers,
      roleCount: team.roles.length,
      resourceCount: team.resources.length,
      invitationCount: pendingInvitations,
      createdAt: team.createdAt,
      lastActivity: this.getLastActivity(team)
    }
  }

  /**
   * Check if team can add more members
   */
  async canAddMember(teamId: string): Promise<boolean> {
    const team = await this.store.get(teamId)
    if (!team) return false

    const limits = TEAM_LIMITS[team.tier]
    const activeCount = team.members.filter(m => m.status === 'active').length

    return limits.maxMembers < 0 || activeCount < limits.maxMembers
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private async generateSlug(name: string, excludeId?: string): Promise<string> {
    // Convert to slug format
    let slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')

    // Check uniqueness
    let counter = 1
    let originalSlug = slug

    while (true) {
      const existing = await this.store.getBySlug(slug)
      if (!existing || (excludeId && existing.id === excludeId)) {
        return slug
      }
      slug = `${originalSlug}-${counter}`
      counter++
    }
  }

  private createSystemRoles(teamId: string): Role[] {
    return Object.entries(SYSTEM_ROLES).map(([id, role]) => ({
      id,
      teamId,
      ...role,
      createdAt: new Date()
    }))
  }

  private getDefaultSettings(): TeamSettings {
    return {
      allowMemberInvites: false,
      requireApproval: false,
      defaultRole: 'member',
      maxMembers: TEAM_LIMITS.free.maxMembers,
      publicProfile: false,
      require2FA: false,
      ipWhitelist: [],
      sessionTimeout: 86400, // 24 hours
      auditRetentionDays: 90
    }
  }

  private getLastActivity(team: Team): Date {
    const memberActivities = team.members.map(m => m.lastActive)
    const resourceUpdates = team.resources.map(r => r.updatedAt)

    const allDates = [...memberActivities, ...resourceUpdates]
    return allDates.length > 0
      ? new Date(Math.max(...allDates.map(d => d.getTime())))
      : team.createdAt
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
 *
 * Implementations connect to your data store
 */
export interface TeamStore {
  /** Get team by ID */
  get(teamId: string): Promise<Team | null>

  /** Get team by slug */
  getBySlug(slug: string): Promise<Team | null>

  /** Save team (create or update) */
  save(team: Team): Promise<void>

  /** Delete team */
  delete(teamId: string): Promise<void>

  /** List teams by user */
  listByUser(userId: string, options?: ListOptions): Promise<Team[]>

  /** List all teams */
  listAll(options?: ListOptions): Promise<Team[]>

  /** Search teams */
  search(query: string, options?: ListOptions): Promise<Team[]>

  /** Count teams by owner */
  countTeamsByOwner(owner: string): Promise<number>
}

/**
 * List options
 */
export interface ListOptions {
  limit?: number
  offset?: number
  sortBy?: 'createdAt' | 'updatedAt' | 'name'
  order?: 'asc' | 'desc'
  includeInactive?: boolean
}

// ============================================================================
// Types
// ============================================================================

/**
 * Create team options
 */
export interface CreateTeamOptions {
  /** Team slug (URL-friendly) */
  slug?: string

  /** Team description */
  description?: string

  /** Subscription tier */
  tier?: TeamTier

  /** Team settings */
  settings?: Partial<TeamSettings>

  /** Owner display name */
  ownerDisplayName?: string

  /** Owner email */
  ownerEmail?: string

  /** Owner avatar URL */
  ownerAvatarUrl?: string
}

/**
 * Team update options
 */
export interface TeamUpdate {
  name?: string
  description?: string
  slug?: string
  settings?: Partial<TeamSettings>
  tier?: TeamTier
}

/**
 * Team statistics
 */
export interface TeamStats {
  teamId: string
  memberCount: number
  roleCount: number
  resourceCount: number
  invitationCount: number
  createdAt: Date
  lastActivity: Date
}

// ============================================================================
// Audit Logger
// ============================================================================

/**
 * Audit logger interface
 */
export interface AuditLogger {
  /** Log an audit entry */
  log(teamId: string, entry: Omit<AuditLogEntry, 'id' | 'teamId'>): Promise<void>

  /** Query audit logs */
  query(
    teamId: string,
    options?: AuditQueryOptions
  ): Promise<AuditLogEntry[]>
}

/**
 * Audit query options
 */
export interface AuditQueryOptions {
  startDate?: Date
  endDate?: Date
  eventType?: AuditEventType
  actor?: string
  resourceType?: string
  limit?: number
  offset?: number
}

// ============================================================================
// In-Memory Store (for demo)
// ============================================================================

/**
 * In-memory team store
 *
 * For demonstration only. Use a proper database in production.
 */
export class InMemoryTeamStore implements TeamStore {
  private teams = new Map<string, Team>()

  async get(teamId: string): Promise<Team | null> {
    return this.teams.get(teamId) ?? null
  }

  async getBySlug(slug: string): Promise<Team | null> {
    for (const team of this.teams.values()) {
      if (team.slug === slug && team.active) {
        return team
      }
    }
    return null
  }

  async save(team: Team): Promise<void> {
    this.teams.set(team.id, team)
  }

  async delete(teamId: string): Promise<void> {
    this.teams.delete(teamId)
  }

  async listByUser(userId: string, options: ListOptions = {}): Promise<Team[]> {
    const userTeams: Team[] = []

    for (const team of this.teams.values()) {
      if (!options.includeInactive && !team.active) continue

      const isMember = team.members.some(
        m => m.userId === userId && m.status === 'active'
      )
      if (isMember || team.owner === userId) {
        userTeams.push(team)
      }
    }

    return this.sortAndPaginate(userTeams, options)
  }

  async listAll(options: ListOptions = {}): Promise<Team[]> {
    const allTeams = Array.from(this.teams.values())

    if (!options.includeInactive) {
      return this.sortAndPaginate(
        allTeams.filter(t => t.active),
        options
      )
    }

    return this.sortAndPaginate(allTeams, options)
  }

  async search(query: string, options: ListOptions = {}): Promise<Team[]> {
    const lowerQuery = query.toLowerCase()
    const results: Team[] = []

    for (const team of this.teams.values()) {
      if (!options.includeInactive && !team.active) continue

      const matchName = team.name.toLowerCase().includes(lowerQuery)
      const matchDesc = team.description?.toLowerCase().includes(lowerQuery)
      const matchSlug = team.slug.toLowerCase().includes(lowerQuery)

      if (matchName || matchDesc || matchSlug) {
        results.push(team)
      }
    }

    return this.sortAndPaginate(results, options)
  }

  async countTeamsByOwner(owner: string): Promise<number> {
    let count = 0
    for (const team of this.teams.values()) {
      if (team.owner === owner && team.active) {
        count++
      }
    }
    return count
  }

  private sortAndPaginate(teams: Team[], options: ListOptions): Team[] {
    let result = [...teams]

    // Sort
    const sortBy = options.sortBy ?? 'createdAt'
    const order = options.order ?? 'desc'

    result.sort((a, b) => {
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
    const limit = options.limit ?? result.length

    return result.slice(offset, offset + limit)
  }
}

// ============================================================================
// In-Memory Audit Logger (for demo)
// ============================================================================

/**
 * In-memory audit logger
 */
export class InMemoryAuditLogger implements AuditLogger {
  private logs = new Map<string, AuditLogEntry[]>()

  async log(teamId: string, entry: Omit<AuditLogEntry, 'id' | 'teamId'>): Promise<void> {
    const teamLogs = this.logs.get(teamId) ?? []
    const logEntry: AuditLogEntry = {
      id: uuidv4(),
      teamId,
      ...entry
    }
    teamLogs.push(logEntry)

    // Enforce retention limit
    const maxLogs = 10000
    if (teamLogs.length > maxLogs) {
      teamLogs.splice(0, teamLogs.length - maxLogs)
    }

    this.logs.set(teamId, teamLogs)
  }

  async query(teamId: string, options: AuditQueryOptions = {}): Promise<AuditLogEntry[]> {
    const teamLogs = this.logs.get(teamId) ?? []
    let result = [...teamLogs]

    // Filter by date range
    if (options.startDate) {
      result = result.filter(log => log.timestamp >= options.startDate!)
    }
    if (options.endDate) {
      result = result.filter(log => log.timestamp <= options.endDate!)
    }

    // Filter by event type
    if (options.eventType) {
      result = result.filter(log => log.eventType === options.eventType)
    }

    // Filter by actor
    if (options.actor) {
      result = result.filter(log => log.actor === options.actor)
    }

    // Filter by resource type
    if (options.resourceType) {
      result = result.filter(log => log.resourceType === options.resourceType)
    }

    // Sort by timestamp (newest first)
    result.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

    // Paginate
    const offset = options.offset ?? 0
    const limit = options.limit ?? result.length

    return result.slice(offset, offset + limit)
  }

  /**
   * Clear all logs for a team
   */
  clearTeam(teamId: string): void {
    this.logs.delete(teamId)
  }

  /**
   * Clear all logs
   */
  clearAll(): void {
    this.logs.clear()
  }
}
