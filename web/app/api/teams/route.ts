/**
 * Idiomark Teams API Routes
 *
 * Next.js API routes for team collaboration operations
 * Wired to @idiomark/teams package
 */

import { NextRequest, NextResponse } from 'next/server'
import {
  TeamManager,
  MemberManager,
  ResourceManager,
  InvitationManager,
  PermissionChecker,
  InMemoryTeamStore,
  InMemoryAuditLogger,
  type PermissionContext,
  type Team,
  type TeamMember,
  type SharedResource,
  type Invitation
} from '@idiomark/teams'

// ============================================================================
// Teams Managers (Singleton)
// ============================================================================

const globalForTeams = global as unknown as {
  teamStore: InMemoryTeamStore | undefined
  auditLogger: InMemoryAuditLogger | undefined
  teamManager: TeamManager | undefined
  memberManager: MemberManager | undefined
  resourceManager: ResourceManager | undefined
  invitationManager: InvitationManager | undefined
}

// Initialize store and audit logger
const teamStore = globalForTeams.teamStore ?? new InMemoryTeamStore()
const auditLogger = globalForTeams.auditLogger ?? new InMemoryAuditLogger()

if (!globalForTeams.teamStore) {
  globalForTeams.teamStore = teamStore
  globalForTeams.auditLogger = auditLogger
}

// Initialize managers
const teamManager = globalForTeams.teamManager ?? new TeamManager(teamStore, auditLogger)
const memberManager = globalForTeams.memberManager ?? new MemberManager(teamStore, auditLogger)
const resourceManager = globalForTeams.resourceManager ?? new ResourceManager(teamStore, auditLogger)
const invitationManager = globalForTeams.invitationManager ?? new InvitationManager(teamStore as any, auditLogger)

if (!globalForTeams.teamManager) {
  globalForTeams.teamManager = teamManager
  globalForTeams.memberManager = memberManager
  globalForTeams.resourceManager = resourceManager
  globalForTeams.invitationManager = invitationManager
}

// ============================================================================
// Teams API Routes
// ============================================================================

/**
 * GET /api/teams - Root handler
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')
  const limit = parseInt(searchParams.get('limit') || '10')
  const offset = parseInt(searchParams.get('offset') || '0')

  try {
    // List teams for user or all teams
    let teams: Team[]
    if (userId) {
      teams = await teamManager.listByUser(userId, { limit, offset })
    } else {
      teams = await teamManager.listAll({ limit, offset })
    }

    return NextResponse.json({
      teams: teams.map(formatTeamResponse),
      pagination: {
        limit,
        offset,
        total: teams.length,
        hasMore: teams.length === limit
      }
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to list teams',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/teams - Create team
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    if (!body.name || body.name.length < 3 || body.name.length > 50) {
      return NextResponse.json({
        error: 'Invalid team name (3-50 characters)'
      }, { status: 400 })
    }

    if (!body.owner) {
      return NextResponse.json({
        error: 'Owner ID is required'
      }, { status: 400 })
    }

    // Create team using TeamManager
    const team = await teamManager.create(body.name, body.owner, {
      description: body.description,
      slug: body.slug,
      tier: body.tier || 'free',
      ownerDisplayName: body.ownerDisplayName,
      ownerEmail: body.ownerEmail
    })

    return NextResponse.json(formatTeamResponse(team), { status: 201 })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to create team',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/teams/:slug - Get team details
 */
export async function GET_team(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const slug = params.slug

    // Get team by slug using TeamManager
    const team = await teamManager.getBySlug(slug)

    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    return NextResponse.json(formatTeamResponse(team))
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get team',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * PUT /api/teams/:slug - Update team
 */
export async function PUT_team(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const body = await request.json()
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // Update team using TeamManager
    const updated = await teamManager.update(team.id, {
      name: body.name,
      description: body.description,
      settings: body.settings
    }, body.actor || team.owner)

    return NextResponse.json(formatTeamResponse(updated))
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to update team',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * DELETE /api/teams/:slug - Delete team
 */
export async function DELETE_team(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const actor = searchParams.get('actor') || ''
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // Delete team using TeamManager
    await teamManager.delete(team.id, actor || team.owner)

    return NextResponse.json({
      deleted: true,
      slug,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to delete team',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/teams/:slug/members - List team members
 */
export async function GET_members(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // List members using MemberManager
    const members = await memberManager.listMembers(team.id)

    return NextResponse.json({
      members: members.map(formatMemberResponse)
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to list members',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/teams/:slug/members - Add team member
 */
export async function POST_members(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const body = await request.json()
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // Validate user ID and roles
    if (!body.userId || !body.roles || !Array.isArray(body.roles)) {
      return NextResponse.json({
        error: 'User ID and roles required'
      }, { status: 400 })
    }

    // Add member using MemberManager
    const member = await memberManager.addMember(team.id, body.userId, {
      roles: body.roles,
      status: 'active',
      displayName: body.displayName,
      email: body.email,
      actor: body.actor || team.owner
    })

    return NextResponse.json(formatMemberResponse(member), { status: 201 })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to add member',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * DELETE /api/teams/:slug/members/:id - Remove member
 */
export async function DELETE_member(request: NextRequest, { params }: { params: { slug: string; id: string } }): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const actor = searchParams.get('actor') || ''
    const { slug, id } = params

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // Remove member using MemberManager
    await memberManager.removeMember(team.id, id, actor || team.owner)

    return NextResponse.json({
      removed: true,
      memberId: id,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to remove member',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/teams/:slug/resources - List team resources
 */
export async function GET_resources(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // List resources using ResourceManager
    const resources = await resourceManager.listResources(team.id)

    return NextResponse.json({
      resources: resources.map(formatResourceResponse)
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to list resources',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/teams/:slug/resources - Share resource
 */
export async function POST_resources(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const body = await request.json()
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // Validate resource
    if (!body.type || !body.resourceId || !body.name) {
      return NextResponse.json({
        error: 'Type, resource ID, and name required'
      }, { status: 400 })
    }

    // Share resource using ResourceManager
    const resource = await resourceManager.shareResource(
      team.id,
      body.type,
      body.resourceId,
      body.name,
      {
        description: body.description
      }
    )

    return NextResponse.json(formatResourceResponse(resource), { status: 201 })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to share resource',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * DELETE /api/teams/:slug/resources/:id - Unshare resource
 */
export async function DELETE_resource(request: NextRequest, { params }: { params: { slug: string; id: string } }): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const actor = searchParams.get('actor') || ''
    const { slug, id } = params

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // Unshare resource using ResourceManager
    await resourceManager.unshareResource(team.id, id, actor || team.owner)

    return NextResponse.json({
      unshared: true,
      resourceId: id,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to unshare resource',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/teams/:slug/invitations - List invitations
 */
export async function GET_invitations(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // List invitations using InvitationManager
    const invitations = await invitationManager.list(team.id)

    return NextResponse.json({
      invitations: invitations.map(formatInvitationResponse)
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to list invitations',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/teams/:slug/invitations - Create invitation
 */
export async function POST_invitations(request: NextRequest, { params }: { params: { slug: string } }): Promise<NextResponse> {
  try {
    const body = await request.json()
    const slug = params.slug

    // Get team by slug
    const team = await teamManager.getBySlug(slug)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found',
        slug
      }, { status: 404 })
    }

    // Validate invitation
    if (!body.email || !body.roles || !Array.isArray(body.roles)) {
      return NextResponse.json({
        error: 'Email and roles required'
      }, { status: 400 })
    }

    // Create invitation using InvitationManager
    const invitation = await invitationManager.create(team.id, {
      email: body.email,
      roles: body.roles,
      message: body.message,
      expiresInSeconds: body.expiresInDays ? body.expiresInDays * 86400 : undefined
    }, body.actor || team.owner)

    return NextResponse.json(formatInvitationResponse(invitation), { status: 201 })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to create invitation',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/invitations/:token - Get invitation
 */
export async function GET_invitation(request: NextRequest, { params }: { params: { token: string } }): Promise<NextResponse> {
  try {
    const token = params.token

    // Find invitation by token
    const invitation = await invitationManager.findByToken(token)

    if (!invitation) {
      return NextResponse.json({
        error: 'Invalid or expired invitation',
        token
      }, { status: 404 })
    }

    // Check if expired
    if (invitation.expiresAt < new Date()) {
      return NextResponse.json({
        error: 'Invitation has expired',
        token,
        expiredAt: invitation.expiresAt.toISOString()
      }, { status: 410 })
    }

    return NextResponse.json(formatInvitationResponse(invitation))
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get invitation',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/invitations/:token/accept - Accept invitation
 */
export async function POST_accept(request: NextRequest, { params }: { params: { token: string } }): Promise<NextResponse> {
  try {
    const body = await request.json()
    const token = params.token

    // Accept invitation using InvitationManager
    const { team, member } = await invitationManager.accept(token, body.userId, {
      displayName: body.displayName,
      email: body.email,
      avatarUrl: body.avatarUrl
    })

    return NextResponse.json({
      joined: true,
      team: formatTeamResponse(team),
      member: formatMemberResponse(member)
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to accept invitation',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/invitations/:token/decline - Decline invitation
 */
export async function POST_decline(request: NextRequest, { params }: { params: { token: string } }): Promise<NextResponse> {
  try {
    const body = await request.json()
    const token = params.token

    // Decline invitation using InvitationManager
    await invitationManager.decline(token, body.userId)

    return NextResponse.json({
      declined: true,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to decline invitation',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * Check permissions for a user on a resource
 */
export async function POST_check_permission(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    if (!body.teamId || !body.userId || !body.resource || !body.action) {
      return NextResponse.json({
        error: 'teamId, userId, resource, and action required'
      }, { status: 400 })
    }

    // Get team
    const team = await teamManager.get(body.teamId)
    if (!team) {
      return NextResponse.json({
        error: 'Team not found'
      }, { status: 404 })
    }

    // Check permission using PermissionChecker with a store-backed context
    const checker = new PermissionChecker()
    const permissionContext: PermissionContext = {
      getTeam: (teamId) => teamStore.get(teamId),
      getMember: async (teamId, userId) => {
        const t = await teamStore.get(teamId)
        return t?.members.find(m => m.userId === userId) ?? null
      },
      getRole: async (teamId, roleId) => {
        const t = await teamStore.get(teamId)
        return t?.roles.find(r => r.id === roleId) ?? null
      },
      getSharedResource: async (teamId, type, resourceId) => {
        const t = await teamStore.get(teamId)
        return t?.resources.find(r => r.teamId === teamId && r.type === type && r.resourceId === resourceId) ?? null
      }
    }
    const result = await checker.check({
      userId: body.userId,
      teamId: team.id,
      resource: body.resource,
      action: body.action,
      context: body.context
    }, permissionContext)

    return NextResponse.json({
      allowed: result.result === 'allowed',
      result: result.result,
      matchedPermissions: result.matchedPermissions,
      userRoles: result.userRoles,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Permission check failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

// ============================================================================
// Response Formatters
// ============================================================================

function formatTeamResponse(team: Team) {
  return {
    id: team.id,
    slug: team.slug,
    name: team.name,
    description: team.description,
    owner: team.owner,
    createdAt: team.createdAt.toISOString(),
    updatedAt: team.updatedAt.toISOString(),
    tier: team.tier,
    active: team.active,
    memberCount: team.members.filter(m => m.status === 'active').length,
    settings: team.settings
  }
}

function formatMemberResponse(member: TeamMember) {
  return {
    id: member.id,
    userId: member.userId,
    roles: member.roles,
    status: member.status,
    joinedAt: member.joinedAt.toISOString(),
    lastActive: member.lastActive.toISOString(),
    displayName: member.metadata?.displayName,
    email: member.metadata?.email,
    avatarUrl: member.metadata?.avatarUrl
  }
}

function formatResourceResponse(resource: SharedResource) {
  return {
    id: resource.id,
    type: resource.type,
    resourceId: resource.resourceId,
    name: resource.name,
    description: resource.metadata.description,
    allowedRoles: resource.allowedRoles,
    allowedUsers: resource.allowedUsers,
    deniedUsers: resource.deniedUsers,
    createdBy: resource.createdBy,
    createdAt: resource.createdAt.toISOString(),
    updatedAt: resource.updatedAt.toISOString()
  }
}

function formatInvitationResponse(invitation: Invitation) {
  return {
    id: invitation.id,
    token: invitation.token,
    email: invitation.email,
    roles: invitation.roles,
    status: invitation.status,
    invitedBy: invitation.invitedBy,
    message: invitation.message,
    createdAt: invitation.createdAt.toISOString(),
    expiresAt: invitation.expiresAt.toISOString(),
    respondedAt: invitation.respondedAt?.toISOString()
  }
}
