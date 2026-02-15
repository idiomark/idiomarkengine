/**
 * Casbin Model for PCP Access Control
 *
 * This model supports:
 * - RBAC (Role-Based Access Control) with team roles
 * - ABAC (Attribute-Based Access Control) with conditions
 * - Resource-level permissions
 * - Time-based and condition-based access rules
 *
 * Request format: r = sub, obj, act, ctx
 * - sub: subject (user ID or team ID)
 * - obj: object (resource type like "profile", "team", "permission")
 * - act: action (read, write, delete, admin, etc.)
 * - ctx: context (additional conditions like time, location, etc.)
 */

export const casbinModel = `
[request_definition]
r = sub, obj, act, ctx

[policy_definition]
p = sub, obj, act, eft, conditions

[role_definition]
g = _, _
g2 = _, _  # For team hierarchies

[policy_effect]
e = some(where (p.eft == allow))

[matcher]
m = {
  # Check if policy matches subject, object, and action
  r.sub == p.sub && r.obj == p.obj && r.act == p.act

  # Check conditions if present
  && (p.conditions == nil || evalConditions(r.ctx, p.conditions))

  # Allow if eft is allow (or unspecified, defaults to allow)
  && p.eft != deny
}

# Helper function to evaluate conditions (implemented in the enforcer)
function evalConditions(ctx, conditions) {
  # This is a placeholder - actual implementation is in TypeScript
  # Supported condition types:
  # - time_based: check current time against allowed hours
  # - day_based: check day of week
  # - ip_based: check IP address
  # - custom: custom evaluation logic
  return true
}
`;

/**
 * Default policies for the access control system
 */
export const defaultPolicies = `
# Default admin policies
p, admin, *, *, allow

# Profile policies
p, user, profile, read, allow
p, user, profile, write, allow
p, user, profile, delete, deny
p, user, profile, admin, deny

# Team policies
p, team_owner, team, *, allow
p, team_admin, team, read, allow
p, team_admin, team, write, allow
p, team_admin, team, delete, deny
p, team_member, team, read, allow
p, team_member, team, write, deny
p, team_viewer, team, read, allow

# Permission management policies
p, admin, permission, *, allow
p, team_owner, permission, create, allow
p, team_owner, permission, read, allow
p, team_owner, permission, update, allow
p, team_owner, permission, delete, allow

# Profile ACL policies
p, profile_owner, profile_acl, *, allow
p, profile_admin, profile_acl, read, allow
p, profile_admin, profile_acl, create, allow
p, profile_admin, profile_acl, update, allow
p, profile_reader, profile_acl, read, allow
p, profile_reader, profile_acl, create, deny
p, profile_reader, profile_acl, update, deny

# SSO management policies
p, admin, sso, *, allow
p, org_admin, sso, read, allow
p, org_admin, sso, update, allow

# Role inheritance
g, alice, admin
g, bob, user
g, charlie, team_owner
g, dave, team_admin
g, eve, team_member
g, frank, team_viewer
g, grace, profile_owner
g, heidi, profile_admin
g, ivan, profile_reader
g, judy, org_admin
`;

/**
 * Time-based policy conditions
 * These can be evaluated at runtime
 */
export const timeConditions = `
# Business hours only (Monday-Friday, 9 AM - 5 PM UTC)
business_hours = {
  "type": "time_based",
  "days": ["monday", "tuesday", "wednesday", "thursday", "friday"],
  "start_hour": 9,
  "end_hour": 17,
  "timezone": "UTC"
}

# Weekends only
weekends = {
  "type": "time_based",
  "days": ["saturday", "sunday"]
}

# Custom date range
date_range = {
  "type": "date_range",
  "start": "2025-01-01T00:00:00Z",
  "end": "2025-12-31T23:59:59Z"
}

# Temporary access (24 hours from grant)
temporary = {
  "type": "duration",
  "duration": "24h"
}
`;
