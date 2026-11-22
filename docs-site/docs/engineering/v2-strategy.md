# PCP V2 Strategy: Meta-Style Parallel Development

## Philosophy

Instead of "breaking changes" or major version churn, we're taking a **Meta/Facebook-style approach**:

- **V1 Core (Stable)** - Battle-tested, backward compatible, boring but reliable
- **V2 Beta (Experimental)** - Research-backed dimensions running in parallel
- **Data-Driven Graduation** - Usage/feedback determines what moves from V2 → V1

This is how you ship: **stable product + beta experiments simultaneously**.

---

## Architecture

### PCP File Structure

```typescript
interface IdiomarkFile {
  pcp: string              // "1.0.0" or "2.0.0-beta"
  personality: Personality  // V1 core (always present)
  personality_v2?: PersonalityV2  // V2 experimental (optional)
}
```

### Personality Versions

| Version | Status | Fields | When to Use |
|----------|----------|---------|-------------|
| **V1** | Stable | `voice`, `patterns`, `domains`, `values`, `knowledge` | Production, guaranteed compatibility |
| **V2** | Beta | `big_five`, `linguistic_markers`, `communication_style`, `cognitive_patterns`, `emotional_patterns`, `social_dynamics` | Experiments, research validation |

### Fallback Behavior

```typescript
// Readers/generators automatically use V2 if available, fall back to V1
export function buildResponsePromptFromIdiomarkFile(pcpFile, message, options) {
  const personality = pcpFile.personality_v2 || pcpFile.personality
  return pcpFile.personality_v2
    ? buildResponsePromptV2(pcpFile.personality_v2, message, options)
    : buildResponsePrompt(pcpFile.personality, message, options)
}
```

---

## V2 Experimental Dimensions

### 1. Big Five (OCEAN) Model

Research-backed personality psychology standard:

```typescript
big_five: {
  openness: number           // curiosity, creativity, adventure
  conscientiousness: number  // discipline, organization
  extraversion: number        // social energy
  agreeableness: number       // empathy, cooperation
  neuroticism: number        // emotional stability (low = stable)
}
```

**Why**: Most studied personality model in psychology. Better than custom tone attributes.

**Success metric**: LLM outputs that feel more "coherent" in personality

---

### 2. Linguistic Markers

Subtle language patterns from psycholinguistics research:

```typescript
linguistic_markers: {
  pronouns: {
    first_person_singular: number  // "I" = self-focus
    first_person_plural: number    // "we" = group identity
  },
  hedging: {
    frequency: 'low' | 'medium' | 'high'
    common_hedges: ["maybe", "perhaps", "might be"]
  },
  absolutist_language: {
    frequency: number
    common_absolutes: ["always", "never", "every"]
  }
}
```

**Why**: Research shows pronoun/hedging patterns strongly predict personality.

**Success metric**: Generated responses match hedging/absolutist patterns

---

### 3. Communication Style

```typescript
communication_style: {
  question_frequency: number
  self_disclosure: number
  task_vs_social: number           // -1 (task) to 1 (social)
  conflict_approach: 'direct' | 'diplomatic' | 'avoidant'
}
```

**Why**: Captures interaction style that simple "tone" misses.

**Success metric**: Chat feels more natural/consistent

---

### 4. Cognitive Patterns

```typescript
cognitive_patterns: {
  thinking_style: 'analytical' | 'intuitive' | 'creative'
  decision_making: 'quick' | 'deliberate' | 'data_driven'
  information_processing: 'detailed' | 'big_picture'
}
```

**Why**: HOW someone thinks matters as much as WHAT they think.

**Success metric**: Responses show consistent reasoning patterns

---

### 5. Emotional Patterns

```typescript
emotional_patterns: {
  baseline_tone: 'optimistic' | 'neutral' | 'realistic'
  expressiveness: number
  emotional_contagion: number       // picks up others' emotions
}
```

**Why**: "Enthusiasm" alone is too crude.

**Success metric**: Emotional range feels more human

---

### 6. Social Dynamics

```typescript
social_dynamics: {
  leadership_style: 'directive' | 'collaborative' | 'supportive'
  status_orientation: number
  humor_targets: {
    self_deprecating: boolean
    targets_others: boolean
  }
}
```

**Why**: How people navigate hierarchy/groups.

**Success metric**: Social interactions feel authentic

---

## Graduation Criteria

Each V2 dimension has clear **success metrics**. When data shows:

| Metric Threshold | Action |
|-----------------|--------|
| >80% positive feedback | Consider graduating to V1 core |
| &gt;10k usage with &lt;10% fallback | Make standard in V1 |
| Clear correlation with user satisfaction | Bake into next minor version |

This is how you **iterate without breaking**.

---

## Usage

### For Users

```typescript
import { IdiomarkReader, loadReader } from '@idiomark/core'

// Load a PCP file - automatically uses V2 if available
const reader = await loadReader('./my-personality.pcp.json')

// Check if V2 data is present
const summary = reader.getPersonalitySummary()
// summary will include V2 fields if personality_v2 exists

// Generate response - automatically uses best available personality data
const response = await reader.respond("What's your opinion?")
```

### For Developers

```typescript
import { buildResponsePromptFromIdiomarkFile } from '@idiomark/core'

// Automatically uses V2 or falls back to V1
const prompt = buildResponsePromptFromIdiomarkFile(pcpFile, userMessage, {
  userName: 'User',
  task: 'Answer the question'
})

// Send to LLM...
```

---

## Versioning Strategy

### PCP Version Strings

- `1.0.0` - V1 core only (stable)
- `1.1.0` - V1 core + some V2 features graduated
- `2.0.0-beta` - V2 experimental active
- `2.0.0` - V2 becomes stable (future)

### Migration Path

1. **Phase 1** (Now): V2 data optional, parallel extraction
2. **Phase 2**: Track metrics on V2 dimensions
3. **Phase 3**: Graduate successful V2 features to V1
4. **Phase 4**: V1.1.0 with proven V2 features as core

---

## Research Sources

- [LMLPA: Language Model Linguistic Personality Assessment](https://direct.mit.edu/coli/article/51/2/599/127544/LMLPA-Language-Model-Linguistic-Personality) - MIT
- [Extracting Personality Traits from Online Texts (IJIRSET, 2026)](https://www.ijirset.com/upload/2026/january/62_Extracting%20Personality%20Traits%20from%20Online%20Traits.pdf)
- [Big Five personality model](https://en.wikipedia.org/wiki/Big_Five_personality_traits) - OCEAN
- [Psycholinguistic markers research](https://www.researchgate.net/publication/397105791_Linguistic_feature_selection_for_personality_trait_identification_from_textual_data) - Feature selection for personality identification

---

## Summary

- ✅ V1 stays stable, never breaks
- ✅ V2 experiments run in parallel
- ✅ Backward compatible - old files still work
- ✅ Forward compatible - new code detects and uses V2
- ✅ Data-driven - metrics guide what graduates
- ✅ Research-backed - dimensions from actual psycholinguistics

**This is how you ship personality.**