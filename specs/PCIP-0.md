---
pcip: 0
title: "PCIP Process and Guidelines"
status: Draft
type: Meta
created: "2026-02-18"
---

# Abstract

This document describes the PCIP (Idiomark Implementation Proposal) process, including proposal categories, workflow, acceptance criteria, and community guidelines.

# Motivation

The Idiomark needs a standardized way to propose, discuss, and implement new features. The PCIP process provides a transparent, community-driven approach to protocol evolution.

# Specification

## PCIP Categories

| Range | Category | Description |
|-------|----------|-------------|
| 0-9 | Meta | Process changes, guidelines |
| 1-99 | Core | Core protocol specifications |
| 100-199 | Extensions | Protocol extensions |
| 200-299 | Network | Transport and sync |
| 300+ | Experimental | New ideas |
| 400-499 | Personality | Voice, patterns, domains, values |
| 500-599 | AI Integration | LLM inference, templates |
| 600-699 | Domain | IdiomarkD, IdiomarkG, IdiomarkF |
| 700-799 | Authenticity | Verification, trust signals |

## PCIP Types

| Type | Description |
|------|-------------|
| Core | Protocol fundamentals |
| Profile | Personality model changes |
| Adapter | Platform extraction (Twitter, GitHub) |
| Integration | AI/LLM integrations |
| Domain | Domain-specific extensions |
| Meta | Process changes |

## PCIP Workflow

```
Draft → Review → Last Call → Final → Superseded
```

### Status Definitions

| Status | Description | Requirements |
|--------|-------------|--------------|
| **Draft** | Initial submission | Complete all required sections |
| **Review** | Under review | Open for community feedback |
| **Last Call** | Final review | 2-week comment period |
| **Final** | Approved | 2+ implementations exist |
| **Superseded** | Replaced | Replaced by newer PCIP |

## Acceptance Criteria

1. **Backwards Compatibility:** Must not break existing implementations
2. **Implementation Requirement:** 2+ implementations before Final
3. **Single Feature:** One PCIP = one feature
4. **Personality Impact:** Must explain impact on personality representation
5. **Reference Implementation:** Must link to working code before Final

## Required Sections

Every PCIP must include:

1. **Abstract** (200 words max)
2. **Motivation** (why is this needed?)
3. **Specification** (technical details)
4. **Personality Impact** (Idiomark-specific)
5. **Rationale** (design decisions)
6. **Backwards Compatibility**
7. **Reference Implementation**
8. **Security Considerations**
9. **Test Cases**
10. **Changelog**

## Anti-Patterns

### Don't Do These

1. **Feature Creep:** One PCIP = one feature
2. **Breaking Changes Without Migration:** Always provide upgrade path
3. **Specs Without Implementation:** Working code required
4. **Duplicate Functionality:** Check existing PCIPs first

## Governance

### PCIP Editor

The PCIP Editor is responsible for:
- Assigning PCIP numbers
- Ensuring format compliance
- Merging approved PCIPs
- Managing the PCIP index

### Community Consensus

- 2+ implementations signal community acceptance
- GitHub Discussions for debate
- 2-week timeout for disputes, editor decides

# Personality Impact

This Meta PCIP does not directly affect personality representation, but establishes the process by which personality-related changes will be proposed and evaluated.

# Rationale

This process is inspired by:
- **Nostr NIPs:** Minimal ceremony, implementation-first
- **Ethereum EIPs:** Category system, status flow
- **Bitcoin BIPs:** Backwards compatibility emphasis

We chose this hybrid approach to balance rigor with agility.

# Backwards Compatibility

This PCIP introduces no breaking changes. Existing Idiomark implementations are unaffected.

# Reference Implementation

- Repository: `github.com/idiomark/idiomarkengine/specs`
- Template: `template.md`

# Security Considerations

This process document introduces no security considerations.

# Test Cases

N/A - This is a process document.

# Changelog

- **2026-02-18**: Initial draft

# Copyright

This PCIP is licensed under MIT License.

---

**Authors:** Idiomark Team
