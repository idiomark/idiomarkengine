/**
 * PCP Teams Package
 *
 * Team collaboration and access control system
 * Main entry point
 */

// ============================================================================
// Types
// ============================================================================

export type {
  // Core types
  ResourceType,
  ActionType,
  PermissionResult,

  // Team
  Team,
  TeamSettings,
  TeamTier,
  TeamLimits,

  // Member
  TeamMember,
  MemberStatus,
  MemberMetadata,

  // Role
  Role,

  // Permission
  Permission,
  PermissionCondition,
  PermissionCheckRequest,
  PermissionCheckResponse,

  // Resource
  SharedResource,
  ResourceScope,
  ResourceMetadata,

  // Invitation
  Invitation,
  InvitationStatus,
  InvitationOptions,

  // Audit
  AuditLogEntry,
  AuditEventType
} from './types.js'

export { TEAM_LIMITS, SYSTEM_ROLES } from './types.js'

// ============================================================================
// Permission Engine
// ============================================================================

export {
  PermissionChecker,
  PermissionBuilder,
  RolePresets,
  permission,
  isAllowed,
  isDenied,
  combinePermissions,
  combinePermissionsAny
} from './permissions/index.js'

export type {
  PermissionContext,
  KeyType,
  SigningResult,
  KeyGenerationOptions
} from './permissions/index.js'

// ============================================================================
// Team Management
// ============================================================================

export {
  TeamManager,
  InMemoryTeamStore,
  InMemoryAuditLogger
} from './teams/index.js'

export type {
  TeamStore,
  AuditLogger,
  ListOptions,
  CreateTeamOptions,
  TeamUpdate,
  TeamStats,
  AuditQueryOptions
} from './teams/index.js'

// ============================================================================
// Member Management
// ============================================================================

export { MemberManager } from './members/index.js'

export type {
  AddMemberOptions,
  ListMembersOptions,
  MemberCounts,
  MemberActivity
} from './members/index.js'

// ============================================================================
// Resource Sharing
// ============================================================================

export { ResourceManager } from './resources/index.js'

export type {
  ShareResourceOptions,
  ResourceUpdate,
  ListResourcesOptions,
  AccessResult,
  ResourceStats
} from './resources/index.js'

// ============================================================================
// Invitations
// ============================================================================

export { InvitationManager } from './invitations/index.js'

export type {
  ListInvitationsOptions,
  InvitationStats
} from './invitations/index.js'

// ============================================================================
// API Routes
// ============================================================================

export { teamsRoutes } from './api/routes.js'

// ============================================================================
// Package Metadata
// ============================================================================

export const PACKAGE_NAME = '@pcp/teams'
export const PACKAGE_VERSION = '1.0.0'
export const PROTOCOL_VERSION = '1.0.0'
