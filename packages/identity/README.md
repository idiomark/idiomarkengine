# @idiomark/identity

Identity verification service with zero-knowledge proofs.

## Installation

```bash
pnpm add @idiomark/identity
```

## Overview

`@idiomark/identity` provides privacy-preserving identity verification:

- **Zero-Knowledge Proofs** - Prove ownership without revealing private data
- **DID Support** - Decentralized identifiers with DID documents
- **Claims System** - Issue and verify identity claims
- **Trust Scoring** - Calculate trust levels from verified claims

## Quick Start

```typescript
import {
  generateKeyPair,
  generateDID,
  ClaimManager,
  IdentityVerifier
} from '@idiomark/identity'

// Generate identity keys
const keys = await generateKeyPair({ type: 'ed25519' })
const did = generateDID(keys.publicKey)
console.log(did)  // did:idiomark:abc123...

// Create claim manager
const manager = new ClaimManager(did, keys.privateKey, keys.publicKey)

// Issue platform ownership claim
const claim = await manager.issuePlatformOwnershipClaim(
  'did:idiomark:user-id',  // subject
  {
    platform: 'twitter',
    username: '@user',
    userId: '123456',
    profileUrl: 'https://twitter.com/user'
  }
)

// Verify claim
const verifier = new IdentityVerifier()
const result = await verifier.verifyClaim(claim)
console.log(result.valid)  // true
console.log(result.trustLevel)  // 'high'

// Calculate trust score
const score = verifier.calculateTrustScore('did:idiomark:user-id', [claim])
console.log(`Trust: ${score.score}/100 (${score.level})`)
```

## Claim Types

### Platform Ownership

Proves ownership of a platform account:

```typescript
const claim = await manager.issuePlatformOwnershipClaim(subject, {
  platform: 'twitter' | 'github' | 'discord' | 'reddit' | 'linkedin',
  username: '@user',
  userId: '123456',
  profileUrl: 'https://...'
})
```

### Platform Verified

Proves verified status on a platform:

```typescript
const claim = await manager.issuePlatformVerifiedClaim(subject, {
  platform: 'twitter',
  badgeType: 'blue',
  verifiedAt: new Date()
})
```

### Idiomark Authorship

Proves authorship of a Idiomark file without revealing content:

```typescript
const claim = await manager.issueIdiomarkAuthorshipClaim(subject, {
  idiomarkFileId: 'file-uuid',
  authorshipSignature: 'signature',
  contentHash: 'sha256-hash',
  createdAt: new Date()
})
```

## Zero-Knowledge Proofs

### Generate Proof

```typescript
import { generateProof } from '@idiomark/identity'

const proof = await generateProof({
  type: 'ownership',
  publicInputs: { username: '@user' },
  privateInputs: { privateKey: '...' },
  verifier: 'did:idiomark:verifier'
})
```

### Verify Proof

```typescript
import { verifyProof } from '@idiomark/identity'

const valid = await verifyProof(proof)
console.log(valid)  // true/false
```

## Proof Types

| Type | Description |
|------|-------------|
| `ownership` | Prove account ownership |
| `timestamp` | Prove claim timestamp |
| `authorship` | Prove content authorship |
| `membership` | Prove group membership |
| `threshold` | Prove value exceeds threshold |

## Trust Scoring

Trust scores are calculated from:

- **Platform Verification** (30%) - Verified platform accounts
- **Identity Age** (20%) - How long identity has existed
- **Claim Count** (20%) - Number of verified claims
- **Proof Strength** (20%) - Quality of ZK proofs
- **Peer Verification** (10%) - Endorsements from others

```typescript
const score = verifier.calculateTrustScore(subject, claims)
console.log(score.breakdown)
// {
//   platformScore: 80,
//   ageScore: 60,
//   claimScore: 40,
//   proofScore: 90,
//   peerScore: 50
// }
```

## Trust Levels

| Score | Level |
|-------|-------|
| 90-100 | verified |
| 70-89 | high |
| 40-69 | medium |
| 20-39 | low |
| 0-19 | none |

## DID Documents

Create DID documents for identity:

```typescript
import { createDIDDocument } from '@idiomark/identity'

const didDocument = createDIDDocument(keyPair)
// {
//   id: 'did:idiomark:abc123...',
//   verificationMethod: [...],
//   authentication: ['did:idiomark:abc123...#keys-abc'],
//   assertionMethod: ['did:idiomark:abc123...#keys-abc'],
//   service: [{
//     id: 'did:idiomark:abc123...#idiomark-identity',
//     type: 'IdiomarkIdentityService',
//     serviceEndpoint: 'https://api.idiomark.protocol/identity/abc'
//   }]
// }
```

## API Reference

### ClaimManager

```typescript
class ClaimManager {
  constructor(issuerDID: string, privateKey: string, publicKey: string)

  // Issue claims
  issuePlatformOwnershipClaim(subject, data): Promise<IdentityClaim>
  issuePlatformVerifiedClaim(subject, data): Promise<IdentityClaim>
  issueIdentityCreatedClaim(subject, data): Promise<IdentityClaim>
  issueIdiomarkAuthorshipClaim(subject, data): Promise<IdentityClaim>

  // Manage claims
  revokeClaim(claim, reason): IdentityClaim
  isClaimValid(claim): boolean
  verifyClaimSignature(claim): Promise<boolean>
}
```

### IdentityVerifier

```typescript
class IdentityVerifier {
  constructor(weights?: VerificationWeights)

  // Verify claims
  verifyClaim(claim): Promise<VerificationResult>
  verifyClaims(claims[]): Promise<VerificationResult[]>
  verifySubjectClaims(subject, claims[]): Promise<VerificationResult>

  // Trust scoring
  calculateTrustScore(subject, claims[]): TrustScore
}
```

## License

MIT
