# PCP Protocol: Publishing & Positioning Strategy

**Date:** 2026-02-17
**Status:** Draft for Review
**Goal:** Establish PCP Protocol as a credible, adoptable decentralized communication standard

---

## Executive Summary

**Dual-track strategy:**
1. **Developer Track** (Nostr-style) → GitHub specs for immediate adoption
2. **Academic Track** (Signal-style) → Formal papers for credibility

**Timeline:** 12 months to full academic credibility + developer adoption

---

## Phase 1: Foundation (Weeks 1-4)

### Week 1-2: GitHub Specs Infrastructure

#### Action Items

| # | Task | Owner | Status |
|---|------|-------|--------|
| 1.1 | Create `pcp-protocol/specs` repository | | ⬜ |
| 1.2 | Create PCIP-0000: Meta document explaining the process | | ⬜ |
| 1.3 | Create PCIP-0001: Core protocol specification | | ⬜ |
| 1.4 | Set up GitHub Actions for spec validation | | ⬜ |
| 1.5 | Create `pcp-protocol/implementation` repo for reference impl | | ⬜ |

#### PCIP Structure (Copy Nostr's Model)

```
specs/
├── README.md           # Index of all PCIPs
├── PCIP-0.md           # Meta: How PCIPs work
├── PCIP-1.md           # Core protocol
├── PCIP-2.md           # (Future) Encryption
├── PCIP-3.md           # (Future) Identity
└── ...
```

#### PCIP Acceptance Criteria (Like Nostr)

1. Must be backwards-compatible
2. Must be implemented in 2+ clients before "Final" status
3. Should solve a real problem
4. Should have a single way of doing things

---

### Week 3-4: Whitepaper v1

#### Action Items

| # | Task | Owner | Status |
|---|------|-------|--------|
| 2.1 | Draft whitepaper in LaTeX format | | ⬜ |
| 2.2 | Include formal threat model | | ⬜ |
| 2.3 | Include comparison to Nostr/ActivityPub/Matrix | | ⬜ |
| 2.4 | Internal review & revision | | ⬜ |
| 2.5 | Publish to website as PDF | | ⬜ |

#### Whitepaper Structure

```
1. Abstract
2. Introduction & Motivation
3. Problem Statement
4. Protocol Design
   4.1 Architecture Overview
   4.2 Message Format
   4.3 Transport Layer
   4.4 Identity & Authentication
5. Security Analysis
   5.1 Threat Model
   5.2 Security Properties
   5.3 Comparison with Alternatives
6. Implementation Considerations
7. Future Work
8. References
```

---

## Phase 2: Academic Publishing (Months 2-4)

### Month 2: IACR ePrint Submission

#### Why IACR First?
- No endorsement required
- Fast turnaround (1-3 days)
- High credibility in crypto community
- Can revise/withdraw easily

#### Action Items

| # | Task | Owner | Status |
|---|------|-------|--------|
| 3.1 | Adapt whitepaper for crypto audience | | ⬜ |
| 3.2 | Add formal cryptographic definitions | | ⬜ |
| 3.3 | Submit to eprint.iacr.org | | ⬜ |
| 3.4 | Announce on social media / Discord | | ⬜ |

#### IACR Paper Focus

```
Emphasize:
- Cryptographic properties of PCP
- Security proofs (if available)
- Comparison to Signal/WireGuard cryptography
- Novel contributions to decentralized security

De-emphasize:
- UX considerations
- Implementation details
- Non-crypto features
```

---

### Month 3-4: arXiv Submission

#### Why arXiv?
- Broad CS audience (not just crypto)
- Google Scholar indexed
- Required for many conferences
- Citation tracking

#### Barrier: Endorsement Required

**Options to get endorsed:**

| Method | Difficulty | Time |
|--------|------------|------|
| University affiliation | Easy | Instant |
| Find endorser on Twitter/Discord | Medium | 1-2 weeks |
| Wait for auto-endorsement | Hard | Months |

**Action Items**

| # | Task | Owner | Status |
|---|------|-------|--------|
| 4.1 | Create arxiv.org account | | ⬜ |
| 4.2 | Identify potential endorsers in decentralized systems | | ⬜ |
| 4.3 | Reach out for endorsement | | ⬜ |
| 4.4 | Prepare LaTeX submission | | ⬜ |
| 4.5 | Submit to cs.CR (Cryptography) and cs.DC (Distributed) | | ⬜ |

#### Potential Endorsers to Contact

- Authors of papers citing Nostr, ActivityPub, Matrix
- Crypto researchers on Twitter
- Protocol Labs researchers
- Academic collaborators

---

## Phase 3: Conference Submission (Months 4-8)

### Target Conferences (Ranked)

| Conference | Deadline | Acceptance Rate | Prestige |
|------------|----------|-----------------|----------|
| **IEEE S&P (Oakland)** | Usually Sept | ~12% | ⭐⭐⭐⭐⭐ |
| **USENIX Security** | Rolling | ~15% | ⭐⭐⭐⭐⭐ |
| **ACM CCS** | Usually May | ~17% | ⭐⭐⭐⭐⭐ |
| **NDSS** | Usually July | ~19% | ⭐⭐⭐⭐ |
| **IEEE EuroS&P** | Usually Nov | ~25% | ⭐⭐⭐ |

### Backup Venues (If Rejected)

| Venue | Type | Timeline |
|-------|------|----------|
| **ACM P2P** | Workshop | Faster |
| **FC (Financial Crypto)** | Conference | Crypto-focused |
| **IEEE TrustCom** | Conference | Easier acceptance |
| **arXiv-only** | Preprint | Immediate |

#### Action Items

| # | Task | Owner | Status |
|---|------|-------|--------|
| 5.1 | Expand whitepaper to 12-15 pages | | ⬜ |
| 5.2 | Add experimental evaluation | | ⬜ |
| 5.3 | Get informal reviews from academics | | ⬜ |
| 5.4 | Submit to first-choice conference | | ⬜ |
| 5.5 | Prepare backup submission if rejected | | ⬜ |

---

## Phase 4: Standards Track (Months 6-12)

### When to Pursue Standards

**Prerequisites:**
- [ ] 3+ independent implementations exist
- [ ] Academic paper published/accepted
- [ ] Clear community interest
- [ ] Corporate/institutional users

### Standards Body Options

| Body | Best For | Timeline | Effort |
|------|----------|----------|--------|
| **IETF** | Network protocols | 2-3 years | High |
| **W3C** | Web standards | 1-2 years | Medium |
| **ISO** | International standards | 3-5 years | Very High |
| **De facto** | GitHub/community | Ongoing | Low |

### Recommendation

**Don't pursue formal standards yet.** Wait until:
1. Protocol is stable
2. Multiple implementations exist
3. Clear demand for interoperability

---

## Developer Adoption Track (Parallel)

### Ongoing Activities

| Activity | Frequency | Goal |
|----------|-----------|------|
| Publish PCIPs | As needed | Document new features |
| Update reference impl | Weekly | Show working code |
| Write tutorials | Monthly | Reduce barrier to entry |
| Engage on Discord/Twitter | Daily | Build community |
| Hackathons | Quarterly | Get builders |

### Developer Documentation Checklist

- [ ] Getting Started guide
- [ ] API reference
- [ ] Example applications
- [ ] Deployment guide
- [ ] Security best practices
- [ ] FAQ

---

## Success Metrics

### 6-Month Targets

| Metric | Target |
|--------|--------|
| GitHub stars | 500+ |
| PCIPs published | 5+ |
| Independent implementations | 3+ |
| IACR paper | Published |
| arXiv paper | Published |
| Conference submission | 1+ |

### 12-Month Targets

| Metric | Target |
|--------|--------|
| GitHub stars | 2,000+ |
| Active contributors | 20+ |
| Conference acceptance | 1+ |
| Media coverage | 3+ articles |
| Enterprise interest | 2+ inquiries |

---

## Budget & Resources

### Needed

| Item | Cost | Notes |
|------|------|-------|
| LaTeX editing | $0-500 | Overleaf free tier works |
| Conference registration | $500-1,500 | If accepted |
| Travel (if presenting) | $1,000-3,000 | Variable |
| Marketing | $0-2,000 | Optional |

### Optional Investments

| Item | Cost | Benefit |
|------|------|---------|
| Academic consultant | $5,000-15,000 | Faster paper quality |
| PR firm | $5,000-20,000 | Media coverage |
| Security audit | $20,000-100,000 | Credibility boost |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| arXiv endorsement fails | Use IACR + website; try again later |
| Conference rejection | Submit to backup venues; iterate |
| Low adoption | Focus on one killer use case |
| Security vulnerability | Publish fixes quickly; be transparent |
| Competitor emerges | Differentiate on unique properties |

---

## Next Actions (This Week)

### Immediate To-Do

1. [ ] Create `pcp-protocol/specs` GitHub repository
2. [ ] Draft PCIP-0 (Meta document)
3. [ ] Begin drafting PCIP-1 (Core spec)
4. [ ] Identify 5 potential arXiv endorsers
5. [ ] Set up LaTeX document for whitepaper

### Who to Contact

| Person/Org | Purpose | Contact Method |
|------------|---------|----------------|
| Protocol Labs | Collaboration | research@protocol.ai |
| IACR editors | Submission questions | editors@eprint.iacr.org |
| Academic contacts | Endorsement | Direct email/Twitter |

---

## Timeline Summary

```
WEEK 1-2    WEEK 3-4    MONTH 2     MONTH 3-4   MONTH 4-8   MONTH 6-12
   │           │           │           │           │           │
   ▼           ▼           ▼           ▼           ▼           ▼
┌─────┐    ┌─────┐    ┌─────┐    ┌─────┐    ┌─────┐    ┌─────┐
│GitHub│    │White│    │IACR │    │arXiv│    │Conf │    │Stand│
│Specs │    │paper│    │paper│    │paper│    │paper│    │ards?│
└─────┘    └─────┘    └─────┘    └─────┘    └─────┘    └─────┘
   │           │           │           │           │           │
   └───────────┴───────────┴───────────┴───────────┴───────────┘
                           │
                    Developer Track
                    (runs parallel)
```

---

## Questions to Decide

1. **Who will write the whitepaper?** (Internal vs. hire academic writer)
2. **Which conference deadline to target first?** (Check current dates)
3. **Do we have academic contacts for endorsement?**
4. **What's the "killer feature" to emphasize?**
5. **Budget for conferences/travel?**

---

## Appendix: Useful Links

- [arXiv Submission Guide](https://arxiv.org/help/submit)
- [arXiv Endorsement Help](https://arxiv.org/help/endorsement)
- [IACR ePrint Submit](https://eprint.iacr.org/submit)
- [Nostr NIPs Repository](https://github.com/nostr-protocol/nips)
- [IETF RFC Process](https://www.ietf.org/standards/rfcs/)
- [Overleaf LaTeX Templates](https://www.overleaf.com/latex/templates)
