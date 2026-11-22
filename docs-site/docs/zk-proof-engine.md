---
title: ZK Proof Engine
sidebar_label: ZK Proof Engine
description: Zero-knowledge proof generation using Groth16 ZK-SNARKs
---

# ZK Proof Engine

`@idiomark/zk-proof-engine` provides zero-knowledge proof generation and verification using Groth16 ZK-SNARKs. Prove identity claims without revealing private data.

## Installation

```bash
pnpm add @idiomark/zk-proof-engine
```

## Quick Start

```typescript
import { createProofGenerator } from "@idiomark/zk-proof-engine";

const generator = createProofGenerator();

// Generate a proof
const result = await generator.generateProof({
  claim: {
    id: "claim-1",
    type: "ownership",
    platform: "twitter",
    subject: "did:pcp:user",
  },
});

console.log(result.proof.proofId); // proof_abc123...
console.log(result.method); // 'zk_snark'
console.log(result.confidence); // 0.5

// Verify the proof
const valid = await generator.verifyProof(result.proof);
console.log(valid); // true
```

## Core Classes

### ZKProofGenerator

Main class for generating and verifying proofs:

```typescript
import { ZKProofGenerator, MockProofStorage } from "@idiomark/zk-proof-engine";

const storage = new MockProofStorage();
const generator = new ZKProofGenerator(storage);

// Generate proof for identity claim
const result = await generator.generateProof(proofRequest);
// Returns: { proof, verified, confidence, method, gasUsed, timestamp }

// Verify proof structure
const isValid = await generator.verifyProof(proof);

// Check expiration, circuit validity, etc.

// Get proving circuit parameters
const circuit = generator.getProvingCircuit("ownership");

// Check service status
const status = await generator.getServiceStatus();
// { available: true, message: 'ZK Proof Engine service is operational' }

// Attest a claim with platform API
const attestation = await generator.attestClaim("claim-id", "twitter");
```

### CircuitManager

Manages Groth16 proving circuits:

```typescript
// Internal to ZKProofGenerator
// Handles circuit deployment and caching per claim type
// Each claim type gets its own proving circuit
```

### MockProofStorage

In-memory proof storage for development:

```typescript
const storage = new MockProofStorage();

await storage.storeProof(proof);
const retrieved = await storage.getProof(proofId);
const claimProofs = await storage.getProofsByClaim(claimId);
await storage.revokeProof(proofId);
```

## Proof Lifecycle

1. **Request** — Submit a `ProofRequest` with identity claim
2. **Circuit** — Engine selects/deploys Groth16 circuit for claim type
3. **Generate** — ZK-SNARK proof is created
4. **Store** — Proof is persisted in storage
5. **Verify** — Recipients verify proof structure and expiration
6. **Attest** — Optional platform API attestation for higher confidence

## Proof Properties

```typescript
interface ZKProof {
  proofId: string; // Unique proof identifier
  circuitType: string; // Proving circuit type
  proofValue: string; // Base64-encoded proof data
  createdAt: string; // ISO timestamp
  expiresAt: string; // Expiration (default: 30 days)
  verified: boolean; // Verification status
  confidence: number; // 0.0–1.0 confidence score
}
```

## Utilities

```typescript
import { hash, randomEntropy } from "@idiomark/zk-proof-engine";

// Cryptographic hash
const h = hash("input-data");

// Random entropy for proof variation
const entropy = randomEntropy();
```

## Error Handling

The engine uses typed error codes:

| Code                      | Description                            |
| ------------------------- | -------------------------------------- |
| `INVALID_CLAIM`           | Identity claim is missing or malformed |
| `CIRCUIT_NOT_DEPLOYED`    | No circuit found for claim type        |
| `PROOF_GENERATION_FAILED` | Proof generation failed                |
| `VERIFICATION_FAILED`     | Proof verification failed              |

```typescript
import { errorCodes, ZKProofError } from "@idiomark/zk-proof-engine";

try {
  await generator.generateProof(request);
} catch (err) {
  if (err instanceof ZKProofError) {
    console.log(err.code); // e.g., errorCodes.INVALID_CLAIM
    console.log(err.message);
  }
}
```

## Related

- [Identity](./identity.md) — Claims system and trust scoring
- [Universal Identity](./universal-identity.md) — Full identity orchestration
