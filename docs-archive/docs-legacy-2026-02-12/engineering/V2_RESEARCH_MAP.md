# PCP V2 Research Implementation Map

**Version**: 1.0.0 | **Last Updated**: 2026-02-11 | **Status**: Active

---

## Executive Summary

This document maps PCP V2 personality dimensions to their scientific research foundations, providing the theoretical basis for implementation and validation.

**Key Principle**: Every V2 dimension should be grounded in published psycholinguistics research.

---

## Research Sources Overview

| Dimension | Primary Research | Validation Method | Implementation |
|-----------|------------------|-------------------|-----------------|
| **Big Five** | Costa & McCrae (1992) | IPIP-NEO correlation | LLM extraction |
| **Linguistic Markers** | LIWC (Pennebaker) | LIWC software comparison | Rule-based analysis |
| **Communication Style** | Norton (1983), research on questioning | A/B user testing | LLM extraction |
| **Cognitive Patterns** | Cognitive style literature | Expert evaluation | LLM extraction |
| **Emotional Patterns** | Emotional intelligence research | User preference testing | LLM extraction |
| **Social Dynamics** | Social psychology research | User feedback | LLM extraction |

---

## 1. Big Five (OCEAN) Personality Model

### Research Foundation

**Primary Source**: Costa, P. T., & McCrae, R. R. (1992). *Revised NEO Personality Inventory (NEO-PI-R)*

**Theory**: The Five Factor Model is the most scientifically-validated personality framework:

| Trait | Description | High Score | Low Score |
|-------|-------------|-------------|------------|
| **Openness** | Curiosity, creativity, preference for variety | Imaginative, adventurous | Practical, conventional |
| **Conscientiousness** | Organization, discipline, achievement-striving | Organized, reliable | Spontaneous, flexible |
| **Extraversion** | Social energy, assertiveness, positive emotions | Outgoing, energetic | Reserved, solitary |
| **Agreeableness** | Empathy, cooperation, trust | Friendly, compassionate | Challenging, competitive |
| **Neuroticism** | Emotional stability (reverse-coded) | Low = Stable, calm | High = Sensitive, anxious |

### Implementation Strategy

**Approach**: LLM-based extraction with validation against IPIP-NEO inventory

```typescript
// Prompt Engineering Strategy
const BIG_FIVE_EXTRACTION_PROMPT = `
You are a personality psychologist analyzing text samples.

For each of the Big Five traits, provide:
1. Score (0.0 - 1.0)
2. Confidence (0.0 - 1.0)
3. Evidence (quotes from text)

SCORING GUIDE:
Openness: Look for curiosity, creativity, new experiences
  - High: "I love exploring new ideas", "Let's try something different"
  - Low: "I prefer established methods", "This is how we've always done it"

Conscientiousness: Look for organization, planning, reliability
  - High: "I have a detailed plan", "I always meet deadlines"
  - Low: "I'll figure it out as I go", "I work better spontaneously"

Extraversion: Look for social energy, enthusiasm
  - High: "I love meeting new people", "Let's collaborate on this"
  - Low: "I prefer working alone", "I need quiet to think"

Agreeableness: Look for empathy, cooperation, harmony
  - High: "Let's find a solution that works for everyone", "I understand your perspective"
  - Low: "This approach is wrong", "I disagree strongly"

Neuroticism: Look for emotional expression, stress, worry
  - High (low stability): "I'm worried about this", "This is stressful"
  - Low (high stability): "I'm confident this will work", "No concerns here"

Text to analyze:
{{text_samples}}

Output JSON:
{
  "big_five": {
    "openness": {"score": 0.0-1.0, "confidence": 0.0-1.0, "evidence": ["quote1", "quote2"]},
    ...
  }
}
`
```

### Validation Protocol

```typescript
// Validate against IPIP-NEO-120 inventory results
interface BigFiveValidation {
  pcpScores: BigFivePersonality
  ipipScores: BigFivePersonality
  correlation: number  // Pearson r
  significant: boolean  // p < 0.05
}

async function validateBigFive(
  extractedPersonality: BigFivePersonality,
  ipipScores: BigFivePersonality
): Promise<BigFiveValidation> {
  const correlations = {
    openness: pearson(extractedPersonality.openness, ipipScores.openness),
    conscientiousness: pearson(extractedPersonality.conscientiousness, ipipScores.conscientiousness),
    extraversion: pearson(extractedPersonality.extraversion, ipipScores.extraversion),
    agreeableness: pearson(extractedPersonality.agreeableness, ipipScores.agreeableness),
    neuroticism: pearson(extractedPersonality.neuroticism, ipipScores.neuroticism)
  }

  const avgCorrelation = mean(Object.values(correlations))

  return {
    pcpScores: extractedPersonality,
    ipipScores,
    correlation: avgCorrelation,
    significant: avgCorrelation > 0.7  // Target correlation
  }
}
```

**Success Criteria**:
- Pearson correlation r > 0.7 for each trait
- Statistically significant (p < 0.01)
- Tested on minimum 50 validated profiles

---

## 2. Linguistic Markers

### Research Foundation

**Primary Source**: Pennebaker, J. W., et al. (2015). *The Development and Psychometric Properties of LIWC2015*

**Theory**: Language use patterns reveal psychological states:

| Marker | Psychological Meaning | Research Finding |
|---------|----------------------|------------------|
| **First-person singular (I, me, my)** | Self-focus, depression, insecurity | Higher use in depression, lower status |
| **First-person plural (we, us, our)** | Group identity, social connection | Higher in team-oriented contexts |
| **Second-person (you, your)** | Audience focus, engagement | Higher in persuasive communication |
| **Hedging (maybe, perhaps)** | Uncertainty, politeness | Higher in academic writing, cross-cultural |
| **Absolutist words (always, never)** | Certainty, rigidity | Higher in authoritarian thinking |

### Implementation Strategy

**Approach**: Rule-based pattern matching (no LLM needed)

```typescript
// LIWC-inspired word lists
const LIWC_CATEGORIES = {
  // Pronouns
  pronoun_i: ['i', 'me', 'my', 'mine', 'myself'],
  pronoun_we: ['we', 'us', 'our', 'ours', 'ourselves'],
  pronoun_you: ['you', 'your', 'yours', 'yourself', 'yourselves'],

  // Hedges
  hedges: [
    'maybe', 'perhaps', 'possibly', 'might', 'could', 'may',
    'sort of', 'kind of', 'somewhat', 'rather', 'quite',
    'appear', 'seem', 'tend to'
  ],

  // Absolutist words
  absolutist: [
    'always', 'never', 'every', 'all', 'none', 'nothing',
    'absolutely', 'completely', 'totally', 'entirely', 'perfectly',
    'impossible', 'certainly', 'undoubtedly'
  ]
}

export class LinguisticMarkerAnalyzer {
  analyze(text: string): LinguisticMarkers {
    const tokens = text.toLowerCase().split(/\s+/)
    const wordCount = tokens.length

    // Count pronouns
    const iPronouns = this.countCategory(tokens, LIWC_CATEGORIES.pronoun_i)
    const wePronouns = this.countCategory(tokens, LIWC_CATEGORIES.pronoun_we)
    const youPronouns = this.countCategory(tokens, LIWC_CATEGORIES.pronoun_you)

    // Count hedges
    const hedgeCount = this.countCategory(tokens, LIWC_CATEGORIES.hedges)
    const hedgeFrequency = this.classifyFrequency(hedgeCount / wordCount)

    // Count absolutist words
    const absolutistCount = this.countCategory(tokens, LIWC_CATEGORIES.absolutist)
    const absolutistFrequency = absolutistCount / wordCount

    return {
      pronouns: {
        first_person_singular: iPronouns / wordCount,
        first_person_plural: wePronouns / wordCount,
        second_person: youPronouns / wordCount
      },
      hedging: {
        frequency: hedgeFrequency,
        common_hedges: this.extractTopMatches(text, LIWC_CATEGORIES.hedges, 5)
      },
      absolutist_language: {
        frequency: absolutistFrequency,
        common_absolutes: this.extractTopMatches(text, LIWC_CATEGORIES.absolutist, 5)
      }
    }
  }

  private countCategory(tokens: string[], category: string[]): number {
    const set = new Set(category)
    return tokens.filter(t => set.has(t)).length
  }

  private classifyFrequency(ratio: number): 'low' | 'medium' | 'high' {
    if (ratio < 0.02) return 'low'
    if (ratio < 0.05) return 'medium'
    return 'high'
  }
}
```

### Validation Protocol

```typescript
// Compare against LIWC2015 software output
interface LIWCValidation {
  marker: string
  pcpValue: number
  liwcValue: number
  accuracy: number  // Should be > 95%
}

async function validateLinguisticMarkers(
  textSamples: string[]
): Promise<LIWCValidation[]> {
  const results: LIWCValidation[] = []

  for (const text of textSamples) {
    const pcpMarkers = new LinguisticMarkerAnalyzer().analyze(text)
    const liwcMarkers = await runLIWC(text)

    results.push({
      marker: 'first_person_singular',
      pcpValue: pcpMarkers.pronouns.first_person_singular,
      liwcValue: liwcMarkers.pronoun.i,
      accuracy: 1 - Math.abs(pcpMarkers.pronouns.first_person_singular - liwcMarkers.pronoun.i)
    })
    // ... other markers
  }

  return results
}
```

**Success Criteria**:
- > 95% accuracy compared to LIWC2015
- Correlation r > 0.95 for pronoun counts
- < 5% false positive rate for hedges/absolutists

---

## 3. Communication Style

### Research Foundation

**Primary Sources**:
- Norton, R. (1983). *Communicator Style*
- Research on questioning patterns in conversation

**Theory**: Communication style varies systematically across individuals:

| Dimension | Research Finding | Behavioral Indicator |
|-----------|------------------|-------------------|
| **Question Frequency** | Varies by expertise, gender, culture | % of questions in text |
| **Self-Disclosure** | Increases intimacy, trust | Personal information sharing |
| **Task vs Social Focus** | Related to personality, context | Ratio of task/social content |
| **Conflict Approach** | Cultural and individual differences | Direct, diplomatic, avoidant |
| **Explanation Style** | Cognitive style differences | Word count, detail level |

### Implementation Strategy

```typescript
const COMMUNICATION_STYLE_PROMPT = `
Analyze communication style from the following text samples:

For each dimension, provide:
1. Value or classification
2. Confidence (0.0 - 1.0)
3. Evidence (quotes)

DIMENSIONS:

Question Frequency (0.0 - 1.0):
- High (0.7+): Asks many questions, seeks input
- Medium (0.3-0.7): Balanced questions and statements
- Low (<0.3): Makes statements, rarely asks

Self-Disclosure (0.0 - 1.0):
- High: Shares personal feelings, experiences
- Medium: Some personal sharing
- Low: Professional, impersonal

Task vs Social (-1.0 to 1.0):
- Negative (-1.0): Purely task-focused, no social content
- Neutral (0.0): Balanced
- Positive (1.0): Purely social, relationship-focused

Conflict Approach:
- Direct: "This won't work because..."
- Diplomatic: "I see your point, however..."
- Avoidant: Changes subject, uses humor
- Collaborative: "Let's find a solution together"

Explanation Style:
- Terse: Minimal detail, brief responses
- Concise: Essential info only
- Balanced: Appropriate detail
- Detailed: Comprehensive explanations

Text:
{{text_samples}}

Output JSON:
{
  "communication_style": {
    "question_frequency": 0.0-1.0,
    "self_disclosure": 0.0-1.0,
    "task_vs_social": -1.0 to 1.0,
    "conflict_approach": "direct|diplomatic|avoidant|collaborative",
    "explanation_style": "terse|concise|balanced|detailed",
    "confidence": 0.0-1.0,
    "evidence": {...}
  }
}
`
```

### Validation Protocol

- **Expert rating**: Have communication experts evaluate extracted styles
- **Inter-rater reliability**: Cohen's kappa > 0.7
- **User feedback**: A/B testing of generated responses

---

## 4. Cognitive Patterns

### Research Foundation

**Primary Sources**:
- Sternberg, R. J. (1997). *Thinking Styles*
- Research on cognitive style differences

**Theory**: People have characteristic thinking patterns:

| Pattern | Description | Behavioral Markers |
|----------|-------------|-------------------|
| **Analytical** | Breaks down problems, systematic | "Let me analyze this step by step" |
| **Intuitive** | Gut-based, pattern recognition | "My instinct tells me..." |
| **Creative** | Imaginative, novel approaches | "What if we tried..." |
| **Pragmatic** | Practical, results-oriented | "What's the fastest solution?" |

### Implementation Strategy

```typescript
const COGNITIVE_PATTERNS_PROMPT = `
Analyze cognitive patterns from text samples:

Thinking Style:
- Analytical: Uses logic, breaks down problems, systematic
- Intuitive: Relies on instinct, pattern recognition
- Creative: Imaginative, unconventional approaches
- Pragmatic: Practical, results-focused

Decision Making:
- Quick: Decisive, acts on available info
- Deliberate: Thorough analysis before deciding
- Collaborative: Seeks input before deciding
- Data-driven: Requires evidence/data

Information Processing:
- Detailed: Examines all aspects
- Big Picture: Focuses on overall patterns
- Synthesizing: Integrates multiple sources

Learning Preference:
- Theoretical: Prefers concepts and models
- Hands-on: Learns by doing
- Observational: Learns by watching

Text:
{{text_samples}}

Output JSON:
{
  "cognitive_patterns": {
    "thinking_style": "...",
    "decision_making": "...",
    "information_processing": "...",
    "learning_preference": "...",
    "confidence": 0.0-1.0
  }
}
`
```

---

## 5. Emotional Patterns

### Research Foundation

**Primary Sources**:
- Emotional intelligence research (Goleman, Salovey & Mayer)
- Affect theory

**Theory**: Emotional expression varies systematically:

| Pattern | Description | Behavioral Markers |
|----------|-------------|-------------------|
| **Baseline Tone** | General emotional outlook | Optimistic, neutral, pessimistic language |
| **Expressiveness** | Emotional range in communication | Variety of emotion words |
| **Emotional Contagion** | Sensitivity to others' emotions | Mirroring, empathy responses |
| **Emotion Diversity** | Range of emotions expressed | Count of unique emotion words |

### Implementation Strategy

```typescript
const EMOTIONAL_PATTERNS_PROMPT = `
Analyze emotional patterns from text samples:

Baseline Tone:
- Optimistic: Generally positive, hopeful language
- Neutral: Balanced positive and negative
- Realistic: Acknowledges both positives and constraints
- Pessimistic: Generally negative, cautious

Expressiveness (0.0 - 1.0):
- High: Wide range of emotions, expressive
- Medium: Some emotional variety
- Low: Reserved, limited emotional range

Emotional Contagion (0.0 - 1.0):
- High: Picks up and mirrors others' emotions
- Medium: Some emotional sensitivity
- Low: Emotionally independent

Text:
{{text_samples}}

Output JSON:
{
  "emotional_patterns": {
    "baseline_tone": "optimistic|neutral|realistic|pessimistic",
    "expressiveness": 0.0-1.0,
    "emotional_contagion": 0.0-1.0,
    "emotion_word_diversity": "low|medium|high",
    "confidence": 0.0-1.0
  }
}
`
```

---

## 6. Social Dynamics

### Research Foundation

**Primary Sources**:
- Leadership style research (Lewin, Lippitt, White)
- Power dynamics research

**Theory**: Social behavior patterns reveal personality:

| Pattern | Description | Behavioral Markers |
|----------|-------------|-------------------|
| **Leadership Style** | Approach to leading groups | Directive, collaborative, supportive |
| **Status Orientation** | Importance placed on hierarchy | Formal language, authority references |
| **Humor Targets** | What person jokes about | Self, others, situations, taboos |

### Implementation Strategy

```typescript
const SOCIAL_DYNAMICS_PROMPT = `
Analyze social dynamics from text samples:

Leadership Style:
- Directive: "Here's what we need to do", "I'll handle this"
- Collaborative: "What do you think?", "Let's work together"
- Supportive: "How can I help?", "What do you need?"
- Situational: Adapts based on context

Status Orientation (0.0 - 1.0):
- High: Formal titles, respect for hierarchy
- Low: Informal, egalitarian

Humor Targets:
- Self-deprecating: Makes self the butt of jokes
- Targets others: Jokes about other people
- Targets situations: Finds humor in circumstances
- Taboo topics: Topics joked about

Text:
{{text_samples}}

Output JSON:
{
  "social_dynamics": {
    "leadership_style": "directive|collaborative|supportive|situational",
    "status_orientation": 0.0-1.0,
    "humor_targets": {
      "self_deprecating": true/false,
      "targets_others": true/false,
      "targets_situations": true/false,
      "taboo_topics": ["topic1", "topic2"]
    },
    "confidence": 0.0-1.0
  }
}
`
```

---

## Research Validation Timeline

| Phase | Duration | Activities | Success Criteria |
|-------|----------|-------------|------------------|
| **Literature Review** | 2 weeks | Compile research papers, define dimensions | All dimensions have sources |
| **Prototype** | 4 weeks | Implement extraction methods | All dimensions extractable |
| **Validation** | 8 weeks | Compare to validated instruments | Correlation > 0.7 |
| **Refinement** | 4 weeks | Improve prompts based on validation | Quality targets met |
| **Documentation** | 2 weeks | Document research basis | Public research doc |

---

## References

1. Costa, P. T., & McCrae, R. R. (1992). *Revised NEO Personality Inventory (NEO-PI-R)*. Psychological Assessment Resources.

2. Pennebaker, J. W., Boyd, R. L., Jordan, K., & Blackburn, K. (2015). *The Development and Psychometric Properties of LIWC2015*. UT Austin.

3. Goldberg, L. R. (1990). *An alternative "description of personality": The Big-Five factor structure*. Journal of Personality and Social Psychology.

4. Norton, R. (1983). *Communicator style: The construction of a taxonomic scale*. Communication Yearbook.

5. Sternberg, R. J. (1997). *Thinking Styles*. Cambridge University Press.

6. Goleman, D. (1995). *Emotional Intelligence*. Bantam Books.

---

**Document Owner**: PCP Research Team
**Last Updated**: 2026-02-11
**Next Review**: 2026-03-11
