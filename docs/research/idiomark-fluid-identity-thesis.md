# Idiomark: Fluid Identity Protocol for the Personalized Internet

**A Research Synthesis** | February 2026

---

## Abstract

Personal identity data has transitioned from a **finite-state model** to a **fluid-state model**. In the analog era, identity documents existed as discrete, locateable artifacts—theft was an event with bounded impact. In the digital era, personal data is replicated, propagated, and persisted across an unknowable number of systems.

Current "identity protection" tools operate on the finite-state assumption—treating breach notifications as meaningful intervention. This is security theater. Once data enters the digital ecosystem, it cannot be recalled.

The Idiomark (Personal Compute Protocol) Protocol proposes a new model: **fluidity management**. Identity is treated as a continuous, signed stream rather than a static artifact—enabled through a four-layer privacy stack, federated orchestration, and a "Human DNS" that makes identity addressable at internet scale.

---

## 1. The Problem: Finite Thinking in a Fluid World

### 1.1 The Fragmentation Reality

We are fragmented. Our personal data lives in 100+ silos—Google, Meta, banks, healthcare providers, retailers, data brokers. Each leak is independent. Each copy is permanent.

**The paper-document model is dead.** When your SSN was on paper in a file cabinet:
- It existed in ONE place
- You could locate it
- You could destroy it
- The damage of theft was contained

Now, your SSN has been copied to:
- Marketing databases
- Data broker exchanges
- Backup systems
- Legacy archives
- Unknown third parties via API integrations

**It's no longer finite.** It's **fluid**.

### 1.2 The "Protection" Theater

Current identity protection services operate on the finite assumption:

| Service | What They Do | Reality |
|---------|--------------|---------|
| **LifeLock** | Monitor credit reports, alert breaches | Data already leaked |
| **Experian** | Dark web scanning, credit locks | Can't recall data |
| **IdentityForce** | Social security monitoring | Reactive only |
| **Apple iCloud+** | Private relay, hide email | Doesn't touch identity |

These services tell you **when you've been harmed**, but give you no agency to prevent or respond. They're surveillance disguised as protection.

### 1.3 The Verification ≠ Protection Gap

The identity industry focuses 90% on **verification** (proving who you are) and 10% on **protection** (controlling your identity):

| Dimension | Verification | Protection |
|-----------|--------------|------------|
| **Direction** | Inbound (proving to others) | Outbound (your data flowing out) |
| **Maturity** | Mature (KYC, OAuth, biometrics) | Immature (alerts, monitoring) |
| **Power** | You must prove to gain access | You're reactive, not proactive |
| **Industry Focus** | 90% of investment | 10% of investment |

Idiomark reverses this ratio: **protection-first, with verification as a byproduct**.

---

## 2. The Solution: Fluid Identity Architecture

### 2.1 The Fluid Identity Thesis

> **Identity is not a static record—it is a continuous, evolving stream of claims that can be selectively disclosed, revoked, and re-asserted in recognition that old copies will always exist.**

**Core principles:**

1. **Assume compromise** — Data will leak. Design for it.
2. **Assume replication** — Data will be copied. Accept it.
3. **Assume permanence** — Data cannot be recalled. Work around it.
4. **Enable fluidity** — Identity must evolve, revoke, and reassert.

### 2.2 Four-Layer Privacy Stack

Idiomark composes four independent privacy layers. Security guarantees multiply because layers operate on different data:

```
P(de-anonymization) = P(Tor breach) × P(VOPRF breach) × P(ORAM breach) × P(policy breach)
                   ≈ 2^(-342) ≈ negligible
```

| Layer | Protects | Technology | Latency |
|-------|----------|------------|---------|
| **1. Network** | IP, location, metadata | Tor v3 hidden services | 2.2s cold / 250ms warm |
| **2. Credential** | Identity linkage | VOPRF (RFC 9497) | 5ms cold / 0.02ms warm |
| **3. Access Pattern** | Which claims accessed | Path ORAM | 2.8ms |
| **4. Content** | What data disclosed | Consent Engine | 0.5ms |

**Total latency:** <100ms p50 after circuit establishment

**Defense in depth:** Even if one layer is compromised, others still protect you.

### 2.3 Layer 1: Tor Network Privacy

**The problem:** Every identity system exposes network metadata. IP addresses, timing, request patterns—all linkable.

**The solution:** Tor v3 hidden services for all Idiomark components (issuer, verifier, orchestrator).

**Benefits:**
- Unlinkability across requests
- Circuit isolation per service
- No IP exposure to infrastructure

**Trade-off:** 2.2s cold start for circuit establishment. Acceptable for high-value identity operations.

### 2.4 Layer 2: VOPRF Credential Privacy

**The problem:** To prove who you are, you must reveal who you are. Credentials are inherently linkable.

**The solution:** **VOPRF** (Verifiable Oblivious Pseudorandom Functions) enable anonymous credentials:

```
1. Client generates random token (t)
2. Client blinds with random noise (r)
3. Issuer evaluates: blinded = sk × (t + r)
4. Issuer returns: blinded + proof
5. Client unblinds: token = blinded / r
```

**The magic:** Issuer verified the token but never saw your actual `t`. When you present the token later, they can't link it back to you.

**Real-world deployments:**
- **Cloudflare Privacy Pass** — IETF RFC 9497, millions of sites
- **Apple Private Access Tokens** — Hardware-backed in Secure Enclave
- **Meta ACS** — 100K+ req/sec for WhatsApp telemetry

### 2.5 Layer 3: ORAM Access Pattern Privacy

**The problem:** Even with anonymous credentials, you leak information through **access patterns**. If an attacker sees you accessing "age verification" at every bar, they know something.

**The solution:** **Path ORAM** makes every access look identical:

```
1. Client sends encrypted position map (claimID → random leaf)
2. ORAM server returns entire path (Z buckets × log N depth)
3. Client searches path + stash for the claim
4. Client assigns new random position (hides access pattern)
5. Client evicts blocks from stash back to path
```

**Security guarantee:** Even with control over the server, an attacker cannot determine which specific claim was accessed with better than 1/Z probability (where Z is bucket size).

**Performance:**
- ~2.8ms per query
- 5.2GB storage overhead for 1M claims (Z=4)
- Scales to ~10M claims per orchestrator

**Why no one else does this:** Access pattern privacy is a **new problem** for identity systems. Most SSI frameworks don't realize they're leaking this data.

### 2.6 Layer 4: Consent Engine Content Privacy

**The problem:** Proving claims should not require revealing underlying data.

**The solution:** **Per-claim, per-requester policies** with fine-grained control:

```typescript
interface ConsentPolicy {
  defaultRule: 'allow' | 'deny';
  categories: {
    'creative_writing_ai': 'ALLOW',
    'hr_and_hiring': 'DENY',
    // ...
  };
  requesters: {
    'claude.ai': { allowed: ['voice.*'], denied: ['patterns.*'] },
    'github.com': { allowed: ['pep_d.*'] },
    // ...
  };
}
```

**Policy evaluation hierarchy:**
1. Emergency override (health data)
2. Requester-specific (exact domain/app)
3. Category-specific (purpose category)
4. Default rule (fallback)

**vs. OAuth scopes:**
| OAuth | Idiomark Consent |
|-------|-------------|
| `read:profile` | `github.com: { allowed: ['voice.*'], denied: ['patterns.*'] }` |
| Coarse | Fine-grained |
| Static | Dynamic |

---

## 3. Human DNS: Infrastructure-Grade Identity

### 3.1 The Vision

> **Every human has a DNS-like endpoint that resolves to their current identity state, with policies governing what each requester can see.**

```
idiomark://entity/<id> → Resolver → Discovery → Claims → Consent → Filtered Data
```

**What makes it "DNS-like":**
- **Addressability:** `idiomark://entity/<id>` as universal endpoint
- **Caching:** TTL-based freshness (30d for personality, 7d for generated)
- **Federation:** Like DNS delegation across organizational boundaries
- **Policy-driven:** Like DNSSEC but for consent policies

### 3.2 Orchestrator Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Idiomark ORCHESTRATOR                    │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │ Resolver │  │ Consent  │  │Freshness │  │Conflict│ │
│  │idiomark://    │  │ Engine   │  │ Monitor  │  │Resolver│ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────────┘ │
│       └──────────────┬─────────────┘                  │
│                      ▼                                  │
│            ┌──────────────────┐                        │
│            │ Claim Aggregator │                        │
│            └──────────────────┘                        │
└─────────────────────────────────────────────────────────┘
```

**Latency targets:**
- DNS Resolution: <30ms
- Consent Check: <20ms
- Claim Fetch: <50ms
- **Total: <100ms p50**

### 3.3 Federated Identity Nodes

Your identity isn't in one place—it's **distributed across nodes**, each managed by different organizations:

| Node Type | Example | What It Holds | Policy |
|-----------|---------|---------------|--------|
| **Personal** | `idiomark.cloud/usr_abc123` | Personality, gaming, social (PEP-P, PEP-G) | User-controlled |
| **Corporate** | `node.acme-corp.com/identity/abc123` | Developer profile, projects (PEP-D) | "Internal tools only" |
| **Healthcare** | `node.provider.health/abc123` | Health data, communication (PEP-H) | "Medical AI only + emergency" |

**Cross-policy enforcement:** When policies conflict, **most restrictive wins**.

**Discovery:**
1. Primary resolution via DNS (`idiomark://` → S3 + IPFS endpoints)
2. Federated nodes via `/.well-known/idiomark-node` endpoint
3. DID-based mTLS for node-to-node authentication

---

## 4. Strategic Positioning

### 4.1 The Whitespace

No existing solution combines:

| Gap | Existing Solutions | Idiomark |
|-----|-------------------|-----|
| **Access pattern privacy** | No one hides which claims are accessed | ORAM (Layer 3) |
| **Fine-grained consent** | OAuth scopes are coarse | Per-claim, per-requester |
| **Fluid identity** | Static credentials only | Continuous extraction |
| **Universal resolver** | Each SSI has own resolution | `idiomark://` for everyone |
| **Infrastructure-grade** | Most are applications | Fundamental internet layer |

### 4.2 Idiomark is Not Another SSI Platform

Idiomark is not:
- A blockchain identity system
- A DID registry
- A Verifiable Credentials format
- A standalone application

Idiomark **is**:
- **The DNS of Human Identity** — Infrastructure-grade protocol
- **Four-layer privacy** — Complete privacy stack
- **Fluid identity** — Continuous, evolving, revocable
- **Universal resolver** — Cross-platform orchestration

### 4.3 Market Context

| Category | Examples | Idiomark Differentiation |
|----------|----------|-------------------|
| **Consumer Protection** | LifeLock, Experian | Reactive → Active control |
| **SSI Frameworks** | Sovrin, Indy, Veramo | Static → Fluid identity |
| **Verification Layers** | OAuth, OpenID, DIDComm | Proving → Protecting |
| **Academic Research** | ZK proofs, blind signatures | Theoretical → Production |

**The whitespace is clear:** Complete, fluid, infrastructure-grade identity privacy that no one else is addressing.

---

## 5. Implementation Status

| Component | Status |
|-----------|--------|
| **VOPRF (RFC 9497)** | ✅ Complete |
| **Path ORAM** | ✅ Complete |
| **Consent Engine** | ✅ Complete |
| **Tor Integration** | ✅ Complete |
| **DNS Resolver** | ✅ Complete |
| **Adapters (Discord, Twitter)** | ✅ Complete |
| **Federation Manager** | 🔲 Planned Q3-Q4 2026 |
| **Conflict Resolver** | 🔲 Planned Q3-Q4 2026 |
| **Mobile Client** | 🔲 In Development |

---

## 6. Conclusion

The Idiomark represents a fundamental shift in how we think about digital identity:

**From finite to fluid.** From static records to continuous streams. From breach notifications to active control. From fragmented silos to federated orchestration.

This is not an incremental improvement on existing systems. It is a re-architecture of identity for the digital age—recognizing that data cannot be recalled, that copies will always exist, that the only viable path forward is **fluidity management**.

**The thesis:** Identity protection in the digital era requires accepting fragmentation, designing for leakage, and building systems that can evolve, revoke, and reassert in real-time.

**The architecture:** Four-layer privacy stack, federated nodes, Human DNS resolver.

**The positioning:** Infrastructure-grade protocol for the personalized internet.

---

## References

- [RFC 9497] Golde et al. Oblivious pseudorandom functions (OPRFs). IETF, 2023.
- [Stefanov & Shi 2013] Path ORAM: An extremely simple oblivious RAM protocol. CCS 2013.
- [Chaum 1982] Blind signatures for untraceable payments. Crypto 1982.
- [Idiomark over Tor System Design](./sections/04-system-design.md)
- [Orchestration Deep Dive](../internal/research/orchestration-deep-dive.md)
- [Human IP Report](../internal/research/human-ip-orchestration-report.md)

---

**Document Version:** 1.0
**Last Updated:** 2026-02-21
**Authors:** Idiomark Research Team
