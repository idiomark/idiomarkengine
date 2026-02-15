/**
 * PCP Teams API Routes
 *
 * Next.js API routes for team management
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  TeamManager,
  InMemoryTeamStore,
  InMemoryAuditLogger,
  type CreateTeamOptions,
  type TeamUpdate,
  type ListOptions
} from '../teams/index.js'
import {
  MemberManager,
  type AddMemberOptions,
  type ListMembersOptions
} from '../members/index.js'
import {
  ResourceManager,
  type ShareResourceOptions,
  type ListResourcesOptions
} from '../resources/index.js'
import {
  InvitationManager,
  type InvitationOptions,
  type ListInvitationsOptions
} from '../invitations/index.js'
import {
  PermissionChecker,
  type PermissionCheckRequest
} from '../permissions/index.js'
import type { TeamTier, MemberStatus, ResourceScope } from '../types.js'

// ============================================================================
// In-Memory Store (for demo)
// ============================================================================

const teamStore = new InMemoryTeamStore()
const auditLogger = new InMemoryAuditLogger()

const teamManager = new TeamManager(teamStore, auditLogger)
const memberManager = new MemberManager(teamStore, auditLogger)
const resourceManager = new ResourceManager(teamStore, auditLogger)
const invitationManager = new InvitationManager(teamStore, auditLogger)
const permissionChecker = new PermissionChecker()

// Create permission context
const permissionContext = {
  getTeam: (teamId: string) => teamStore.get(teamId),
  getMember: (teamId: string, userId: string) => memberManager.getMember(teamId, userId),
  getRole: async (teamId: string, roleId: string) => {
    const team = await teamStore.get(teamId)
    return team?.roles.find(r => r.id === roleId) ?? null
  },
  getSharedResource: async (teamId: string, type: string, resourceId: string) => {
    return resourceManager.getResourceByActualId(teamId, type as any, resourceId)
  }
}

// ============================================================================
// Request Schemas
// ============================================================================

const CreateTeamSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  tier: z.enum(['free', 'pro', 'enterprise']).optional(),
  ownerDisplayName: z.string().optional(),
  ownerEmail: z.string().email().optional(),
  ownerAvatarUrl: z.string().url().optional()
})

const UpdateTeamSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  tier: z.enum(['free', 'pro', 'enterprise']).optional()
})

const AddMemberSchema = z.object({
  userId: z.string().min(1),
  roles: z.array(z.string()).optional(),
  status: z.enum(['active', 'pending', 'suspended', 'removed']).optional(),
  displayName: z.string().optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().url().optional(),
  bio: z.string().max(500).optional()
})

const UpdateMemberRolesSchema = z.object({
  roles: z.array(z.string())
})

const ShareResourceSchema = z.object({
  type: z.enum(['pcp:files', 'pcp:profiles', 'team:members', 'billing:info', 'team:settings', 'audit:logs']),
  resourceId: z.string().min(1),
  name: z.string().min(1).max(200),
  scope: z.enum(['team', 'roles', 'specific', 'public']).optional(),
  allowedRoles: z.array(z.string()).optional(),
  allowedUsers: z.array(z.string()).optional(),
  deniedUsers: z.array(z.string()).optional(),
  description: z.string().max(500).optional(),
  tags: z.array(z.string()).optional()
})

const CreateInvitationSchema = z.object({
  email: z.string().email(),
  roles: z.array(z.string()).min(1),
  message: z.string().max(500).optional(),
  expiresInSeconds: z.number().int().positive().optional(),
  singleUse: z.boolean().optional()
})

const CheckPermissionSchema = z.object({
  userId: z.string().min(1),
  resource: z.enum(['pcp:files', 'pcp:profiles', 'team:members', 'billing:info', 'team:settings', 'audit:logs']),
  action: z.enum(['read', 'write', 'delete', 'share', 'admin', 'invite', 'audit']),
  resourceId: z.string().optional()
})

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get user ID from request (mock implementation)
 *
 * In production, verify JWT from Authorization header
 */
function getUserIdFromRequest(req: NextRequest): string {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    // In production, decode and verify JWT
    return authHeader.substring(7)
  }

  // For demo, return a mock user ID
  return 'demo-user'
}

/**
 * Check if user can perform action on team
 */
async function checkTeamPermission(
  teamId: string,
  userId: string,
  action: string,
  resource: string = 'team:settings'
): Promise<boolean> {
  const result = await permissionChecker.check(
    {
      userId,
      teamId,
      resource: resource as any,
      action: action as any
    },
    permissionContext
  )

  return result.result === 'allowed'
}

// ============================================================================
// Team Routes
// ============================================================================

/**
 * List teams
 * GET /api/teams
 */
export async function listTeams(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url)
    const userId = getUserIdFromRequest(req)

    const options: ListOptions = {
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined,
      sortBy: (searchParams.get('sortBy') as any) ?? undefined,
      order: (searchParams.get('order') as any) ?? undefined
    }

    const teams = await teamManager.listByUser(userId, options)

    return NextResponse.json({
      teams,
      count: teams.length
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to list teams', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Create a team
 * POST /api/teams
 */
export async function createTeam(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json()
    const data = CreateTeamSchema.parse(body)
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.create(data.name, userId, data)

    return NextResponse.json(team, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create team', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Get team by slug
 * GET /api/teams/:slug
 */
export async function getTeam(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const team = await teamManager.getBySlug(params.slug)

    if (!team) {
      return NextResponse.json(
        { error: 'Team not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(team)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get team', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Update team
 * PUT /api/teams/:slug
 */
export async function updateTeam(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const body = await req.json()
    const data = UpdateTeamSchema.parse(body)
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    if (team.owner !== userId) {
      return NextResponse.json(
        { error: 'Only team owner can update team' },
        { status: 403 }
      )
    }

    const updated = await teamManager.update(team.id, data, userId)

    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update team', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Delete team
 * DELETE /api/teams/:slug
 */
export async function deleteTeam(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    if (team.owner !== userId) {
      return NextResponse.json(
        { error: 'Only team owner can delete team' },
        { status: 403 }
      )
    }

    await teamManager.delete(team.id, userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete team', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Get team stats
 * GET /api/teams/:slug/stats
 */
export async function getTeamStats(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const stats = await teamManager.getStats(team.id)

    return NextResponse.json(stats)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get stats', details: (error as Error).message },
      { status: 500 }
    )
  }
}

// ============================================================================
// Member Routes
// ============================================================================

/**
 * List team members
 * GET /api/teams/:slug/members
 */
export async function listMembers(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const options: ListMembersOptions = {
      status: searchParams.get('status') as MemberStatus | undefined,
      roleId: searchParams.get('roleId') ?? undefined,
      sortBy: (searchParams.get('sortBy') as any) ?? undefined,
      order: (searchParams.get('order') as any) ?? undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined
    }

    const members = await memberManager.listMembers(team.id, options)

    return NextResponse.json({
      members,
      count: members.length
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to list members', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Add member to team
 * POST /api/teams/:slug/members
 */
export async function addMember(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const body = await req.json()
    const data = AddMemberSchema.parse(body)
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    // Check permission
    const canAdd = await checkTeamPermission(team.id, userId, 'invite')
    if (!canAdd && team.owner !== userId) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const options: AddMemberOptions = {
      roles: data.roles,
      status: data.status,
      displayName: data.displayName,
      email: data.email,
      avatarUrl: data.avatarUrl,
      bio: data.bio,
      actor: userId
    }

    const member = await memberManager.addMember(team.id, data.userId, options)

    return NextResponse.json(member, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to add member', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Remove member from team
 * DELETE /api/teams/:slug/members/:memberId
 */
export async function removeMember(
  req: NextRequest,
  { params }: { params: { slug: string; memberId: string } }
): Promise<NextResponse> {
  try {
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const canRemove = await checkTeamPermission(team.id, userId, 'admin')
    if (!canRemove && team.owner !== userId) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    await memberManager.removeMember(team.id, params.memberId, userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to remove member', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Update member roles
 * PUT /api/teams/:slug/members/:memberId/roles
 */
export async function updateMemberRoles(
  req: NextRequest,
  { params }: { params: { slug: string; memberId: string } }
): Promise<NextResponse> {
  try {
    const body = await req.json()
    const { roles } = UpdateMemberRolesSchema.parse(body)
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const canUpdate = await checkTeamPermission(team.id, userId, 'admin')
    if (!canUpdate && team.owner !== userId) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const member = await memberManager.updateMemberRoles(team.id, params.memberId, roles, userId)

    return NextResponse.json(member)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update roles', details: (error as Error).message },
      { status: 400 }
    )
  }
}

// ============================================================================
// Resource Routes
// ============================================================================

/**
 * List shared resources
 * GET /api/teams/:slug/resources
 */
export async function listResources(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const options: ListResourcesOptions = {
      type: searchParams.get('type') as any,
      scope: searchParams.get('scope') as ResourceScope | undefined,
      search: searchParams.get('search') ?? undefined,
      sortBy: (searchParams.get('sortBy') as any) ?? undefined,
      order: (searchParams.get('order') as any) ?? undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined
    }

    const resources = await resourceManager.listResources(team.id, options)

    return NextResponse.json({
      resources,
      count: resources.length
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to list resources', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Share a resource
 * POST /api/teams/:slug/resources
 */
export async function shareResource(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const body = await req.json()
    const data = ShareResourceSchema.parse(body)
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const canShare = await checkTeamPermission(team.id, userId, 'share', data.type)
    if (!canShare) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const options: ShareResourceOptions = {
      scope: data.scope,
      allowedRoles: data.allowedRoles,
      allowedUsers: data.allowedUsers,
      deniedUsers: data.deniedUsers,
      description: data.description,
      tags: data.tags,
      actor: userId
    }

    const resource = await resourceManager.shareResource(
      team.id,
      data.type,
      data.resourceId,
      data.name,
      options
    )

    return NextResponse.json(resource, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to share resource', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Unshare a resource
 * DELETE /api/teams/:slug/resources/:resourceId
 */
export async function unshareResource(
  req: NextRequest,
  { params }: { params: { slug: string; resourceId: string } }
): Promise<NextResponse> {
  try {
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const canUnshare = await checkTeamPermission(team.id, userId, 'share')
    if (!canUnshare) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    await resourceManager.unshareResource(team.id, params.resourceId, userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to unshare resource', details: (error as Error).message },
      { status: 500 }
    )
  }
}

// ============================================================================
// Invitation Routes
// ============================================================================

/**
 * List invitations
 * GET /api/teams/:slug/invitations
 */
export async function listInvitations(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const options: ListInvitationsOptions = {
      status: searchParams.get('status') as any,
      email: searchParams.get('email') ?? undefined,
      sortBy: (searchParams.get('sortBy') as any) ?? undefined,
      order: (searchParams.get('order') as any) ?? undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined
    }

    const invitations = await invitationManager.list(team.id, options)

    return NextResponse.json({
      invitations,
      count: invitations.length
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to list invitations', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Create invitation
 * POST /api/teams/:slug/invitations
 */
export async function createInvitation(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const body = await req.json()
    const data = CreateInvitationSchema.parse(body)
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const canInvite = await checkTeamPermission(team.id, userId, 'invite')
    if (!canInvite && team.owner !== userId) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const options: InvitationOptions = {
      email: data.email,
      roles: data.roles,
      message: data.message,
      expiresInSeconds: data.expiresInSeconds,
      singleUse: data.singleUse
    }

    const invitation = await invitationManager.create(team.id, options, userId)

    return NextResponse.json(invitation, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create invitation', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Accept invitation
 * POST /api/invitations/:token/accept
 */
export async function acceptInvitation(
  req: NextRequest,
  { params }: { params: { token: string } }
): Promise<NextResponse> {
  try {
    const userId = getUserIdFromRequest(req)

    const { team, member } = await invitationManager.accept(params.token, userId)

    return NextResponse.json({
      team: { id: team.id, name: team.name, slug: team.slug },
      member
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to accept invitation', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Decline invitation
 * POST /api/invitations/:token/decline
 */
export async function declineInvitation(
  req: NextRequest,
  { params }: { params: { token: string } }
): Promise<NextResponse> {
  try {
    const userId = getUserIdFromRequest(req)

    await invitationManager.decline(params.token, userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to decline invitation', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Revoke invitation
 * DELETE /api/teams/:slug/invitations/:invitationId
 */
export async function revokeInvitation(
  req: NextRequest,
  { params }: { params: { slug: string; invitationId: string } }
): Promise<NextResponse> {
  try {
    const userId = getUserIdFromRequest(req)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    await invitationManager.revoke(params.invitationId, userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to revoke invitation', details: (error as Error).message },
      { status: 500 }
    )
  }
}

// ============================================================================
// Permission Routes
// ============================================================================

/**
 * Check permission
 * POST /api/teams/:slug/permissions/check
 */
export async function checkPermission(
  req: NextRequest,
  { params }: { params: { slug: string } }
): Promise<NextResponse> {
  try {
    const body = await req.json()
    const data = CheckPermissionSchema.parse(body)

    const team = await teamManager.getBySlug(params.slug)
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    const request: PermissionCheckRequest = {
      userId: data.userId,
      teamId: team.id,
      resource: data.resource,
      action: data.action,
      context: data.resourceId ? { resourceId: data.resourceId } : undefined
    }

    const result = await permissionChecker.check(request, permissionContext)

    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { error: 'Permission check failed', details: (error as Error).message },
      { status: 400 }
    )
  }
}

// ============================================================================
// Route Exports
// ============================================================================

export const teamsRoutes = {
  // Team routes
  listTeams,
  createTeam,
  getTeam,
  updateTeam,
  deleteTeam,
  getTeamStats,

  // Member routes
  listMembers,
  addMember,
  removeMember,
  updateMemberRoles,

  // Resource routes
  listResources,
  shareResource,
  unshareResource,

  // Invitation routes
  listInvitations,
  createInvitation,
  acceptInvitation,
  declineInvitation,
  revokeInvitation,

  // Permission routes
  checkPermission
}
