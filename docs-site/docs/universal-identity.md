---
title: Universal Identity
sidebar_label: Universal Identity
description: Cross-platform identity orchestration with ZK proofs, access control, and token economics
---

# Universal Identity

`@idiomark/universal-identity` orchestrates the full identity lifecycle — claims, ZK proofs, access control, privacy settings, session management, and token economics — into a single service.

## Installation

```bash
pnpm add @idiomark/universal-identity
```

## Quick Start

```typescript
import { createService } from "@idiomark/universal-identity";

const identity = createService({
  storageUrl: "https://storage.pcp.protocol",
  verificationUrl: "https://verify.pcp.protocol",
  tokenContract: "0x...",
  zkCircuit: "identity-ownership-v1",
});

// Add a claim
const claimId = await identity.addClaim({
  id: "claim-1",
  subject: "did:pcp:user-id",
  issuer: "did:pcp:issuer",
  data: { platform: "twitter", username: "@user" },
});

// Verify against platform API
const verification = await identity.verifyClaim("twitter", "@user");

// Generate ZK proof
const proof = await identity.generateProof(claim);

// Grant temporary access
const session = await identity.grantTemporaryAccess(
  "viewer-id",
  3600,
  "review",
);
```

## Identity Claims

### Add & Manage Claims

```typescript
// Add a claim
const id = await identity.addClaim(claim);

// Get all claims
const claims = identity.getClaims();

// Get claims for a platform
const twitterClaims = identity.getClaimsByPlatform("twitter");

// Search with filters
const results = identity.searchClaims({
  platform: "github",
  verified: true,
  minConfidence: 0.8,
});

// Revoke a claim
await identity.revokeClaim(claimId);
```

### Verify Claims

```typescript
const verification = await identity.verifyClaim("twitter", "@user");
// {
//   verified: true,
//   method: 'api_check',
//   verified_at: '2024-01-15T...',
//   confidence: 0.95,
//   verifier: 'pcp-protocol-service'
// }
```

## Zero-Knowledge Proofs

### Generate Proof

```typescript
const proof = await identity.generateProof(claim);
// Returns IdentityProof with ZK-SNARK data
```

### Verify Proof

```typescript
const valid = await identity.verifyProof(proof);
```

### Get Proving Circuit

```typescript
const circuit = identity.getProvingCircuit("ownership");
// Returns circuit parameters for the claim type
```

## Access Control

### Temporary Access

Grant time-limited access tokens:

```typescript
const session = await identity.grantTemporaryAccess(
  "viewer-user-id",
  3600, // duration in seconds
  "Portfolio review", // reason
);

// Revoke access
await identity.revokeTemporaryAccess(session.sessionId);
```

### Access Policies

```typescript
await identity.setAccessControl({
  defaultVisibility: "private",
  allowedViewers: ["did:pcp:trusted-user"],
  requireProof: true,
});

const policy = identity.getAccessControl();
```

## Privacy Settings

### Default Visibility

```typescript
await identity.setDefaultVisibility("gaming", "public");
await identity.setDefaultVisibility("social", "private");

const privacy = identity.getPrivacySettings();
```

## Token Economics

### Staking Status

```typescript
const staking = await identity.checkStakingStatus("user-id");
// {
//   staking_enabled: true,
//   staked_amount: 1000,
//   voting_power: 150
// }
```

### Token Configuration

```typescript
const tokenomics = identity.getTokenEconomics();
```

## Related

- [Identity](./identity.md) — Cryptographic primitives and claim system
- [ZK Proof Engine](./zk-proof-engine.md) — Low-level ZK-SNARK proof generation
- [Teams](./teams.md) — Team collaboration and RBAC
