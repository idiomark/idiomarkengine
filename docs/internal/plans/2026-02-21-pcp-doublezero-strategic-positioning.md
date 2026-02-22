# PCP + Double Zero (0x0): Strategic Positioning

> **Thesis:** PCP becomes the "killer app" that demonstrates 0x0's value beyond validators, while 0x0 provides the infrastructure layer that makes PCP's real-time AI personalization possible at internet scale.

**Document Version:** 1.0
**Date:** 2026-02-21
**Status:** Strategic Foundation

---

## Executive Summary

Double Zero (0x0) has built the private highway for blockchain validators. PCP is building the address system for human identity on the internet. Together, they enable **real-time AI personalization at internet scale** — the fast lane for AI to understand who you are.

This document outlines:

1. **The AI dApp Thesis** — Why AI decentralized applications need both 0x0 and PCP
2. **PCP as Validator Use Case** — How PCP Orchestrator becomes a 0x0 validator
3. **Strategic Alignment** — 6 reasons beyond validators for 0x0 to partner with PCP
4. **Go-to-Market Narrative** — How to position this partnership to the world
5. **Partnership Roadmap** — Phase 1-3 integration plan

---

## Part 1: The AI dApp Thesis

### The Missing Layer

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          AI dApp STACK                                       │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  AI dApp Layer                                                       │    │
│  │  • Personalized AI companions                                        │    │
│  │  • Intelligent agents                                                │    │
│  │  • Multiplayer AI experiences                                        │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                  ▲                                         │
│                                  │ needs                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  IDENTITY ORCHESTRATION (PCP)                                        │    │
│  │  • pcp:// Resolver → Address people                                 │    │
│  │  • Consent Engine → Per-claim policies                              │    │
│  │  • Freshness Monitor → Real-time updates                            │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                  ▲                                         │
│                                  │ needs                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  NETWORK INFRASTRUCTURE (0x0)                                        │    │
│  │  • Private fiber network → Low latency                              │    │
│  │  • FPGA acceleration → Fast crypto                                  │    │
│  │  • DDoS protection → Always available                               │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### The Problem AI dApps Face

| Challenge | Current Solution | Why It Fails |
|-----------|------------------|--------------|
| **Identity resolution** | Centralized databases (Firebase, Supabase) | Lock-in, not portable, not user-owned |
| **Real-time personalization** | Polling-based updates | 50-500ms latency, stale data |
| **Global scale** | Public internet + CDNs | Unreliable, DDoS targets, high latency |
| **Privacy** | All-or-nothing access | No fine-grained consent |

### The 0x0 + PCP Solution

| Challenge | 0x0 Contribution | PCP Contribution |
|-----------|-----------------|------------------|
| **Low latency** | Private fiber (< 20ms intra-region) | Real-time claim resolution |
| **DDoS protection** | FPGA-level filtering (wire speed) | Consent engine as gatekeeper |
| **Cryptography at scale** | Hardware acceleration | Ed25519 signatures, AES-256 |
| **Real-time freshness** | Multi-cast event propagation | Event-driven re-extraction |
| **Global reach** | 25 cities, 70+ fiber routes | Federated orchestration |

**Result:** AI dApps get the infrastructure they need to deliver real-time, personalized experiences to millions of users globally.

---

## Part 2: PCP as Validator Use Case

### The Current Narrative

```
0x0 TODAY: "We're the network layer for blockchain validators"

┌─────────────────────────────────────────────────────────────────┐
│  Double Zero (0x0)                                               │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Validators connected: 22% of all staked SOL            │    │
│  │  Use case: Block propagation, consensus communication    │    │
│  │  Problem: Single use case limits network utilization     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### The Expanded Narrative

```
0x0 + PCP: "We're the network layer for AI dApp infrastructure"

┌─────────────────────────────────────────────────────────────────────────┐
│  Double Zero (0x0) + PCP Protocol                                       │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  VALIDATORS (existing)                                          │    │
│  │  • Solana validators: 22% of staked SOL                         │    │
│  │  • Use case: Block propagation, consensus                      │    │
│  ├─────────────────────────────────────────────────────────────────┤    │
│  │  ORCHESTRATOR NODES (new — PCP)                                │    │
│  │  • PCP Orchestrator: Human identity resolution                 │    │
│  │  • Use case: AI dApp personalization, claim delivery           │    │
│  │  • Value: Higher-margin traffic than validators                │    │
│  ├─────────────────────────────────────────────────────────────────┤    │
│  │  AI INFERENCE NODES (future)                                   │    │
│  │  • Distributed LLM inference                                   │    │
│  │  • Use case: Real-time AI with user context                   │    │
│  │  • Value: Exponential bandwidth demand                        │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### How PCP Orchestrator Becomes a 0x0 Validator

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PCP ORCHESTRATOR AS 0x0 NODE                              │
│                                                                             │
│  1. DEPLOY                                                                 │
│     ┌─────────────────────────────────────────────────────────────────┐    │
│     │  PCP Orchestrator deployed on DoubleZero Device (DZD)           │    │
│     │  • Hardware: DZD chassis at DZX hub (NY, LDN, SGP)              │    │
│     │  • Software: PCP Orchestrator + 0x0 Agent                       │    │
│     │  • Network: Inner Ring connection to other DZDs                 │    │
│     └─────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  2. VALIDATE (new type of validation)                                      │
│     ┌─────────────────────────────────────────────────────────────────┐    │
│     │  Instead of validating blocks, PCP Orchestrator validates:      │    │
│     │  • Claim signatures (Ed25519)                                   │    │
│     │  • Consent policies (OPA evaluation)                            │    │
│     │  • Freshness timestamps (staleness detection)                   │    │
│     │  • DID ownership (on-chain verification)                        │    │
│     └─────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  3. EARN                                                                  │
│     ┌─────────────────────────────────────────────────────────────────┐    │
│     │  0x0 rewards:                                                   │    │
│     │  • Bandwidth contribution: 2Z tokens for claim delivery         │    │
│     │  • Network participation: 2Z tokens for uptime                  │    │
│     │  • FPGA utilization: 2Z tokens for crypto verification          │    │
│     │                                                                  │    │
│     │  PCP revenue (separate):                                         │    │
│     │  • Query fees: AI apps pay for claim resolution                 │    │
│     │  • Freshness fees: Real-time update subscriptions               │    │
│     │  • Enterprise: Managed orchestration services                   │    │
│     └─────────────────────────────────────────────────────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### The Economic Case

| Metric | Solana Validator | PCP Orchestrator |
|--------|------------------|------------------|
| **Bandwidth demand** | High (blocks) | Medium (claims) |
| **Margin per GB** | Low (commodity) | High (AI apps pay premium) |
| **Customer type** | Infrastructure (validators) | Application (AI dApps) |
| **Growth trajectory** | Linear (network effects) | Exponential (AI adoption) |

**Strategic insight:** PCP brings **higher-margin traffic** to 0x0's network, diversifying beyond validator infrastructure.

---

## Part 3: Six Strategic Reasons for 0x0 to Partner with PCP

### Reason 1: Consumer-Facing "Killer App"

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  THE NETFLIX MOMENT                                                          │
│                                                                              │
│  Netflix (2007): "Streaming movies need fast home internet"                 │
│  → Proved why consumers needed broadband                                     │
│  → Drove ISP infrastructure investment                                       │
│                                                                              │
│  PCP (2026): "AI dApps need fast identity resolution"                       │
│  → Proves why developers need 0x0                                            │
│  → Drives 0x0 network utilization                                            │
│                                                                              │
│  BEFORE PCP: "0x0 is for validators — I don't care"                         │
│  AFTER PCP:  "My AI app is slow without 0x0"                                │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Reason 2: Geographic Expansion

| 0x0 Challenge | PCP Solution |
|---------------|--------------|
| **Underserved regions need fiber contribution incentives** | AI dApps in emerging markets (LATAM, Africa, SEA) need fast identity |
| **"Why contribute fiber if only validators use it?"** | "Contribute fiber → host PCP node → serve AI apps → earn 2Z + query fees" |
| **Single use case (validators)** | Multi-use case (validators + AI dApps) |

### Reason 3: Token Demand (2Z)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  2Z TOKEN DEMAND DRIVERS                                                    │
│                                                                              │
│  TODAY:                                                                      │
│  • Validators stake 2Z for bandwidth access                                 │
│  • Contributors earn 2Z for fiber links                                     │
│  → Limited demand (validator market is finite)                              │
│                                                                              │
│  WITH PCP:                                                                   │
│  • AI dApps pay 2Z for claim queries (high volume)                          │
│  • Users stake 2Z for priority resolution                                   │
│  • Enterprises pay 2Z for managed orchestration                             │
│  → Exponential demand (AI market is growing 100x YoY)                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Reason 4: Hardware Utilization (FPGA)

| PCP Operation | CPU (current) | FPGA (with 0x0) | Speedup |
|---------------|---------------|-----------------|---------|
| **Ed25519 signature verification** | ~50μs | ~1μs | 50x |
| **AES-256 decryption** | ~100ns | Hardware | 10x+ |
| **Batch proof verification** | ~1ms | Parallel FPGA | 100x+ |

**Strategic insight:** PCP's cryptographic workload **maximizes FPGA utilization** — 0x0's hardware is used for more than DDoS protection.

### Reason 5: Data-Driven Network Expansion

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  0x0 EXPANDS TO WHERE DEMAND IS HIGHEST                                      │
│                                                                              │
│  WITH ONLY VALIDATORS:                                                       │
│  • Deploy based on validator density (data centers)                         │
│  • Limited visibility into end-user demand                                  │
│                                                                              │
│  WITH PCP:                                                                   │
│  • Deploy based on AI dApp query hotspots                                  │
│  • Real-time visibility into user locations                                 │
│  • Proactive expansion to high-growth regions                               │
│                                                                              │
│  EXAMPLE:                                                                    │
│  "PCP queries from São Paulo grew 300% this month"                          │
│  → 0x0 prioritizes Brazil DZX expansion                                     │
│  → Fiber contributors earn more → more expansion → flywheel                 │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Reason 6: Competitive Moat

| Competitor | Threat Level | 0x0 Response (with PCP) |
|------------|-------------|------------------------|
| **Traditional CDNs** (Cloudflare, Fastly) | Low (Web2 focus) | PCP demonstrates why Web3 needs specialized infrastructure |
| **Blockchain networks** (Solana's own QOD) | Medium (validator overlap) | PCP is network-agnostic — works on any L1, not just Solana |
| **New Layer 1s** (Aptos, Sui) | High (might build their own) | PCP integrates with ALL chains — 0x0 becomes the neutral backbone |

**Strategic insight:** PCP makes 0x0 **chain-agnostic** — the neutral identity layer for all AI dApps, regardless of underlying blockchain.

---

## Part 4: Go-to-Market Narrative

### The One-Liner

> **"The fast lane for AI to understand who you are."**

### The Three-Sentence Pitch

1. AI dApps need to understand who users are in real-time to deliver personalized experiences.
2. 0x0 provides the private fiber network; PCP provides the identity orchestration layer.
3. Together, they enable < 10ms personality resolution globally — the difference between "kind of sounds like you" and "this is exactly you."

### The Narrative Arc

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  CHAPTER 1: THE PROBLEM                                                      │
│                                                                              │
│  "You ask ChatGPT to write like you, and it kind of gets it right.          │
│   But ask it to write like you after you just shipped a feature,            │
│   and it has no idea. Why? Because there's no standard way for AI           │
│   to access your real-time identity data."                                   │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  CHAPTER 2: THE SOLUTION                                                     │
│                                                                              │
│  "PCP Protocol gives every human a resolvable address (pcp://entity/<id>)   │
│   with fine-grained consent, real-time freshness, and global federation.     │
│   But for AI dApps, 50ms latency is too slow. They need < 10ms."            │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  CHAPTER 3: THE INFRASTRUCTURE                                               │
│                                                                              │
│  "Enter Double Zero (0x0) — the private fiber network that powers           │
│   blockchain validators at internet scale. Now powering PCP Orchestrator    │
│   nodes in 25 cities globally. Real-time identity for AI dApps."            │
│                                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  CHAPTER 4: THE VISION                                                       │
│                                                                              │
│  "Every AI system — from Claude to custom agents — queries pcp://            │
│   addresses the way browsers query https:// addresses.                       │
│   0x0 provides the fast lane. PCP provides the map.                         │
│   Welcome to the personalized internet."                                     │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Target Audiences

| Audience | Message |
|----------|----------|
| **AI dApp Developers** | "Stop building custom auth. Use pcp:// addresses. Deploy on 0x0 for < 10ms latency." |
| **VCs / Investors** | "0x0 is the fiber network for AI dApps. PCP is the identity layer. Together: the infrastructure stack for personalized AI." |
| **Validators / Contributors** | "Earn 2Z for bandwidth + query fees from AI apps. Higher-margin traffic than block propagation." |
| **Enterprises** | "Deploy AI agents that understand your customers globally. 0x0 + PCP: infrastructure-grade compliance, latency, and scale." |

---

## Part 5: Partnership Roadmap

### Phase 1: Proof of Concept (Q2 2026)

**Objective:** Deploy PCP Orchestrator on single 0x0 DZD

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  MILESTONES                                                                  │
│                                                                              │
│  Week 1-2: Integration                                                       │
│  [ ] 0x0 Agent integration with PCP Orchestrator                            │
│  [ ] Inner Ring network configuration                                       │
│  [ ] FPGA signature verification (proof of concept)                         │
│                                                                              │
│  Week 3-4: Deployment                                                        │
│  [ ] Deploy PCP Orchestrator to NY DZX hub                                  │
│  [ ] Configure pcp:// Resolver with 0x0 routing                             │
│  [ ] Enable multi-cast event propagation                                    │
│                                                                              │
│  Week 5-6: Testing                                                           │
│  [ ] Load testing: 1000 req/s sustained                                     │
│  [ ] Latency validation: < 20ms intra-region                                │
│  [ ] Failover testing: Public internet fallback                             │
│                                                                              │
│  Week 7-8: Demo                                                              │
│  [ ] AI dApp demo: Real-time personality injection                          │
│  [ ] Metrics: Latency, throughput, FPGA utilization                         │
│  [ ] Joint blog post: "PCP + 0x0: Real-time AI Identity"                   │
│                                                                              │
│  SUCCESS METRICS:                                                            │
│  • < 20ms latency for intra-region queries                                  │
│  • 1000 req/s sustained throughput                                          │
│  • 99.5% availability                                                       │
│  • One AI dApp demo live on 0x0 network                                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Phase 2: Multi-Region (Q3 2026)

**Objective:** Deploy PCP Orchestrator on 3+ DZX hubs with federation

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  MILESTONES                                                                  │
│                                                                              │
│  Month 1: Expansion                                                          │
│  [ ] Deploy to NY, LDN, SGP DZX hubs                                        │
│  [ ] Configure Inner Ring inter-DZX connectivity                            │
│  [ ] Enable cross-region federation                                          │
│                                                                              │
│  Month 2: Features                                                           │
│  [ ] Freshness Monitor (event-driven re-extraction)                         │
│  [ ] Federation Manager (cross-node claim merge)                            │
│  [ ] Conflict Resolver (contradiction arbitration)                          │
│                                                                              │
│  Month 3: Scale                                                              │
│  [ ] Load testing: 100,000 req/s                                             │
│  [ ] Global latency targets: < 50ms (p95)                                   │
│  [ ] DDoS testing: FPGA-level filtering validation                          │
│                                                                              │
│  SUCCESS METRICS:                                                            │
│  • < 50ms latency global (p95)                                              │
│  • 100,000 req/s sustained throughput                                       │
│  • 99.9% availability                                                       │
│  • 3+ AI dApps live on 0x0 network                                         │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Phase 3: FPGA Integration (Q4 2026)

**Objective:** Offload cryptographic operations to 0x0 FPGAs

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  MILESTONES                                                                  │
│                                                                              │
│  Month 1-2: Hardware Integration                                             │
│  [ ] Ed25519 signature verification on FPGA                                 │
│  [ ] AES-256 decryption on FPGA                                             │
│  [ ] Post-quantum wrapper (Kyber) on FPGA                                   │
│                                                                              │
│  Month 3: Optimization                                                       │
│  [ ] Batch verification: 10,000 signatures/second                          │
│  [ ] Real-time claim verification at line rate                              │
│  [ ] Power consumption vs CPU benchmarking                                  │
│                                                                              │
│  SUCCESS METRICS:                                                            │
│  • 10M+ queries per day                                                     │
│  • < 5ms latency (p50)                                                      │
│  • < 1μs signature verification                                             │
│  • 50x speedup over CPU                                                     │
│  • 10x power reduction vs CPU                                               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Partnership Announcement: The Reveal

**Timing:** Coincide with Phase 1 completion (Q2 2026)

**Channels:**
- Joint blog post on 0x0 + PCP blogs
- Twitter/X thread by Austin Federa + PCP founder
- Demo at major conference (e.g., EthCC, DevCon, or AI conference)
- Technical whitepaper: "Real-Time AI Identity on 0x0 Network"

**Headline:** > **"PCP + 0x0: The Fast Lane for AI to Understand Who You Are"**

**Key Visual:**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│    BEFORE 0x0 + PCP                    AFTER 0x0 + PCP                       │
│                                                                              │
│    ┌──────────────┐                    ┌──────────────┐                     │
│    │   AI App     │                    │   AI App     │                     │
│    └──────┬───────┘                    └──────┬───────┘                     │
│           │                                  │                             │
│           │ pcp:// query                     │ pcp:// query                 │
│           │                                  │                             │
│           ▼                                  ▼ (0x0 Inner Ring)            │
│    ┌──────────────┐                    ┌──────────────┐                     │
│    │ Orchestrator │                    │ Orchestrator │                     │
│    └──────┬───────┘                    └──────┬───────┘                     │
│           │                                  │                             │
│           │ 50-200ms                         │ < 10ms                       │
│           │ Public internet                  │ Private fiber                │
│           │                                  │                             │
│           ▼                                  ▼                             │
│    ┌──────────────┐                    ┌──────────────┐                     │
│    │   LLM        │                    │   LLM        │                     │
│    │ "Kind of     │                    │ "Exactly     │                     │
│    │  sounds like │                    │  you"        │                     │
│    │  you"        │                    │              │                     │
│    └──────────────┘                    └──────────────┘                     │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Part 6: Open Questions & Mitigation

### Question 1: Does 0x0 want PCP?

**Risk:** 0x0 focused on validators; PCP is a distraction

**Mitigation:**
- Position PCP as **validator use case** — AI dApps are the new validators
- Start with **technical partnership** before commercial commitment
- Demonstrate **incremental value** without requiring 0x0 resources

**Proof points:**
- AI dApp market > $100B by 2027 (triple validator market)
- 0x0's investors (Multicoin, Dragonfly) invest in AI/infrastructure
- Austin Federa's background: Solana → network effects → expandable use cases

### Question 2: Can PCP afford 0x0?

**Risk:** Bandwidth costs, 2Z token economics don't align

**Mitigation:**
- **Hybrid deployment:** 0x0 for hot path (real-time queries), public for cold (batch extraction)
- **Token economics:** AI dApps pay in fiat/stablecoin; PCP Orchestrator nodes stake 2Z
- ** phased rollout:** Start with single region, expand based on demand

**Economic model:**

| Cost | Current (Public) | With 0x0 | ROI |
|------|------------------|----------|-----|
| **Bandwidth (per GB)** | $0.01 | $0.005 (staker discount) | 2x cheaper |
| **Latency (p95)** | 50-200ms | < 50ms | 4-10x faster |
| **DDoS protection** | Cloudflare ($500/mo) | Included (FPGA) | $500/mo savings |
| **Compute (signature verify)** | CPU (server cost) | FPGA (amortized) | 50x faster |

### Question 3: What if 0x0 builds their own identity layer?

**Risk:** 0x0 competes instead of partners

**Mitigation:**
- **First-mover advantage:** PCP has 2-year head start on protocol, adapters, SDK
- **Neutrality:** PCP is chain-agnostic; 0x0 would favor Solana
- **Complexity:** Identity orchestration is outside 0x0's core competency (network infrastructure)

**Strategic positioning:**
- "0x0 is the **neutral** network layer; PCP is the **neutral** identity layer"
- "0x0 doesn't build applications; PCP is not a network"
- Complementary, not competitive

### Question 4: What if Solana builds identity into the L1?

**Risk:** Solana Accounts Abstraction or similar makes PCP obsolete

**Mitigation:**
- **Cross-chain:** PCP works on Solana AND Ethereum AND Aptos AND off-chain
- **Portability:** PCP is user-owned, not chain-locked
- **Richness:** PCP includes personality, behavior, preferences — not just keys

**Analogy:**
- Solana identity = "Your address owns this NFT"
- PCP identity = "This is how you write, think, communicate"
- Different layers of identity

---

## Conclusion

### The Strategic Narrative

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│   0x0: "We built the private highway for blockchain"                        │
│   PCP: "We built the address system for human identity"                     │
│   AI dApps: "We need both to deliver real-time personalization"             │
│                                                                              │
│   → Together: "The fast lane for AI to understand who you are"              │
│                                                                              │
│   Not just validators. Not just infrastructure.                             │
│   The missing layer that makes AI personalization work at internet scale.    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Next Steps

1. **Internal alignment** (Week 1)
   - [ ] Review with PCP team
   - [ ] Identify 0x0 contacts (Austin Federa, Multicoin, Dragonfly)
   - [ ] Draft technical integration brief

2. **Outreach** (Week 2-4)
   - [ ] Warm intro to 0x0 team via mutual investors
   - [ ] Present Phase 1 proof-of-concept plan
   - [ ] Propose joint technical exploration (no commitment)

3. **Execution** (Q2 2026)
   - [ ] Deploy PCP Orchestrator to single 0x0 DZD
   - [ ] Validate latency, throughput, FPGA benefits
   - [ ] Joint announcement at major conference

---

## Appendix: Key Contacts

### 0x0 Team
- **Austin Federa** — Co-founder (ex-Solana Foundation)
- **Multicoin Capital** — Lead investor
- **Dragonfly Capital** — Lead investor
- **Jump Crypto** — Investor, validator relationships

### PCP Team
- **[Founder]** — CEO, PCP Protocol
- **[Technical Lead]** — Orchestrator architecture
- **[Product Lead]** — AI dApp integrations

### Mutual Connections
- **[VC Firm]** — Investor in both (verify)
- **[Solana Ecosystem]** — Shared contacts via validator relationships
- **[AI Founders]** — Potential 0x0 + PCP customers

---

**Document Status:** Ready for internal review
**Next Action:** Schedule 0x0 outreach via investor warm intro
**Timeline:** Phase 1 target — Q2 2026

---

_Prepared by Antigravity — Senior Partner Engineer, PCP Strategic Development_
_Session: 0x0 Strategic Positioning — 2026-02-21_
