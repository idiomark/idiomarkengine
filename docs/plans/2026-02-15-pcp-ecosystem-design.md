# PCP Ecosystem Design

**Date:** 2026-02-15
**Status:** Approved for Implementation

---

## Vision

**One identity layer that works for humans, agents, and everything in between.**

```
┌─────────────────────────────────────────────────────────────────┐
│                        THE PCP ECOSYSTEM                        │
│                                                                 │
│   "Your identity, your data, your control - everywhere."        │
│                                                                 │
│   Sign up anywhere → One click                                  │
│   Fill any form → Auto-complete from profile                    │
│   Delete your data → One button, everywhere                     │
│   Prove you're human → Verification layer                       │
│   Manage your agents → Only with verified identity              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Three Principles

| Principle | What It Means |
|-----------|---------------|
| **User Ownership** | The profile belongs to the user, not any platform |
| **Universal Portability** | Works on ANY service, not just partner networks |
| **True Control** | Including the right to delete everywhere (kill switch) |

---

## Component Stack

```
                    ┌─────────────────────────────────────┐
                    │           PCP CORE                  │
                    │    (Base Profile Schema)            │
                    └─────────────────────────────────────┘
                                     │
         ┌─────────────┬─────────────┼─────────────┬─────────────┐
         │             │             │             │             │
         ▼             ▼             ▼             ▼             ▼
    ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐
    │  PCPF   │  │  PCPH   │  │  PCPS   │  │ PCPA+   │  │PCP JOBS │
    │ FORMS   │  │ HUMAN   │  │  SIGN   │  │ AGENT+  │  │  WORK   │
    │         │  │         │  │         │  │         │  │         │
    │ Stand   │  │ Stand   │  │ Depends │  │ Requires│  │ Use     │
    │ alone   │  │ alone   │  │ on PCPF │  │  PCPH   │  │ Case    │
    └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘
```

---

## Component Details

### PCP CORE (Foundation)
- Base profile schema that everything extends
- Identity primitives, data types, validators, extension points
- **Status:** Already exists in codebase

### PCPF - FORMS (Standalone)
- Universal profile for filling ANY form
- Works standalone with no dependencies
- Use cases: Gmail signup, business profiles, job applications, e-commerce, government forms

### PCPH - HUMAN VERIFICATION (Standalone)
- Proof of human identity layer
- Verifies a real person owns a PCP
- Required gate for PCPA+ (agent management)

### PCPS - SIGN PROTOCOL (Extends PCPF)
- Handshake protocol for sign-up AND sign-off
- Sign-up: One-click join any service
- Kill switch: One-click delete from all services
- Uses DDRF standard for deletion requests

### PCPA+ - AGENT+ (Requires PCPH)
- Manager for AI agents, robots, smart equipment
- Only verified humans (PCPH) can own agents
- Covers: AI assistants, automated scripts, robots, smart equipment, IoT

### PCP JOBS - WORK (Use Case Layer)
- Job application wedge - proves the ecosystem works
- Uses PCPF (profile) + optionally PCPH + optionally PCPS
- First target: Gaming job boards (Hitmarker)

---

## Dependency Matrix

| Component | Standalone | Needs PCPF | Needs PCPH | Needs PCPS |
|-----------|------------|------------|------------|------------|
| **PCP Core** | ✅ | - | - | - |
| **PCPF** | ✅ | - | - | - |
| **PCPH** | ✅ | - | - | - |
| **PCPS** | ⚠️ Partial | ✅ Recommended | - | - |
| **PCPA+** | ❌ | - | ✅ Required | - |
| **PCP Jobs** | ⚠️ Partial | ✅ Core | Optional | Optional |

---

## Build Priority

1. **PCPF** (Standalone) - First, foundation for everything
2. **PCP Jobs** (Wedge) - Prove it works with job applications
3. **PCPH** (Verification) - Enable verified identity
4. **PCPS** (Protocol) - Add sign-up/kill-switch
5. **PCPA+** (Agents) - Future expansion

---

## Related Documents

- [Research Summary](./2026-02-15-pcpf-pcps-research.md)
- [PCPG Specification](../peps/PEP-4.md) - Existing gaming extension
