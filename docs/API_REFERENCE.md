# PCP Protocol API Reference

**Version:** 1.0.0
**Base URL:** `https://api.pcp-protocol.org` (production) | `http://localhost:3000/api` (development)

This document covers all backend API routes wired to their respective packages.

---

## Table of Contents

1. [Dev Hub API](#dev-hub-api)
2. [Identity API](#identity-api)
3. [Storage API](#storage-api)
4. [Sync API](#sync-api)
5. [Teams API](#teams-api)
6. [Marketplace API](#marketplace-api)
7. [Key Provider API (HSM)](#key-provider-api-hsm)
8. [Error Handling](#error-handling)

---

## Dev Hub API

Real-time metrics and activity for the developer hub. All endpoints fall back to mock data gracefully.

### GET `/api/dev/metrics`

Get aggregate metrics for the dev hub dashboard.

**Response:**
```json
{
  "profilesCreated": 2847,
  "adaptersBuilt": 59,
  "contributors": 142,
  "forumPosts": 12450
}
```

**Data Sources:**
| Metric | Source | Fallback |
|--------|--------|----------|
| `profilesCreated` | Marketplace stats × 100 | Mock: 2847 |
| `adaptersBuilt` | `packages/adapters/registry.json` | Mock: 59 |
| `contributors` | `/api/contributors` | Mock: 142 |
| `forumPosts` | Forum backend API | Mock: 12450 |

---

### GET `/api/dev/activity`

Get recent activity feed.

**Response:**
```json
[
  {
    "id": "1",
    "type": "bounty_claimed",
    "user": "devuser",
    "title": "Completed bounty #42 - Discord Adapter",
    "points": 50,
    "time": "5 min ago"
  }
]
```

**Activity Types:**
- `bounty_claimed` - Bounty completed
- `pcp_created` - New profile created
- `pep_proposed` - PEP proposal submitted
- `hall_of_fame` - Added to hall of fame
- `forum_post` - New forum post

---

### GET `/api/dev/spotlight`

Get featured contributor for spotlight section.

**Response:**
```json
{
  "username": "tophacker",
  "displayName": "Top Hacker",
  "avatar": "https://avatars.githubusercontent.com/u/123",
  "bountiesCompleted": 23,
  "adaptersBuilt": 5,
  "quote": "Building the future of identity, one adapter at a time.",
  "rank": 1,
  "score": 5000
}
```

---

## Identity API

Zero-knowledge identity verification powered by `@pcp/identity` package.

### GET `/api/identity`

List available endpoints.

**Response:**
```json
{
  "message": "PCP Identity API",
  "endpoints": [
    "POST /api/identity/generate",
    "POST /api/identity/proof",
    "POST /api/identity/verify",
    "GET /api/identity/claims/:id",
    "DELETE /api/identity/claims/:id",
    "GET /api/identity/trust/:id"
  ]
}
```

---

### POST `/api/identity` (action: generate)

Generate cryptographic key pair and DID.

**Request:**
```json
{
  "action": "generate",
  "keyType": "ed25519"
}
```

**Key Types:** `ed25519` (default), `secp256k1`, `rsa`

**Response:**
```json
{
  "keyId": "key_abc123",
  "publicKey": "Base64EncodedPublicKey...",
  "keyType": "ed25519",
  "did": "did:pcp:zQm...",
  "didDocument": { ... },
  "createdAt": "2026-02-18T12:00:00Z"
}
```

---

### POST `/api/identity` (action: proof)

Generate zero-knowledge proof.

**Request:**
```json
{
  "action": "proof",
  "type": "ownership",
  "publicInputs": {
    "platform": "github",
    "username": "developer"
  },
  "privateInputs": {
    "signature": "..."
  },
  "verifier": "pcp-protocol",
  "expiresAt": "2026-03-18T12:00:00Z"
}
```

**Proof Types:**
| Type | Purpose |
|------|---------|
| `ownership` | Prove platform ownership |
| `timestamp` | Prove data existed at time |
| `authorship` | Prove content authorship |
| `membership` | Prove group membership |
| `threshold` | Prove value above threshold |

**Response:**
```json
{
  "proofId": "proof_1234567890",
  "type": "ownership",
  "publicInputs": { ... },
  "proof": "ZKProofData...",
  "verifier": "pcp-protocol",
  "timestamp": "2026-02-18T12:00:00Z",
  "expiresAt": "2026-03-18T12:00:00Z",
  "verified": false,
  "createdAt": "2026-02-18T12:00:00Z"
}
```

---

### POST `/api/identity` (action: verify)

Verify a proof or claim.

**Request (verify proof):**
```json
{
  "action": "verify",
  "proof": {
    "type": "ownership",
    "proof": "ZKProofData...",
    "publicInputs": { ... }
  }
}
```

**Request (verify claim):**
```json
{
  "action": "verify",
  "claim": {
    "id": "claim_123",
    "type": "platform_ownership",
    "subject": "did:pcp:zQm...",
    "claim": { "platform": "github", "username": "developer" }
  }
}
```

**Response:**
```json
{
  "valid": true,
  "trustLevel": "high",
  "warnings": [],
  "metadata": { ... },
  "verifiedAt": "2026-02-18T12:00:00Z"
}
```

---

### GET `/api/identity/trust/:id`

Get trust score for a subject.

**Response:**
```json
{
  "subjectId": "did:pcp:zQm...",
  "score": 85,
  "level": "high",
  "factors": {
    "platform": 0.25,
    "age": 0.2,
    "claims": 0.15,
    "proof": 0.2,
    "peer": 0.05
  },
  "breakdown": {
    "platformScore": 25,
    "ageScore": 20,
    "claimScore": 15,
    "proofScore": 20,
    "peerScore": 5
  }
}
```

---

## Storage API

Multi-cloud PCP file storage powered by `@pcp/storage` package.

### GET `/api/storage`

List available endpoints.

**Response:**
```json
{
  "message": "PCP Storage API",
  "endpoints": [
    "GET /api/storage/files",
    "GET /api/storage/files/:id",
    "POST /api/storage/files",
    "PUT /api/storage/files/:id",
    "DELETE /api/storage/files/:id",
    "GET /api/storage/sync",
    "GET /api/storage/health"
  ],
  "providers": ["memory", "default"]
}
```

---

### GET `/api/storage/files`

List stored PCP files.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `limit` | number | 50 | Max results |
| `offset` | number | 0 | Pagination offset |
| `provider` | string | default | Storage provider |

**Response:**
```json
{
  "files": [
    {
      "id": "file_abc123",
      "name": "my-profile.pcp",
      "size": 4096,
      "mimeType": "application/json",
      "hash": "sha256:...",
      "createdAt": "2026-02-18T12:00:00Z",
      "updatedAt": "2026-02-18T12:30:00Z"
    }
  ],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 1,
    "hasMore": false
  }
}
```

---

### POST `/api/storage/files`

Store a new PCP file.

**Request:**
```json
{
  "name": "my-profile.pcp",
  "content": { ... },
  "metadata": {
    "source": "github",
    "version": "1.0.0"
  }
}
```

**Response:**
```json
{
  "id": "file_abc123",
  "name": "my-profile.pcp",
  "size": 4096,
  "hash": "sha256:...",
  "createdAt": "2026-02-18T12:00:00Z"
}
```

---

### GET `/api/storage/health`

Check storage provider health.

**Response:**
```json
{
  "status": "healthy",
  "providers": {
    "memory": { "status": "healthy", "latency": 1 },
    "default": { "status": "healthy", "latency": 1 }
  },
  "timestamp": "2026-02-18T12:00:00Z"
}
```

---

## Sync API

Real-time synchronization powered by `@pcp/sync` package.

### GET `/api/sync`

List available endpoints and protocol version.

**Response:**
```json
{
  "message": "PCP Sync API",
  "protocolVersion": "1.0.0",
  "endpoints": [
    "GET /api/sync?action=status",
    "GET /api/sync?action=history&fileId=xxx",
    "GET /api/sync?action=state&fileId=xxx",
    "POST /api/sync?action=subscribe",
    "POST /api/sync?action=pull",
    "POST /api/sync?action=push",
    "POST /api/sync?action=presence"
  ]
}
```

---

### POST `/api/sync` (action: pull)

Pull changes from server.

**Request:**
```json
{
  "action": "pull",
  "fileId": "file_abc123",
  "sinceVersion": 5,
  "userId": "user_123"
}
```

**Response:**
```json
{
  "changes": [
    {
      "version": 6,
      "type": "update",
      "path": "$.personality.voice.tone",
      "value": "More concise",
      "timestamp": "2026-02-18T12:00:00Z",
      "author": "user_456"
    }
  ],
  "currentVersion": 7,
  "hasMore": false
}
```

---

### POST `/api/sync` (action: push)

Push local changes to server.

**Request:**
```json
{
  "action": "push",
  "fileId": "file_abc123",
  "baseVersion": 7,
  "changes": [
    {
      "type": "update",
      "path": "$.personality.voice.tone",
      "value": "Professional and direct"
    }
  ],
  "userId": "user_123"
}
```

**Response:**
```json
{
  "success": true,
  "newVersion": 8,
  "conflicts": [],
  "timestamp": "2026-02-18T12:00:00Z"
}
```

---

### POST `/api/sync` (action: subscribe)

Subscribe to real-time updates (WebSocket upgrade).

**Request:**
```json
{
  "action": "subscribe",
  "fileId": "file_abc123",
  "userId": "user_123"
}
```

---

## Teams API

Team collaboration with RBAC powered by `@pcp/teams` package.

### GET `/api/teams`

List teams.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `userId` | string | - | Filter by user membership |
| `limit` | number | 10 | Max results |
| `offset` | number | 0 | Pagination offset |

**Response:**
```json
{
  "teams": [
    {
      "id": "team_abc123",
      "name": "Engineering",
      "description": "Core engineering team",
      "ownerId": "user_123",
      "memberCount": 5,
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "limit": 10,
    "offset": 0,
    "total": 1,
    "hasMore": false
  }
}
```

---

### POST `/api/teams`

Create a new team.

**Request:**
```json
{
  "name": "My Team",
  "description": "Team description",
  "ownerId": "user_123",
  "settings": {
    "visibility": "private",
    "joinPolicy": "invite-only"
  }
}
```

**Response:**
```json
{
  "id": "team_xyz789",
  "name": "My Team",
  "description": "Team description",
  "ownerId": "user_123",
  "memberCount": 1,
  "createdAt": "2026-02-18T12:00:00Z"
}
```

---

### POST `/api/teams/:teamId/members`

Add member to team.

**Request:**
```json
{
  "userId": "user_456",
  "role": "member",
  "addedBy": "user_123"
}
```

**Roles:** `owner`, `admin`, `member`, `viewer`

---

### POST `/api/teams/:teamId/invitations`

Create team invitation.

**Request:**
```json
{
  "email": "newuser@example.com",
  "role": "member",
  "expiresIn": 7
}
```

---

### Permission Checking

All team operations check permissions via `PermissionChecker`:

```typescript
// Permission levels
enum Permission {
  VIEW = 'view',
  EDIT = 'edit',
  MANAGE = 'manage',
  ADMIN = 'admin'
}

// Role → Permission mapping
const rolePermissions = {
  owner: ['admin', 'manage', 'edit', 'view'],
  admin: ['manage', 'edit', 'view'],
  member: ['edit', 'view'],
  viewer: ['view']
}
```

---

## Marketplace API

Personality marketplace with bidding system.

### GET `/api/marketplace/listings`

List marketplace listings.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `category` | string | `social`, `dev`, `finance`, `design`, `media`, `gaming` |
| `rarity` | string | `common`, `rare`, `epic`, `legendary`, `mythic` |
| `type` | string | `buy_now`, `auction` |
| `limit` | number | Max results |
| `offset` | number | Pagination offset |

---

### GET `/api/marketplace/stats`

Get marketplace statistics.

**Response:**
```json
{
  "totalVolume": 125000,
  "activeAuctions": 45,
  "totalListings": 312,
  "avgPrice": 420,
  "24hChange": 5.2
}
```

---

### GET `/api/marketplace/bids`

Get bids for a listing or by user.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `listingId` | string | Filter by listing |
| `userId` | string | Filter by bidder |

**Response:**
```json
[
  {
    "id": "bid_abc123",
    "listingId": "listing_xyz",
    "bidder": "alice",
    "bidderId": "user_123",
    "amount": 500,
    "placedAt": "2026-02-18T12:00:00Z",
    "status": "active",
    "autoBid": false
  }
]
```

---

### POST `/api/marketplace/bids`

Place a new bid.

**Request:**
```json
{
  "listingId": "listing_xyz",
  "amount": 550,
  "bidder": "alice",
  "bidderId": "user_123",
  "autoBid": false,
  "maxAmount": 600
}
```

**Validation:**
- Listing must be auction type
- Auction must not be expired
- Bid must be higher than current bid
- Auto-outbids previous highest bidder

**Response:**
```json
{
  "id": "bid_def456",
  "listingId": "listing_xyz",
  "bidder": "alice",
  "bidderId": "user_123",
  "amount": 550,
  "placedAt": "2026-02-18T12:05:00Z",
  "status": "active"
}
```

---

## Key Provider API (HSM)

Hardware Security Module abstraction layer for cryptographic key management. Supports software, SoftHSM2, HashiCorp Vault, AWS KMS, and Azure Key Vault.

### Overview

The Key Provider API provides a unified interface for cryptographic operations across different backends:

| Provider | Type | Cost | Best For |
|----------|------|------|----------|
| `software` | In-memory | Free | Development, testing |
| `softhsm` | PKCS#11 | Free | Development with HSM simulation |
| `vault-transit` | Self-hosted | Server costs | Production, self-hosted |
| `aws-kms` | Cloud HSM | ~$1/key/month + ops | Cloud production |
| `azure-kv` | Cloud HSM | ~$1-5/key/month | Cloud production |

### Configuration

Set the provider via environment variable:

```bash
PCP_KEY_PROVIDER=software  # or: softhsm, vault-transit, aws-kms, azure-kv
```

### Provider-Specific Configuration

#### Software Provider (Default)

```bash
# No configuration needed - keys stored in memory
PCP_KEY_PROVIDER=software
```

#### SoftHSM2 (Free Development HSM)

```bash
PCP_KEY_PROVIDER=softhsm
SOFTHSM2_MODULE=/usr/lib/softhsm/libsofthsm2.so
SOFTHSM2_TOKEN=pcp-token
SOFTHSM2_PIN=1234
```

Setup:
```bash
# Ubuntu/Debian
apt install softhsm2

# macOS
brew install softhsm

# Initialize token
softhsm2-util --init-token --slot 0 --label "pcp-token"
```

#### HashiCorp Vault Transit

```bash
PCP_KEY_PROVIDER=vault-transit
VAULT_ADDR=http://localhost:8200
VAULT_TOKEN=your-token
# Optional
VAULT_NAMESPACE=your-namespace
```

Setup:
```bash
# Enable Transit engine
vault secrets enable transit
```

#### AWS KMS

```bash
PCP_KEY_PROVIDER=aws-kms
AWS_KMS_REGION=us-east-1
AWS_KMS_KEY_ALIAS=alias/pcp-identity

# Credentials (or use IAM roles)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
```

#### Azure Key Vault

```bash
PCP_KEY_PROVIDER=azure-kv
AZURE_KEY_VAULT_URL=https://your-vault.vault.azure.net/
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
```

### Programmatic Usage

```typescript
import { createKeyProvider } from '@pcp/core/crypto/key-provider'

// Create provider (uses PCP_KEY_PROVIDER env var)
const provider = await createKeyProvider()

// Or specify explicitly
const provider = await createKeyProvider({ type: 'software' })

// Generate a signing key
const keyRef = await provider.generateKey('ed25519', ['sign', 'verify'])

// Sign data
const data = new TextEncoder().encode('Hello, world!')
const result = await provider.sign(keyRef, data)

// Verify signature
const valid = await provider.verify(keyRef, result.signature, data)
console.log('Signature valid:', valid)

// Check if HSM-backed
console.log('HSM backed:', provider.isHSMBacked())
```

### Supported Algorithms

| Algorithm | Operations | All Providers |
|-----------|------------|---------------|
| `ed25519` | sign, verify | ✅ |
| `secp256k1` | sign, verify | ✅ |
| `x25519` | deriveKey | Software only |
| `aes-256-gcm` | encrypt, decrypt | Software, Vault |

### Key Reference Format

Keys are returned as references (not raw key material):

```typescript
interface KeyReference {
  id: string              // Unique identifier
  algorithm: KeyAlgorithm // ed25519, secp256k1, etc.
  provider: string        // software, aws-kms, etc.
  extractable: boolean    // Can key be exported? (false for HSM)
  createdAt: Date         // Creation timestamp
  hsmBacked: boolean      // True if in hardware security module
  publicKeyHex?: string   // Public key in hex (if applicable)
}
```

### Key Migration

Migrate keys from software to HSM:

```typescript
import { migrateToHSM, createMigrationPlan } from '@pcp/core/crypto/key-provider'

// Plan migration first
const plan = await createMigrationPlan(softwareProvider, hsmProvider)
console.log(plan.description)
console.log('Requires re-signing:', plan.requiresResign)

// Execute migration
const result = await migrateToHSM(legacyKeyPair, hsmProvider)
if (result.success) {
  console.log('New key:', result.newKeyRef.id)
}
```

---

## Error Handling

All API errors follow a consistent format:

```json
{
  "error": "Error type",
  "message": "Detailed error message",
  "code": "ERROR_CODE"
}
```

**HTTP Status Codes:**
| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource conflict (e.g., bid too low) |
| 500 | Internal Server Error |

---

## Package Dependencies

| API | Package | Purpose |
|-----|---------|---------|
| Identity | `@pcp/identity` | Key generation, ZK proofs, DID |
| Storage | `@pcp/storage` | Multi-cloud storage adapters |
| Sync | `@pcp/sync` | WebSocket sync, conflict resolution |
| Teams | `@pcp/teams` | RBAC, team management, invitations |
| Key Provider | `@pcp/core/crypto` | HSM abstraction, key management |

### Optional Dependencies for HSM Providers

```bash
# SoftHSM2 support
npm install pkcs11js

# HashiCorp Vault support
npm install node-vault

# AWS KMS support
npm install @aws-sdk/client-kms

# Azure Key Vault support
npm install @azure/keyvault-keys @azure/identity
```

---

## Environment Variables

```bash
# App URL for internal API calls
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Forum backend
FORUM_API_URL=http://localhost:3001

# Storage providers (production)
STORAGE_S3_BUCKET=pcp-files
STORAGE_S3_REGION=us-east-1
STORAGE_R2_BUCKET=pcp-files
STORAGE_R2_ACCOUNT_ID=xxx

# Identity
IDENTITY_PRIVATE_KEY=xxx

# Key Provider / HSM Configuration
PCP_KEY_PROVIDER=software  # software, softhsm, vault-transit, aws-kms, azure-kv

# SoftHSM2 (free dev HSM)
SOFTHSM2_MODULE=/usr/lib/softhsm/libsofthsm2.so
SOFTHSM2_TOKEN=pcp-token
SOFTHSM2_PIN=1234

# HashiCorp Vault
VAULT_ADDR=http://localhost:8200
VAULT_TOKEN=your-token
VAULT_NAMESPACE=optional-namespace

# AWS KMS
AWS_KMS_REGION=us-east-1
AWS_KMS_KEY_ALIAS=alias/pcp-identity
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

# Azure Key Vault
AZURE_KEY_VAULT_URL=https://your-vault.vault.azure.net/
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
```

---

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| All APIs | 100 | 1 minute |
| Marketplace bids | 10 | 1 minute |
| Identity generate | 5 | 1 minute |

---

*Last updated: 2026-02-18*
