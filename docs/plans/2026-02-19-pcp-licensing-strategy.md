# PCP Licensing Strategy

**Date:** 2026-02-19
**Status:** Approved
**Context:** Strategic planning session on open source vs. proprietary licensing

---

## Executive Summary

PCP will pursue an **infrastructure play** with MIT licensing across the board, protected by trademark ownership. The bet is on velocity and ubiquity, not legal barriers.

---

## Strategic Context

### Why Open?

The protocol space follows clear economics:

| Factor | Reality |
|--------|---------|
| **Network effects** | The winner is whoever achieves critical mass first |
| **Developer trust** | Proprietary formats get crushed by open alternatives |
| **AI adoption** | LLMs need open formats they can learn and generate |
| **Category definition** | To become THE standard, you can't gatekeep |

History: OAuth beat proprietary auth. JSON beat XML. Markdown keeps winning.

### Why Infrastructure Play?

Traditional open source playbook: Build visible developer community, conferences, GitHub stars.

**Our playbook:** Skip the developer celebrity. Build invisible infrastructure that every AI agent just *uses* because it's the standard.

| Traditional | PCP Vision |
|-------------|------------|
| DevRel team, conferences | Embedded in LLM tooling |
| Developer advocates | First-class citizen in agent frameworks |
| GitHub stars | Default format in AI products |
| Community PRs | Agents generating valid PCP automatically |

**Goal:** PCP is to personality what JSON is to data - nobody thinks about it, it's just there.

---

## Licensing Decision

### What We Considered

| Model | Pros | Cons |
|-------|------|------|
| **BSL (Business Source License)** | Protects commercial value, converts to open later | Signals "I'm worried about competition", invites well-funded clones |
| **MIT Protocol, BSL Implementation** | Spec open, implementation protected | Still signals vulnerability, friction for adopters |
| **Full MIT + Trademark** | Max adoption velocity, disarms competitors | No legal protection from clones |
| **Foundation route** | Community governance, credibility | Premature, slows velocity |

### The Problem with BSL

BSL signals "this is valuable enough to protect" - which invites well-funded players to just reimplement it MIT and crush us with distribution.

**MongoDB could do BSL because they already had momentum. We're pre-momentum.**

### Final Decision: MIT Everything

| Component | License | Rationale |
|-----------|---------|-----------|
| **PCP Spec** | MIT | Anyone can implement, AI can learn it, becomes default |
| **PCP SDK/CLI** | MIT | Remove friction, maximize adoption velocity |
| **Extraction Engine** | MIT | Bet on being the best implementation |
| **"PCP" Name** | Trademark | Control what's "official" |

---

## The Moat

If everything is MIT, what protects us?

### 1. First Mover Advantage
- We're building while competitors aren't
- Big companies don't copy infrastructure until it's already won
- Google didn't build JSON. Facebook didn't build OAuth. They adopt what's everywhere.

### 2. Brand / Trademark
- "PCP" = us
- Others can implement, but they're not "PCP"
- Official = trusted

### 3. Ubiquity
- If PCP is already embedded in key AI tools, reimplementing is pointless
- First to achieve critical mass wins

### 4. AI-Native Design
- Make PCP the format AI *wants* to generate
- Optimize for LLM comprehension and generation
- Competitive moat through design, not licensing

### 5. Best Implementation
- Even if code is MIT, we build the best version
- PCP Cloud = easiest path for 99% of users
- Official hosted service with premium features

---

## Revenue Model

| Revenue Stream | Description |
|----------------|-------------|
| **PCP Cloud (Hosted)** | Managed service, easiest path |
| **Premium Extraction** | Advanced platform adapters, higher fidelity |
| **Enterprise Features** | Analytics, compliance, SSO |
| **API Access** | Rate-limited free, pay for scale |

The money comes from being the **easiest, most reliable path**, not from restricting the code.

---

## Implementation Checklist

- [ ] Add MIT license headers to all packages
- [ ] Register "PCP" trademark (or at least document common law usage)
- [ ] Update README with clear licensing section
- [ ] Add CONTRIBUTING.md with trademark guidelines
- [ ] Create PCP Cloud terms of service
- [ ] Document "official" vs "community" implementations

---

## Risks & Acceptances

| Risk | Acceptance |
|------|------------|
| Someone clones the code | ✓ Accept. MIT allows this. |
| Well-funded competitor builds alternative | ✓ Accept. We win on velocity. |
| Someone offers hosted PCP | ✓ Accept. We'll be better. |
| No legal recourse for copycats | ✓ Accept. Trademark protects brand, not code. |

---

## What We're NOT Doing

- ❌ BSL or source-available licensing (signals weakness)
- ❌ Building traditional developer community (infrastructure play, not dev tools)
- ❌ Waiting for community validation (ship first, ubiquity wins)
- ❌ Legal protection as primary moat (execution is the moat)

---

## Summary

**The bet:** Velocity and ubiquity beat legal protection.

**The strategy:** MIT everything, own the trademark, build the best implementation, become the default before competitors notice.

**The goal:** PCP embedded in every AI tool, invisible but everywhere.

---

*"You're not going to legal your way to victory. You win by being everywhere first."*
