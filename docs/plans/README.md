# PCP Implementation Plans

This directory contains design documents and implementation plans for PCP features.

---

## Active Plans

### Crystal Protocol (Economic Layer)

| Document | Description | Status | Date |
|----------|-------------|--------|------|
| [Crystal Protocol](2026-02-19-crystal-protocol.md) | Design philosophy, crystal tiers, earning mechanics | ✅ Complete | 2026-02-19 |
| [Crystal Implementation](2026-02-20-crystal-protocol-implementation.md) | Backend implementation (Phases 1-9 complete) | ✅ Complete | 2026-02-20 |
| [Crystals Dashboard Design](2026-02-21-crystals-dashboard-design.md) | Frontend component design | ✅ Complete | 2026-02-21 |
| [Crystals Implementation Plan](2026-02-21-crystals-implementation-plan.md) | Frontend implementation tasks | ✅ Complete | 2026-02-21 |

### CLI Tools

| Document | Description | Status | Date |
|----------|-------------|--------|------|
| [CLI Superpowers Design](2026-02-21-cli-superpowers-design.md) | Design for advanced CLI features | ✅ Complete | 2026-02-21 |
| [CLI Superpowers](2026-02-21-cli-superpowers.md) | Implementation plan for CLI commands | ✅ Complete | 2026-02-21 |

### Extensions & Integrations

| Document | Description | Status | Date |
|----------|-------------|--------|------|
| [PCP Injector Extension](2026-02-20-pcp-injector-extension.md) | Browser extension for PCP injection | 📋 Planned | 2026-02-20 |

---

## Document Structure

Each plan document follows this structure:

```markdown
# Title

**Date**: YYYY-MM-DD
**Status**: [Ready for implementation | In progress | Complete]
**Related**: [links to related docs]

## Overview
Brief description of the feature/goal.

## Design
Technical design and architecture.

## Implementation
Step-by-step implementation plan.

## Acceptance Criteria
Checklist for completion.
```

---

## Status Legend

| Icon | Status |
|------|--------|
| ✅ | Complete |
| 🚧 | In Progress |
| 📋 | Planned |
| ❌ | Deprecated |

---

## Quick Reference

### Crystal Protocol Summary
- **Purpose**: "Proof of Contribution" economic layer
- **Tiers**: 5 crystal types (Sparkle, Crystal, Prism, Orb, Star)
- **Mechanics**: Daily check-ins, streaks, P2P transfers, milestone rewards
- **Implementation**: Backend (Phases 1-9 complete), Frontend (5 components complete)
- **Demo**: http://localhost:3001/crystal-demo

### CLI Commands Summary
- `pcp init` - Initialize new PCP file
- `pcp validate` - Validate PCP structure
- `pcp merge` - Merge PCP files
- `pcp diff` - Compare PCP files
- `pcp doctor` - Health check
- `pcp extract` - Extract personality from text

---

**See also**: [Main Documentation Index](../README.md)
