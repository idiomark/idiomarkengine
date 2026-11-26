# @idiomark/teams

> **Status: STUB — CODE PRESENT, NO TESTS, NOT PUBLISHED.** The source below exists but the package has no tests and has never been verified to build. There is also no live serving layer that uses it. Treat the usage examples as API design, not working software.

Team collaboration and access control for Idiomark files.

## Installation

```bash
pnpm add @idiomark/teams
```

## Overview

`@idiomark/teams` provides enterprise features for managing Idiomark files across organizations:

- **Team Management** - Create and manage teams with tier-based limits
- **Role-Based Access Control (RBAC)** - Granular permissions management
- **Member Management** - Add/remove members with role assignments
- **Resource Sharing** - Share Idiomark files with teams and roles
- **Invitation System** - Token-based team invitations
- **Audit Logging** - Full audit trail of all operations

## Quick Start

```typescript
import {
  TeamManager,
  MemberManager,
  ResourceManager,
  PermissionChecker
} from '@idiomark/teams'

// Create a team
const teamManager = new TeamManager(store, auditLogger)
const team = await teamManager.create('My Team', userId, {
  tier: 'pro',
  description: 'AI personality team'
})

// Add members
const memberManager = new MemberManager(store, auditLogger)
await memberManager.addMember(team.id, 'user-id', {
  roles: ['admin'],
  email: 'user@example.com'
})

// Share Idiomark file with team
const resourceManager = new ResourceManager(store, auditLogger)
await resourceManager.shareResource(team.id, 'idiomark:files', 'file-id', 'My Personality', {
  scope: 'roles',
  allowedRoles: ['admin', 'member']
})

// Check permissions
const checker = new PermissionChecker()
const result = await checker.check({
  userId: 'user-id',
  teamId: team.id,
  resource: 'idiomark:files',
  action: 'read'
}, context)
console.log(result.result)  // 'allowed' | 'denied'
```

## Teams

### Create a Team

```typescript
const team = await teamManager.create(name, owner, {
  tier: 'free' | 'pro' | 'enterprise',
  description: 'Team description',
  settings: {
    allowMemberInvites: true,
    requireApproval: false,
    maxMembers: 50
  }
})
```

### Team Tiers

| Tier | Members | Roles | Resources | Price |
|------|--------|-------|-----------|-------|
| Free | 5 | 3 | 10 | Free |
| Pro | 50 | 20 | 1,000 | $29/mo |
| Enterprise | Unlimited | Unlimited | Unlimited | Custom |

## Roles & Permissions

### System Roles

| Role | Priority | Permissions |
|------|----------|-------------|
| Owner | 100 | Full access including billing |
| Admin | 80 | All except billing |
| Member | 50 | Read access to files |
| Viewer | 20 | Read-only |

### Custom Roles

```typescript
const role: Role = {
  id: 'role-id',
  teamId: 'team-id',
  name: 'Editor',
  description: 'Can edit but not delete',
  isSystemRole: false,
  permissions: [
    { resource: 'idiomark:files', action: 'read', condition: null },
    { resource: 'idiomark:files', action: 'write', condition: null }
  ],
  createdAt: new Date(),
  priority: 60
}
```

### Permission Types

| Resource | Actions |
|----------|---------|
| `idiomark:files` | read, write, delete, share, admin |
| `idiomark:profiles` | read, write, delete, share, admin |
| `team:members` | read, write, delete, admin |
| `billing:info` | read, admin |
| `team:settings` | read, write, admin |
| `audit:logs` | read |

### Permission Conditions

```typescript
// Owner condition
{ resource: 'idiomark:files', action: 'delete', condition: { type: 'owner', value: true } }

// Creator condition
{ resource: 'idiomark:files', action: 'write', condition: { type: 'creator', value: true } }

// Custom condition
{ resource: 'idiomark:files', action: 'read', condition: { type: 'custom', value: { tag: 'public' } } }
```

## Resource Sharing

### Share with Team

```typescript
// Everyone in team can access
await resourceManager.shareResource(teamId, 'idiomark:files', fileId, name, {
  scope: 'team'
})
```

### Share with Roles

```typescript
// Only specific roles can access
await resourceManager.shareResource(teamId, 'idiomark:files', fileId, name, {
  scope: 'roles',
  allowedRoles: ['admin', 'editor']
})
```

### Share with Specific Users

```typescript
// Only specific users can access
await resourceManager.shareResource(teamId, 'idiomark:files', fileId, name, {
  scope: 'specific',
  allowedUsers: ['user-id-1', 'user-id-2']
})
```

### Deny Specific Users

```typescript
// Deny access to specific users (hard deny)
await resourceManager.shareResource(teamId, 'idiomark:files', fileId, name, {
  scope: 'team',
  deniedUsers: ['blocked-user-id']
})
```

## Invitations

### Create Invitation

```typescript
const invitation = await invitationManager.create(teamId, {
  email: 'user@example.com',
  roles: ['member'],
  message: 'Join our team!',
  expiresInSeconds: 604800  // 7 days
}, actorId)

console.log(invitation.token)  // Send this to user
```

### Accept Invitation

```typescript
const { team, member } = await invitationManager.accept(token, userId, {
  displayName: 'User Name',
  email: 'user@example.com'
})
```

### Revoke Invitation

```typescript
await invitationManager.revoke(invitationId, actorId)
```

## Audit Logging

All operations are logged for compliance:

```typescript
const auditLogger = new InMemoryAuditLogger()

// Query audit logs
const logs = await auditLogger.query(teamId, {
  eventType: 'member:invited',
  startDate: new Date('2024-01-01'),
  endDate: new Date(),
  limit: 100
})

// Each log entry contains:
{
  id: 'log-id',
  teamId: 'team-id',
  eventType: 'member:invited',
  actor: 'user-id',
  action: 'create_invitation',
  resourceType: 'team:members',
  resourceId: 'resource-id',
  timestamp: new Date(),
  success: true,
  ipAddress: '1.2.3.4',
  userAgent: 'Mozilla/5.0...',
  metadata: { ... }
}
```

## API Reference

### TeamManager

```typescript
class TeamManager {
  constructor(store: TeamStore, auditLogger?: AuditLogger)

  create(name: string, owner: string, options?: CreateTeamOptions): Promise<Team>
  get(teamId: string): Promise<Team | null>
  getBySlug(slug: string): Promise<Team | null>
  update(teamId: string, updates: Partial<TeamUpdate>, actor: string): Promise<Team>
  delete(teamId: string, actor: string): Promise<boolean>
  listByUser(userId: string, options?: ListOptions): Promise<Team[]>
  getStats(teamId: string): Promise<TeamStats | null>
}
```

### MemberManager

```typescript
class MemberManager {
  constructor(store: TeamStore, auditLogger?: AuditLogger)

  addMember(teamId: string, userId: string, options?: AddMemberOptions): Promise<TeamMember>
  removeMember(teamId: string, memberId: string, actor: string): Promise<boolean>
  updateMemberRoles(teamId: string, memberId: string, roles: string[], actor: string): Promise<TeamMember>
  listMembers(teamId: string, options?: ListMembersOptions): Promise<TeamMember[]>
  countMembers(teamId: string): Promise<MemberCounts>
}
```

### ResourceManager

```typescript
class ResourceManager {
  constructor(store: TeamStore, auditLogger?: AuditLogger)

  shareResource(teamId: string, type: ResourceType, resourceId: string, name: string, options?: ShareResourceOptions): Promise<SharedResource>
  unshareResource(teamId: string, sharedResourceId: string, actor: string): Promise<boolean>
  listResources(teamId: string, options?: ListResourcesOptions): Promise<SharedResource[]>
  canAccessResource(teamId: string, userId: string, resourceId: string, userRoles: string[]): Promise<AccessResult>
}
```

### PermissionChecker

```typescript
class PermissionChecker {
  async check(request: PermissionCheckRequest, context: PermissionContext): Promise<PermissionCheckResponse>
  async checkActions(userId: string, teamId: string, resource: ResourceType, actions: ActionType[]): Promise<Map<ActionType, PermissionResult>>
}
```

## License

MIT
