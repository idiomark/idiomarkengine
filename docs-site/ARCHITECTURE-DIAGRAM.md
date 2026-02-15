# PCP Protocol Documentation Architecture

## Visual Structure

```
┌─────────────────────────────────────────────────────────────────┐
│                      PCP PROTOCOL                               │
│                 The Missing Standard for AI Personality         │
└─────────────────────────────────────────────────────────────────┘
                              │
                 ┌────────────┴────────────┐
                 │                         │
        ┌────────▼────────┐       ┌───────▼────────┐
        │  CORE PROTOCOL  │       │  EXTENSIONS    │
        │       📘        │       │     (PEPs)     │
        │                 │       │       🧩       │
        └────────┬────────┘       └───────┬────────┘
                 │                        │
     ┌───────────┼───────────┐            │
     │           │           │            │
┌────▼────┐ ┌───▼────┐ ┌───▼────┐       │
│ v0.0    │ │ v1.0   │ │ v2.0   │       │
│ Genesis │ │Current │ │ Vision │       │
│         │ │   ⭐   │ │        │       │
│ [Super- │ │[Stable]│ │ [Draft]│       │
│  seded] │ │        │ │        │       │
└─────────┘ └────┬───┘ └────────┘       │
                 │                       │
                 │ requires v1.0+        │
                 └───────────────────────┤
                                         │
                    ┌────────────────────┼────────────────────┐
                    │                    │                    │
               ┌────▼─────┐         ┌───▼──────┐        ┌───▼──────┐
               │  PEP-0   │         │  PEP-1   │        │  PEP-2   │
               │ PCP-Fun  │         │  PCPD    │        │  PCPH    │
               │  (Viral) │         │  (Dev)   │        │(Health)  │
               │  [Final] │         │ [Active] │        │ [Draft]  │
               └──────────┘         └──────────┘        └──────────┘
                                                              │
                                                         ┌────▼─────┐
                                                         │  PEP-3   │
                                                         │  PCPA    │
                                                         │(Analytics)│
                                                         │ [Draft]  │
                                                         └──────────┘
```

## Navigation Structure

### Docusaurus Menu

```
📜 PCP Whitepaper
├── 📘 Core Protocol
│   ├── v0.0 (Genesis)          → /docs/whitepaper/v0/
│   ├── v1.0 (Current) ⭐        → /docs/whitepaper/v1/
│   └── v2.0 (Vision)           → /docs/whitepaper/v2/
│
├── ─────────────────────────
│
├── 🧩 Extensions (PEPs)
│   ├── PEP-0: PCP-Fun (Viral)         → /docs/whitepaper/peps/pep-0000
│   ├── PEP-1: PCPD (Development)      → /docs/whitepaper/peps/pep-0001
│   ├── PEP-2: PCPH (Healthcare) [D]   → /docs/whitepaper/peps/pep-0002
│   └── PEP-3: PCPA (Analytics) [D]    → /docs/whitepaper/peps/pep-0003
│
├── ─────────────────────────
│
└── 📋 Versioning Guide         → /docs/whitepaper/PROTOCOL-VERSIONING
```

## File System Structure

```
docs-site/docs/whitepaper/
│
├── PROTOCOL-VERSIONING.md          # Versioning guide
│
├── v0/                              # Core Protocol v0.0 (Genesis)
│   ├── index.md
│   ├── specification.md
│   ├── architecture.md
│   └── examples.md
│
├── v1/                              # Core Protocol v1.0 (Current)
│   ├── index.md
│   ├── specification.md
│   ├── architecture.md
│   └── examples.md
│
├── v2/                              # Core Protocol v2.0 (Vision)
│   ├── index.md
│   ├── specification.md
│   ├── architecture.md
│   └── examples.md
│
└── peps/                            # PCP Enhancement Proposals
    ├── index.md                     # PEPs overview
    ├── template.md                  # PEP template
    ├── pep-0000.md                  # PEP-0: PCP-Fun
    ├── pep-0001.md                  # PEP-1: PCPD
    ├── pep-0002.md                  # PEP-2: PCPH
    └── pep-0003.md                  # PEP-3: PCPA
```

## Version Compatibility Matrix

```
┌─────────────┬──────────┬──────────┬──────────┬──────────┐
│             │  PEP-0   │  PEP-1   │  PEP-2   │  PEP-3   │
│             │ PCP-Fun  │  PCPD    │  PCPH    │  PCPA    │
├─────────────┼──────────┼──────────┼──────────┼──────────┤
│ PCP v0.0    │    ❌    │    ❌    │    ❌    │    ❌    │
├─────────────┼──────────┼──────────┼──────────┼──────────┤
│ PCP v1.0    │    ✅    │    ✅    │    ✅    │    ✅    │
├─────────────┼──────────┼──────────┼──────────┼──────────┤
│ PCP v2.0    │    ✅    │    ✅    │    ✅    │    ✅    │
└─────────────┴──────────┴──────────┴──────────┴──────────┘

Legend:
✅ = Compatible
❌ = Not compatible
```

## PEP Status Workflow

```
┌─────────┐
│  Draft  │ ← Initial proposal
└────┬────┘
     │
     ▼
┌─────────┐
│ Review  │ ← Community feedback
└────┬────┘
     │
     ├──────────┐
     │          │
     ▼          ▼
┌─────────┐  ┌──────────┐
│  Final  │  │ Rejected │
└────┬────┘  └──────────┘
     │
     ▼
┌─────────┐
│ Active  │ ← Has reference implementation
└─────────┘

Alternative paths:
Draft → Withdrawn (author withdraws)
Review → Rejected (community rejects)
```

## Example PCP File with Extensions

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123",
  "created": "2026-02-14T00:00:00Z",
  "updated": "2026-02-14T00:00:00Z",

  "metadata": {
    "entity": {
      "name": "Developer Profile",
      "type": "human"
    }
  },

  "personality": {
    "voice": {
      "primary_tone": "casual",
      "formality": 0.3,
      "humor": 0.7
    },
    "patterns": {
      "sentence_length": 12,
      "emoji_usage": "moderate"
    }
  },

  "extensions": {
    "pcpd": {
      "version": "1.0.0",
      "development": {
        "coding_style": {
          "indentation": {
            "type": "spaces",
            "size": 2
          },
          "naming": {
            "variables": "camelCase",
            "functions": "camelCase"
          }
        },
        "workflow_patterns": {
          "approach": {
            "style": "tdd",
            "refactoring_frequency": "continuous"
          }
        }
      }
    },

    "pcpa": {
      "version": "1.0.0",
      "analytics": {
        "aggregation_hints": {
          "aggregation_level": "group",
          "differential_privacy": {
            "enabled": true,
            "epsilon": 1.0
          }
        }
      }
    }
  }
}
```

## Key Principles

### 1. One Canonical Core

- **Single source of truth** for the base protocol
- Versioned using semantic versioning (v1.0, v1.1, v2.0)
- Immutable once marked Stable

### 2. Modular Extensions

- **PEPs extend, don't replace** the core
- Each PEP has independent versioning
- Backwards compatible with core protocol

### 3. Clear Requirements

- PEPs declare which core version they require
- Example: `requires: PCP v1.0+`

### 4. Community-Driven

- Anyone can propose a PEP
- Open review process
- Transparent governance

### 5. Industry-Aligned

- Follows patterns from Ethereum (EIPs), Python (PEPs), IETF (RFCs)
- Professional and proven approach

## Benefits of This Model

✅ **Clarity** - No confusion about "which PCP whitepaper"
✅ **Scalability** - Easy to add new extensions (PCPE, PCPF, etc.)
✅ **Stability** - Core protocol remains stable
✅ **Flexibility** - Extensions evolve independently
✅ **Professionalism** - Industry-standard approach
✅ **Backwards Compatibility** - Tools don't break

## Real-World Analogies

### Ethereum

- **Yellow Paper** = PCP Core Protocol
- **EIP-20 (Tokens)** = PEP-1 (PCPD)
- **EIP-721 (NFTs)** = PEP-2 (PCPH)

### Python

- **Language Spec** = PCP Core Protocol
- **PEP-8 (Style)** = PEP-1 (PCPD)
- **PEP-484 (Types)** = PEP-3 (PCPA)

### HTTP/IETF

- **RFC 2616 (HTTP/1.1)** = PCP v1.0
- **RFC 6455 (WebSockets)** = PEP-0 (PCP-Fun)
- **RFC 6454 (CORS)** = PEP-2 (PCPH)

---

**Last Updated:** 2026-02-14  
**Maintainers:** PCP Protocol Core Team
