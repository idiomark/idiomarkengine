/**
 * Idiomark Teams Types
 *
 * Models for teams, members, roles, permissions, and access control
 */

import { z } from 'zod'

// ============================================================================
// Common Types
// ============================================================================

/**
 * Resource types that can be shared
 */
export type ResourceType =
  | 'idiomark:files'
  | 'idiomark:profiles'
  | 'team:members'
  | 'billing:info'
  | 'team:settings'
  | 'audit:logs'
  | '*'

/**
 * Action types for permissions
 */
export type ActionType =
  | 'read'
  | 'write'
  | 'delete'
  | 'share'
  | 'admin'
  | 'invite'
  | 'audit'

/**
 * Permission check result
 */
export type PermissionResult =
  | 'allowed'
  | 'denied'
  | 'not_found'
  | 'error'

// ============================================================================
// Team Model
// ============================================================================

/**
 * Team organization
 */
export interface Team {
  /** Unique team ID */
  id: string

  /** Team name */
  name: string

  /** URL-friendly slug */
  slug: string

  /** Team description */
  description?: string

  /** Creation timestamp */
  createdAt: Date

  /** Last update timestamp */
  updatedAt: Date

  /** Team owner (user ID) */
  owner: string

  /** Team settings */
  settings: TeamSettings

  /** Team members */
  members: TeamMember[]

  /** Custom roles */
  roles: Role[]

  /** Shared resources */
  resources: SharedResource[]

  /** Pending invitations */
  invitations: Invitation[]

  /** Is team active (not deleted) */
  active: boolean

  /** Subscription tier */
  tier: TeamTier
}

/**
 * Team settings
 */
export interface TeamSettings {
  /** Allow members to invite others */
  allowMemberInvites: boolean

  /** Require approval for new members */
  requireApproval: boolean

  /** Default role for new members */
  defaultRole: string

  /** Maximum members */
  maxMembers: number

  /** Allow public profile visibility */
  publicProfile: boolean

  /** Two-factor auth required */
  require2FA: boolean

  /** IP whitelist (empty = no restriction) */
  ipWhitelist: string[]

  /** Session timeout (seconds) */
  sessionTimeout: number

  /** Audit log retention (days) */
  auditRetentionDays: number
}

/**
 * Team subscription tier
 */
export type TeamTier = 'free' | 'pro' | 'enterprise'

/**
 * Team limits by tier
 */
export const TEAM_LIMITS: Record<TeamTier, TeamLimits> = {
  free: {
    maxMembers: 5,
    maxRoles: 3,
    maxResources: 10,
    maxInvitations: 10
  },
  pro: {
    maxMembers: 50,
    maxRoles: 20,
    maxResources: 1000,
    maxInvitations: 100
  },
  enterprise: {
    maxMembers: -1, // unlimited
    maxRoles: -1,
    maxResources: -1,
    maxInvitations: -1
  }
}

/**
 * Team limits
 */
export interface TeamLimits {
  maxMembers: number
  maxRoles: number
  maxResources: number
  maxInvitations: number
}

// ============================================================================
// Team Member Model
// ============================================================================

/**
 * Team member
 */
export interface TeamMember {
  /** Unique member ID */
  id: string

  /** Team ID */
  teamId: string

  /** User ID (DID or email) */
  userId: string

  /** Member roles */
  roles: string[]

  /** Member status */
  status: MemberStatus

  /** Joined timestamp */
  joinedAt: Date

  /** Last active timestamp */
  lastActive: Date

  /** Member metadata */
  metadata: MemberMetadata
}

/**
 * Member status
 */
export type MemberStatus = 'active' | 'pending' | 'suspended' | 'removed'

/**
 * Member metadata
 */
export interface MemberMetadata {
  /** Display name */
  displayName?: string

  /** Email */
  email?: string

  /** Avatar URL */
  avatarUrl?: string

  /** Bio */
  bio?: string

  /** Custom attributes */
  attributes: Record<string, unknown>
}

// ============================================================================
// Role Model
// ============================================================================

/**
 * Role definition
 */
export interface Role {
  /** Unique role ID */
  id: string

  /** Team ID */
  teamId: string

  /** Role name */
  name: string

  /** Role description */
  description?: string

  /** Is system role (cannot be deleted) */
  isSystemRole: boolean

  /** Role permissions */
  permissions: Permission[]

  /** Creation timestamp */
  createdAt: Date

  /** Priority (higher = more privileged) */
  priority: number
}

/**
 * System role presets
 */
export const SYSTEM_ROLES: Record<string, Omit<Role, 'id' | 'teamId' | 'createdAt'>> = {
  owner: {
    name: 'Owner',
    description: 'Full access to all team resources',
    isSystemRole: true,
    permissions: [
      { resource: 'idiomark:files', action: 'admin', condition: null },
      { resource: 'idiomark:profiles', action: 'admin', condition: null },
      { resource: 'team:members', action: 'admin', condition: null },
      { resource: 'billing:info', action: 'admin', condition: null },
      { resource: 'team:settings', action: 'admin', condition: null },
      { resource: 'audit:logs', action: 'read', condition: null }
    ],
    priority: 100
  },
  admin: {
    name: 'Admin',
    description: 'Administrative access (excluding billing)',
    isSystemRole: true,
    permissions: [
      { resource: 'idiomark:files', action: 'admin', condition: null },
      { resource: 'idiomark:profiles', action: 'admin', condition: null },
      { resource: 'team:members', action: 'write', condition: null },
      { resource: 'team:settings', action: 'write', condition: null },
      { resource: 'audit:logs', action: 'read', condition: null }
    ],
    priority: 80
  },
  member: {
    name: 'Member',
    description: 'Standard member access',
    isSystemRole: true,
    permissions: [
      { resource: 'idiomark:files', action: 'read', condition: null },
      { resource: 'idiomark:profiles', action: 'read', condition: null }
    ],
    priority: 50
  },
  viewer: {
    name: 'Viewer',
    description: 'Read-only access',
    isSystemRole: true,
    permissions: [
      { resource: 'idiomark:files', action: 'read', condition: null }
    ],
    priority: 20
  }
}

// ============================================================================
// Permission Model
// ============================================================================

/**
 * Permission definition
 */
export interface Permission {
  /** Resource type */
  resource: ResourceType

  /** Action type */
  action: ActionType

  /** Optional condition (e.g., resource ownership) */
  condition: PermissionCondition | null
}

/**
 * Permission condition
 */
export interface PermissionCondition {
  /** Condition type */
  type: 'owner' | 'creator' | 'tagged' | 'custom'

  /** Condition value */
  value: string | boolean | Record<string, unknown>
}

/**
 * Permission check request
 */
export interface PermissionCheckRequest {
  /** User ID */
  userId: string

  /** Team ID */
  teamId: string

  /** Resource type */
  resource: ResourceType

  /** Action type */
  action: ActionType

  /** Resource context (for ownership checks) */
  context?: Record<string, unknown>
}

/**
 * Permission check response
 */
export interface PermissionCheckResponse {
  /** Result */
  result: PermissionResult

  /** Matched permissions */
  matchedPermissions: Permission[]

  /** User roles at time of check */
  userRoles: string[]

  /** Error message (if result is 'error') */
  error?: string
}

// ============================================================================
// Shared Resource Model
// ============================================================================

/**
 * Shared resource (Idiomark file, profile, etc.)
 */
export interface SharedResource {
  /** Unique resource ID */
  id: string

  /** Team ID */
  teamId: string

  /** Resource type */
  type: ResourceType

  /** Resource ID (actual file/profile ID) */
  resourceId: string

  /** Resource name */
  name: string

  /** Sharing scope */
  scope: ResourceScope

  /** Roles that can access */
  allowedRoles: string[]

  /** Individual user access (overrides roles) */
  allowedUsers: string[]

  /** Denied users (hard deny) */
  deniedUsers: string[]

  /** Created by (user ID) */
  createdBy: string

  /** Creation timestamp */
  createdAt: Date

  /** Last update timestamp */
  updatedAt: Date

  /** Resource metadata */
  metadata: ResourceMetadata
}

/**
 * Resource sharing scope
 */
export type ResourceScope = 'team' | 'roles' | 'specific' | 'public'

/**
 * Resource metadata
 */
export interface ResourceMetadata {
  /** Description */
  description?: string

  /** Tags */
  tags: string[]

  /** Custom attributes */
  attributes: Record<string, unknown>
}

// ============================================================================
// Invitation Model
// ============================================================================

/**
 * Team invitation
 */
export interface Invitation {
  /** Unique invitation ID */
  id: string

  /** Team ID */
  teamId: string

  /** Invitation token */
  token: string

  /** Invited user email */
  email: string

  /** Invited by (user ID) */
  invitedBy: string

  /** Roles to assign on accept */
  roles: string[]

  /** Invitation status */
  status: InvitationStatus

  /** Expiration timestamp */
  expiresAt: Date

  /** Creation timestamp */
  createdAt: Date

  /** Accepted/declined timestamp */
  respondedAt?: Date

  /** Message */
  message?: string
}

/**
 * Invitation status
 */
export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired' | 'revoked'

/**
 * Invitation options
 */
export interface InvitationOptions {
  /** Email address to invite */
  email: string

  /** Roles to assign */
  roles: string[]

  /** Custom message */
  message?: string

  /** Expiration time (default: 7 days) */
  expiresInSeconds?: number

  /** Single-use token */
  singleUse?: boolean
}

// ============================================================================
// Audit Log Model
// ============================================================================

/**
 * Audit log entry
 */
export interface AuditLogEntry {
  /** Unique entry ID */
  id: string

  /** Team ID */
  teamId: string

  /** Event type */
  eventType: AuditEventType

  /** Actor user ID */
  actor: string

  /** Action performed */
  action: string

  /** Resource type affected */
  resourceType: ResourceType

  /** Resource ID affected */
  resourceId?: string

  /** Target user (if applicable) */
  target?: string

  /** Event timestamp */
  timestamp: Date

  /** IP address */
  ipAddress?: string

  /** User agent */
  userAgent?: string

  /** Success status */
  success: boolean

  /** Error message (if failed) */
  error?: string

  /** Additional metadata */
  metadata: Record<string, unknown>
}

/**
 * Audit event types
 */
export type AuditEventType =
  | 'member:invited'
  | 'member:joined'
  | 'member:removed'
  | 'member:role_changed'
  | 'resource:shared'
  | 'resource:unshared'
  | 'resource:accessed'
  | 'permission:granted'
  | 'permission:revoked'
  | 'settings:changed'
  | 'team:created'
  | 'team:deleted'

// ============================================================================
// Zod Schemas
// ============================================================================

export const TeamSettingsSchema = z.object({
  allowMemberInvites: z.boolean().default(false),
  requireApproval: z.boolean().default(false),
  defaultRole: z.string().default('member'),
  maxMembers: z.number().int().positive().default(10),
  publicProfile: z.boolean().default(false),
  require2FA: z.boolean().default(false),
  ipWhitelist: z.array(z.string()).default([]),
  sessionTimeout: z.number().int().positive().default(86400),
  auditRetentionDays: z.number().int().positive().default(90)
})

export const TeamSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  owner: z.string().min(1),
  settings: TeamSettingsSchema,
  tier: z.enum(['free', 'pro', 'enterprise']).default('free'),
  active: z.boolean().default(true)
})

export const MemberMetadataSchema = z.object({
  displayName: z.string().optional(),
  email: z.string().email().optional(),
  avatarUrl: z.string().url().optional(),
  bio: z.string().max(500).optional(),
  attributes: z.record(z.unknown()).default({})
})

export const TeamMemberSchema = z.object({
  id: z.string().uuid(),
  teamId: z.string().uuid(),
  userId: z.string().min(1),
  roles: z.array(z.string()).default([]),
  status: z.enum(['active', 'pending', 'suspended', 'removed']).default('active'),
  joinedAt: z.date(),
  lastActive: z.date(),
  metadata: MemberMetadataSchema
})

export const PermissionConditionSchema = z.object({
  type: z.enum(['owner', 'creator', 'tagged', 'custom']),
  value: z.union([z.string(), z.boolean(), z.record(z.unknown())])
})

export const PermissionSchema = z.object({
  resource: z.enum(['idiomark:files', 'idiomark:profiles', 'team:members', 'billing:info', 'team:settings', 'audit:logs']),
  action: z.enum(['read', 'write', 'delete', 'share', 'admin', 'invite', 'audit']),
  condition: PermissionConditionSchema.nullable()
})

export const RoleSchema = z.object({
  id: z.string().uuid(),
  teamId: z.string().uuid(),
  name: z.string().min(1).max(50),
  description: z.string().max(500).optional(),
  isSystemRole: z.boolean().default(false),
  permissions: z.array(PermissionSchema).default([]),
  createdAt: z.date(),
  priority: z.number().int().default(50)
})

export const ResourceMetadataSchema = z.object({
  description: z.string().max(500).optional(),
  tags: z.array(z.string()).default([]),
  attributes: z.record(z.unknown()).default({})
})

export const SharedResourceSchema = z.object({
  id: z.string().uuid(),
  teamId: z.string().uuid(),
  type: z.enum(['idiomark:files', 'idiomark:profiles', 'team:members', 'billing:info', 'team:settings', 'audit:logs']),
  resourceId: z.string().min(1),
  name: z.string().min(1).max(200),
  scope: z.enum(['team', 'roles', 'specific', 'public']).default('team'),
  allowedRoles: z.array(z.string()).default([]),
  allowedUsers: z.array(z.string()).default([]),
  deniedUsers: z.array(z.string()).default([]),
  createdBy: z.string().min(1),
  createdAt: z.date(),
  updatedAt: z.date(),
  metadata: ResourceMetadataSchema
})

export const InvitationOptionsSchema = z.object({
  email: z.string().email(),
  roles: z.array(z.string()).min(1),
  message: z.string().max(500).optional(),
  expiresInSeconds: z.number().int().positive().default(604800), // 7 days
  singleUse: z.boolean().default(false)
})

export const InvitationSchema = z.object({
  id: z.string().uuid(),
  teamId: z.string().uuid(),
  token: z.string().min(1),
  email: z.string().email(),
  invitedBy: z.string().min(1),
  roles: z.array(z.string()),
  status: z.enum(['pending', 'accepted', 'declined', 'expired', 'revoked']),
  expiresAt: z.date(),
  createdAt: z.date(),
  respondedAt: z.date().optional(),
  message: z.string().optional()
})
