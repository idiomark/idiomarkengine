/**
 * Middleware exports
 */

export {
  authenticateToken,
  optionalAuth,
  requireRole,
  createAuthMiddleware,
  extractUserId,
  generateToken,
  type JWTPayload,
  type AuthMiddlewareOptions,
} from './auth.middleware.js';

export {
  checkPermission,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
  requireOwnership,
  requireResourceOwnership,
  requireTeamMembership,
  requireTeamMember,
  getResourceId,
  type PermissionCheckOptions,
  type OwnershipCheckOptions,
  type TeamMembershipOptions,
} from './rbac.middleware.js';
