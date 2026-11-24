# 3. THE VISION: PERSONALITY AS SOVEREIGN DATA

## 3.1 The Idiomark Thesis

We propose a fundamental reimagining of how personality data is created, stored, and controlled.

### 3.1.1 What is Idiomark?

**Idiomark (Personal Control Protocol)** is an open standard for personality data that enables:

1. **Personality extraction:** Capture your digital personality in a structured, portable format
2. **Sovereign ownership:** You control the .idiomark file; no one else can access it without permission
3. **Granular consent:** Decide exactly how, when, and where your personality is used
4. **Revocability:** Revoke access at any time, with technical enforcement
5. **Unlearning rights:** Require systems to forget your personality when requested

**The .idiomark file format:**

```json
{
  "idiomark": "1.0.0",
  "id": "did:idiomark:3a5f7b2e9c1d4f8a",
  "timestamp": "2025-02-21T10:30:00Z",
  "signature": "0x7f3a9c2e8b1d4f6a...",

  "personality": {
    "voice": {
      "tone": "casual-technical",
      "formality": 0.35,
      "humor": 0.6,
      "enthusiasm": 0.7,
      "directness": 0.8
    },

    "reasoning": {
      "style": "analytical",
      "structure": "hierarchical",
      "evidence_preference": 0.9,
      "tolerance_ambiguity": 0.4
    },

    "domains": ["typescript", "system-design", "cryptography"],

    "values": {
      "openness": 0.85,
      "privacy_orientation": 0.95,
      "technical_rigor": 0.9
    },

    "samples": [
      {
        "context": "explaining-technical-concept",
        "example": "Think of it like a hash function...",
        "metadata": {"source": "chatgpt-conversation", "date": "2025-01-15"}
      }
    ]
  },

  "consent": {
    "data_retention": "30d",
    "training_consent": false,
    "commercial_use": false,
    "attribution_required": true
  }
}
```

**Key properties:**
- **Human-readable:** Can be inspected and understood
- **Machine-processable:** AI systems can use it directly
- **Cryptographically signed:** Tamper-proof, verifiable
- **Portable:** Works across any system that implements Idiomark
- **Granular:** Personality is decomposed into distinct attributes

### 3.1.2 The Ecosystem Vision

```
                    ┌─────────────────────────────────────┐
                    │                                     │
                    │             USER                    │
                    │        (Owner of .idiomark file)         │
                    │                                     │
                    └──────────┬──────────────────────────┘
                               │
                  ┌────────────┴────────────┐
                  │                         │
           ┌──────▼──────┐          ┌───────▼───────┐
           │   .idiomark      │          │    Idiomark        │
           │   File      │──────────▶│  Protocol     │
           │ (Stored     │  Control  │  (Orchestrates│
           │  locally)   │           │   Access)     │
           └─────────────┘          └───────┬───────┘
                                           │
                  ┌────────────────────────┴────────────────────────┐
                  │                                                 │
          ┌───────▼───────┐      ┌─────────────┐      ┌──────────▼────────┐
          │   Service A   │      │  Service B  │      │    Service C     │
          │ (Chat LLM App)│      │ (Coding AI) │      │  (Creative Tool) │
          │               │      │             │      │                  │
          │ User grants   │      │ User grants │      │ User revokes     │
          │ access via    │      │ access via  │      │ access via Idiomark   │
          │ Idiomark protocol  │      │ Idiomark protocol│      │ → Access cut off │
          └───────────────┘      └─────────────┘      └───────────────────┘

                  ┌─────────────────────────────────────────────────┐
                  │            Idiomark UNLEARNING LAYER                 │
                  │  (When user revokes, triggers unlearning)      │
                  └─────────────────────────────────────────────────┘
```

**The ecosystem roles:**

| Role | Responsibility |
|------|---------------|
| **User** | Creates .idiomark file, owns it, grants/revokes access |
| **Idiomark** | Open standard, tools, libraries for personality management |
| **AI Services** | Implement Idiomark integration, respect consent, execute unlearning |
| **Idiomark Unlearning Layer** | Coordinates deletion across services, verifies compliance |

### 3.1.3 The Self-Sovereign Identity Model

Idiomark extends the self-sovereign identity (SSI) paradigm to personality data:

**Traditional model:**
```
You → Account → Platform owns your data
                    ↓
              Platform controls access
                    ↓
              Platform decides if/when to delete
```

**Self-sovereign model:**
```
You → .idiomark file → You own it
                    ↓
              You control access via Idiomark
                    ↓
              You revoke access, trigger unlearning
```

**The shift in power:**
- From: Platform as gatekeeper
- To: User as sovereign

This is not just a technical change; it is a political one.

## 3.2 The Consent Framework

Idiomark introduces a layered consent model that addresses the complexity of AI personality usage:

### 3.2.1 Five Layers of Consent

```
┌─────────────────────────────────────────────────────────────────┐
│                    Idiomark CONSENT FRAMEWORK                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  LAYER 1: STORAGE CONSENT                                         │
│  ─────────────────────                                            │
│  "May I store your personality file?"                              │
│                                                                   │
│  Granularity: All-or-nothing                                      │
│  Duration: Indefinite (until revoked)                             │
│  Revocability: Immediate (file deleted)                           │
│  Technical mechanism: File system deletion                        │
│                                                                   │
│  Example: User uploads .idiomark file to Service A                     │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  LAYER 2: ACCESS CONSENT                                           │
│  ────────────────────                                             │
│  "May I read your personality for this session?"                  │
│                                                                   │
│  Granularity: Per-session, per-operation                          │
│  Duration: Session-limited (configurable)                         │
│  Revocability: Immediate (access token invalidated)              │
│  Technical mechanism: OAuth-style tokens, time-expiring            │
│                                                                   │
│  Example: Service A reads user's personality to customize tone    │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  LAYER 3: TRAINING CONSENT                                         │
│  ──────────────────────                                           │
│  "May I learn from your personality patterns?"                    │
│                                                                   │
│  Granularity: Opt-in, explicit                                    │
│  Duration: Specified (e.g., 30 days, indefinite)                 │
│  Revocability: Triggers unlearning (Section 4)                   │
│  Technical mechanism: Training logs, model versioning            │
│                                                                   │
│  Example: Service A trains a custom model on user's personality   │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  LAYER 4: RETENTION CONSENT                                        │
│  ──────────────────────                                           │
│  "How long may I retain what I learned?"                          │
│                                                                   │
│  Granularity: Time-limited, auto-expiring                         │
│  Duration: User-specified (e.g., 24h, 30d, 1y)                    │
│  Revocability: Automatic purge after expiration                   │
│  Technical mechanism: TTL indexes, scheduled deletion             │
│                                                                   │
│  Example: Service A keeps learned patterns for 30 days            │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  LAYER 5: UNLEARNING RIGHT                                         │
│  ──────────────────────                                           │
│  "I revoke my consent. Forget everything you learned."            │
│                                                                   │
│  Granularity: Complete (all learned patterns)                    │
│  Duration: Immediate trigger, 48h completion                     │
│  Revocability: N/A (this IS the revocation)                      │
│  Technical mechanism: Multi-tier unlearning (Section 4)           │
│                                                                   │
│  Example: User clicks "Forget me" → Service A initiates unlearning │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2.2 Consent by Default

A radical proposal: **Idiomark enables consent by default**.

Today:
- You interact with an AI system
- It learns from you automatically
- There is no way to opt out

With Idiomark:
- You create a .idiomark file
- AI systems cannot learn from you without explicit access
- Every access request is logged
- Every revocation is enforced

**The shift:**
- From: Implicit consent (you used it, you agreed)
- To: Explicit consent (you granted permission)

### 3.2.3 The Consent Ledger

Idiomark maintains an immutable record of all consent transactions:

```typescript
interface ConsentTransaction {
  id: string;
  userId: string;
  serviceId: string;
  type: 'grant' | 'revoke';
  layers: number[];  // Which layers are affected
  timestamp: ISO8601;
  signature: string;  // Cryptographic signature
  txHash?: string;  // Optional blockchain transaction
}
```

This enables:
- **Auditability:** Complete history of who accessed your personality
- **Dispute resolution:** Proof of what was consented to
- **Regulatory compliance:** Demonstrable consent records
- **Transparency:** Users can see their full consent history

## 3.3 The Unlearning Commitment

This is the core innovation of Idiomark: **unlearning as a first-class feature**.

### 3.3.1 The Idiomark Unlearning Guarantee

Idiomark-compliant services commit to:

1. **Multi-tier deletion:** All four tiers (Section 4) within specified SLAs
2. **Verification:** Demonstrable proof of deletion
3. **Transparency:** Public reporting of unlearning effectiveness
4. **Accountability:** Liability for failures to unlearn

**The competitive advantage:**
- Current AI systems: "We delete your data" (undefined, unverifiable)
- Idiomark-powered systems: "We prove we forgot you" (defined, verifiable)

### 3.3.2 The Forgettability Score

Idiomark introduces a metric for unlearning effectiveness:

**Forgettability Score (FS)** = How completely a system has forgotten a user's personality

```
FS = 1 - (Influence_after / Influence_before)

Where:
- Influence_before = How much the user's personality affected the model
- Influence_after = How much influence remains after unlearning

FS = 1.0 → Complete deletion (ideal)
FS = 0.5 → Half of influence remains
FS = 0.0 → No deletion occurred
```

**Measurement approach (detailed in Section 4.5):**
- Test prompts designed to elicit user's personality
- Compare model responses before/after unlearning
- Calculate similarity scores
- Aggregate into Forgettability Score

**The public commitment:**
> Idiomark-powered services publish their average Forgettability Score. Users can compare services and choose based on privacy guarantees.

### 3.3.3 The Unlearning SLA

Idiomark defines service level agreements for unlearning:

| Tier | Operation | Time Commitment | Compensation for Failure |
|------|-----------|-----------------|--------------------------|
| **Bronze** | Data deletion only | < 5 minutes | Service credit |
| **Silver** | + Retrieval filtering | < 1 hour | 2x service credit |
| **Gold** | + Approximate unlearning | < 48 hours | 10x service credit |
| **Platinum** | + Exact unlearning (SISA) | Next retrain | Full refund + penalty |

**The implication:** Services must design for unlearning from the start. Retroactive unlearning is possible but expensive.

## 3.4 The Trustless Identity Layer

### 3.4.1 What "Trustless" Means

In cryptographic systems, "trustless" means:
- You don't need to trust a counterparty
- The system's guarantees are enforced by mathematics/code
- Verification is independent of claims

**Idiomark is trustless:**
- You don't need to trust AI services to protect your personality
- You don't need to trust them to delete when asked
- You can verify they forgot you

### 3.4.2 The Trustless Identification Layer

The long-term vision:

> **Idiomark becomes the trustless identification layer of the universe.**

Just as:
- TCP/IP is the communication layer of the internet
- HTTP is the application layer of the web
- Blockchain is the trust layer of value transfer

Idiomark aspires to be:
- The identity layer of AI systems
- The personality layer of digital interactions
- The privacy layer of human-machine collaboration

**Why this matters:**

As AI becomes more integrated into daily life, your digital personality will become:
- How you authenticate
- How you personalize services
- How you express yourself
- How you are recognized

Idiomark ensures you control this fundamental aspect of your existence.

### 3.4.3 The Benevolent Forgetter

We propose a new archetype in the technology landscape:

> **The Benevolent Forgetter:** The only system that can prove it forgot you.

This repositions privacy from a cost center to a competitive advantage:

| Position | Old mindset | Idiomark mindset |
|----------|-------------|-------------|
| **Privacy** | Cost of doing business | Competitive differentiator |
| **Deletion** | Legal obligation to minimize | Technical capability to demonstrate |
| **Trust** | "Trust us, we're good" | "Don't trust us, verify us" |
| **Forgetting** | Weakness (we lost your data) | Strength (we proved we deleted) |

**The tagline:**
> "We hold your personality so you don't have to trust AI companies to forget you. When you say 'forget me,' it actually happens."

---

**Coming next:** Section 4 - The Technical Framework: Multi-Tier Unlearning Architecture
