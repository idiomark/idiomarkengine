# Idiomark Content Index

> Complete catalog of all Idiomark documents, papers, research, and content.

**Last Updated:** 2026-02-22

---

## Content Type Index

### 📄 Academic Papers

| Title | Location | Status | Date |
|-------|----------|--------|------|
| Personality Unlearning | `docs/research/personality-unlearning-full-paper.md` | In progress | - |
| Personality Unlearning Outline | `docs/research/personality-unlearning-paper-outline.md` | Outline | - |
| Paper Outline | `docs/research/paper-outline.md` | Template | - |

### 🎓 White Papers

| Title | Location | Status | Date |
|-------|----------|--------|------|
| Idiomark Fun V0 | `docs/whitepaper/Idiomark-Fun-V0-WhitePaper.md` | Complete | 2026-02-18 |
| Abstract | `docs/whitepaper/abstract.md` | Draft | 2026-02-19 |
| Outline | `docs/whitepaper/outline.md` | Draft | 2026-02-18 |

### 🎤 Decks & Presentations

| Title | Location | Purpose | Date |
|-------|----------|---------|------|
| Competitive Positioning | `docs/internal/competitive-positioning-deck.md` | Strategy | 2026-02-22 |
| Pitch Deck Outline | `docs/internal/publications/2026-02-15-pitch-deck-outline.md` | Pitch | 2026-02-15 |
| 15-Slide Deck | `docs/papers/15-Slide-Deck-Ephemeral-Personnel-Verification.md` | Defense | 2026-02-21 |

### 📋 Defense & Government

| Title | Location | Purpose | Date |
|-------|----------|---------|------|
| DIU-CSO Verification | `docs/papers/DIU-CSO-Ephemeral-Personnel-Verification.md` | Proposal | 2026-02-21 |
| Zero-Knowledge Verification | `docs/papers/Zero-Knowledge-Personnel-Verification-Defense.md` | Paper | 2026-02-21 |
| Contractor One-Pager | `docs/papers/Contractor-One-Pager-Verify-Without-Holding.md` | Summary | 2026-02-21 |
| University Strategy | `docs/internal/brainstorm/2026-02-20-university-defense-strategy.md` | Strategy | 2026-02-20 |

### 🔬 Research & Analysis

| Topic | Location | Type |
|-------|----------|------|
| Identity Systems Research | Various in `docs/research/` | Deep dives |
| Idiomark over Tor | `docs/research/idiomark-over-tor.*` | Research |
| Competitive Analysis | `docs-internal/competitive-positioning-deck.md` | Analysis |

### 📐 Diagrams & Architecture

| Type | Location |
|------|----------|
| Architecture Diagrams | `docs/diagrams/ARCHITECTURE_DIAGRAMS.md` |
| Data Models | `docs/diagrams/DATA_MODELS.md` |
| Service Architecture | `docs/diagrams/SERVICE_ARCHITECTURE.md` |

### 🏗️ Technical Documentation

| Area | Location | Files |
|------|----------|-------|
| CLI | `docs/cli-reference.md` | Reference |
| Cloud | `docs/cloud/` | API, implementation, security |
| Auth | `docs/auth/` | OAuth, quickstart |
| ADR | `docs/internal/adr/` | Architecture decisions |

---

## By Status

| Status | Count | Examples |
|--------|-------|----------|
| **Complete** | 5+ | Idiomark Fun V0, CLI reference |
| **In Progress** | 3+ | Personality unlearning |
| **Draft** | 10+ | White paper abstract, outlines |
| **Template** | 2+ | Paper outline, ADR template |

---

## Quick Find Commands

```bash
# Find all papers
find docs/ -name "*paper*" -o -name "*Paper*"

# Find all decks
find docs/ -name "*deck*" -o -name "*Deck*"

# Find research
find docs/research/ -name "*.md"

# Count by type
find docs/papers/ -name "*.md" | wc -l      # Papers
find docs/whitepaper/ -name "*.md" | wc -l  # White papers
find docs/research/ -name "*.md" | wc -l     # Research
```

---

## Content Creation Workflow

### New Paper/Deck/White Paper

1. **Create** in appropriate folder:
   - Papers → `docs/papers/`
   - White papers → `docs/whitepaper/`
   - Decks → `docs/internal/` or `docs/papers/`

2. **Update this index** immediately

3. **Link from project:**
   - Idiomark Dashboard → `10_PROJECTS/Idiomark/Dashboard.md`
   - COLLAB.md → Mention what we're working on

### Status Tracking

Use these status tags:
- **Idea** - Rough concept, needs development
- **Draft** - First version, not reviewed
- **In Review** - Getting feedback
- **Complete** - Final version
- **Superseded** - Replaced by newer version
- **Archived** - No longer relevant

---

## Related Systems

- **Research Index:** `claude.code.xyz/RESEARCH-INDEX.md` - All research across vaults
- **COLLAB.md:** `anything.xyz/10_PROJECTS/Idiomark/COLLAB.md` - Session handoff
- **Ideas:** `anything.xyz/20_IDEAS/inbox.md` - Raw ideas before becoming papers

---

**Total Documents Indexed:** 30+ (growing)

**Last Audit:** 2026-02-22

#content #papers #research #index
