# Idiomark Documentation

Welcome to the Idiomark (Portable Credentials Protocol) documentation. This index provides a complete guide to all documentation, design docs, research, and implementation plans.

---

## Quick Links

| Area | Location | Description |
|------|----------|-------------|
| **Main README** | [`/README.md`](../README.md) | Project overview and quick start |
| **Crystal Protocol** | [`docs/plans/2026-02-19-crystal-protocol.md`](plans/2026-02-19-crystal-protocol.md) | Economic layer design |
| **Research Papers** | [`docs/research/`](research/) | Academic papers and technical research |
| **Implementation Plans** | [`docs/plans/`](plans/) | Detailed implementation guides |
| **CLI Reference** | [`docs/cli-reference.md`](cli-reference.md) | Command-line interface docs |
| **Papers** | [`docs/papers/`](papers/) | Published papers and proposals |

---

## Documentation Structure

```
docs/
├── README.md                          # This file - documentation index
├── cli-reference.md                   # Idiomark CLI command reference
├── plans/                            # Design and implementation plans
│   ├── README.md                     # Plans overview
│   ├── 2026-02-19-crystal-protocol.md
│   ├── 2026-02-20-crystal-protocol-implementation.md
│   ├── 2026-02-21-cli-superpowers.md
│   └── 2026-02-21-crystals-*.md
├── research/                         # Academic research and papers
│   ├── sections/                     # Paper sections (§1-§9)
│   ├── appendices/                   # Paper appendices (A-D)
│   ├── idiomark-over-tor.bib              # Bibliography
│   └── idiomark-over-tor.csv              # Research collection
├── papers/                           # Published papers
│   ├── Contractor-One-Paper-*.md
│   ├── DIU-CSO-*.md
│   └── Zero-Knowledge-*.md
├── diagrams/                         # Architecture diagrams
├── internal/                         # Internal documentation
│   ├── research/
│   └── brainstorm/
├── whitepaper/                       # Idiomark whitepaper
├── idiomarkd/                            # Idiomark Daemon documentation
├── idiomarkg/                            # Idiomark Governance documentation
├── auth/                            # Authentication docs
├── cloud/                           # Cloud deployment docs
├── security/                        # Security documentation
└── proposals/                       # Proposals and RFCs
```

---

## Table of Contents

### 1. Crystal Protocol (Economic Layer)

The Crystal Protocol is a "Proof of Contribution" economic layer for the Idiomark ecosystem.

| Document | Description | Status |
|----------|-------------|--------|
| [Crystal Protocol Overview](plans/2026-02-19-crystal-protocol.md) | Design philosophy, crystal tiers, earning mechanics | Complete |
| [Crystal Protocol Implementation](plans/2026-02-20-crystal-protocol-implementation.md) | Backend implementation (Phases 1-9 complete) | Complete |
| [Crystals Dashboard Design](plans/2026-02-21-crystals-dashboard-design.md) | Frontend component design | Complete |
| [Crystals Implementation Plan](plans/2026-02-21-crystals-implementation-plan.md) | Frontend implementation tasks | Complete |

#### Crystal UI Components

**Location**: [`web/components/crystals/`](../web/components/crystals/)

| Component | Description | Status |
|-----------|-------------|--------|
| `CrystalTierDisplay.tsx` | Display individual crystal types with progress | ✅ Complete |
| `CrystalBalanceCard.tsx` | Main dashboard showing all balances | ✅ Complete |
| `StreakTracker.tsx` | Daily check-in streak with milestones | ✅ Complete |
| `CrystalLedger.tsx` | Transaction history with filtering | ✅ Complete |
| `TransferModal.tsx` | P2P crystal transfer interface | ✅ Complete |

#### Crystal Demo

**Location**: [`web/app/crystal-demo/page.tsx`](../web/app/crystal-demo/page.tsx)

Interactive demo page showcasing:
- Crystal balance card with mock data
- Streak tracker with check-in functionality
- Transaction ledger with filters
- P2P transfer modal
- Getting started guide with:
  - Crystal hierarchy explanation
  - Ways to earn crystals
  - P2P transfer types
  - Streak milestones

**URL**: http://localhost:3001/crystal-demo

---

### 2. Research Papers

#### Idiomark over Tor

**Title**: "Idiomark over Tor: Privacy-Preserving Identity Verification Through Anonymous Credentials, Network Privacy, Access Pattern Privacy, and Content Privacy"

| Section | File | Description | Status |
|---------|------|-------------|--------|
| §1 | [`01-introduction.md`](research/sections/01-introduction.md) | Introduction, motivation, contributions | ✅ Complete |
| §2 | [`02-background.md`](research/sections/02-background.md) | Background on Tor, VOPRF, ORAM | ✅ Complete |
| §3 | [`03-protocol-overview.md`](research/sections/03-protocol-overview.md) | System architecture and threat model | ✅ Complete |
| §4 | [`04-privacy-layers.md`](research/sections/04-privacy-layers.md) | Four-layer privacy architecture | ✅ Complete |
| §5 | [`05-implementation.md`](research/sections/05-implementation.md) | Implementation details | ✅ Complete |
| §6 | [`06-performance-analysis.md`](research/sections/06-performance-analysis.md) | Performance evaluation | ✅ Complete |
| §7 | [`07-related-work.md`](research/sections/07-related-work.md) | Related work comparison | ✅ Complete |
| §8 | [`08-discussion.md`](research/sections/08-discussion.md) | Limitations and deployment | ✅ Complete |
| §9 | [`09-conclusion.md`](research/sections/09-conclusion.md) | Conclusion and future directions | ✅ Complete |

**Key Contributions**:
1. Four-layer privacy architecture (Tor + VOPRF + ORAM + Consent)
2. Composable threat model with formal security definitions
3. Production feasibility analysis (154ms latency, 50K QPS)
4. Research collection of 39 papers
5. Open research questions for future work

**Appendices**:
- Appendix A: Protocol Details
- Appendix B: Performance Metrics
- Appendix C: Cryptographic Proofs
- Appendix D: Deployment Guide

---

### 3. CLI Tools

The Idiomark CLI provides command-line tools for managing Idiomark files and personalities.

| Document | Description | Status |
|----------|-------------|--------|
| [CLI Reference](cli-reference.md) | Complete command reference | ✅ Complete |
| [CLI Superpowers Design](plans/2026-02-21-cli-superpowers-design.md) | Design doc | ✅ Complete |
| [CLI Superpowers](plans/2026-02-21-cli-superpowers.md) | Implementation plan | ✅ Complete |

**Available Commands**:
- `idiomark init` - Initialize a new Idiomark file
- `idiomark validate` - Validate Idiomark file structure
- `idiomark merge` - Merge multiple Idiomark files
- `idiomark diff` - Compare Idiomark files
- `idiomark doctor` - Health check for Idiomark files
- `idiomark extract` - Extract personality from text

---

### 4. Published Papers

#### Contractor Verification

| Paper | Description | Status |
|-------|-------------|--------|
| [Contractor One Pager](papers/Contractor-One-Pager-Verify-Without-Holding.md) | Verify contractors without holding data | Complete |
| [DIU CSO Ephemeral Personnel](papers/DIU-CSO-Ephemeral-Personnel-Verification.md) | Defense contractor verification | Complete |
| [Zero-Knowledge Personnel Verification](papers/Zero-Knowledge-Personnel-Verification-Defense.md) | Zero-knowledge proofs for personnel | Complete |

---

### 5. Architecture Diagrams

**Location**: [`docs/diagrams/`](diagrams/)

Visual documentation for:
- System architecture
- Privacy layers
- Protocol flows
- Component relationships

---

### 6. Internal Documentation

**Location**: [`docs/internal/`](internal/)

- [`research/`](internal/research/) - Internal research notes
- [`brainstorm/`](internal/brainstorm/) - Brainstorming sessions and ideas

---

## Summary of Completed Work

### Crystal Protocol
- ✅ Backend implementation (Phases 1-9)
- ✅ Frontend UI components (5 components)
- ✅ Crystal demo page with onboarding
- ✅ Design documentation

### Research
- ✅ Complete Idiomark over Tor paper (§1-§9)
- ✅ 3 contractor verification papers
- ✅ Research collection (39 papers)

### CLI
- ✅ Core commands (init, validate, merge, diff, doctor, extract)
- ✅ Complete reference documentation

---

## Getting Started

### For Developers

1. **Read the main README** ([`/README.md`](../README.md))
2. **Explore Crystal Protocol** ([`plans/2026-02-19-crystal-protocol.md`](plans/2026-02-19-crystal-protocol.md))
3. **Check the CLI reference** ([`cli-reference.md`](cli-reference.md))
4. **Run the Crystal demo**: `pnpm dev` → http://localhost:3001/crystal-demo

### For Researchers

1. **Start with the paper sections** ([`docs/research/sections/`](research/sections/))
2. **Review the bibliography** ([`idiomark-over-tor.bib`](research/idiomark-over-tor.bib))
3. **Explore the research collection** ([`idiomark-over-tor.csv`](research/idiomark-over-tor.csv))

### For Contributors

1. **Check implementation plans** ([`docs/plans/`](plans/))
2. **Review architecture diagrams** ([`docs/diagrams/`](diagrams/))
3. **Read security docs** ([`docs/security/`](security/))

---

## Contributing to Documentation

When adding new documentation:

1. **Add to the appropriate directory** (plans/, research/, papers/)
2. **Update this index** with a brief description
3. **Follow naming convention**: `YYYY-MM-DD-description.md`
4. **Add status indicators** (✅ Complete, 🚧 In Progress, 📋 Planned)

---

## Document Status Legend

| Icon | Status |
|------|--------|
| ✅ | Complete |
| 🚧 | In Progress |
| 📋 | Planned |
| ❌ | Deprecated |

---

**Last Updated**: 2026-02-21

**Maintained By**: Idiomark Team
