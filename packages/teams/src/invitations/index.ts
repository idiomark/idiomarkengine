/**
 * Idiomark Teams - Invitation System
 *
 * Team member invitations with tokens and expiration
 */

import { v4 as uuidv4 } from 'uuid'
import { customAlphabet } from 'nanoid'
import type {
  Team,
  Invitation,
  InvitationStatus,
  InvitationOptions,
  AuditLogEntry
} from '../types.js'

// ============================================================================
// Invitation Manager
// ============================================================================

/**
 * Invitation manager
 *
 * Handles team member invitations
 */
export class InvitationManager {
  private teamStore: TeamStore
  private auditLogger?: AuditLogger

  // Token generator (24-character URL-safe string)
  private generateToken = customAlphabet(
    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    24
  )

  constructor(teamStore: TeamStore, auditLogger?: AuditLogger) {
    this.teamStore = teamStore
    this.auditLogger = auditLogger
  }

  // ========================================================================
  // Create Invitations
  // ========================================================================

  /**
   * Create an invitation
   */
  async create(
    teamId: string,
    options: InvitationOptions,
    actor: string
  ): Promise<Invitation> {
    const team = await this.teamStore.get(teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    if (!team.active) {
      throw new Error('Cannot invite to inactive teams')
    }

    // Check if actor has permission
    const actorMember = team.members.find(m => m.userId === actor)
    if (!actorMember) {
      throw new Error('Actor is not a team member')
    }

    // Check if member invites are allowed
    if (!team.settings.allowMemberInvites && team.owner !== actor) {
      // Check if actor has invite permission
      const canInvite = await this.canInvite(actor, team)
      if (!canInvite) {
        throw new Error('Member does not have permission to invite')
      }
    }

    // Validate roles
    for (const roleId of options.roles) {
      const roleExists = team.roles.some(r => r.id === roleId)
      if (!roleExists) {
        throw new Error(`Role not found: ${roleId}`)
      }
    }

    // Check team limits
    const canAdd = await this.canAddMember(team)
    if (!canAdd) {
      throw new Error('Team has reached maximum member limit')
    }

    // Check for existing pending invitation
    const existing = team.invitations.find(
      i => i.email === options.email && i.status === 'pending'
    )
    if (existing) {
      // Update existing invitation
      existing.roles = options.roles
      existing.message = options.message
      existing.expiresAt = new Date(Date.now() + (options.expiresInSeconds ?? 604800) * 1000)

      await this.teamStore.save(team)

      await this.logAudit(teamId, {
        eventType: 'member:invited',
        actor,
        action: 'update_invitation',
        resourceType: 'team:members',
        resourceId: existing.id,
        timestamp: new Date(),
        success: true,
        metadata: { email: options.email, roles: options.roles }
      })

      return existing
    }

    // Create invitation
    const now = new Date()
    const expiresAt = new Date(now.getTime() + (options.expiresInSeconds ?? 604800) * 1000)

    const invitation: Invitation = {
      id: uuidv4(),
      teamId,
      token: this.generateToken(),
      email: options.email,
      invitedBy: actor,
      roles: options.roles,
      status: 'pending',
      expiresAt,
      createdAt: now,
      message: options.message
    }

    team.invitations.push(invitation)
    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(teamId, {
      eventType: 'member:invited',
      actor,
      action: 'create_invitation',
      resourceType: 'team:members',
      resourceId: invitation.id,
      timestamp: now,
      success: true,
      metadata: {
        email: options.email,
        roles: options.roles,
        expiresAt
      }
    })

    return invitation
  }

  /**
   * Create multiple invitations
   */
  async createBulk(
    teamId: string,
    invitations: InvitationOptions[],
    actor: string
  ): Promise<Invitation[]> {
    const results: Invitation[] = []

    for (const options of invitations) {
      const invitation = await this.create(teamId, options, actor)
      results.push(invitation)
    }

    return results
  }

  // ========================================================================
  // Accept/Decline Invitations
  // ========================================================================

  /**
   * Accept an invitation
   */
  async accept(
    token: string,
    userId: string,
    userMetadata?: {
      displayName?: string
      email?: string
      avatarUrl?: string
    }
  ): Promise<{ team: Team; member: import('../members/index.js').TeamMember }> {
    // Find invitation by token
    const invitation = await this.findByToken(token)
    if (!invitation) {
      throw new Error('Invalid invitation token')
    }

    if (invitation.status !== 'pending') {
      throw new Error('Invitation is no longer valid')
    }

    if (invitation.expiresAt < new Date()) {
      // Mark as expired
      await this.updateStatus(invitation.id, 'expired')
      throw new Error('Invitation has expired')
    }

    const team = await this.teamStore.get(invitation.teamId)
    if (!team) {
      throw new Error('Team not found')
    }

    // Add member
    const { MemberManager } = await import('../members/index.js')
    const memberManager = new MemberManager(this.teamStore, this.auditLogger)

    const member = await memberManager.addMember(invitation.teamId, userId, {
      roles: invitation.roles,
      status: 'active',
      displayName: userMetadata?.displayName,
      email: userMetadata?.email ?? invitation.email,
      avatarUrl: userMetadata?.avatarUrl,
      actor: 'invitation'
    })

    // Update invitation status
    await this.updateStatus(invitation.id, 'accepted', userId)

    return { team, member }
  }

  /**
   * Decline an invitation
   */
  async decline(token: string, userId: string): Promise<boolean> {
    const invitation = await this.findByToken(token)
    if (!invitation) {
      throw new Error('Invalid invitation token')
    }

    if (invitation.status !== 'pending') {
      throw new Error('Invitation is no longer valid')
    }

    await this.updateStatus(invitation.id, 'declined', userId)

    return true
  }

  // ========================================================================
  // Manage Invitations
  // ========================================================================

  /**
   * Revoke an invitation
   */
  async revoke(invitationId: string, actor: string): Promise<boolean> {
    const team = await this.teamStore.getByInvitationId(invitationId)
    if (!team) {
      throw new Error('Invitation not found')
    }

    const invitation = team.invitations.find(i => i.id === invitationId)
    if (!invitation) {
      throw new Error('Invitation not found')
    }

    // Check permission
    if (invitation.invitedBy !== actor && team.owner !== actor) {
      throw new Error('Only the inviter or team owner can revoke invitations')
    }

    await this.updateStatus(invitationId, 'revoked')

    // Log audit
    await this.logAudit(team.id, {
      eventType: 'member:invited',
      actor,
      action: 'revoke_invitation',
      resourceType: 'team:members',
      resourceId: invitation.id,
      timestamp: new Date(),
      success: true,
      metadata: { email: invitation.email }
    })

    return true
  }

  /**
   * Resend an invitation
   */
  async resend(invitationId: string, actor: string): Promise<Invitation> {
    const team = await this.teamStore.getByInvitationId(invitationId)
    if (!team) {
      throw new Error('Invitation not found')
    }

    const invitation = team.invitations.find(i => i.id === invitationId)
    if (!invitation) {
      throw new Error('Invitation not found')
    }

    if (invitation.status !== 'pending' && invitation.status !== 'expired') {
      throw new Error('Can only resend pending or expired invitations')
    }

    // Update expiration
    const now = new Date()
    invitation.expiresAt = new Date(now.getTime() + 604800 * 1000) // 7 days
    invitation.status = 'pending'

    // Generate new token
    invitation.token = this.generateToken()

    await this.teamStore.save(team)

    // Log audit
    await this.logAudit(team.id, {
      eventType: 'member:invited',
      actor,
      action: 'resend_invitation',
      resourceType: 'team:members',
      resourceId: invitation.id,
      timestamp: now,
      success: true,
      metadata: { email: invitation.email }
    })

    return invitation
  }

  /**
   * Update invitation status
   */
  async updateStatus(
    invitationId: string,
    status: InvitationStatus,
    respondedBy?: string
  ): Promise<boolean> {
    const team = await this.teamStore.getByInvitationId(invitationId)
    if (!team) {
      throw new Error('Invitation not found')
    }

    const invitation = team.invitations.find(i => i.id === invitationId)
    if (!invitation) {
      throw new Error('Invitation not found')
    }

    invitation.status = status
    if (respondedBy) {
      invitation.respondedAt = new Date()
    }

    await this.teamStore.save(team)

    return true
  }

  // ========================================================================
  // Query Invitations
  // ========================================================================

  /**
   * Get invitation by ID
   */
  async get(invitationId: string): Promise<Invitation | null> {
    const team = await this.teamStore.getByInvitationId(invitationId)
    if (!team) return null

    return team.invitations.find(i => i.id === invitationId) ?? null
  }

  /**
   * Find invitation by token
   */
  async findByToken(token: string): Promise<Invitation | null> {
    // Search all teams (inefficient, but works for demo)
    // In production, use a database index
    return this.teamStore.findByToken(token)
  }

  /**
   * List invitations for a team
   */
  async list(
    teamId: string,
    options: ListInvitationsOptions = {}
  ): Promise<Invitation[]> {
    const team = await this.teamStore.get(teamId)
    if (!team) return []

    let invitations = [...team.invitations]

    // Filter by status
    if (options.status) {
      invitations = invitations.filter(i => i.status === options.status)
    }

    // Filter by email
    if (options.email) {
      invitations = invitations.filter(i => i.email === options.email)
    }

    // Filter by invited by
    if (options.invitedBy) {
      invitations = invitations.filter(i => i.invitedBy === options.invitedBy)
    }

    // Sort
    invitations.sort((a, b) => {
      const sortBy = options.sortBy ?? 'createdAt'
      const order = options.order ?? 'desc'

      const aVal = a[sortBy]
      const bVal = b[sortBy]

      if (aVal instanceof Date && bVal instanceof Date) {
        return order === 'asc'
          ? aVal.getTime() - bVal.getTime()
          : bVal.getTime() - aVal.getTime()
      }

      return 0
    })

    // Paginate
    const offset = options.offset ?? 0
    const limit = options.limit ?? invitations.length

    return invitations.slice(offset, offset + limit)
  }

  /**
   * List invitations for a user (by email)
   */
  async listForUser(
    email: string,
    options: ListInvitationsOptions = {}
  ): Promise<Invitation[]> {
    // In production, this would query by email index
    return this.teamStore.listInvitationsByEmail(email, options)
  }

  /**
   * Clean up expired invitations
   */
  async cleanupExpired(teamId: string): Promise<number> {
    const team = await this.teamStore.get(teamId)
    if (!team) return 0

    const now = new Date()
    const expired = team.invitations.filter(
      i => i.status === 'pending' && i.expiresAt < now
    )

    for (const invitation of expired) {
      invitation.status = 'expired'
    }

    if (expired.length > 0) {
      await this.teamStore.save(team)
    }

    return expired.length
  }

  /**
   * Get invitation statistics
   */
  async getStats(teamId: string): Promise<InvitationStats | null> {
    const team = await this.teamStore.get(teamId)
    if (!team) return null

    const byStatus: Record<InvitationStatus, number> = {
      pending: 0,
      accepted: 0,
      declined: 0,
      expired: 0,
      revoked: 0
    }

    for (const invitation of team.invitations) {
      byStatus[invitation.status]++
    }

    return {
      teamId,
      total: team.invitations.length,
      byStatus,
      pending: byStatus.pending,
      acceptedRate: team.invitations.length > 0
        ? byStatus.accepted / team.invitations.length
        : 0
    }
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private async canInvite(actor: string, team: Team): Promise<boolean> {
    const actorMember = team.members.find(m => m.userId === actor)
    if (!actorMember) return false

    // Check roles for invite permission
    for (const roleId of actorMember.roles) {
      const role = team.roles.find(r => r.id === roleId)
      if (role) {
        const hasInvitePermission = role.permissions.some(
          p => p.action === 'invite' || p.action === 'admin'
        )
        if (hasInvitePermission) return true
      }
    }

    return false
  }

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
 * Team store interface (extended for invitations)
 */
export interface TeamStore {
  /** Get team by ID */
  get(teamId: string): Promise<Team | null>

  /** Save team (create or update) */
  save(team: Team): Promise<void>

  /** Get team by invitation ID */
  getByInvitationId(invitationId: string): Promise<Team | null>

  /** Find invitation by token */
  findByToken(token: string): Promise<Invitation | null>

  /** List invitations by email */
  listInvitationsByEmail(email: string, options?: ListInvitationsOptions): Promise<Invitation[]>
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
 * List invitations options
 */
export interface ListInvitationsOptions {
  /** Filter by status */
  status?: InvitationStatus

  /** Filter by email */
  email?: string

  /** Filter by inviter */
  invitedBy?: string

  /** Sort field */
  sortBy?: 'createdAt' | 'expiresAt'

  /** Sort order */
  order?: 'asc' | 'desc'

  /** Pagination offset */
  offset?: number

  /** Pagination limit */
  limit?: number
}

/**
 * Invitation statistics
 */
export interface InvitationStats {
  teamId: string
  total: number
  byStatus: Record<InvitationStatus, number>
  pending: number
  acceptedRate: number
}
