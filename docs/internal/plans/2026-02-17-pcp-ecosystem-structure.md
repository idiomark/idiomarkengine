# PCP Ecosystem Structure Decision

**Date:** 2026-02-17
**Status:** Decided
**Decision Makers:** Project Lead

---

## Executive Summary

PCP-Fun becomes a **community project** (MIT license, stateless, fun-focused) while PCP Cloud remains **commercial** (stateful, accounts, sync). Both live in the same monorepo and share the core extraction infrastructure.

---

## The Three Pillars

```
┌─────────────────────────────────────────────────────────────────────┐
│                        PCP ECOSYSTEM                                │
│                                                                     │
│   ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐  │
│   │   PCP PROTOCOL  │   │    PCP FUN      │   │   PCP CLOUD     │  │
│   │   (Core v1)     │   │  (Community)    │   │  (Commercial)   │  │
│   ├─────────────────┤   ├─────────────────┤   ├─────────────────┤  │
│   │ • Serious       │   │ • Playful       │   │ • Practical     │  │
│   │ • Stable        │   │ • Stateless     │   │ • Accounts      │  │
│   │ • Specification │   │ • Viral         │   │ • Storage       │  │
│   │ • MIT License   │   │ • "Gray area"   │   │ • Subscription  │  │
│   │ • You steward   │   │ • You lead      │   │ • You own       │  │
│   └─────────────────┘   └─────────────────┘   └─────────────────┘  │
│           │                     │                      │           │
│           ▼                     ▼                      ▼           │
│      Developers            Users/Curious          Power Users      │
│      Building tools        Having fun             Want sync        │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Package Structure

### Core Layer (MIT, Shared)

| Package | Purpose | License |
|---------|---------|---------|
| `@idiomark/core` | Protocol engine, validation | MIT |
| `@idiomark/extraction-service` | Extraction orchestration | MIT |
| `@idiomark/adapters/*` | Platform adapters (GitHub, Twitter, etc.) | MIT |
| `@idiomark/sdk` | Client SDK | MIT |
| `@idiomark/cli` | Command-line tool | MIT |

### Fun Layer (MIT, Community)

| Package | Purpose | License |
|---------|---------|---------|
| `@idiomark/fun-api` | Fun API (extraction + fun layer) | MIT |
| `@idiomark/fun-web` | Fun frontend | MIT |

**Characteristics:**
- Stateless (no database, no accounts)
- Fun layer: roasts, facts, spiciness
- Public data extraction only
- Community contributions welcome
- Led by project lead until community matures

### Cloud Layer (Commercial)

| Package | Purpose | License |
|---------|---------|---------|
| `@idiomark/api` | Cloud API (accounts, storage) | Commercial |
| `@idiomark/browser-extension` | Extension for AI sites | Commercial |
| Future packages | Billing, enterprise features | Commercial |

**Characteristics:**
- Stateful (PostgreSQL, Redis)
- Self-sovereign identity (crypto keys)
- Profile sync across devices
- Subscription pricing ($9/mo Pro)
- Owned and operated by project lead

---

## The Fun-Cloud Bridge

### Self-Sovereign Identity Flow

```
1. User visits Fun (fun.pcp.dev)
2. Extracts personality from GitHub
3. Fun generates PCP file WITH cryptographic identity
4. User clicks "Save to Cloud"
5. Cloud recognizes identity → creates account
6. No email, no password → the profile IS the identity
```

### Shared Infrastructure

```
@idiomark/extraction-service (shared)
        │
   ┌────┴────┐
   ▼         ▼
@idiomark/fun   @idiomark/api
+ fun      + storage
  layer    + identity
           + sync
```

Both Fun and Cloud use the same extraction engine. Different wrappers:
- Fun adds: roasts, facts, spiciness
- Cloud adds: storage, identity, sync

---

## Governance

### Current Model: BDFL (Benevolent Dictator For Life)

| Layer | Decisions By | Community Input |
|-------|--------------|-----------------|
| Protocol | Project Lead | RFC process |
| Fun | Project Lead | PRs welcome |
| Cloud | Project Lead | N/A (commercial) |

### Future: PCP Foundation

When community matures (50+ active contributors):
- Form non-profit foundation
- Transfer protocol + fun governance
- Cloud remains commercial entity

**Why wait:**
- No community yet = no governance problem
- Foundation costs money (legal, admin)
- Earn trust first, formalize later

---

## Fun as Community Project

### Scope

PCP-Fun can include:
- Public GitHub/Twitter extraction
- Public domain characters (Mickey 2024, Steamboat Willie)
- Historical figures (Einstein, Shakespeare)
- "Roast my GitHub" viral feature
- Fictional characters from public domain works

### Legal Position

- Scraping public data is legal
- Clear disclaimers on site
- "Use at your own risk" for edge cases
- Community project = not your commercial liability

### Community Value

- Free marketing for PCP ecosystem
- Developer onboarding (easy contributions)
- Viral "roast me" shares = awareness
- Separates "fun/edgy" from "enterprise/safe"

---

## Revenue Model

```
Fun = Free marketing (costs money to run, builds ecosystem)
Cloud = Revenue source ($9/mo subscriptions)

This is the Red Hat / Vercel model:
- Give away the open source
- Sell the hosted service
```

---

## Implementation Status

### Current State

- [x] `@idiomark/core` exists (v1.0)
- [x] `@idiomark/extraction-service` exists
- [x] `@idiomark/fun-api` exists (real extraction, fun layer)
- [ ] `@idiomark/fun-web` needs separation from main web app
- [ ] Fun designated as "community" in docs
- [ ] MIT license applied to fun packages
- [ ] CONTRIBUTING.md for fun contributions

### Next Steps

1. Update package.json license fields for fun packages
2. Add CONTRIBUTING-FUN.md with community guidelines
3. Create fun.pcp.dev subdomain (or /fun path)
4. Document the Fun-Cloud bridge flow
5. Add "Save to Cloud" button to Fun results

---

## Decision Log

| Date | Decision |
|------|----------|
| 2026-02-17 | PCP-Fun becomes community project, MIT license |
| 2026-02-17 | Fun stays in monorepo (shared extraction) |
| 2026-02-17 | Project lead continues leading Fun until community matures |
| 2026-02-17 | Cloud is separate commercial layer |
| 2026-02-17 | Foundation formation deferred until community exists |
| 2026-02-17 | **MIT the whole chain**: fun-api, fun-web, extraction-service, adapters, core |
| 2026-02-17 | Accept competition risk; focus on speed of execution and first-mover advantage |

## Rationale for Full MIT

- **Big tech already knows**: If Google/Meta wanted this, they'd build it
- **Speed is the moat**: Being open + fast beats being closed + paranoid
- **Community > Control**: Shared maintenance burden, more contributors
- **Brand advantage**: Original implementation = reference implementation
- **Cloud is the business**: Fun is marketing, Cloud is revenue

---

**Author:** PCP Protocol Team
**Date:** 2026-02-17
**Status:** Decided
