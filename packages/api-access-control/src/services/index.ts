/**
 * Service exports
 */

export { PermissionService } from './permission.service.js';
export type {
  CreatePermissionDTO,
  UpdatePermissionDTO,
  Permission,
  PaginationOptions,
  PaginatedResult,
} from './permission.service.js';

export { TeamService } from './team.service.js';
export type {
  TeamRole,
  CreateTeamDTO,
  UpdateTeamDTO,
  Team,
  AddMemberDTO,
  UpdateMemberDTO,
  TeamMember,
  MemberWithUser,
} from './team.service.js';

export { ACLService } from './acl.service.js';
export type {
  PermissionLevel,
  GranteeType,
  VisibilityLevel,
  CreateACLDTO,
  UpdateACLDTO,
  ProfileACL,
  SelectiveDisclosureDTO,
  SelectiveDisclosure,
  ProfileAccessCheck,
} from './acl.service.js';

export { SSOService } from './sso.service.js';
export type {
  SSOProvider,
  SSOConfig,
  SSOProviderConfig,
  CreateSSOConfigDTO,
  UpdateSSOConfigDTO,
  SSOUserMapping,
  SSOAuthResult,
} from './sso.service.js';
