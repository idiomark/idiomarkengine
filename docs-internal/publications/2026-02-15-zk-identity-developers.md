# Zero-Knowledge Identity: A Developer's Guide to the New Primitives

**Technical deep dive for engineers building the next generation of identity systems**

---

## The Problem with Current Identity

Every identity system today makes a trade-off:

| Approach | Example | Problem |
|----------|---------|---------|
| Centralized | Google, Facebook | Platform owns your identity |
| Federation | OAuth, SAML | Still requires trusting someone |
| Self-sovereign | DID, Verifiable Credentials | Complex, poor UX |
| Biometric | World ID | Hardware dependency, privacy concerns |

What if you could have:
- **Decentralized** verification (no single point of trust)
- **Privacy** by default (reveal only what's necessary)
- **Simple** UX (no crypto knowledge required)
- **Flexible** enrollment (OAuth, biometric, or reputation-based)

Zero-knowledge proofs make this possible. Here's how.

---

## The Core Primitives

### 1. Blind Signatures (1982, still relevant)

David Chaum's original insight: you can get something signed without the signer seeing what they're signing.

```typescript
// Conceptual flow
const blindedMessage = blind(message, randomFactor)
const blindedSignature = authority.sign(blindedMessage)
const validSignature = unblind(blindedSignature, randomFactor)

// Result: Authority signed the message
// But never saw the message content
```

**Use case:** Voter authentication without linking identity to vote.

**Implementations:**
- RSA-based (original)
- Schnorr-based (Bitcoin-friendly)
- BLS-based (efficient aggregation)

### 2. Zero-Knowledge Set Membership (Semaphore)

Prove you're in a set without revealing which element.

```
SEMAPHORE FLOW:
┌─────────────────────────────────────────────────────────────────┐
│  1. USER generates identity (secret + nullifier)               │
│  2. COMMITMENT = hash(secret, nullifier)                        │
│  3. COMMITMENT added to Merkle tree (public)                    │
│  4. USER generates ZK proof:                                    │
│     "I know a secret whose commitment is in this tree"          │
│     "Here's my nullifier for this action"                       │
│  5. VERIFIER checks:                                            │
│     - Proof is valid                                            │
│     - Nullifier hasn't been used                                │
│     - Action is accepted                                        │
│                                                                 │
│  Result: User acted anonymously, but only once.                 │
└─────────────────────────────────────────────────────────────────┘
```

**Key insight:** The nullifier prevents double-actions without revealing identity.

```typescript
nullifier_hash = poseidon(identity_nullifier, external_nullifier)

// Properties:
// - Same person + same context = SAME nullifier (catch duplicates)
// - Same person + different context = DIFFERENT nullifier (can't track)
// - Different person = different nullifier (no collisions)
```

### 3. Anonymous Credentials (zk-creds pattern)

Receive a credential. Prove properties about it. Don't reveal the credential.

```typescript
// Traditional: Show your driver's license
// zk-creds: Prove you're over 21 without showing DOB

const credential = issuer.sign({
  name: "Alice",
  dob: "1990-01-15",
  license_id: "XYZ123"
})

// Prove: I have a valid credential AND age >= 21
const proof = zkProve(credential, {
  reveal: { age_check: (c) => age(c.dob) >= 21 }
})

// Verifier learns: "Valid credential, person is 21+"
// Verifier does NOT learn: name, DOB, license ID
```

---

## Building with These Primitives

### Architecture Pattern: The Identity Tree

```
IDENTITY INFRASTRUCTURE:
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ENROLLMENT LAYER (Multiple Paths)                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   OAuth     │  │  Biometric  │  │ Reputation  │             │
│  │  (GitHub)   │  │ (World ID)  │  │ (Platform)  │             │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │
│         │                │                │                     │
│         └────────────────┴────────────────┘                     │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │               IDENTITY COMMITMENT                        │   │
│  │   (User's public key in a Merkle tree)                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  ZK PROOF LAYER                          │   │
│  │   • Group membership (I'm verified)                      │   │
│  │   • Nullifier generation (I'm unique for this action)    │   │
│  │   • Selective disclosure (Here's what I choose to show)  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                          │                                      │
│                          ▼                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   APPLICATION LAYER                      │   │
│  │   • Anonymous voting                                      │   │
│  │   • Private authentication                               │   │
│  │   • Cross-platform identity                              │   │
│  │   • AI personality injection                             │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Implementation: Semaphore in TypeScript

```typescript
import { Identity } from "@semaphore-protocol/identity"
import { Group } from "@semaphore-protocol/group"
import { generateProof, verifyProof } from "@semaphore-protocol/proof"

// 1. User creates identity (client-side, never shared)
const identity = new Identity()
const commitment = identity.generateCommitment()

// 2. Add to group (on-chain or off-chain)
const group = new Group(1, 20) // group ID, tree depth
group.addMember(commitment)

// 3. Generate proof for an action
const externalNullifier = "election-2024"
const signal = "vote-candidate-a"

const proof = await generateProof(identity, group, externalNullifier, signal)

// 4. Verify proof (anyone can do this)
const verified = await verifyProof(proof)

// 5. Check nullifier hasn't been used
const nullifierUsed = await checkNullifier(proof.nullifierHash)
if (!nullifierUsed) {
  await markNullifierUsed(proof.nullifierHash)
  await acceptVote(signal)
}
```

---

## The Decision Matrix

When building identity systems, choose based on your constraints:

| Requirement | Recommended Approach |
|-------------|---------------------|
| **Simple auth** | OAuth + JWT (don't over-engineer) |
| **Privacy required** | Blind signatures or Semaphore |
| **Prevent duplicates** | Semaphore with nullifiers |
| **Selective disclosure** | zk-creds / BBS signatures |
| **Maximum privacy** | Full ZK rollup (Aztec-style) |
| **No trusted setup** | STARKs over SNARKs |
| **Gas efficiency** | Semaphore (L2) or off-chain |

---

## What We're Building at PCP

We're not building another identity provider. We're building identity infrastructure.

```
PCP IDENTITY ARCHITECTURE:
│
├── ENROLLMENT
│   ├── OAuth (GitHub, Twitter, Steam, etc.)
│   ├── Optional biometric (World ID integration)
│   └── Reputation-based (platform activity)
│
├── IDENTITY FILE (.pcp)
│   ├── Personality data (extraction from platforms)
│   ├── Identity claims (verified accounts)
│   └── Preferences (what to share, with whom)
│
├── ZK LAYER
│   ├── Semaphore for group membership
│   ├── Nullifiers for uniqueness
│   └── Selective disclosure
│
└── APPLICATIONS
    ├── AI personality injection
    ├── Gaming identity
    ├── Anonymous voting
    └── Professional credentials
```

---

## Key Learnings from Our Research

1. **Blind signatures still win on simplicity** - For basic anonymous auth, nothing beats them.

2. **Semaphore is production-ready** - 10M+ World ID users prove it works at scale.

3. **Nullifiers are the magic trick** - Prevent double-actions without revealing identity.

4. **Multiple enrollment paths reduce friction** - Don't force biometrics; offer options.

5. **ZK proofs are getting faster** - 5-15 seconds on mobile is acceptable for most use cases.

6. **L2 deployment is essential** - L1 gas costs kill identity apps.

7. **Privacy and verification aren't opposites** - ZK lets you have both.

---

## Resources

**Protocols:**
- [Semaphore Protocol](https://semaphore.pse.dev/)
- [zk-creds Paper](https://eprint.iacr.org/2022/878)
- [World ID Documentation](https://docs.world.org/)

**Papers:**
- Chaum (1982) - Blind Signatures for Untraceable Payments
- zkVoting (2024) - IACR 2024/1003
- Abe-Okamoto - Partially Blind Signatures

**Implementations:**
- @semaphore-protocol/identity
- @semaphore-protocol/group
- @semaphore-protocol/proof
- circom / snarkjs

---

## Get Involved

We're building the open identity layer at [github.com/pcp-protocol](https://github.com/pcp-protocol).

If you're working on identity, ZK, or just want to chat, reach out.

**The internet is missing an identity layer. Let's build it together.**
