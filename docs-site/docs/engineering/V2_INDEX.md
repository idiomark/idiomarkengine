# PCP V2 Documentation Index

**Version**: 1.0.0 | **Last Updated**: 2026-02-11

---

## Overview

This directory contains comprehensive documentation for PCP V2 experimental features. V2 introduces psycholinguistics-based personality dimensions that run in parallel with stable V1.

**Quick Links**:

- [Quick Start Guide](../v2-usage.md) - User-facing V2 guide
- [Strategy Overview](./v2-strategy.md) - Meta-style development philosophy

---

## Core V2 Documentation

### For Users

| Document                      | Description            | Audience              |
| ----------------------------- | ---------------------- | --------------------- |
| [V2_USAGE.md](../v2-usage.md) | How to use V2 features | End users, developers |
| [FAQ](../faq.md#v2-questions) | Common V2 questions    | All users             |

### For Developers

| Document                             | Description             | Audience                   |
| ------------------------------------ | ----------------------- | -------------------------- |
| [V2_MIGRATION.md](./V2_MIGRATION.md) | API/SDK migration guide | Developers integrating PCP |
| [API.md](./api.md)                   | Complete API reference  | API users                  |

---

## Engineering Documentation

### Strategic Documents

| Document                               | Description                                | Status      |
| -------------------------------------- | ------------------------------------------ | ----------- |
| [V2_STRATEGY.md](./v2-strategy.md)     | Meta-style parallel development philosophy | ✅ Complete |
| [V2_ROADMAP.md](./V2_ROADMAP.md)       | Implementation timeline and milestones     | ✅ Complete |
| [V2_GRADUATION.md](./V2_GRADUATION.md) | Criteria for graduating V2→V1              | ✅ Complete |

### Implementation Documents

| Document                                       | Description                             | Status      |
| ---------------------------------------------- | --------------------------------------- | ----------- |
| [V2_RESEARCH_MAP.md](./V2_RESEARCH_MAP.md)     | Research foundations for each dimension | ✅ Complete |
| [V2_TESTING.md](./V2_TESTING.md)               | Testing and validation strategy         | ✅ Complete |
| [V2_PERFORMANCE.md](./V2_PERFORMANCE.md)       | Performance budgets and benchmarks      | ✅ Complete |
| [V2_ERROR_HANDLING.md](./V2_ERROR_HANDLING.md) | Error scenarios and fallbacks           | ✅ Complete |

---

## V2 Personality Dimensions

| Dimension               | Research Foundation                    | Status | Target Graduation |
| ----------------------- | -------------------------------------- | ------ | ----------------- |
| **Big Five (OCEAN)**    | Costa & McCrae (1992)                  | Beta   | 2026-05           |
| **Linguistic Markers**  | LIWC (Pennebaker 2015)                 | Beta   | 2026-06           |
| **Communication Style** | Norton (1983), research on questioning | Beta   | 2026-07           |
| **Cognitive Patterns**  | Cognitive style literature             | Beta   | 2026-08           |
| **Emotional Patterns**  | Emotional intelligence research        | Beta   | 2026-09           |
| **Social Dynamics**     | Social psychology research             | Beta   | 2026-10           |

---

## Document Relationships

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         V2 DOCUMENTATION MAP                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ STRATEGY LAYER                                                    │   │
│  │                                                                  │   │
│  │  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │   │
│  │  │V2_STRATEGY   │───▶│V2_ROADMAP   │───▶│V2_GRADUATION│      │   │
│  │  │              │    │              │    │              │      │   │
│  │  └──────────────┘    └──────────────┘    └──────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                              │                                         │
│                              ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ IMPLEMENTATION LAYER                                              │   │
│  │                                                                  │   │
│  │  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │   │
│  │  │RESEARCH_MAP  │───▶│TESTING       │───▶│PERFORMANCE   │      │   │
│  │  │              │    │              │    │              │      │   │
│  │  └──────────────┘    └──────────────┘    └──────────────┘      │   │
│  │                                                                  │   │
│  │  ┌──────────────────────────────────────────────────────┐           │   │
│  │  │ERROR_HANDLING                                      │           │   │
│  │  └──────────────────────────────────────────────────────┘           │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                              │                                         │
│                              ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ USAGE LAYER                                                      │   │
│  │                                                                  │   │
│  │  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │   │
│  │  │V2_USAGE      │    │V2_MIGRATION │    │API Reference │      │   │
│  │  │(Users)       │    │(Developers)  │    │              │      │   │
│  │  └──────────────┘    └──────────────┘    └──────────────┘      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Quick Reference

### Getting Started with V2

**For Users**:

1. Read [V2_USAGE.md](../v2-usage.md)
2. Try the `--experimental` flag in CLI
3. Check [V2_STRATEGY.md](./v2-strategy.md) for philosophy

**For Developers**:

1. Read [V2_MIGRATION.md](./V2_MIGRATION.md)
2. Check [API.md](./api.md) for reference
3. Review [V2_ERROR_HANDLING.md](./V2_ERROR_HANDLING.md) for best practices

**For Contributors**:

1. Start with [V2_STRATEGY.md](./v2-strategy.md)
2. Review [V2_ROADMAP.md](./V2_ROADMAP.md) for timeline
3. Check [V2_TESTING.md](./V2_TESTING.md) for validation

---

## Documentation Status

| Document             | Last Updated | Review Status |
| -------------------- | ------------ | ------------- |
| V2_STRATEGY.md       | 2026-02-11   | ✅ Approved   |
| V2_ROADMAP.md        | 2026-02-11   | ✅ Approved   |
| V2_RESEARCH_MAP.md   | 2026-02-11   | ✅ Approved   |
| V2_TESTING.md        | 2026-02-11   | ✅ Approved   |
| V2_PERFORMANCE.md    | 2026-02-11   | ✅ Approved   |
| V2_MIGRATION.md      | 2026-02-11   | ✅ Approved   |
| V2_GRADUATION.md     | 2026-02-11   | ✅ Approved   |
| V2_ERROR_HANDLING.md | 2026-02-11   | ✅ Approved   |
| V2_INDEX.md          | 2026-02-11   | ✅ Approved   |

---

## Contributing to V2 Docs

When updating V2 documentation:

1. **Keep docs in sync** - If updating implementation, update all related docs
2. **Version control** - Add version number and date to each document
3. **Cross-reference** - Link between related documents
4. **Examples** - Include code examples for all API changes
5. **Review cycle** - Docs are reviewed bi-weekly during V2 development

---

## Contact

- **Documentation Issues**: [GitHub Issues](https://github.com/pcp-protocol/issues)
- **Documentation PRs**: [GitHub PRs](https://github.com/pcp-protocol/pulls)
- **Questions**: [Discord](https://discord.gg/pcp-protocol)

---

**Index Maintainer**: PCP Documentation Team
**Last Updated**: 2026-02-11
**Next Review**: 2026-03-11
