# PCP v2: The Future of Personality Capture

**Status**: Vision | **Version**: 2.0.0 | **Date**: February 2026

*This document captures the future vision for PCP. For the current stable specification, see [v1.0](/whitepaper/v1).*

---

## Abstract

PCP v2 extends the protocol toward **universal personality capture** — expanding platform support through community-driven adapters and deepening personality analysis through established psychological frameworks.

This document describes the roadmap for PCP's evolution: from 60+ adapters to infinite platform support, and from core personality dimensions to comprehensive psychological modeling.

---

## Table of Contents

1. [Universal Vision](#1-universal-vision)
2. [Extended Personality Dimensions](#2-extended-personality-dimensions)
3. [Universal Adapter Framework](#3-universal-adapter-framework)
4. [Cross-Platform Knowledge Graphs](#4-cross-platform-knowledge-graphs)
5. [Cultural Adaptation](#5-cultural-adaptation)
6. [Temporal Personality Evolution](#6-temporal-personality-evolution)
7. [Binary Format](#7-binary-format)
8. [Roadmap](#8-roadmap)

---

## 1. Universal Vision

### 1.1 From Many to Infinite

PCP v2 introduces a **community adapter framework** where any developer can build adapters for any platform.

This enables:
- **Any Platform** — Developers create adapters for platforms with public content
- **Future-Proof** — New platforms supported as community builds adapters
- **Global Scale** — Local platforms, regional networks, niche communities

### 1.2 Universal Personality Capture

Beyond current dimensions (voice, patterns, domains, values, knowledge), v2 introduces:

| Category | Status |
|----------|--------|
| **Core Dimensions** | ✅ Voice, patterns, domains, values, knowledge |
| **Big Five** | 🔄 Openness, conscientiousness, extraversion, agreeableness, neuroticism |
| **Linguistic Markers** | 🔄 First/third person usage, pronoun patterns, article ratios |
| **Cognitive Patterns** | 🔄 Analytical/concrete thinking, narrative structure |
| **Cultural Dimensions** | ⏳ Communication style by culture |
| **Temporal Evolution** | ⏳ Personality changes over time |

---

## 2. Extended Personality Dimensions

### 2.1 Big Five Integration

```json
{
  "personality_v2": {
    "big_five": {
      "openness": 0.92,
      "conscientiousness": 0.78,
      "extraversion": 0.65,
      "agreeableness": 0.71,
      "neuroticism": 0.34
    }
  }
}
```

### 2.2 Linguistic Marker Analysis

```json
{
  "personality_v2": {
    "linguistic_markers": {
      "first_person_singular": 0.08,
      "first_person_plural": 0.03,
      "second_person": 0.12,
      "third_person": 0.04,
      "articles": 0.15,
      "prepositions": 0.11
    }
  }
}
```

### 2.3 Cognitive Pattern Detection

```json
{
  "personality_v2": {
    "cognitive_patterns": {
      "analytical_thinking": 0.87,
      "concrete_thinking": 0.45,
      "abstract_thinking": 0.82,
      "narrative_structure": "linear_with_examples",
      "reasoning_style": "evidence_based"
    }
  }
}
```

---

## 3. Universal Adapter Framework

### 3.1 Community Adapter Registry

Any developer can contribute adapters:

```typescript
import { UniversalAdapter } from '@idiomark/adapters'

export default class MyPlatformAdapter implements UniversalAdapter {
  async register(): Promise<void> {
    // Register with community registry
  }

  async fetchContent(user: string): Promise<UniversalContent[]> {
    // Fetch from your platform
  }

  normalizeContent(raw: any): UniversalNormalizedContent {
    // Normalize to PCP intermediate format
  }
}
```

### 3.2 Adapter Requirements

- **Schema Compliance** — Must output PCP intermediate format
- **Privacy** — Only public data, no private content
- **Rate Limits** — Respect platform rate limits
- **Testing** — Must include test suite

### 3.3 Platform Categories

| Category | Current | Vision |
|----------|---------|--------|
| Social Media | 12+ | ∞ |
| Development | 7+ | ∞ |
| Forums | 6+ | ∞ |
| Content | 12+ | ∞ |
| Professional | 3+ | ∞ |
| Gaming | 7+ | ∞ |
| Health | 4+ | ∞ |
| Email | 2+ | ∞ |
| **TOTAL** | 60 | ∞ |

---

## 4. Cross-Platform Knowledge Graphs

Extract expertise that emerges from content across multiple platforms:

```json
{
  "personality_universal": {
    "domains_unlimited": [
      {
        "name": "cross_platform_development",
        "confidence": 0.94,
        "sources": ["github", "stackoverflow", "devto", "reddit"],
        "evidence_count": 847
      }
    ]
  }
}
```

---

## 5. Cultural Adaptation

V2 enables AI responses that adapt to cultural context:

```typescript
const culturalResponse = await reader.respond(
  "Explain this concept",
  {
    targetCulture: "jp",
    formality: "high",
    indirectness: 0.8
  }
)
```

---

## 6. Temporal Personality Evolution

Track how personality evolves over time:

```json
{
  "temporal_evolution": {
    "2024-01": {
      "voice": { "formality": 0.7, "humor": 0.3 },
      "domains": ["javascript", "react"]
    },
    "2024-06": {
      "voice": { "formality": 0.5, "humor": 0.6 },
      "domains": ["javascript", "react", "rust"]
    },
    "2025-01": {
      "voice": { "formality": 0.4, "humor": 0.7 },
      "domains": ["javascript", "react", "rust", "ai"]
    }
  }
}
```

---

## 7. Binary Format

V2 introduces `.pcpb` binary files for:
- Efficient storage and fast parsing
- Support for additional data types
- Section-level permissions
- Compression and encryption

---

## 8. Roadmap

### Phase 1: Foundation ✅
- Core PCP format
- 60+ adapters
- CLI, SDK, Web
- Multi-language documentation

### Phase 2: Extended Dimensions 🔄
- Big Five integration
- Linguistic markers
- Cognitive patterns
- Universal adapter framework

### Phase 3: Universal Platform ⏳
- Cultural adaptation
- Temporal evolution
- Community adapter marketplace
- Infinite platform support
- Binary format

---

## Conclusion

PCP v2 represents the future of personality capture:

- **Infinite Platform Support** — Any platform through community adapters
- **Extended Dimensions** — Big Five, linguistic markers, cognitive patterns
- **Cultural Adaptation** — Personality varies by cultural context
- **Temporal Evolution** — Personality tracked over time
- **Binary Format** — Efficient, encrypted, permissioned

This vision builds on the stable foundation of PCP v1 to enable AI that feels authentically human across every platform, culture, and context.

---

**Copyright © 2026 PCP Protocol Contributors**

**License**: MIT
