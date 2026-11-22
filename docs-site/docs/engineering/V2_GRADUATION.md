# PCP V2 Graduation Criteria Timeline

**Version**: 1.0.0 | **Last Updated**: 2026-02-11 | **Status**: Active

---

## Executive Summary

This document defines the criteria, timeline, and process for graduating V2 experimental features to stable V1 core. V2 dimensions must prove their value through data before becoming part of the stable protocol.

**Key Principle**: Graduation is data-driven, not opinion-based. Features graduate when metrics show clear value.

---

## Graduation Framework

### The Graduation Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    V2 TO V1 GRADUATION PIPELINE                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐          │
│  │ V2      │───▶│ COLLECT │───▶│ ANALYZE │───▶│ DECIDE  │          │
│  │ RELEASE │    │ DATA    │    │ METRICS│    │         │          │
│  └─────────┘    └────┬────┘    └────┬────┘    └────┬────┘          │
│                      │              │              │                      │
│                      ▼              ▼              ▼                      │
│                 ┌─────────┐   ┌─────────┐   ┌─────────┐             │
│                 │  1000+  │   │Stat Sig │   │GRADUATE│             │
│                 │extractions│   │p < 0.05│   │OR ITER │             │
│                 └─────────┘   └─────────┘   └─────────┘             │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Graduation Decision Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│  START: V2 dimension released in beta                                    │
│         │                                                               │
│         ▼                                                               │
│    ┌─────────────┐                                                       │
│    │ Collect for  │                                                       │
│    │ 30 days min │                                                       │
│    └──────┬──────┘                                                       │
│           │                                                              │
│           ▼                                                              │
│    ┌─────────────┐     NO      ┌─────────────┐                           │
│    │ Minimum     │────────────▶│ Continue    │                           │
│    │ 1000        │             | collecting  │                           │
│    │ extractions?│             | for 30 more │                           │
│    └──────┬──────┘             | days       │                           │
│           │ YES                └─────────────┘                           │
│           ▼                                                              │
│    ┌─────────────┐                                                       │
│    │ Calculate   │                                                       │
│    │ metrics     │                                                       │
│    └──────┬──────┘                                                       │
│           │                                                              │
│           ▼                                                              │
│    ┌─────────────┐                                                       │
│    │ All criteria │                                                       │
│    │ met?        │                                                       │
│    └──────┬──────┘                                                       │
│           │                                                              │
│     ┌─────┴─────┐                                                        │
│     │ YES       │ NO                                                       │
│     ▼          ▼                                                          │
│ ┌────────┐ ┌────────┐                                                      │
│ │GRADUATE││ ITERATE│                                                      │
│ │ TO V1  ││ PROMPT │                                                      │
│ └────────┘ └────────┘                                                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Graduation Criteria by Dimension

### Dimension 1: Big Five (OCEAN)

**Likelihood of Graduation**: HIGH | **Expected Timeline**: Month 3-4

| Criterion | Threshold | Weight | Status |
|-----------|-----------|---------|--------|
| **Extraction Success Rate** | > 98% | 10% | ⬜ |
| **Research Validation** | Correlation r > 0.7 | 25% | ⬜ |
| **User Preference** | > 60% prefer V2 output | 20% | ⬜ |
| **Usage** | > 1,000 extractions | 15% | ⬜ |
| **Performance** | < 500ms overhead | 10% | ⬜ |
| **Authenticity Rating** | > 4.0/5.0 | 20% | ⬜ |
| **TOTAL** | Weighted score > 70% | 100% | ⬜ |

**Why High Likelihood**:
- Strong scientific foundation (Big Five is gold standard)
- Clear validation path (IPIP-NEO correlation)
- High user demand for personality depth

**Graduation Checklist**:
- [ ] Extracted from 1,000+ profiles
- [ ] Validated against IPIP-NEO inventory (n > 50)
- [ ] Correlation r > 0.7 for all 5 traits
- [ ] User preference > 60% in A/B tests
- [ ] Performance overhead < 500ms
- [ ] Documentation complete
- [ ] Migration path tested

**Graduation Date Target**: 2026-05

---

### Dimension 2: Linguistic Markers

**Likelihood of Graduation**: HIGH | **Expected Timeline**: Month 4-5

| Criterion | Threshold | Weight | Status |
|-----------|-----------|---------|--------|
| **Accuracy vs LIWC** | > 95% accuracy | 30% | ⬜ |
| **Extraction Success Rate** | > 99% (rule-based) | 15% | ⬜ |
| **Performance** | < 50ms for 10k words | 20% | ⬜ |
| **User Feedback** | Positive feedback > 70% | 15% | ⬜ |
| **Usage** | > 500 extractions | 10% | ⬜ |
| **Documentation** | Complete examples | 10% | ⬜ |
| **TOTAL** | Weighted score > 70% | 100% | ⬜ |

**Why High Likelihood**:
- Rule-based (no LLM dependency)
- Fast performance
- Validated against LIWC research

**Graduation Checklist**:
- [ ] Tested against LIWC2015 on 100+ texts
- [ ] Accuracy > 95% for pronoun detection
- [ ] Accuracy > 90% for hedge/absolutist detection
- [ ] Performance < 50ms for 10,000 words
- [ ] Positive user feedback > 70%

**Graduation Date Target**: 2026-06

---

### Dimension 3: Communication Style

**Likelihood of Graduation**: MEDIUM | **Expected Timeline**: Month 5-6

| Criterion | Threshold | Weight | Status |
|-----------|-----------|---------|--------|
| **Extraction Success Rate** | > 95% | 15% | ⬜ |
| **User Preference** | > 55% prefer V2 | 25% | ⬜ |
| **Usage** | > 1,000 extractions | 15% | ⬜ |
| **A/B Test Significance** | p < 0.05 | 20% | ⬜ |
| **Response Quality** | > 4.0/5.0 | 15% | ⬜ |
| **Documentation** | Complete examples | 10% | ⬜ |
| **TOTAL** | Weighted score > 70% | 100% | ⬜ |

**Why Medium Likelihood**:
- Less research foundation than Big Five
- More subjective to extract
- User preference may vary by use case

**Graduation Date Target**: 2026-07

---

### Dimension 4: Cognitive Patterns

**Likelihood of Graduation**: MEDIUM | **Expected Timeline**: Month 6-8

| Criterion | Threshold | Weight | Status |
|-----------|-----------|---------|--------|
| **Extraction Success Rate** | > 90% | 15% | ⬜ |
| **Expert Validation** | > 70% agreement | 30% | ⬜ |
| **User Preference** | > 55% prefer V2 | 25% | ⬜ |
| **Usage** | > 500 extractions | 10% | ⬜ |
| **Documentation** | Complete examples | 10% | ⬜ |
| **Case Studies** | 3+ documented examples | 10% | ⬜ |
| **TOTAL** | Weighted score > 70% | 100% | ⬜ |

**Why Medium/Lower Likelihood**:
- Difficult to validate objectively
- More abstract than other dimensions
- May not generalize across use cases

**Graduation Date Target**: 2026-08

---

### Dimension 5: Emotional Patterns

**Likelihood of Graduation**: MEDIUM | **Expected Timeline**: Month 7-9

| Criterion | Threshold | Weight | Status |
|-----------|-----------|---------|--------|
| **Extraction Success Rate** | > 90% | 15% | ⬜ |
| **User Preference** | > 55% prefer V2 | 30% | ⬜ |
| **Usage** | > 500 extractions | 15% | ⬜ |
| **Response Quality** | > 3.8/5.0 | 20% | ⬜ |
| **Use Case Clarity** | Clear applications | 10% | ⬜ |
| **Documentation** | Complete examples | 10% | ⬜ |
| **TOTAL** | Weighted score > 70% | 100% | ⬜ |

**Graduation Date Target**: 2026-09

---

### Dimension 6: Social Dynamics

**Likelihood of Graduation**: LOW/MEDIUM | **Expected Timeline**: Month 8-10

| Criterion | Threshold | Weight | Status |
|-----------|-----------|---------|--------|
| **Extraction Success Rate** | > 85% | 15% | ⬜ |
| **User Preference** | > 50% prefer V2 | 25% | ⬜ |
| **Usage** | > 300 extractions | 15% | ⬜ |
| **Expert Validation** | > 60% agreement | 25% | ⬜ |
| **Use Case Clarity** | Clear applications | 10% | ⬜ |
| **Documentation** | Complete examples | 10% | ⬜ |
| **TOTAL** | Weighted score > 70% | 100% | ⬜ |

**Why Lower Likelihood**:
- Most abstract dimension
- Difficult to validate
- May not apply to all use cases

**Graduation Date Target**: 2026-10

---

## Timeline Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      GRADUATION TIMELINE                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  2026-05           2026-06           2026-07           2026-08       │
│  │                  │                  │                  │               │
│  ▼                  ▼                  ▼                  ▼               │
│  ┌────────┐        ┌────────┐        ┌────────┐        ┌────────┐      │
│  │BIG FIVE│────────▶│LINGUISTIC│────────▶│COMM     │────────▶│COGNITIVE│      │
│  │V1.1    │        │MARKERS  │        │STYLE    │        │PATTERNS │      │
│  │         │        │V1.1      │        │V1.1     │        │V1.1     │      │
│  └────────┘        └────────┘        └────────┘        └────────┘      │
│                                                                         │
│  2026-09           2026-10                                            │
│  │                  │                                                  │
│  ▼                  ▼                                                  │
│  ┌────────┐        ┌────────┐                                            │
│  │EMOTIONAL│────────▶│SOCIAL   │                                            │
│  │PATTERNS │        │DYNAMICS │                                            │
│  │V1.1?    │        │V1.1?    │                                            │
│  └────────┘        └────────┘                                            │
│                                                                         │
│  Legend:                                                                  │
│    ───────  Expected graduation                                           │
│    ─ ─ ─ ─  Possible graduation (data dependent)                            │
│    ?        Uncertain (may not graduate)                                    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Graduation Process

### Step 1: Data Collection (Minimum 30 Days)

- Track extraction success rate
- Monitor usage statistics
- Collect user feedback
- Run A/B tests

### Step 2: Metrics Calculation (Week 1 after collection)

```typescript
interface GraduationMetrics {
  dimension: string
  collectionPeriod: {
    start: Date
    end: Date
    extractions: number
  }

  performance: {
    successRate: number
    avgDuration: number
    overheadMs: number
  }

  quality: {
    userPreference: number  // % prefer V2
    avgRating: number
    statisticallySignificant: boolean
  }

  validation: {
    researchCorrelation?: number  // For Big Five
    liwcAccuracy?: number        // For Linguistic Markers
    expertAgreement?: number     // For subjective dimensions
  }

  summary: {
    weightedScore: number
    passesThreshold: boolean
    recommendation: 'GRADUATE' | 'ITERATE' | 'EXTEND' | 'DEPRECATE'
  }
}
```

### Step 3: Graduation Review (Bi-weekly meeting)

**Attendees**:
- Core team lead
- Data analyst
- Quality assurance
- Documentation (if graduating)

**Agenda**:
1. Review metrics for each dimension
2. Discuss user feedback
3. Assess research validation
4. Make graduation decision
5. Plan next steps

### Step 4: Graduation Execution (If approved)

#### 4.1 Update Types

```typescript
// packages/core/src/types-v1.1.ts
export interface PersonalityV1_1 extends Personality {
  // V1 core (unchanged)
  voice: Voice
  patterns: Patterns
  domains: Domain[]
  values: Value[]
  knowledge: Knowledge

  // Graduated V2 features
  big_five?: BigFivePersonality  // Graduated from V2
  linguistic_markers?: LinguisticMarkers  // Graduated from V2
}
```

#### 4.2 Update Prompts

```typescript
// V1.1 prompt now includes graduated dimensions
export function buildResponsePromptV1_1(
  personality: PersonalityV1_1,
  message: string,
  options: PromptOptions
): string {
  let prompt = buildV1Core(personality, message, options)

  // Add graduated dimensions if present
  if (personality.big_five) {
    prompt += buildBigFivePrompt(personality.big_five)
  }

  if (personality.linguistic_markers) {
    prompt += buildLinguisticMarkersPrompt(personality.linguistic_markers)
  }

  return prompt
}
```

#### 4.3 Migration Guide

```typescript
// packages/core/src/migration/v1-to-v1.1.ts
export function migrateV1ToV1_1(pcpV1: IdiomarkFile): IdiomarkFileV1_1 {
  // If file already has personality_v2, copy graduated fields
  if ('personality_v2' in pcpV1 && pcpV1.personality_v2) {
    return {
      ...pcpV1,
      pcp: '1.1.0',
      personality: {
        ...pcpV1.personality,
        big_five: pcpV1.personality_v2.big_five,
        linguistic_markers: pcpV1.personality_v2.linguistic_markers
      },
      personality_v2: undefined  // Clean up
    }
  }

  // Otherwise, just update version
  return {
    ...pcpV1,
    pcp: '1.1.0'
  }
}
```

#### 4.4 Release Notes

```markdown
# PCP 1.1.0 Release Notes

## Graduated Features

### Big Five (OCEAN) Personality
- Graduated from experimental V2 to stable V1
- Based on Costa & McCrae Five Factor Model
- Validated against IPIP-NEO inventory (r > 0.7)

### Linguistic Markers
- Graduated from experimental V2 to stable V1
- Based on LIWC2015 research
- Pronoun usage, hedging, absolutist language detection

## Migration

Existing PCP files work unchanged. To use new features:
- Re-extract with `--include-v1.1` flag
- Or run migration tool on existing V2 files

## API Changes

```typescript
// New V1.1 personality interface
import type { PersonalityV1_1 } from '@idiomark/core'

const personality: PersonalityV1_1 = {
  // V1 fields
  voice: { ... },
  // NEW: Graduated V2 fields
  big_five: { ... },
  linguistic_markers: { ... }
}
```
```

---

## Non-Graduation Outcomes

### ITERATE: Improve and Retest

**When**:
- Metrics are close but not quite there
- Clear path to improvement identified

**Action**:
- Refine extraction prompts
- Adjust algorithms
- Extend collection period by 30 days
- Re-evaluate

### EXTEND: Extend Collection Period

**When**:
- Insufficient data collected
- Usage is growing but not at threshold

**Action**:
- Continue collecting for 30 more days
- Monitor metrics weekly
- Re-evaluate at end of extension

### DEPRECATE: Remove from V2

**When**:
- Consistently poor metrics
- Low user interest
- Better alternatives exist

**Action**:
- Mark as deprecated in V2
- Remove from documentation
- Remove from next V2 version

---

## Governance

### Graduation Committee

**Members**:
- Technical Lead (Chair)
- Data Analyst
- Quality Assurance
- User Advocate (optional)

**Authority**:
- Can approve graduation with ≥ 3/4 vote
- Can require additional data unanimously
- Technical lead has veto power

### Appeals Process

If a dimension is not graduated:
1. Committee provides written rationale
2. Community can submit appeal with data
3. Committee re-evaluates within 2 weeks

---

## Tracking Dashboard

```typescript
// Public dashboard at https://pcp.dev/v2/progress
interface GraduationDashboard {
  dimensions: Array<{
    name: string
    status: 'BETA' | 'IN_REVIEW' | 'GRADUATED' | 'DEPRECATED'
    metrics: GraduationMetrics
    targetDate: Date
    progress: number  // % to graduation threshold
  }>

  summary: {
    totalGraduated: number
    inBeta: number
    underReview: number
    deprecated: number
  }
}
```

---

## Summary

| Dimension | Target Month | Likelihood | Status |
|-----------|--------------|-------------|--------|
| Big Five | 2026-05 | HIGH | Beta |
| Linguistic Markers | 2026-06 | HIGH | Beta |
| Communication Style | 2026-07 | MEDIUM | Beta |
| Cognitive Patterns | 2026-08 | MEDIUM | Beta |
| Emotional Patterns | 2026-09 | MEDIUM | Beta |
| Social Dynamics | 2026-10 | LOW/MEDIUM | Beta |

**Next Milestone**: First dimension graduation review in 2026-05

---

**Document Owner**: PCP Graduation Committee
**Review Cadence**: Bi-weekly
**Last Updated**: 2026-02-11
**Next Review**: 2026-03-01
