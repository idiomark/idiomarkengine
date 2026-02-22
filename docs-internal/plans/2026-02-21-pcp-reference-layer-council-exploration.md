# PCP Reference Layer & Crystals Council - Design Exploration

**Date:** 2026-02-21
**Session Type:** Conceptual Exploration
**Status:** Strategic Vision (Not Implementation)

---

## Executive Summary

This document captures a deep exploration into PCP's positioning and the Crystals economy as a test experiment for a new digital infrastructure layer.

**Core Insight:** PCP is not just an identity protocol—it's a **reference layer** for entity metadata, a universal substrate that enables trustless claim verification across Web2, Web3, and AGI systems.

---

## 1. PCP as Reference Layer ("The Water Glue")

### What It Is

PCP sits above identity and provides a universal way to reference entity properties/claims across systems:

```
Entity → Claims → Verification → Reference Layer → Any System Can Query
```

**Not identity.** Not credentials alone. The **substrate** that makes entity-to-entity communication possible at all.

### The Problem It Solves

| What's Happening | Missing Piece |
|------------------|---------------|
| AI agents everywhere (OpenAI, Anthropic, custom) | No standard way for Agent A to say "I'm capable of X" |
| Platform silos (Twitter, GitHub, Stripe) | No cross-platform way to reference entity metadata |
| Web3 focused on wallet identity | Missed "what can you do / what's true about you" |

---

## 2. Derivation Governance

### What Is Derivation?

Derivation = taking existing verified claims and logically deriving NEW claims without re-verification.

**Examples:**
- `Email @google.com` + `GitHub contributor to google/*` → `Works at Google`
- `Driver's license` + `Age ≥ 25` → `Can rent a car without fee`
- `Twitter verified` + `10k followers` + `Active 2+ years` → `Established creator`

### The Governance Question

**Who controls "if X then Y" logic?**

| Model | Approach | Trade-off |
|-------|----------|-----------|
| Protocol-level | Core PCP defines derivation | ✓ Consistent, ✗ Centralized, ✗ Can't evolve fast |
| Issuer-defined | Each claim issuer defines usage | ✓ Flexible, ✗ Fragmented, ✗ Lock-in |
| **Open marketplace** | Anyone publishes derivation "recipes," ecosystem decides | ✓ Emergent, ✗ Conflict resolution? |

### The Crystals Connection

Crystals holders vote on which derivation recipes are trustworthy. Validated derivations become protocol standards.

---

## 3. Crystals as Test Experiment

### The Canonical Deployment

```
PCP Protocol = New infrastructure layer for the digital world
                    ↓
Crystals Economy = Test experiment of what that world looks like
                    ↓
If this works at micro scale → Proof it can work at macro scale
```

**This isn't a side project.** It's a prototype for the post-silo world.

### What We're Testing

| What We're Testing | Why It Matters |
|---------------------|----------------|
| Portable identity | Do people care about owning their digital self? |
| Verifiable claims | Will people trust claims NOT verified by Meta/Google? |
| Community governance | Can a self-organizing community make decisions without a CEO? |
| New economics | Will people fund experiences they believe in? |
| Cross-system interoperability | Can GitHub + Twitter + email = unified identity? |

---

## 4. Community Funding Model

### The Model

```
Community members pool funds
          ↓
    Treasury (multi-sig/Foundation)
          ↓
  Community votes on experiences
          ↓
   Paris trips, events, etc.
```

**Not protocol fees.** Not enterprise revenue. Community self-funding.

### Incentive Alignment

| Motivation | Mechanism |
|------------|-----------|
| Philanthropy | "Support the mission" |
| Self-interest | "Funding my future experiences" |
| Status | "Recognition in community" |
| Governance power | "Crystal holders decide" |

---

## 5. Foundation & Transition

### The Problem

"**I will earmark funds**" = founder dependency. What happens when the leader steps away?

### The Solution

**Mission-locked foundation:**

```
PCP Revenue → Foundation (Mission-Locked) → Crystal Experiences
```

**Key characteristics:**
- Legal entity with enforceable mission language
- Proceeds from PCP MUST fund crystal experiences
- Perpetual obligation (survives founder)
- Enforcement mechanism (someone can sue if mission violated)

### Entity Options

| Type | Example | Pros | Cons |
|------|---------|------|------|
| US 501(c)(3) | Mozilla Foundation | Tax deductible, well-understood | Strict rules, can't benefit individuals directly |
| Swiss Foundation | Ethereum Foundation | Flexible, global precedent | Expensive, less transparent |
| For-profit with bylaws | Patagonia | Can do anything | No tax benefits |

---

## 6. Lifetime Contribution Recognition

### The Problem

```
Alice: Earned 1,000 crystals, spent them all on Paris trips
Bob: Earned 100 crystals, hoarded them all

Current system: Bob has 100, Alice has 0
Reality: Alice contributed 10x more
```

**Alice should be recognized.**

### Two Metrics

| Metric | What It Tracks | Purpose |
|--------|----------------|---------|
| Crystal Balance | What you have NOW | Medium of exchange, governance voting power |
| Contribution Score | Everything you've EVER done | Recognition, status, access, permanent memory |

---

## 7. Hybrid Architecture

### The Design

```
┌─────────────────────────────────────────────────────────┐
│                    OFF-CHAIN (Rich Memory)              │
├─────────────────────────────────────────────────────────┤
│ • Every contribution event                              │
│ • Code commits, votes, donations, event attendance      │
│ • Comments, reviews, feedback                            │
│ • Timestamped, queryable, filterable                     │
│ • Stored in database (cheap, fast, flexible)            │
└─────────────────────────────────────────────────────────┘
                         │
                         │ Hash proofs
                         ↓
┌─────────────────────────────────────────────────────────┐
│                    ON-CHAIN (Permanent Proof)           │
├─────────────────────────────────────────────────────────┤
│ • "Entity contributed >= 1,000 crystals lifetime"       │
│ • "Early adopter (joined before date X)"                │
│ • "Governance participant (voted in Y proposals)"       │
│ • "Tier: Gold/Silver/Bronze"                            │
│ • Immutable, verifiable, public                          │
└─────────────────────────────────────────────────────────┘
```

### What Goes Where

| Data Type | Where | Why |
|-----------|-------|-----|
| Lifetime contribution total | On-chain | Proof, can't be faked |
| Tier status | On-chain | Verifiable, portable |
| Early adopter badge | On-chain | Permanent recognition |
| Event attendance log | Off-chain | Too detailed, private |
| Code commits, comments | Off-chain | Too much data |
| Governance votes | On-chain (count) + Off-chain (detail) | Proof + history |

---

## 8. Key Risks & Open Questions

| Risk | Consideration |
|------|----------------|
| **Benevolent dependency** | Foundation structure needed to survive founder |
| **Regulatory risk** | Crystals + governance + experiences = security? |
| **Scalability** | Can community funding scale to 10k users? |
| **Governance capture** | Early adopters accumulate power, newcomers excluded |
| **External trust** | Why would banks trust community-voted derivations? |
| **Competing standards** | Meta/X will build their own. Why use PCP's? |
| **Chicken-egg** | No one uses PCP → no crystal value → no contributors |

---

## 9. Success Metrics

If the Crystals experiment is successful, we should see:

| Metric | Signal |
|--------|--------|
| **Active contributors** | People contributing without direct payment |
| **Derivation usage** | Community validating derivation recipes |
| **Cross-platform identity** | Real people using PCP to unify GitHub + Twitter + email |
| **Self-funding** | Community treasury sustains experiences without founder |
| **External adoption** | Organizations outside core community using PCP derivations |

---

## 10. Next Steps

This remains a **strategic vision** document. Before implementation:

1. **Validate the thesis** - Does anyone actually want cross-platform entity reference?
2. **Define the minimal crystals economy** - What's the smallest version that tests the hypothesis?
3. **Legal structure** - What entity type makes sense for the foundation?
4. **Regulatory review** - What are the implications of crystal tokens?

---

## Appendix: Framing Language

### Positioning PCP

When communicating PCP's value, use multiple frames:

| Frame | Story | Target Audience |
|-------|-------|-----------------|
| **Public good** | Infrastructure for the AI age | Idealists, builders |
| **Anti-capture** | Identity not owned by Meta/X | Privacy advocates |
| **Community-owned** | Builders should own what they build | Contributors, creators |
| **Adventure** | Build the future, join the experiences | Experience seekers |

**All frames are needed.** Different people are motivated by different stories.

---

*End of Exploration Session*
*Generated via Design Partner brainstorming process*
