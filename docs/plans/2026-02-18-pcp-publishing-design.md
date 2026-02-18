# PCP Protocol: Publishing & GitHub Specs Design

**Date:** 2026-02-18
**Status:** Approved
**Approach:** Parallel Dual-Track (Option C)

---

## Executive Summary

**Strategy:** Parallel execution of GitHub specs (PCIPs) AND academic publishing to achieve all four goals:
1. Academic credibility
2. Developer adoption
3. Enterprise/investment readiness
4. Meaningful impact (user-owned digital identity)

**Tagline:** *"PCP: The gold standard for digital personality"*

**Core Insight:** PCP doesn't create a new identity. It captures the one that already exists - unifying fragmented digital selves into a user-owned format.

---

## Section 1: GitHub Specs Repository (PCIPs)

### Naming & Structure

**Name:** PCIP = PCP Implementation Proposal

**Repository:** `github.com/pcp-protocol/specs`

```
specs/
├── README.md              # Index + how to contribute
├── PCIP-0.md              # Process document (how PCIPs work)
├── PCIP-1.md              # Core protocol specification
├── PCIP-2.md              # File format (.pcp files)
├── PCIP-3.md              # Security model
├── PCIP-100.md            # Extensions framework
├── template.md            # New proposal template
└── implementations/       # Reference impl links
```

### Numbering Convention

| Range | Category | Purpose |
|-------|----------|---------|
| 0-9 | Meta/Process | How PCIPs work |
| 1-99 | Core Protocol | File format, extraction, security |
| 100-199 | Extensions | PCPD, PCPG, PCPF |
| 200-299 | Network/Transport | Sync, distribution |
| 300+ | Experimental | New ideas |

### PCP-Specific Categories

| Range | Category | Purpose |
|-------|----------|---------|
| **400-499** | Personality Model | Voice, patterns, domains, values, knowledge |
| **500-599** | AI Integration | LLM inference, prompt templates, model compatibility |
| **600-699** | Domain Extensions | PCPD (dev), PCPG (gaming), PCPF (fun) |
| **700-799** | Authenticity | Verification, attestation, trust signals |

### PCIP Types

```
Types:
├── Core        # Protocol fundamentals
├── Profile     # Personality model changes
├── Adapter     # Platform extraction (Twitter, GitHub, Reddit)
├── Integration # AI/LLM integrations
├── Domain      # PCPD, PCPG, PCPF extensions
└── Meta        # Process changes
```

### Status Flow

`Draft → Review → Last Call → Final → Superseded`

### Acceptance Criteria

1. Must be backwards-compatible
2. Must have 2+ implementations before "Final"
3. One spec = one feature
4. Must include "Personality Impact" section
5. Must link to reference implementation before Final

### Required Sections (Every PCIP)

1. Abstract (200 words max)
2. Motivation
3. Specification
4. **Personality Impact** (PCP-specific)
5. Backwards Compatibility
6. Reference Implementation
7. Security Considerations
8. Test Cases
9. Changelog

### Governance (Lightweight)

- **PCIP Editor:** Project lead (approves numbering, format)
- **Community Consensus:** 2+ implementations = acceptance signal
- **Dispute Resolution:** GitHub Discussions, 2-week timeout, editor decides

### Anti-Patterns (Document in PCIP-0)

- No "feature creep" - one spec = one feature
- No breaking changes without migration guide
- No specs without implementation evidence

---

## Section 2: Academic Publishing Pipeline

### Whitepaper Structure

```
1. Abstract (150-200 words)
2. Introduction & Motivation
3. Problem Statement
4. Related Work (Nostr, ActivityPub, Matrix, Signal)
5. Protocol Design
   ├── Architecture Overview
   ├── Personality Model (voice, patterns, domains, values, knowledge)
   ├── File Format Specification
   └── Extraction Process
6. Security Analysis
   ├── Threat Model
   ├── Security Guarantees
   ├── Privacy Properties
   └── Comparison vs Alternatives
7. Implementation Considerations
8. Performance Evaluation
9. Future Work
10. References
```

**Target Length:** 12-15 pages (conference-ready)

### Publishing Sequence

| Step | Platform | Timeline | Requirements |
|------|----------|----------|--------------|
| 1 | **Website** | Week 1-2 | PDF + Markdown |
| 2 | **IACR ePrint** | Week 3-4 | PDF, crypto-focused |
| 3 | **arXiv** | Month 2 | LaTeX, endorsement needed |
| 4 | **Conference** | Month 3-6 | 12-15 pages, formal review |

### arXiv Endorsement Strategy

**Honest, Defensible Outreach:**

> "I'm working on a specification for extracting and representing communication patterns in a portable, machine-readable format. The goal is user-owned identity data that can be used across AI systems. I have a preprint on IACR ePrint [link] and am looking to submit to arXiv. Would you be willing to endorse for cs.CR?"

**Key Principle:** Describe what it IS, not what it MEANS. Let the paper make the case.

### Conference Targets (In Order)

| Conference | Deadline | Why |
|------------|----------|-----|
| **USENIX Security** | Rolling | Highest acceptance, fast review |
| **ACM CCS** | ~May | Top-tier, crypto-friendly |
| **IEEE S&P** | ~Sept | Most prestigious |
| **NDSS** | ~July | Good backup |

---

## Section 3: Timeline & Milestones

### Phase 1: Foundation (Weeks 1-4)

| Week | GitHub Specs | Academic |
|------|--------------|----------|
| **1** | Create `specs` repo, PCIP-0 draft | Draft whitepaper outline |
| **2** | PCIP-1 (core spec) draft | Write Introduction + Motivation |
| **3** | PCIP-2 (file format) draft | Write Protocol Design + Security |
| **4** | Review & finalize PCIPs 0-2 | Complete whitepaper v1 |

**Deliverables:**
- `github.com/pcp-protocol/specs` live
- PCIP-0, PCIP-1, PCIP-2 in "Draft" status
- Whitepaper v1 on website

### Phase 2: First Publications (Month 2)

| Week | GitHub Specs | Academic |
|------|--------------|----------|
| **5** | Reference impl starts | Internal review |
| **6** | PCIP-3 (security) draft | Submit to IACR ePrint |
| **7** | Community feedback | IACR published |
| **8** | Iterate on PCIPs | arXiv endorsement outreach |

**Deliverables:**
- IACR ePrint paper published
- 3+ arXiv endorsement requests sent
- PCIP-3 draft

### Phase 3: Credibility Building (Months 3-6)

| Month | GitHub Specs | Academic |
|-------|--------------|----------|
| **3** | 2+ independent impls start | arXiv submission |
| **4** | PCIPs 0-3 move to "Final" | Conference paper draft |
| **5** | First external PCIP proposal | Submit to conference |
| **6** | PCIP-100+ (extensions) begin | Conference response |

**Deliverables:**
- arXiv paper published
- 2+ independent implementations
- Conference submission

### Phase 4: Ecosystem Growth (Months 6-12)

| Focus | Goals |
|-------|-------|
| **Adoption** | 500+ GitHub stars, 3+ implementations |
| **Academic** | Conference acceptance, citations |
| **Enterprise** | 2+ partnership conversations |
| **Standards** | Evaluate IETF/W3C if traction warrants |

---

## Section 4: Success Metrics & Review Process

### Success Metrics (12-Month Targets)

| Category | Metric | Target |
|----------|--------|--------|
| **GitHub** | Stars | 2,000+ |
| **GitHub** | Active contributors | 20+ |
| **GitHub** | Independent implementations | 3+ |
| **GitHub** | PCIPs published | 10+ |
| **Academic** | IACR paper | Published |
| **Academic** | arXiv paper | Published |
| **Academic** | Conference submission | 1+ |
| **Academic** | Citations | 10+ |
| **Enterprise** | Partnership inquiries | 2+ |
| **Community** | Discord members | 500+ |

### Review Process

**Weekly:**
- PCIP status review
- Academic outreach follow-ups

**Monthly:**
- Metrics check against targets
- Community feedback synthesis
- Whitepaper revision if needed

**Quarterly:**
- Strategy review
- Conference deadline check
- Partnership pipeline review

### Go/No-Go Checkpoints

| Checkpoint | Criteria | Decision |
|------------|----------|----------|
| **Week 4** | PCIPs 0-2 drafted, whitepaper v1 done | Continue to Phase 2 |
| **Month 2** | IACR published, 1+ endorsement request | Continue to Phase 3 |
| **Month 4** | arXiv published, 1+ impl started | Continue to Phase 4 |
| **Month 6** | Conference submitted, 2+ impls | Full ecosystem push |

---

## Cross-Reference Strategy

PCIPs and academic papers should **cite each other**:
- Whitepaper references PCIP-1 for "formal specification"
- PCIP-1 references whitepaper for "theoretical background"
- Creates academic legitimacy + practical implementation link

## Versioning Strategy

```
PCP Protocol v1.0 = All PCIPs 1-99 marked "Final"
PCP Protocol v1.1 = New PCIPs added, none breaking
PCP Protocol v2.0 = At least one "Superseded" core PCIP
```

---

## Related Documents

- [Core Positioning & Messaging](../research/2026-02-18-pcp-positioning-core.md)
- [Competitive Platform Research](../research/2026-02-17-competitive-platform-research.md)
- [Original Publishing Strategy](./2026-02-17-pcp-publishing-strategy.md)

---

## Changelog

- **2026-02-18**: Design approved, ready for implementation planning
