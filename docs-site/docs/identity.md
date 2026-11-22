---
title: Identity
sidebar_label: Identity
description: Zero-knowledge proof-based identity verification with DID support
---

# Identity

`@idiomark/identity` provides privacy-preserving identity verification using zero-knowledge proofs, decentralized identifiers (DID), and a claims-based trust scoring system.

## Installation

```bash
pnpm add @idiomark/identity
```

## Quick Start

```typescript
import {
  generateKeyPair,
  generateDID,
  ClaimManager,
  IdentityVerifier,
} from "@idiomark/identity";

// Generate identity keys
const keys = await generateKeyPair({ type: "ed25519" });
const did = generateDID(keys.publicKey);
console.log(did); // did:pcp:abc123...

// Create and issue a claim
const manager = new ClaimManager(did, keys.privateKey, keys.publicKey);
const claim = await manager.issuePlatformOwnershipClaim("did:pcp:user-id", {
  platform: "twitter",
  username: "@user",
  userId: "123456",
  profileUrl: "https://twitter.com/user",
});

// Verify the claim
const verifier = new IdentityVerifier();
const result = await verifier.verifyClaim(claim);
console.log(result.valid); // true
console.log(result.trustLevel); // 'high'

// Calculate trust score
const score = verifier.calculateTrustScore("did:pcp:user-id", [claim]);
console.log(`Trust: ${score.score}/100 (${score.level})`);
```

## Claim Types

### Platform Ownership

Proves ownership of a platform account:

```typescript
await manager.issuePlatformOwnershipClaim(subject, {
  platform: "twitter" | "github" | "discord" | "reddit" | "linkedin",
  username: "@user",
  userId: "123456",
  profileUrl: "https://...",
});
```

### Platform Verified

Proves verified status on a platform:

```typescript
await manager.issuePlatformVerifiedClaim(subject, {
  platform: "twitter",
  badgeType: "blue",
  verifiedAt: new Date(),
});
```

### PCP Authorship

Proves authorship of a PCP file without revealing content:

```typescript
await manager.issuePCPAuthorshipClaim(subject, {
  pcpFileId: "file-uuid",
  authorshipSignature: "signature",
  contentHash: "sha256-hash",
  createdAt: new Date(),
});
```

## Zero-Knowledge Proofs

### Generate Proof

```typescript
import { generateProof } from "@idiomark/identity";

const proof = await generateProof({
  type: "ownership",
  publicInputs: { username: "@user" },
  privateInputs: { privateKey: "..." },
  verifier: "did:pcp:verifier",
});
```

### Verify Proof

```typescript
import { verifyProof } from "@idiomark/identity";
const valid = await verifyProof(proof);
```

### Batch Verify

```typescript
import { batchVerifyProofs, verifyProofChain } from "@idiomark/identity";

const results = await batchVerifyProofs(proofs);
const chainValid = await verifyProofChain(proofChain);
```

### Proof Types

| Type         | Description                   |
| ------------ | ----------------------------- |
| `ownership`  | Prove account ownership       |
| `timestamp`  | Prove claim timestamp         |
| `authorship` | Prove content authorship      |
| `membership` | Prove group membership        |
| `threshold`  | Prove value exceeds threshold |

## Trust Scoring

Trust scores are calculated from weighted components:

| Component             | Weight | Source                        |
| --------------------- | ------ | ----------------------------- |
| Platform Verification | 30%    | Verified platform accounts    |
| Identity Age          | 20%    | How long identity has existed |
| Claim Count           | 20%    | Number of verified claims     |
| Proof Strength        | 20%    | Quality of ZK proofs          |
| Peer Verification     | 10%    | Endorsements from others      |

### Trust Levels

| Score  | Level      |
| ------ | ---------- |
| 90–100 | `verified` |
| 70–89  | `high`     |
| 40–69  | `medium`   |
| 20–39  | `low`      |
| 0–19   | `none`     |

## DID Documents

Create W3C-compatible DID documents:

```typescript
import { createDIDDocument } from "@idiomark/identity";

const didDocument = createDIDDocument(keyPair);
// {
//   id: 'did:pcp:abc123...',
//   verificationMethod: [...],
//   authentication: ['did:pcp:abc123...#keys-abc'],
//   assertionMethod: ['did:pcp:abc123...#keys-abc'],
//   service: [{
//     type: 'PCPIdentityService',
//     serviceEndpoint: 'https://api.pcp.protocol/identity/abc'
//   }]
// }
```

## Cryptographic Operations

```typescript
import {
  generateKeyPair,
  sign,
  verify,
  signIdiomarkFile,
  verifyIdiomarkFile,
  hashMessage,
  generateNonce,
  deriveSharedSecret,
} from "@idiomark/identity";

// Key generation
const keys = await generateKeyPair({ type: "ed25519" });

// Sign and verify messages
const signature = await sign(message, keys.privateKey);
const valid = await verify(message, signature, keys.publicKey);

// Sign PCP files
const signedFile = await signIdiomarkFile(pcpFile, keys.privateKey);
const fileValid = await verifyIdiomarkFile(signedFile, keys.publicKey);
```

## API Routes

```typescript
import { identityRoutes } from "@idiomark/identity";

// Register with your framework
app.use("/api/v1/identity", identityRoutes);
```

## Related

- [Universal Identity](./universal-identity.md) — Cross-platform identity orchestration
- [ZK Proof Engine](./zk-proof-engine.md) — ZK-SNARK proof generation
- [Access Control](./access-control.md) — Enterprise API access control
