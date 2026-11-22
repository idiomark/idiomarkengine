# PCP Protocol - API Reference

Complete API documentation for all PCP Protocol services.

## Table of Contents

1. [Storage API](#storage-api)
2. [Sync WebSocket API](#sync-websocket-api)
3. [Identity API](#identity-api)
4. [Teams API](#teams-api)
5. [Inference API](#inference-api)

---

## Storage API

Cloud storage endpoints for PCP files.

### Base URL

```
https://api.pcp.protocol/storage
```

### Authentication

All requests require an API key in the Authorization header:

```
Authorization: Bearer YOUR_API_KEY
```

### Endpoints

#### List Files

```http
GET /api/storage/files
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | integer | 100 | Maximum number of files to return |
| offset | integer | 0 | Number of files to skip |
| sortBy | string | created | Sort field (created, updated, name) |
| order | string | desc | Sort order (asc, desc) |

**Response:**

```json
{
  "files": [
    {
      "pcp": "1.0.0",
      "id": "uuid-v4",
      "created": "2024-01-01T00:00:00Z",
      "updated": "2024-01-01T00:00:00Z",
      "metadata": { ... },
      "personality": { ... }
    }
  ],
  "total": 100,
  "limit": 100,
  "offset": 0
}
```

#### Get File

```http
GET /api/storage/files/:id
```

**Response:**

```json
{
  "pcp": "1.0.0",
  "id": "uuid-v4",
  "created": "2024-01-01T00:00:00Z",
  "updated": "2024-01-01T00:00:00Z",
  "metadata": { ... },
  "personality": { ... },
  "signature": "..."
}
```

#### Create File

```http
POST /api/storage/files
```

**Request Body:**

```json
{
  "pcp": "1.0.0",
  "id": "uuid-v4",
  "created": "2024-01-01T00:00:00Z",
  "updated": "2024-01-01T00:00:00Z",
  "metadata": { ... },
  "personality": { ... }
}
```

**Response:**

```json
{
  "id": "uuid-v4",
  "version": "1",
  "etag": "abc123...",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### Update File

```http
PUT /api/storage/files/:id
```

**Request Body:** Same as Create File

**Response:** Same as Create File

#### Delete File

```http
DELETE /api/storage/files/:id
```

**Response:**

```json
{
  "success": true
}
```

#### Check Existence

```http
HEAD /api/storage/files/:id
```

**Response:**
- `200 OK` - File exists
- `404 Not Found` - File does not exist

#### Trigger Sync

```http
POST /api/storage/sync
```

**Request Body:**

```json
{
  "fileId": "uuid-v4"
}
```

**Response:**

```json
{
  "success": true,
  "syncedAt": "2024-01-01T00:00:00Z"
}
```

#### Health Check

```http
GET /api/storage/health
```

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00Z",
  "storage": {
    "type": "s3",
    "bucket": "pcp-files",
    "region": "us-east-1"
  }
}
```

---

## Sync WebSocket API

Real-time synchronization using WebSockets.

### Server URL

```
wss://api.pcp.protocol/sync
```

### Authentication

Connect with token in URL or as first message:

```
wss://api.pcp.protocol/sync?token=YOUR_TOKEN
```

### Client → Server Messages

#### Subscribe

```json
{
  "type": "subscribe",
  "channel": "pcp:file-id",
  "timestamp": 1234567890
}
```

#### Unsubscribe

```json
{
  "type": "unsubscribe",
  "channel": "pcp:file-id",
  "timestamp": 1234567890
}
```

#### Request Sync (Pull)

```json
{
  "type": "sync:pull",
  "since": 1234567890,
  "timestamp": 1234567890
}
```

#### Update Presence

```json
{
  "type": "presence:update",
  "status": "online",
  "data": {
    "typing": true
  },
  "timestamp": 1234567890
}
```

#### Ping

```json
{
  "type": "ping",
  "timestamp": 1234567890
}
```

### Server → Client Messages

#### File Created

```json
{
  "type": "file:created",
  "fileId": "uuid-v4",
  "file": { /* IdiomarkFile */ },
  "timestamp": 1234567890
}
```

#### File Updated

```json
{
  "type": "file:updated",
  "fileId": "uuid-v4",
  "file": { /* IdiomarkFile */ },
  "timestamp": 1234567890
}
```

#### File Deleted

```json
{
  "type": "file:deleted",
  "fileId": "uuid-v4",
  "timestamp": 1234567890
}
```

#### Sync Started

```json
{
  "type": "sync:started",
  "files": 5,
  "timestamp": 1234567890
}
```

#### Sync Completed

```json
{
  "type": "sync:completed",
  "files": 5,
  "errors": 0,
  "timestamp": 1234567890
}
```

#### Sync Conflict

```json
{
  "type": "sync:conflict",
  "fileId": "uuid-v4",
  "localVersion": "2",
  "remoteVersion": "3",
  "timestamp": 1234567890
}
```

#### Presence Online

```json
{
  "type": "presence:online",
  "userId": "user-id",
  "device": "browser",
  "timestamp": 1234567890
}
```

#### Presence Offline

```json
{
  "type": "presence:offline",
  "userId": "user-id",
  "timestamp": 1234567890
}
```

#### Presence Typing

```json
{
  "type": "presence:typing",
  "userId": "user-id",
  "isTyping": true,
  "timestamp": 1234567890
}
```

#### Pong

```json
{
  "type": "pong",
  "timestamp": 1234567890
}
```

#### Error

```json
{
  "type": "error",
  "message": "Error description",
  "code": 4000,
  "timestamp": 1234567890
}
```

### Channels

| Pattern | Description | Example |
|---------|-------------|---------|
| `pcp:{fileId}` | Updates for specific file | `pcp:abc-123-def` |
| `user:{userId}` | All user's files | `user:user-123` |
| `presence:{userId}` | User presence | `presence:user-123` |

---

## Identity API

Identity verification with zero-knowledge proofs.

### Base URL

```
https://api.pcp.protocol/identity
```

### Endpoints

#### Generate Key Pair

```http
POST /api/identity/generate
```

**Request Body:**

```json
{
  "type": "ed25519"
}
```

**Response:**

```json
{
  "did": "did:pcp:abc123...",
  "publicKey": "base64-public-key",
  "keyId": "abc123",
  "keyType": "ed25519",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Issue Claim

```http
POST /api/identity/issue
```

**Request Body:**

```json
{
  "subject": "did:pcp:user-id",
  "type": "platform:ownership",
  "data": {
    "platform": "twitter",
    "username": "@user",
    "userId": "123456",
    "profileUrl": "https://twitter.com/user"
  },
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

**Response:**

```json
{
  "claim": { /* IdentityClaim */ },
  "id": "claim-id",
  "type": "platform:ownership",
  "subject": "did:pcp:user-id",
  "issuer": "did:pcp:issuer-id",
  "issuedAt": "2024-01-01T00:00:00Z",
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

#### Revoke Claim

```http
DELETE /api/identity/claims/:id
```

**Request Body:**

```json
{
  "reason": "No longer valid"
}
```

**Response:**

```json
{
  "success": true,
  "claim": { /* revoked claim */ }
}
```

#### Get Claims

```http
GET /api/identity/claims?subject=:subject
```

**Response:**

```json
{
  "subject": "did:pcp:user-id",
  "claims": [ /* IdentityClaim[] */ ],
  "count": 5
}
```

#### Verify Claim

```http
POST /api/identity/verify
```

**Request Body:**

```json
{
  "claimId": "claim-id"
}
```

**Response:**

```json
{
  "claimId": "claim-id",
  "valid": true,
  "trustLevel": "high",
  "verifiedAt": "2024-01-01T00:00:00Z",
  "verifier": "pcp-identity-verifier",
  "metadata": {
    "checks": ["revocation_check", "proof_verification", ...],
    "proofValid": true,
    "signatureValid": true,
    "notExpired": true,
    "notRevoked": true
  }
}
```

#### Get Trust Score

```http
GET /api/identity/trust/:subject
```

**Response:**

```json
{
  "subject": "did:pcp:user-id",
  "score": 85,
  "level": "high",
  "breakdown": {
    "platformScore": 80,
    "ageScore": 60,
    "claimScore": 40,
    "proofScore": 90,
    "peerScore": 50
  },
  "calculatedAt": "2024-01-01T00:00:00Z"
}
```

#### Generate ZK Proof

```http
POST /api/identity/prove
```

**Request Body:**

```json
{
  "type": "ownership",
  "publicInputs": {
    "username": "@user"
  },
  "privateInputs": {
    "privateKey": "..."
  },
  "verifier": "did:pcp:verifier-id"
}
```

**Response:**

```json
{
  "proof": { /* ZeroKnowledgeProof */ },
  "type": "ownership",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

---

## Teams API

Team collaboration and access control.

### Base URL

```
https://api.pcp.protocol/teams
```

### Endpoints

#### List Teams

```http
GET /api/teams
```

**Response:**

```json
{
  "teams": [ /* Team[] */ ],
  "count": 5
}
```

#### Create Team

```http
POST /api/teams
```

**Request Body:**

```json
{
  "name": "My Team",
  "description": "Team for AI personalities",
  "slug": "my-team",
  "tier": "pro"
}
```

**Response:** Team object

#### Get Team

```http
GET /api/teams/:slug
```

**Response:** Team object

#### Update Team

```http
PUT /api/teams/:slug
```

**Request Body:**

```json
{
  "name": "Updated Team Name",
  "description": "New description"
}
```

**Response:** Updated Team object

#### Delete Team

```http
DELETE /api/teams/:slug
```

**Response:**

```json
{
  "success": true
}
```

#### List Members

```http
GET /api/teams/:slug/members
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by status (active, pending, etc.) |
| roleId | string | Filter by role |
| limit | integer | Max results |
| offset | integer | Offset for pagination |

**Response:**

```json
{
  "members": [ /* TeamMember[] */ ],
  "count": 10
}
```

#### Add Member

```http
POST /api/teams/:slug/members
```

**Request Body:**

```json
{
  "userId": "user-id",
  "roles": ["member"],
  "email": "user@example.com",
  "displayName": "User Name"
}
```

**Response:** TeamMember object

#### Remove Member

```http
DELETE /api/teams/:slug/members/:memberId
```

**Response:**

```json
{
  "success": true
}
```

#### Update Member Roles

```http
PUT /api/teams/:slug/members/:memberId/roles
```

**Request Body:**

```json
{
  "roles": ["admin", "member"]
}
```

**Response:** Updated TeamMember object

#### List Resources

```http
GET /api/teams/:slug/resources
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| type | string | Filter by resource type |
| scope | string | Filter by scope |
| limit | integer | Max results |
| offset | integer | Offset for pagination |

**Response:**

```json
{
  "resources": [ /* SharedResource[] */ ],
  "count": 25
}
```

#### Share Resource

```http
POST /api/teams/:slug/resources
```

**Request Body:**

```json
{
  "type": "pcp:files",
  "resourceId": "file-id",
  "name": "My Personality",
  "scope": "roles",
  "allowedRoles": ["admin", "member"],
  "description": "Shared personality"
}
```

**Response:** SharedResource object

#### Unshare Resource

```http
DELETE /api/teams/:slug/resources/:resourceId
```

**Response:**

```json
{
  "success": true
}
```

#### List Invitations

```http
GET /api/teams/:slug/invitations
```

**Response:**

```json
{
  "invitations": [ /* Invitation[] */ ],
  "count": 3
}
```

#### Create Invitation

```http
POST /api/teams/:slug/invitations
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "roles": ["member"],
  "message": "Join our team!",
  "expiresInSeconds": 604800
}
```

**Response:** Invitation object with token

#### Accept Invitation

```http
POST /api/invitations/:token/accept
```

**Response:**

```json
{
  "team": {
    "id": "team-id",
    "name": "Team Name",
    "slug": "team-slug"
  },
  "member": { /* TeamMember */ }
}
```

#### Decline Invitation

```http
POST /api/invitations/:token/decline
```

**Response:**

```json
{
  "success": true
}
```

#### Revoke Invitation

```http
DELETE /api/teams/:slug/invitations/:invitationId
```

**Response:**

```json
{
  "success": true
}
```

#### Check Permission

```http
POST /api/teams/:slug/permissions/check
```

**Request Body:**

```json
{
  "userId": "user-id",
  "resource": "pcp:files",
  "action": "read",
  "resourceId": "file-id"
}
```

**Response:**

```json
{
  "result": "allowed",
  "matchedPermissions": [ /* Permission[] */ ],
  "userRoles": ["member"],
  "error": null
}
```

---

## Inference API

Generate personality-powered responses.

### Base URL

```
https://api.pcp.protocol/inference
```

### Endpoints

#### Generate Response

```http
POST /api/inference/generate
```

**Request Body:**

```json
{
  "message": "Hello! How are you today?",
  "personalityId": "file-id",
  "context": [
    {
      "role": "user",
      "content": "Hi there!",
      "timestamp": 1234567890
    }
  ],
  "options": {
    "temperature": 0.7,
    "maxTokens": 500
  }
}
```

**Response:**

```json
{
  "response": "Hello! I'm doing well, thanks for asking!",
  "personalityId": "file-id",
  "model": "claude-3-opus",
  "tokensUsed": 45,
  "timestamp": "2024-01-01T00:00:00Z"
}
```

#### Stream Response

```http
POST /api/inference/stream
```

**Request Body:** Same as Generate Response

**Response:** Server-Sent Events (SSE) stream

```
data: {"delta": "Hello", "done": false, "personalityId": "file-id"}
data: {"delta": "!", "done": false, "personalityId": "file-id"}
data: {"delta": "", "done": true, "personalityId": "file-id"}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 4000 | Invalid request |
| 4001 | Authentication failed |
| 4002 | Unauthorized |
| 4003 | Rate limited |
| 4004 | Not found |
| 4005 | Validation error |
| 5000 | Internal server error |
| 5001 | Service unavailable |

---

## Rate Limits

| Tier | Requests/Minute | Burst |
|------|-----------------|-------|
| Free | 60 | 10 |
| Pro | 600 | 100 |
| Enterprise | 6000 | 1000 |

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1234567890
```
