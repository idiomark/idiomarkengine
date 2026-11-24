# Idiomark: Fluid Identity Protocol

**The DNS of Human Identity** — Infrastructure-grade protocol for the personalized internet

---

## The Problem

**Identity is no longer finite.** Your personal data is copied across 100+ silos—Google, Meta, banks, healthcare, data brokers. Each copy is permanent. Each leak is independent.

Current "identity protection" services (LifeLock, Experian) are **security theater**—they tell you when you've been harmed, but give you no agency to prevent or respond.

The industry focuses 90% on **verification** (proving who you are) and 10% on **protection** (controlling your identity).

---

## Our Solution

**Fluid identity architecture** that accepts reality: data will leak, copies will exist, and the only viable path is **fluidity management**.

### Four-Layer Privacy Stack

| Layer | Protects | Technology | Latency |
|-------|----------|------------|---------|
| Network | IP, location | Tor hidden services | 250ms* |
| Credential | Identity linkage | VOPRF (RFC 9497) | <5ms |
| Access Pattern | Which claims accessed | Path ORAM | 2.8ms |
| Content | What data disclosed | Consent Engine | 0.5ms |

*After circuit establishment. Security guarantees multiply: P(breach) ≈ 2^(-342)

---

## What Makes Idiomark Different

| Gap | Existing Solutions | Idiomark |
|-----|-------------------|-----|
| Access pattern privacy | No one hides which claims are accessed | ORAM |
| Fine-grained consent | OAuth scopes are coarse | Per-claim, per-requester |
| Fluid identity | Static credentials only | Continuous extraction |
| Universal resolver | Each SSI has own resolution | `idiomark://` for everyone |

**No one combines all four privacy layers.** No one treats identity as fluid, continuous, and infrastructure-grade.

---

## The Vision: Human DNS

Every human has a DNS-like endpoint: `idiomark://entity/<id>`

```
Request → Resolver → Discover Nodes → Consent → Filtered Claims
```

**Federated nodes:**
- Personal node: Personality, social data (user-controlled)
- Corporate node: Work profile, projects (internal only)
- Healthcare node: Medical data (emergency override)

**Your identity lives where it makes sense.** Work data at work. Health data at your provider. Personal data with you.

---

## Real-World Deployments

Our core technology is already production-proven:

- **Cloudflare Privacy Pass** — IETF RFC 9497, millions of websites
- **Apple Private Access Tokens** — Hardware-backed VOPRF
- **Meta ACS** — 100K+ req/sec for WhatsApp telemetry

We're building on mature, audited foundations—not inventing new cryptography.

---

## Strategic Positioning

Idiomark is **not** another SSI platform, DID registry, or blockchain identity system.

Idiomark **is** infrastructure-grade protocol for the personalized internet—like DNS, but for human identity.

**The whitespace:** Complete, fluid, infrastructure-grade identity privacy that no one else is addressing.

---

## Implementation Status

| Component | Status |
|-----------|--------|
| VOPRF (RFC 9497) | ✅ Complete |
| Path ORAM | ✅ Complete |
| Consent Engine | ✅ Complete |
| Tor Integration | ✅ Complete |
| Adapters (Discord, Twitter) | ✅ Complete |
| Federation Manager | 🔲 Q3-Q4 2026 |
| Mobile Client | 🔲 In Development |

---

## The Thesis

> Identity protection in the digital era requires accepting fragmentation, designing for leakage, and building systems that can evolve, revoke, and reassert in real-time.

**From finite to fluid.** From breach notifications to active control. From fragmented silos to federated orchestration.

---

**Learn more:** [Full Research Paper](./idiomark-fluid-identity-thesis.md) | [GitHub](https://github.com/idiomark/idiomarkengine)
