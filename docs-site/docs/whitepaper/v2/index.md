# PCP v2.0: Universal Personality Capture

**Status**: Vision | **Version**: 2.0.0 | **Date**: February 2026

*This document captures the aspirational vision for PCP v2.0. For current stable specification, see [v1.0](../v1/). For historical origins, see [v0.0](../v0/).*

---

## Abstract

PCP Protocol v2.0 represents the **universal vision** — extending beyond 60 stable adapters to **infinite platform support** through community-driven framework expansion.

This document describes the aspirational architecture where any developer can build adapters for any platform, and where PCP evolves from capturing basic communication style to modeling complete human personality across psychological frameworks.

**v2.0 is experimental and aspirational.** Features described here are forward-looking and may not be fully implemented.

---

## Table of Contents

1. [Universal Vision](#1-universal-vision)
2. [Extended Personality Dimensions](#2-extended-personality-dimensions)
3. [Universal Adapter Framework](#3-universal-adapter-framework)
4. [Cross-Platform Knowledge Graphs](#4-cross-platform-knowledge-graphs)
5. [Cultural Adaptation](#5-cultural-adaptation)
6. [Temporal Personality Evolution](#6-temporal-personality-evolution)
7. [Implementation Roadmap](#7-implementation-roadmap)

---

## 1. Universal Vision

### 1.1 From 60 to Infinity

**PCP v1.0**: 60 stable adapters across 10 categories
**PCP v2.0 Vision**: Unlimited adapters through community framework

The transition from fixed platform set to universal framework enables:

- **Any Platform**: Developers can create adapters for any platform with public content
- **Future-Proof**: New platforms automatically supported as community builds adapters
- **Global Scale**: Local platforms, regional networks, niche communities

### 1.2 Universal Personality Capture

Beyond current dimensions (voice, patterns, domains, values, knowledge), v2.0 introduces:

| Category | v1.0 | v2.0 Vision |
|----------|-------|----------------|
| **Core Dimensions** | Voice, patterns, domains, values, knowledge | ✓ |
| **Big Five** | ✗ | Openness, conscientiousness, extraversion, agreeableness, neuroticism |
| **Linguistic Markers** | ✗ | First/third person usage, pronoun patterns, article ratios |
| **Cognitive Patterns** | ✗ | Analytical/concrete thinking, narrative structure, reasoning style |
| **Cultural Dimensions** | ✗ | Communication style by culture, formality levels |
| **Temporal Evolution** | ✗ | Personality changes over time |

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
      "impersonal_pronouns": 0.02,
      "articles": 0.15,
      "prepositions": 0.11,
      "conjunctions": 0.06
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
import { UniversalAdapter } from '@pcp/adapters'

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

### 3.2 Adapter Verification

- **Schema Compliance**: Must output PCP intermediate format
- **Privacy**: Only public data, no private content
- **Rate Limits**: Respect platform rate limits
- **Testing**: Must include test suite

### 3.3 Platform Categories (Vision)

| Category | v1.0 Count | v2.0 Vision |
|----------|------------|---------------|
| Social Media | 12+ | ∞ (all platforms) |
| Development | 7+ | ∞ (all platforms) |
| Forums | 6+ | ∞ (all forums) |
| Content | 12+ | ∞ (all platforms) |
| Professional | 3+ | ∞ (all networks) |
| Gaming | 7+ | ∞ (all platforms) |
| Health | 4+ | ∞ (all platforms) |
| Email | 2+ | ∞ (all providers) |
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
      },
      {
        "name": "technical_leadership",
        "confidence": 0.89,
        "sources": ["linkedin", "github", "medium"],
        "evidence_count": 234
      }
    ]
  }
}
```

---

## 5. Cultural Adaptation

V2.0 enables AI responses that adapt to cultural context:

```typescript
const culturalResponse = await reader.respond(
  "Explain this concept",
  {
    targetCulture: "jp",  // Japanese communication style
    formality: "high",    // Keigo (honorifics)
    indirectness: 0.8      // High context communication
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

## 7. Implementation Roadmap

### 7.1 Phase 1: Foundation (v1.0)
- ✅ Core PCP format (voice, patterns, domains, values, knowledge)
- ✅ 60 stable adapters
- ✅ CLI, SDK, Web demo
- ✅ Multi-language documentation

### 7.2 Phase 2: Extended Dimensions (v2.0-beta)
- 🔄 Big Five integration
- 🔄 Linguistic markers
- 🔄 Cognitive patterns
- 🔄 Universal adapter framework

### 7.3 Phase 3: Universal Platform (v2.0)
- ⏳ Cultural adaptation
- ⏳ Temporal evolution
- ⏳ Community adapter marketplace
- ⏳ ∞ platform support

---

## Conclusion

PCP v2.0 represents the aspirational vision for universal personality capture:
- **Infinite Platform Support**: Any platform through community adapters
- **Extended Dimensions**: Big Five, linguistic markers, cognitive patterns
- **Cultural Adaptation**: Personality varies by cultural context
- **Temporal Evolution**: Personality tracked over time

This vision builds on the stable foundation of PCP v1.0 to enable AI that feels authentically human across every platform, culture, and context.

---

**Copyright © 2026 PCP Protocol Contributors**

**License**: MIT
