# Curtis + PCP Integration Strategy

**Date**: 2026-02-16
**Status**: Draft
**Priority**: HIGH - Strategic convergence opportunity

---

## Executive Summary

Curtis AI OS and PCP Protocol are two halves of the same vision:
- **Curtis**: Enterprise-grade AI orchestration platform
- **PCP**: Personality characterization layer

Combined, they become **the AI Operating System that knows you** - a category-defining product that competitors cannot replicate.

---

## Why This Integration Matters

### The Gap in Current AI Systems

```
Current AI Stack:
┌─────────────────────────────────────┐
│  AI Application (Claude, Cursor)    │
├─────────────────────────────────────┤
│  Orchestration (varies by app)      │
├─────────────────────────────────────┤
│  Personality Layer ← MISSING        │
├─────────────────────────────────────┤
│  Data Sources (APIs, databases)     │
└─────────────────────────────────────┘
```

### What Curtis + PCP Provides

```
Curtis + PCP Stack:
┌─────────────────────────────────────┐
│  Curtis AI OS (orchestration)       │
├─────────────────────────────────────┤
│  PCP (personality layer) ← WE OWN   │
├─────────────────────────────────────┤
│  59 Adapters (data sources)         │
└─────────────────────────────────────┘
```

---

## Strategic Value

| Dimension | Curtis Alone | PCP Alone | Combined |
|-----------|--------------|-----------|----------|
| **Differentiation** | Generic AI OS | Niche protocol | Category creator |
| **Moat** | Architecture | 59 adapters | Architecture + data + adapters |
| **Enterprise value** | Infrastructure | Enhancement | Complete solution |
| **Network effects** | Limited | Limited | Multiplicative |
| **Competitive pressure** | Easy to replicate | Easy to ignore | Hard to compete with |

---

## Integration Architecture

### Component Mapping

```
CURTIS COMPONENT              PCP INTEGRATION
─────────────────             ───────────────
Voice Gateway          →      PCP Voice Profile
  - user_preferences           - voice.tone
  - voice_config               - voice.formality, humor, enthusiasm

Brain Orchestrator     →      PCP Personality Context
  - _generate_plan()           - personality.domains
  - preferences                - personality.values
  - context                    - personality.knowledge

Skills (Node.js)       →      PCP-Aware Execution
  - tool invocations           - personality patterns
  - response generation        - communication style

Federation             →      PCP Profile Sync
  - multi-tenant               - tenant-isolated profiles
  - user_id                    - user-owned data
```

### Data Flow

```
1. USER SPEAKS
   Voice Input → Speech Recognition → Transcription

2. CURTIS LOADS PERSONALITY (NEW)
   user_id + tenant_id → PCP Profile Lookup → Personality Context

3. BRAIN GENERATES PLAN (ENHANCED)
   Goal + Context + Personality → Personalized Plan

4. SKILLS EXECUTE (ENHANCED)
   Plan + Personality → Personality-Aware Execution

5. CURTIS RESPONDS (ENHANCED)
   Result + Personality → TTS Config → Voice Output
```

---

## Implementation Phases

### Phase 1: Schema Alignment (Week 1)

**Goal**: Define how PCP data structures map to Curtis contracts

**Tasks**:
- [ ] Create `personality.json` schema in Curtis contracts
- [ ] Extend `voice.json` with PCP voice mapping
- [ ] Extend plan request schema with personality reference
- [ ] Document field mappings

**Deliverables**:
- `contracts/schemas/personality.json`
- Updated `contracts/schemas/voice.json`
- Mapping documentation

### Phase 2: Python Personality Package (Week 2)

**Goal**: Create `curtis-personality` Python package for Brain

**Tasks**:
- [ ] Create `packages/personality-python/` in Curtis
- [ ] Implement PCP file loader
- [ ] Implement personality lookup by user_id/tenant_id
- [ ] Create voice profile → TTS config mapper
- [ ] Add caching layer

**Deliverables**:
- `curtis-personality` Python package
- PyPI-ready distribution

### Phase 3: Brain Integration (Week 3)

**Goal**: Make orchestrator personality-aware

**Tasks**:
- [ ] Add personality loading to `CurtisContractsBrain`
- [ ] Enhance `_generate_plan()` with personality context
- [ ] Add personality hints to tool invocations
- [ ] Update logging/metrics for personality tracking

**Deliverables**:
- Updated `contracts_brain.py`
- Personality-aware plan generation

### Phase 4: Voice Integration (Week 4)

**Goal**: Make TTS personality-aware

**Tasks**:
- [ ] Create voice profile → TTS config mapping
- [ ] Update voice gateway to use personality
- [ ] Test voice output with different personalities

**Deliverables**:
- Personality-aware TTS
- Voice quality tests

### Phase 5: Skills Integration (Week 5-6)

**Goal**: Make skills personality-aware

**Tasks**:
- [ ] Update skill invocation schema with personality context
- [ ] Create example personality-aware skill
- [ ] Document skill personality best practices

**Deliverables**:
- Personality-aware skill template
- Example implementation

### Phase 6: Adapter Integration (Future)

**Goal**: Use PCP's 59 adapters as Curtis data sources

**Tasks**:
- [ ] Create adapter bridge (Node.js adapters → Curtis skills)
- [ ] Implement on-demand personality extraction
- [ ] Build profile sync for federation

**Deliverables**:
- Full adapter ecosystem integration

---

## Schema Definitions

### personality.json (New)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PCP Personality Profile",
  "description": "Personality profile from PCP Protocol",
  "type": "object",
  "properties": {
    "profile_id": {
      "type": "string",
      "description": "Unique PCP profile identifier"
    },
    "voice": {
      "type": "object",
      "properties": {
        "tone": {
          "type": "object",
          "properties": {
            "primary": { "type": "string" },
            "confidence": { "type": "number", "minimum": 0, "maximum": 1 }
          }
        },
        "formality": { "type": "number", "minimum": 0, "maximum": 1 },
        "humor": { "type": "number", "minimum": 0, "maximum": 1 },
        "enthusiasm": { "type": "number", "minimum": 0, "maximum": 1 },
        "directness": { "type": "number", "minimum": 0, "maximum": 1 }
      }
    },
    "patterns": {
      "type": "object",
      "properties": {
        "emoji_usage": {
          "type": "object",
          "properties": {
            "frequency": { "type": "string", "enum": ["low", "medium", "high"] },
            "top_emojis": { "type": "array", "items": { "type": "string" } }
          }
        },
        "sentence_length": {
          "type": "object",
          "properties": {
            "preference": { "type": "string", "enum": ["concise", "moderate", "detailed"] }
          }
        }
      }
    },
    "domains": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "confidence": { "type": "number" }
        }
      }
    },
    "values": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "sentiment": { "type": "string", "enum": ["positive", "neutral", "negative"] }
        }
      }
    }
  }
}
```

### Voice Schema Extension

Add to existing `voice.json`:

```json
{
  "pcp_profile": {
    "type": "object",
    "description": "PCP personality profile for personalized responses",
    "properties": {
      "enabled": { "type": "boolean", "default": true },
      "profile_id": { "type": "string" },
      "voice_override": {
        "type": "object",
        "properties": {
          "tone": { "type": "string" },
          "formality": { "type": "number" }
        }
      }
    }
  }
}
```

---

## Voice Mapping Rules

### PCP Voice → Curtis TTS

| PCP Field | Curtis TTS Field | Mapping |
|-----------|------------------|---------|
| `voice.enthusiasm` | `voice_config.speed` | 0.5→0.9, 0.7→1.0, 0.9→1.2 |
| `voice.humor` | `voice_config.pitch` | 0.3→-5, 0.5→0, 0.7→5, 0.9→10 |
| `voice.formality` | `voice_config.voice_id` | >0.7→"professional", <0.3→"casual", else→"neutral" |
| `voice.directness` | `user_preferences.response_style` | >0.7→"brief", <0.3→"detailed", else→"conversational" |

### PCP Tone → Curtis Response

| PCP Tone | Plan Generation | Response Style |
|----------|-----------------|----------------|
| `direct` | Fewer steps, action-focused | Concise, minimal explanation |
| `casual` | Conversational steps | Friendly, some humor |
| `formal` | Structured, documented steps | Professional, thorough |
| `enthusiastic` | Optimistic projections | Energetic, positive |

---

## Federation Considerations

### Multi-Tenant Personality Storage

```
Tenant A
├── User 1 → pcp://tenant-a/users/1/profile.pcp
├── User 2 → pcp://tenant-a/users/2/profile.pcp
└── User 3 → pcp://tenant-a/users/3/profile.pcp

Tenant B
├── User 1 → pcp://tenant-b/users/1/profile.pcp
└── User 2 → pcp://tenant-b/users/2/profile.pcp
```

### Profile Resolution

```python
async def load_personality(tenant_id: str, user_id: str) -> PersonalityProfile:
    # 1. Check local cache
    cached = await cache.get(f"pcp:{tenant_id}:{user_id}")
    if cached:
        return cached

    # 2. Load from storage
    profile_path = f"pcp://{tenant_id}/users/{user_id}/profile.pcp"
    profile = await pcp_loader.load(profile_path)

    # 3. Cache for future use
    await cache.set(f"pcp:{tenant_id}:{user_id}", profile, ttl=3600)

    return profile
```

---

## Success Metrics

### Technical Metrics

| Metric | Target |
|--------|--------|
| Personality load time | <50ms (cached) |
| Plan generation overhead | <10ms |
| Profile cache hit rate | >95% |
| Voice personalization accuracy | >85% user satisfaction |

### Business Metrics

| Metric | Target |
|--------|--------|
| Curtis deployments using PCP | 100% (default) |
| User satisfaction improvement | +20% vs generic responses |
| Enterprise adoption | 10 pilots in 6 months |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Profile loading adds latency | Async loading, caching, graceful degradation |
| Missing profiles | Default to generic personality |
| Profile staleness | TTL-based cache invalidation + manual refresh |
| Privacy concerns | Tenant isolation, user-owned data model |

---

## Dependencies

### Curtis Side
- NATS JetStream (existing)
- Python 3.11+ (existing)
- Redis for caching (new)

### PCP Side
- @pcp/core (existing)
- Python bindings (new - `curtis-personality` package)
- Profile storage backend (configurable)

---

## Timeline

```
Week 1: Schema Alignment
Week 2: Python Personality Package
Week 3: Brain Integration
Week 4: Voice Integration
Week 5-6: Skills Integration
Future: Full Adapter Integration
```

**MVP**: End of Week 4 (personality-aware voice responses)
**Full Integration**: End of Week 6
**Ecosystem**: Ongoing

---

## Next Steps

1. **TODAY**: Review this strategy doc
2. **TOMORROW**: Create `personality.json` schema
3. **THIS WEEK**: Complete Phase 1 (Schema Alignment)

---

## Related Documents

- [MCP Integration Strategy](./2026-02-15-mcp-integration-strategy.md)
- [Intelligent Interoperability Category](./2026-02-15-intelligent-interoperability-category.md)
- [Curtis Architecture Docs](../../curtis/docs/) (external)
