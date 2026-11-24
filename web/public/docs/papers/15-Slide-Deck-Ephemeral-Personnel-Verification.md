# Ephemeral Personnel Verification
## Zero-Knowledge Identity for Defense

**15-Slide Presentation Deck**

---

## Slide 1: Title

# Ephemeral Personnel Verification
## Zero-Knowledge Identity for the Modern Battlefield

**Idiomark (Personal Context Protocol)**

Data that doesn't exist can't be leaked.

---

## Slide 2: The Problem

# When We Withdraw, What Do We Leave Behind?

### Afghanistan, August 2021

| System Captured | What It Contained |
|-----------------|-------------------|
| **HIIDE Scanners** | 10+ years of biometric collection |
| **ABIS Database** | Automated Biometric Identification System |
| **APPS Database** | 300,000+ Afghan personnel records |

**The Result:** 47+ confirmed targeted killings of former allies.

---

## Slide 3: The Architecture Problem

# Every Verification System Has the Same Flaw

```
┌─────────────────────────────────────────────────────────────┐
│                   Current Architecture                      │
├─────────────────────────────────────────────────────────────┤
│  Query ──→ Central Database ──→ Result ──→ Persistent Log   │
│                                                              │
│  Problems:                                                  │
│  • Single point of failure                                  │
│  • Data persists forever                                    │
│  • Query logs reveal intent                                 │
│  • If breached: total exposure                              │
└─────────────────────────────────────────────────────────────┘
```

**The fundamental failure:** We build databases that outlive their operational purpose.

---

## Slide 4: The Contractor Nightmare

# Contractors Hold Data They Don't Want

| Requirement | What It Costs |
|-------------|---------------|
| **NIST 800-171** | 110 security controls |
| **DFARS 7012** | Flowed to all subcontractors |
| **CMMC 2.0** | Third-party certification |
| **72-Hour Patches** | CVSS≥9.0 in 3 days |
| **EDR Everywhere** | On every endpoint |
| **1-Year Logs** | Centralized retention |

**Recent breaches:** AMTEC (Raytheon/Thales/SpaceX), MAG Aerospace ($1.4B revenue)

**The paradox:** Verify clearances without holding the data that makes you a target.

---

## Slide 5: Enter Idiomark

# Ephemeral, User-Controlled Identity

## Three Core Principles:

1. **Data Minimization by Default**
   Collect only what's needed. Delete immediately after use.

2. **User Sovereignty**
   Personnel hold their own credentials.

3. **Cryptographic Verification, Not Database Queries**
   Zero-knowledge proofs replace database lookups.

---

## Slide 6: How It Works

# Verification Without Storage

```
┌──────────────┐        ┌──────────────┐        ┌──────────────┐
│   DoD CA     │        │  Personnel   │        │   Verifier   │
│              │        │   Wallet     │        │              │
│  Issues VC   │───────▶│  Stores VC   │───────▶│  Verifies    │
│  (one-time)  │        │  (user-held) │  ZKP   │  (locally)   │
└──────────────┘        └──────────────┘        └──────────────┘

1. DoD CA issues Verifiable Credential to personnel
2. Personnel stores in secure wallet (user-held)
3. Personnel generates zero-knowledge proof
4. Verifier checks proof locally (no database)
5. Result: ✅ Valid OR ❌ Invalid
6. Nothing stored, no CUI created
```

---

## Slide 7: The Comparison

# Traditional vs. Idiomark

| Aspect | Traditional | Idiomark |
|--------|-------------|-----|
| **Data Storage** | Centralized database | User-held wallet |
| **Verification** | Database query | ZK proof verification |
| **Logs** | Query records persisted | No correlation possible |
| **Breach Impact** | All personnel exposed | Nothing to steal |
| **CUI Compliance** | Full burden | Eliminated |
| **OPSEC** | Queries reveal intent | No query = no log |

---

## Slide 8: This Is Not Research

# Production-Hardened Cryptography

| Technology | Where It's Deployed | Scale |
|------------|---------------------|-------|
| **Privacy Pass** | Cloudflare | Millions of websites |
| **Meta ACS** | WhatsApp | 100,000+ req/sec |
| **Apple PAT** | iOS 16+ | Every iPhone |
| **QuarkID** | Argentina | National ID |
| **IDunion** | Germany | National ecosystem |
| **Bhutan ID** | Bhutan | Country-wide |

**IETF and W3C standards. Open-source implementations.**

---

## Slide 9: The DARPA Precedent

# Electronics That Self-Destruct

### DARPA VAPR Program (Vanishing Programmable Resources)

> *"Electronics that only exist when needed — preventing enemies from recovering or reverse-engineering military technology."*

- **$3.45M** program funding
- Self-destructing chips in **10 seconds**
- PARC/Xerox demonstrated working prototypes

**Idiomark is VAPR for data.**

We're applying the same principle to personnel identity.

---

## Slide 10: Zero Trust Completed

# The Missing Pillar

### DoD Zero Trust Strategy (2022) — 7 Pillars

| Pillar | Current Implementation | Idiomark Enhancement |
|--------|------------------------|-----------------|
| User | MFA, CAC/PIV | ZK proofs replace physical tokens |
| Device | EDR, certificates | Self-sovereign device identity |
| Network | Thunderdome ($1.86B) | Unlinkable verification |
| Applications | Per-app auth | VC-based access control |
| **Data** | Classification, encryption | **Ephemeral data** |
| Visibility | Logging, monitoring | Minimal logging |
| Automation | SOAR | Automated proof verification |

---

## Slide 11: Use Cases

# Where Idiomark Changes Everything

### 1. Contractor Access Control
Verify clearances without holding CUI. No NIST 800-171 burden for personnel data.

### 2. Squad Coordination
Share location peer-to-peer. No central database. Data expires after mission.

### 3. After-Action Verification
Verify participation without creating permanent surveillance records.

### 4. Personnel Recovery
Prove military affiliation without revealing full identity if captured.

---

## Slide 12: Implementation Roadmap

# 3 Phases to Production

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| **Prototype** | 3-6 months | End-to-end demo with mock data |
| **Pilot** | 6-12 months | 100-500 personnel, real DISS/DEERS integration |
| **Production** | 12-24 months | Multi-site, 10,000+ personnel, contractor integrations |

### Acquisition Pathways:
- **DIU CSO** — 30-day response, OTA authority
- **AFWERX Phase I** — $250K, 6-month prototype
- **AFWERX STRATFI** — Up to $60M for production

---

## Slide 13: The Ask

# What We're Proposing

**Prototype Funding: $250K**

Build in 6 months:
1. ✅ VC Issuance System (DoD CA)
2. ✅ Personnel Wallet (secure storage, ZK proofs)
3. ✅ Verifier System (local verification, no database)
4. ✅ Consent Engine (per-claim policies)
5. ✅ End-to-end Demo

**Success Criteria:**
Personnel can prove clearance without revealing identity, without creating persistent records, and without creating CUI liability.

---

## Slide 14: Why Now?

# Three Converging Factors

| Factor | Timeline | Relevance |
|--------|----------|-----------|
| **DoD Zero Trust** | Nov 2022, 2027 target | $1.86B Thunderdome |
| **Executive Order 14117** | Feb 2024 | Restricts bulk data access |
| **CMMC 2.0 Enforcement** | 2025-2026 | Contractors need relief |
| **Afghanistan Lessons** | 2021-2024 | OPSEC failures analyzed |
| **SSI Production Maturity** | 2021-2024 | National IDs proven |

**DoD is spending billions on Zero Trust. Idiomark completes the strategy.**

---

## Slide 15: The Closer

# Data That Doesn't Exist Can't Be Leaked

We've spent 20 years building databases that get people killed.

The Taliban got our biometric databases because we stored them.

**What if we could verify identities without storing anything?**

### Idiomark: Verification without custody.

---

## Speaker Notes

### Slide 1 (Title)
- Set the tone: Serious, operational, urgent
- Emphasize: This is not blockchain hype — it's cryptography solving a real DoD problem

### Slide 2 (The Problem)
- Pause after "47+ confirmed targeted killings"
- Let the reality sink in
- This is not hypothetical — people died because of persistent databases

### Slide 3 (Architecture Problem)
- Walk through the diagram slowly
- Emphasize: "Query logs reveal intent" — OPSEC violation most people miss

### Slide 4 (Contractor Nightmare)
- Ask: "Who in this room holds CUI?"
- "Imagine being breached and having to explain why you held data you didn't need"
- AMTEC and MAG are recent (2025) — this is happening NOW

### Slide 5 (Enter Idiomark)
- Three principles are the foundation
- Read each deliberately
- Emphasize: "Cryptographic verification, NOT database queries"

### Slide 6 (How It Works)
- Walk left to right
- Emphasize: "No database" — that's the key
- "Result is just ✅ or ❌ — nothing stored"

### Slide 7 (Comparison)
- Read down the table
- Each row is a differentiation from current systems
- End with: "No query = no log"

### Slide 8 (Not Research)
- This table is credibility
- Read each scale number
- "This is infrastructure, not research"

### Slide 9 (DARPA Precedent)
- "$3.45M" — credible program
- "10 seconds" — technically impressive
- "Idiomark is VAPR for data" — the memorable line

### Slide 10 (Zero Trust)
- Walk through the pillars
- Stop at "Data" row — that's our wedge
- "The ultimate data protection is data that doesn't exist"

### Slide 11 (Use Cases)
- Pick one to dive deep (usually contractor access for this audience)
- "Squad coordination" for tactical audiences
- "After-action" for leadership concerned about surveillance

### Slide 12 (Roadmap)
- Emphasize: "3-6 month prototype" — fast
- "DIU CSO" — fastest path
- "$60M STRATFI" — shows path to scale

### Slide 13 (The Ask)
- Be direct: "$250K for 6-month prototype"
- Read the 5 deliverables
- Success criteria is clear and measurable

### Slide 14 (Why Now)
- This table answers "Why not wait?"
- "DoD is spending billions" — budget exists
- "CMMC 2025-2026" — urgent pain

### Slide 15 (Closer)
- Slow delivery
- "We've spent 20 years..." — let it land
- "Verification without custody" — the tagline they'll remember

---

## Presentation Tips

### For DIU Audience:
- Emphasize commercial precedents (Meta, Cloudflare, Apple)
- Highlight OTA pathway — they can move fast
- Reference DoD Zero Trust Strategy explicitly

### For Contractor Audience:
- Lead with CUI compliance pain
- Use AMTEC/MAG as cautionary tales
- Emphasize ROI: "No CUI = no compliance burden"

### For Technical Audience:
- Dive into ZK cryptography on Slide 6
- Reference IETF RFC 9474 (Privacy Pass)
- Mention W3C VC 1.1 and DID Core 1.0

### For Leadership Audience:
- Stay high-level on Slides 2-5 (the problem)
- Spend time on Slide 12-13 (roadmap and ask)
- Close with Slide 15 (emotional hook)

---

## Visual Assets Recommended

### Slide 2: Map of Afghanistan
- Highlight HIIDE/ABIS locations
- Show data flow to Taliban

### Slide 3: Animated Database
- Show "Query → Database → Result → Log"
- Animate log growing over time
- Red "BREACH" overlay

### Slide 6: Animated Flow
- Signals moving left to right
- ZK proof as glowing particle
- Verifier returns ✅ or ❌

### Slide 8: Logo Cloud
- Cloudflare, Meta, Apple, Argentina flag, Germany flag
- Scale numbers in large text

---

## File Export

This markdown can be converted to:
- **PowerPoint** — Copy/paste each slide
- **Google Slides** — Import markdown
- **Keynote** — Copy/paste each slide
- **PDF** — Print to PDF from markdown viewer

Recommended: **Marp** (Markdown Presentation) for direct conversion:
```bash
npm install -g @marp-team/marp-cli
marp 15-Slide-Deck-Ephemeral-Personnel-Verification.md --pdf
```

---

**Document Version:** 1.0.0
**Date:** 2026-02-21
**Classification:** Unclassified
