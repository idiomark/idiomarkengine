/**
 * Idiomark Teams - Member Management
 *
 * Add, remove, and manage team members
 */

import { v4 as uuidv4 } from 'uuid'
import type {
  Team,
  TeamMember,
  MemberStatus,
  Role,
  AuditLogEntry
} from '../types.js'

export type { TeamMember, MemberStatus } from '../types.js'

// ============================================================================
// Member Manager
// ============================================================================

/**
 * Member manager
 *
 * Handles team member operations
 */
export class MemberManager {
  private teamStore: TeamStore
  private auditLogger?: AuditLogger

  constructor(teamStore: TeamStore, auditLogger?: AuditLogger) {
    this.teamStore = teamStore
    this.auditLogger = auditLogger
  }

  // ========================================================================
  // Add Members
  // ========================================================================

  /**
   * Add a member to a team
   */
  async addMember(
    teamId: string,
    userId: string,
    options: AddMemberOptions = {}
  ): Promise<TeamMember> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    if (!team.active) {
      throw new Error('Cannot add members to inactive teams')
    }

    // Check if already a member
    const existing = team.members.find(m => m.userId === userId)
    if (existing) {
      if (existing.status === 'removed' || existing.status === 'suspended') {
        // Reactivate
        existing.status = 'active'
        existing.roles = options.roles ?? [team.settings.defaultRole]
        existing.joinedAt = new Date()
        existing.lastActive = new Date()
        await this.teamStore.save(team)

        await this.logAudit(teamId, {
          eventType: 'member:role_changed',
          actor: options.actor ?? 'system',
          action: 'reactivate_member',
          resourceType: 'team:members',
          resourceId: existing.id,
          target: userId,
          timestamp: new Date(),
          success: true,
          metadata: { roles: existing.roles }
        })

        return existing
      }
      throw new Error('User is already a member of this team')
    }

    // Check team limits
    const canAdd = await this.canAddMember(team)
    if (!canAdd) {
      throw new Error('Team has reached maximum member limit')
    }

    // Create member
    const now = new Date()
    const member: TeamMember = {
      id: uuidv4(),
      teamId,
      userId,
      roles: options.roles ?? [team.settings.defaultRole],
      status: options.status ?? 'active',
      joinedAt: now,
      lastActive: now,
      metadata: {
        displayName: options.displayName,
        email: options.email,
        avatarUrl: options.avatarUrl,
        bio: options.bio,
        attributes: options.attributes ?? {}
      }
    }

    team.members.push(member)
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:joined',
      actor: options.actor ?? 'system',
      action: 'add_member',
      resourceType: 'team:members',
      resourceId: member.id,
      target: userId,
      timestamp: now,
      success: true,
      metadata: { roles: member.roles }
    })

    return member
  }

  /**
   * Add multiple members at once
   */
  async addMembers(
    teamId: string,
    members: Array<{ userId: string; options?: AddMemberOptions }>
  ): Promise<TeamMember[]> {
    const results: TeamMember[] = []

    for (const { userId, options } of members) {
      const member = await this.addMember(teamId, userId, options)
      results.push(member)
    }

    return results
  }

  // ========================================================================
  // Remove Members
  // ========================================================================

  /**
   * Remove a member from a team
   */
  async removeMember(
    teamId: string,
    memberId: string,
    actor: string
  ): Promise<boolean> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const member = team.members.find(m => m.id === memberId)
    if (!member) {
      throw new Error('Member not found')
    }

    // Cannot remove owner
    if (member.userId === team.owner) {
      throw new Error('Cannot remove team owner')
    }

    // Soft remove (mark as removed)
    member.status = 'removed'
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:removed',
      actor,
      action: 'remove_member',
      resourceType: 'team:members',
      resourceId: member.id,
      target: member.userId,
      timestamp: new Date(),
      success: true,
      metadata: {}
    })

    return true
  }

  /**
   * Permanently delete a member record
   */
  async deleteMember(teamId: string, memberId: string, actor: string): Promise<boolean> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const index = team.members.findIndex(m => m.id === memberId)
    if (index === -1) {
      throw new Error('Member not found')
    }

    const member = team.members[index]

    // Cannot delete owner
    if (member.userId === team.owner) {
      throw new Error('Cannot delete team owner')
    }

    team.members.splice(index, 1)
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:removed',
      actor,
      action: 'delete_member',
      resourceType: 'team:members',
      resourceId: member.id,
      target: member.userId,
      timestamp: new Date(),
      success: true,
      metadata: {}
    })

    return true
  }

  // ========================================================================
  // Member Status
  // ========================================================================

  /**
   * Suspend a member
   */
  async suspendMember(teamId: string, memberId: string, actor: string): Promise<TeamMember> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const member = team.members.find(m => m.id === memberId)
    if (!member) {
      throw new Error('Member not found')
    }

    if (member.userId === team.owner) {
      throw new Error('Cannot suspend team owner')
    }

    member.status = 'suspended'
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:role_changed',
      actor,
      action: 'suspend_member',
      resourceType: 'team:members',
      resourceId: member.id,
      target: member.userId,
      timestamp: new Date(),
      success: true,
      metadata: {}
    })

    return member
  }

  /**
   * Unsuspend (reactivate) a member
   */
  async unsuspendMember(teamId: string, memberId: string, actor: string): Promise<TeamMember> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const member = team.members.find(m => m.id === memberId)
    if (!member) {
      throw new Error('Member not found')
    }

    member.status = 'active'
    member.lastActive = new Date()
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:role_changed',
      actor,
      action: 'unsuspend_member',
      resourceType: 'team:members',
      resourceId: member.id,
      target: member.userId,
      timestamp: new Date(),
      success: true,
      metadata: {}
    })

    return member
  }

  // ========================================================================
  // Member Roles
  // ========================================================================

  /**
   * Update member roles
   */
  async updateMemberRoles(
    teamId: string,
    memberId: string,
    roles: string[],
    actor: string
  ): Promise<TeamMember> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const member = team.members.find(m => m.id === memberId)
    if (!member) {
      throw new Error('Member not found')
    }

    // Validate roles exist
    for (const role of roles) {
      const roleExists = team.roles.some(r => r.id === role)
      if (!roleExists) {
        throw new Error(`Role not found: ${role}`)
      }
    }

    // Cannot remove owner role from owner
    if (member.userId === team.owner && !roles.includes('owner')) {
      throw new Error('Cannot remove owner role from team owner')
    }

    const previousRoles = [...member.roles]
    member.roles = roles
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:role_changed',
      actor,
      action: 'update_roles',
      resourceType: 'team:members',
      resourceId: member.id,
      target: member.userId,
      timestamp: new Date(),
      success: true,
      metadata: { previousRoles, newRoles: roles }
    })

    return member
  }

  /**
   * Add a role to a member
   */
  async addMemberRole(
    teamId: string,
    memberId: string,
    roleId: string,
    actor: string
  ): Promise<TeamMember> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const member = team.members.find(m => m.id === memberId)
    if (!member) {
      throw new Error('Member not found')
    }

    if (member.roles.includes(roleId)) {
      return member // Already has role
    }

    member.roles.push(roleId)
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:role_changed',
      actor,
      action: 'add_role',
      resourceType: 'team:members',
      resourceId: member.id,
      target: member.userId,
      timestamp: new Date(),
      success: true,
      metadata: { addedRole: roleId }
    })

    return member
  }

  /**
   * Remove a role from a member
   */
  async removeMemberRole(
    teamId: string,
    memberId: string,
    roleId: string,
    actor: string
  ): Promise<TeamMember> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    const member = team.members.find(m => m.id === memberId)
    if (!member) {
      throw new Error('Member not found')
    }

    // Cannot remove owner role from owner
    if (roleId === 'owner' && member.userId === team.owner) {
      throw new Error('Cannot remove owner role from team owner')
    }

    member.roles = member.roles.filter(r => r !== roleId)
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:role_changed',
      actor,
      action: 'remove_role',
      resourceType: 'team:members',
      resourceId: member.id,
      target: member.userId,
      timestamp: new Date(),
      success: true,
      metadata: { removedRole: roleId }
    })

    return member
  }

  // ========================================================================
  // Member Queries
  // ========================================================================

  /**
   * Get a member by ID
   */
  async getMember(teamId: string, memberId: string): Promise<TeamMember | null> {
    const team = await this.teamStore.get(teamId)
    if (!team) return null

    return team.members.find(m => m.id === memberId) ?? null
  }

  /**
   * Get a member by user ID
   */
  async getMemberByUser(teamId: string, userId: string): Promise<TeamMember | null> {
    const team = await this.teamStore.get(teamId)
    if (!team) return null

    return team.members.find(m => m.userId === userId) ?? null
  }

  /**
   * List all members of a team
   */
  async listMembers(teamId: string, options: ListMembersOptions = {}): Promise<TeamMember[]> {
    const team = await this.teamStore.get(teamId)
    if (!team) return []

    let members = [...team.members]

    // Filter by status
    if (options.status) {
      members = members.filter(m => m.status === options.status)
    } else if (!options.includeInactive) {
      members = members.filter(m => m.status === 'active')
    }

    // Filter by role
    if (options.roleId) {
      members = members.filter(m => m.roles.includes(options.roleId!))
    }

    // Sort
    members.sort((a, b) => {
      const sortBy = options.sortBy ?? 'joinedAt'
      const order = options.order ?? 'desc'

      const aVal = sortBy === 'displayName' ? a.metadata.displayName : a[sortBy]
      const bVal = sortBy === 'displayName' ? b.metadata.displayName : b[sortBy]

      if (aVal instanceof Date && bVal instanceof Date) {
        return order === 'asc'
          ? aVal.getTime() - bVal.getTime()
          : bVal.getTime() - aVal.getTime()
      }

      return 0
    })

    // Paginate
    const offset = options.offset ?? 0
    const limit = options.limit ?? members.length

    return members.slice(offset, offset + limit)
  }

  /**
   * Search members by name or email
   */
  async searchMembers(
    teamId: string,
    query: string,
    options: ListMembersOptions = {}
  ): Promise<TeamMember[]> {
    const members = await this.listMembers(teamId, options)
    const lowerQuery = query.toLowerCase()

    return members.filter(m => {
      const nameMatch = m.metadata.displayName?.toLowerCase().includes(lowerQuery)
      const emailMatch = m.metadata.email?.toLowerCase().includes(lowerQuery)
      const userMatch = m.userId.toLowerCase().includes(lowerQuery)
      return nameMatch || emailMatch || userMatch
    })
  }

  /**
   * Count members by status
   */
  async countMembers(teamId: string): Promise<MemberCounts> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      return { total: 0, active: 0, pending: 0, suspended: 0, removed: 0 }
    }

    return {
      total: team.members.length,
      active: team.members.filter(m => m.status === 'active').length,
      pending: team.members.filter(m => m.status === 'pending').length,
      suspended: team.members.filter(m => m.status === 'suspended').length,
      removed: team.members.filter(m => m.status === 'removed').length
    }
  }

  // ========================================================================
  // Member Activity
  // ========================================================================

  /**
   * Update member last active time
   */
  async updateLastActive(teamId: string, userId: string): Promise<void> {
    const team = await this.teamStore.get(teamId)
    if (!team) return

    const member = team.members.find(m => m.userId === userId)
    if (!member) return

    member.lastActive = new Date()
    await this.teamStore.save(team)
  }

  /**
   * Get member activity summary
   */
  async getMemberActivity(teamId: string, memberId: string): Promise<MemberActivity | null> {
    const member = await this.getMember(teamId, memberId)
    if (!member) return null

    const now = new Date()
    const daysSinceJoin = Math.floor((now.getTime() - member.joinedAt.getTime()) / (1000 * 60 * 60 * 24))
    const daysSinceActive = Math.floor((now.getTime() - member.lastActive.getTime()) / (1000 * 60 * 60 * 24))

    return {
      memberId,
      userId: member.userId,
      joinedAt: member.joinedAt,
      lastActive: member.lastActive,
      daysSinceJoin,
      daysSinceActive,
      status: member.status,
      roleCount: member.roles.length
    }
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private async canAddMember(team: Team): Promise<boolean> {
    const activeCount = team.members.filter(m => m.status === 'active').length
    return activeCount < team.settings.maxMembers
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
 * Team store interface (extended for members)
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
 * Add member options
 */
export interface AddMemberOptions {
  /** Roles to assign */
  roles?: string[]

  /** Initial status */
  status?: MemberStatus

  /** Display name */
  displayName?: string

  /** Email */
  email?: string

  /** Avatar URL */
  avatarUrl?: string

  /** Bio */
  bio?: string

  /** Custom attributes */
  attributes?: Record<string, unknown>

  /** Actor (for audit) */
  actor?: string
}

/**
 * List members options
 */
export interface ListMembersOptions {
  /** Filter by status */
  status?: MemberStatus

  /** Filter by role ID */
  roleId?: string

  /** Sort field */
  sortBy?: 'joinedAt' | 'lastActive' | 'displayName'

  /** Sort order */
  order?: 'asc' | 'desc'

  /** Include inactive members */
  includeInactive?: boolean

  /** Pagination offset */
  offset?: number

  /** Pagination limit */
  limit?: number
}

/**
 * Member counts by status
 */
export interface MemberCounts {
  total: number
  active: number
  pending: number
  suspended: number
  removed: number
}

/**
 * Member activity summary
 */
export interface MemberActivity {
  memberId: string
  userId: string
  joinedAt: Date
  lastActive: Date
  daysSinceJoin: number
  daysSinceActive: number
  status: MemberStatus
  roleCount: number
}
