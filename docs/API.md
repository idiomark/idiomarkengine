# PCP API Documentation

Backend API routes for the PCP Protocol infrastructure.

## Base URL

```
https://api.pcp.protocol
```

## Storage API (`/api/storage`)

### List Files

```http
GET /api/storage/files?limit=50&offset=0&sort=updated
```

**Response:**
```json
{
  "files": [
    {
      "id": "pcp_user_123",
      "pcp": "1.0.0",
      "created": "2026-01-01T00:00:00.000Z",
      "updated": "2026-01-02T00:00:00.000Z",
      "metadata": { "name": "My Profile" }
    }
  ],
  "total": 100,
  "limit": 50,
  "offset": 0
}
```

### Get File

```http
GET /api/storage/files/:id
```

**Response:**
```json
{
  "file": {
    "id": "pcp_user_123",
    "pcp": "1.0.0",
    "created": "2026-01-01T00:00:00.000Z",
    "updated": "2026-01-02T00:00:00.000Z",
    "personality": { "traits": {} }
  }
}
```

### Create File

```http
POST /api/storage/files
Content-Type: application/json

{
  "id": "pcp_user_123",
  "pcp": "1.0.0",
  "personality": { "traits": {} }
}
```

### Update File

```http
PUT /api/storage/files/:id
Content-Type: application/json

{
  "personality": { "traits": { "updated": true } }
}
```

### Delete File

```http
DELETE /api/storage/files/:id
```

### Sync Storage

```http
POST /api/storage/sync
```

Trigger sync across all storage providers.

### Health Check

```http
GET /api/storage/health
```

**Response:**
```json
{
  "status": "healthy",
  "providers": {
    "s3": { "healthy": true, "latency": 45 },
    "r2": { "healthy": true, "latency": 32 }
  }
}
```

---

## Sync API (`/api/sync`)

### WebSocket Status

```http
GET /api/sync/status
```

**Response:**
```json
{
  "status": "operational",
  "connectedClients": 42,
  "uptime": 86400
}
```

### Subscribe to Channel

```http
POST /api/sync/subscribe
Content-Type: application/json

{
  "channels": ["pcp:user_123", "presence:user_123"]
}
```

### Get Sync History

```http
GET /api/sync/history?since=1234567890&limit=100
```

**Response:**
```json
{
  "events": [
    {
      "type": "file:updated",
      "fileId": "pcp_user_123",
      "timestamp": 1234567890
    }
  ],
  "hasMore": false
}
```

### Pull Sync

```http
POST /api/sync/pull
Content-Type: application/json

{
  "since": 1234567890,
  "fileId": "pcp_user_123"
}
```

**Response:**
```json
{
  "files": [
    { "id": "pcp_user_123", "pcp": "1.0.0", "personality": {} }
  ],
  "deleted": ["pcp_old_456"]
}
```

### Push Sync

```http
POST /api/sync/push
Content-Type: application/json

{
  "file": {
    "id": "pcp_user_123",
    "pcp": "1.0.0",
    "personality": { "traits": {} }
  }
}
```

### Update Presence

```http
POST /api/sync/presence
Content-Type: application/json

{
  "status": "online",
  "device": { "type": "browser", "platform": "windows" }
}
```

### Get Online Users

```http
GET /api/sync/presence
```

**Response:**
```json
{
  "users": [
    {
      "userId": "user_123",
      "status": "online",
      "lastSeen": 1234567890
    }
  ]
}
```

---

## Identity API (`/api/identity`)

### Generate Key Pair

```http
POST /api/identity/generate
```

**Response:**
```json
{
  "keyId": "key_123",
  "publicKey": "...",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

### Generate ZK Proof

```http
POST /api/identity/proof
Content-Type: application/json

{
  "claimType": "platform:ownership",
  "subject": "pcp_user_123",
  "issuer": "github"
}
```

**Response:**
```json
{
  "proof": {
    "type": "ownership",
    "publicInputs": {},
    "proof": "...",
    "verifier": "groth16"
  }
}
```

### Verify Claim

```http
POST /api/identity/verify
Content-Type: application/json

{
  "claim": {
    "type": "platform:ownership",
    "proof": "...",
    "signature": "..."
  }
}
```

**Response:**
```json
{
  "valid": true,
  "trustScore": 95
}
```

### Get Claims

```http
GET /api/identity/claims/:fileId
```

**Response:**
```json
{
  "claims": [
    {
      "type": "platform:ownership",
      "issuer": "github",
      "verified": true,
      "issuedAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### Revoke Claim

```http
DELETE /api/identity/claims/:claimId
```

### Get Trust Score

```http
GET /api/identity/trust/:fileId
```

**Response:**
```json
{
  "score": 85,
  "level": "high",
  "verifiedClaims": 3,
  "totalClaims": 5
}
```

---

## Teams API (`/api/teams`)

### List Teams

```http
GET /api/teams
```

**Response:**
```json
{
  "teams": [
    {
      "id": "team_123",
      "name": "Acme Corp",
      "slug": "acme-corp",
      "role": "owner",
      "memberCount": 12
    }
  ]
}
```

### Create Team

```http
POST /api/teams
Content-Type: application/json

{
  "name": "Acme Corp",
  "slug": "acme-corp"
}
```

### Get Team

```http
GET /api/teams/:slug
```

**Response:**
```json
{
  "id": "team_123",
  "name": "Acme Corp",
  "slug": "acme-corp",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "members": [
    {
      "userId": "user_123",
      "name": "John Doe",
      "role": "owner"
    }
  ],
  "roles": [
    {
      "id": "role_123",
      "name": "Admin",
      "permissions": ["read", "write", "delete", "admin"]
    }
  ]
}
```

### Update Team

```http
PUT /api/teams/:slug
Content-Type: application/json

{
  "name": "New Name",
  "settings": { "allowPublicAccess": false }
}
```

### Delete Team

```http
DELETE /api/teams/:slug
```

### List Members

```http
GET /api/teams/:slug/members
```

### Add Member

```http
POST /api/teams/:slug/members
Content-Type: application/json

{
  "email": "user@example.com",
  "role": "member"
}
```

### Remove Member

```http
DELETE /api/teams/:slug/members/:memberId
```

### Update Member Role

```http
PUT /api/teams/:slug/members/:memberId
Content-Type: application/json

{
  "role": "admin"
}
```

### List Shared Resources

```http
GET /api/teams/:slug/resources
```

**Response:**
```json
{
  "resources": [
    {
      "id": "resource_123",
      "type": "pcp:file",
      "name": "Brand Personality",
      "permissions": ["read", "write"]
    }
  ]
}
```

### Share Resource

```http
POST /api/teams/:slug/resources
Content-Type: application/json

{
  "type": "pcp:file",
  "resourceId": "pcp_user_123",
  "permissions": ["read", "write"]
}
```

### Unshare Resource

```http
DELETE /api/teams/:slug/resources/:resourceId
```

### Create Invitation

```http
POST /api/teams/:slug/invite
Content-Type: application/json

{
  "email": "user@example.com",
  "role": "member",
  "expiresIn": 604800
}
```

**Response:**
```json
{
  "token": "invite_abc123",
  "url": "https://app.pcp.protocol/invite/invite_abc123",
  "expiresAt": "2026-01-08T00:00:00.000Z"
}
```

### Get Invitation

```http
GET /api/invitations/:token
```

### Accept Invitation

```http
POST /api/invitations/:token/accept
```

---

## Versions API (`/api/versions`)

### Get Version History

```http
GET /api/versions/:fileId?limit=50&offset=0&order=desc
```

**Response:**
```json
{
  "fileId": "pcp_user_123",
  "history": [
    {
      "sha": "abc123",
      "shortSha": "abc123",
      "message": "Update personality traits",
      "author": { "name": "John Doe", "email": "john@example.com" },
      "timestamp": "2026-01-02T00:00:00.000Z",
      "branches": ["main"],
      "tags": []
    }
  ],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 100,
    "hasMore": true
  }
}
```

### Get Specific Version

```http
GET /api/versions/:fileId/:sha
```

**Response:**
```json
{
  "version": {
    "sha": "abc123",
    "shortSha": "abc123",
    "message": "Update personality traits",
    "author": { "name": "John Doe", "email": "john@example.com" },
    "timestamp": "2026-01-02T00:00:00.000Z",
    "file": {
      "id": "pcp_user_123",
      "content": {},
      "contentHash": "hash123",
      "size": 1024
    },
    "branches": ["main"],
    "tags": []
  }
}
```

### Get Diff

```http
GET /api/versions/:fileId/diff?from=abc123&to=def456&format=json
```

**Response:**
```json
{
  "diff": {
    "fromSha": "abc123",
    "toSha": "def456",
    "format": "json",
    "changes": [
      {
        "path": "personality.traits.openness",
        "type": "modified",
        "oldValue": 0.5,
        "newValue": 0.8
      }
    ],
    "summary": {
      "filesChanged": 1,
      "additions": 2,
      "deletions": 0,
      "modifications": 3
    },
    "timestamp": "2026-01-02T00:00:00.000Z"
  }
}
```

### Create Branch

```http
POST /api/versions/:fileId/branch
Content-Type: application/json

{
  "branchName": "feature/new-traits",
  "fromSha": "abc123"
}
```

**Response:**
```json
{
  "branch": "feature/new-traits",
  "createdAt": "2026-01-02T00:00:00.000Z"
}
```

### List Branches

```http
GET /api/versions/:fileId/branches
```

**Response:**
```json
{
  "branches": [
    {
      "name": "main",
      "type": "main",
      "head": "abc123",
      "createdAt": "2026-01-01T00:00:00.000Z",
      "protected": true
    },
    {
      "name": "develop",
      "type": "feature",
      "head": "def456",
      "createdAt": "2026-01-02T00:00:00.000Z",
      "protected": false
    }
  ]
}
```

### Merge Branches

```http
POST /api/versions/:fileId/merge
Content-Type: application/json

{
  "source": "feature/new-traits",
  "target": "main",
  "strategy": "auto"
}
```

**Response:**
```json
{
  "result": {
    "success": true,
    "strategy": "auto",
    "conflicts": [],
    "commitsMerged": 1
  }
}
```

### Rollback to Version

```http
POST /api/versions/:fileId/rollback
Content-Type: application/json

{
  "target": "abc123",
  "createBranch": false
}
```

**Response:**
```json
{
  "rollback": {
    "rolledBackTo": "abc123",
    "newCommitSha": "new_1234567890",
    "timestamp": "2026-01-02T00:00:00.000Z"
  }
}
```

### List Rollback Points

```http
GET /api/versions/:fileId/rollback
```

**Response:**
```json
{
  "fileId": "pcp_user_123",
  "snapshots": [
    {
      "id": "snap_123",
      "commitSha": "abc123",
      "timestamp": "2026-01-01T00:00:00.000Z",
      "description": "Before major update"
    }
  ],
  "total": 1
}
```

### Create Snapshot

```http
POST /api/versions/:fileId/snapshot
Content-Type: application/json

{
  "sha": "abc123",
  "description": "Important milestone"
}
```

**Response:**
```json
{
  "snapshot": {
    "id": "snap_123",
    "commitSha": "abc123",
    "timestamp": "2026-01-02T00:00:00.000Z",
    "description": "Important milestone"
  }
}
```

### Delete Snapshot

```http
DELETE /api/snapshots/:id
```

### Get Repository Status

```http
GET /api/versions/:fileId/status
```

**Response:**
```json
{
  "status": {
    "clean": true,
    "staged": [],
    "unstaged": [],
    "untracked": [],
    "branch": "main",
    "ahead": 0,
    "behind": 0
  }
}
```

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error Type",
  "message": "Detailed error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| `NOT_FOUND` | Resource not found |
| `UNAUTHORIZED` | Authentication required |
| `FORBIDDEN` | Insufficient permissions |
| `VALIDATION_ERROR` | Invalid request data |
| `CONFLICT` | Resource conflict |
| `RATE_LIMITED` | Too many requests |
| `INTERNAL_ERROR` | Server error |

---

## Rate Limiting

API requests are rate limited:

- **Anonymous**: 100 requests/hour
- **Authenticated**: 1000 requests/hour
- **Enterprise**: Unlimited

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 950
X-RateLimit-Reset: 1234567890
```

---

## Authentication

Most endpoints require authentication via Bearer token:

```http
Authorization: Bearer <your-token>
```

Tokens can be obtained from `/api/auth/token`.

---

## WebSocket Connection

For real-time sync, connect to the WebSocket:

```
wss://api.pcp.protocol/sync?token=<your-token>
```

See [Sync Protocol](../packages/sync/README.md) for message format.
