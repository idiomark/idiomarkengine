# PCP Extraction SDK Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a functional personality extraction SDK that can extract personality from text and create valid .pcp files.

**Architecture:** Extend the existing packages/core extractor with a Twitter platform adapter, improve the analyzer with real NLP analysis, and create a developer-friendly SDK package.

**Tech Stack:** TypeScript, Zod for validation, Vitest for testing, natural/node-nlp for text analysis

---

## Part A: Core Analyzer Enhancement

### Task 1: Add real text analysis to analyzer.ts

**Files:**
- Modify: `packages/core/src/analyzer.ts`
- Create: `packages/core/src/analyzer-nlp.ts`
- Test: `packages/core/src/__tests__/analyzer-nlp.test.ts`

**Step 1: Write the failing test for NLP analysis**

Create `packages/core/src/__tests__/analyzer-nlp.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { analyzeTextPatterns } from '../analyzer-nlp'

describe('analyzeTextPatterns', () => {
  it('should calculate sentence length statistics', () => {
    const text = 'Hello world. This is a test sentence. Short one. This one is longer and has more words in it.'
    const result = analyzeTextPatterns(text)

    expect(result.sentence_length.mean).toBeGreaterThan(0)
    expect(result.sentence_length.stddev).toBeGreaterThanOrEqual(0)
  })

  it('should detect emoji usage', () => {
    const text = 'Hello 🚀 world 💻 this is 🔥 great!'
    const result = analyzeTextPatterns(text)

    expect(result.emoji_usage.frequency).toBe('high')
    expect(result.emoji_usage.top_emojis).toContain('🚀')
  })

  it('should calculate punctuation frequency', () => {
    const text = 'Wow! This is amazing! Really? Yes! Cool.'
    const result = analyzeTextPatterns(text)

    expect(result.punctuation.exclamation_frequency).toBeGreaterThan(0)
    expect(result.punctuation.question_frequency).toBeGreaterThan(0)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd packages/core && pnpm test analyzer-nlp.test.ts`
Expected: FAIL - module not found

**Step 3: Create the NLP analyzer module**

Create `packages/core/src/analyzer-nlp.ts`:

```typescript
import type { Patterns } from './types'

/**
 * Analyze text patterns for personality extraction
 */
export function analyzeTextPatterns(text: string): Patterns {
  const sentences = extractSentences(text)
  const words = extractWords(text)
  const emojis = extractEmojis(text)

  return {
    sentence_length: calculateSentenceStats(sentences),
    emoji_usage: analyzeEmojiUsage(emojis),
    punctuation: analyzePunctuation(text),
    capitalization: analyzeCapitalization(text)
  }
}

function extractSentences(text: string): string[] {
  // Split on sentence-ending punctuation
  return text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
}

function extractWords(text: string): string[] {
  return text
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 0)
}

function extractEmojis(text: string): string[] {
  const emojiRegex = /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu
  return text.match(emojiRegex) || []
}

function calculateSentenceStats(sentences: string[]): { mean: number; stddev: number } {
  if (sentences.length === 0) return { mean: 0, stddev: 0 }

  const lengths = sentences.map(s => s.split(/\s+/).length)
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length
  const variance = lengths.reduce((sum, l) => sum + Math.pow(l - mean, 2), 0) / lengths.length
  const stddev = Math.sqrt(variance)

  return { mean: Math.round(mean * 10) / 10, stddev: Math.round(stddev * 10) / 10 }
}

function analyzeEmojiUsage(emojis: string[]): Patterns['emoji_usage'] {
  const frequency: Patterns['emoji_usage']['frequency'] =
    emojis.length === 0 ? 'none' :
    emojis.length < 3 ? 'low' :
    emojis.length < 10 ? 'medium' : 'high'

  // Count emoji occurrences
  const counts = new Map<string, number>()
  emojis.forEach(e => counts.set(e, (counts.get(e) || 0) + 1))

  // Sort by frequency and take top 5
  const topEmojis = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([emoji]) => emoji)

  return {
    frequency,
    top_emojis: topEmojis
  }
}

function analyzePunctuation(text: string): Patterns['punctuation'] {
  const sentences = extractSentences(text)
  const totalSentences = sentences.length || 1

  const exclamations = (text.match(/!/g) || []).length
  const questions = (text.match(/\?/g) || []).length
  const ellipses = (text.match(/\.\.\./g) || []).length

  return {
    exclamation_frequency: Math.round((exclamations / totalSentences) * 100) / 100,
    question_frequency: Math.round((questions / totalSentences) * 100) / 100,
    ellipsis_usage: ellipses === 0 ? 'none' : ellipses < 3 ? 'low' : ellipses < 10 ? 'medium' : 'high'
  }
}

function analyzeCapitalization(text: string): Patterns['capitalization'] {
  const words = extractWords(text)
  const allCapsWords = words.filter(w => w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w))

  return {
    all_caps_frequency: words.length > 0 ? allCapsWords.length / words.length : 0,
    random_caps: false // Would need more sophisticated analysis
  }
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/core && pnpm test analyzer-nlp.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/core/src/analyzer-nlp.ts packages/core/src/__tests__/analyzer-nlp.test.ts
git commit -m "feat(core): add NLP text pattern analyzer

- Add sentence length statistics
- Add emoji usage detection
- Add punctuation frequency analysis
- Add capitalization analysis

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

### Task 2: Add voice trait analysis

**Files:**
- Modify: `packages/core/src/analyzer-nlp.ts`
- Test: `packages/core/src/__tests__/analyzer-nlp.test.ts`

**Step 1: Write the failing test for voice analysis**

Add to `packages/core/src/__tests__/analyzer-nlp.test.ts`:

```typescript
import { analyzeVoiceTraits } from '../analyzer-nlp'

describe('analyzeVoiceTraits', () => {
  it('should detect casual vs formal tone', () => {
    const casual = 'hey! wassup? gonna grab some food lol'
    const formal = 'I would like to inquire about the availability of your services.'

    const casualResult = analyzeVoiceTraits(casual)
    const formalResult = analyzeVoiceTraits(formal)

    expect(casualResult.formality).toBeLessThan(0.5)
    expect(formalResult.formality).toBeGreaterThan(0.5)
  })

  it('should detect enthusiasm from punctuation', () => {
    const enthusiastic = 'This is amazing!!! So excited!!! Wow!!!'
    const subdued = 'This is acceptable. It works as expected.'

    const enthResult = analyzeVoiceTraits(enthusiastic)
    const subdResult = analyzeVoiceTraits(subdued)

    expect(enthResult.enthusiasm).toBeGreaterThan(subdResult.enthusiasm)
  })

  it('should detect humor indicators', () => {
    const humorous = 'Why did the chicken cross the road? To get to the other side lol'
    const serious = 'The quarterly report shows a 15% increase in revenue.'

    const humResult = analyzeVoiceTraits(humorous)
    const serResult = analyzeVoiceTraits(serious)

    expect(humResult.humor).toBeGreaterThan(serResult.humor)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `cd packages/core && pnpm test analyzer-nlp.test.ts`
Expected: FAIL - analyzeVoiceTraits not exported

**Step 3: Add voice trait analysis**

Add to `packages/core/src/analyzer-nlp.ts`:

```typescript
import type { Voice } from './types'

// Common informal words/phrases
const INFORMAL_WORDS = ['hey', 'wassup', 'gonna', 'wanna', 'lol', 'omg', 'btw', 'tbh', 'idk', 'kinda', 'sorta', 'yeah', 'nope', 'yep']
const FORMAL_WORDS = ['would', 'could', 'shall', 'therefore', 'furthermore', 'moreover', 'consequently', 'accordingly', 'thus', 'hence']
const HUMOR_INDICATORS = ['lol', 'lmao', 'haha', 'hehe', 'hilarious', 'funny', 'joke', 'jk', 'rofl']

export function analyzeVoiceTraits(text: string): Partial<Voice> {
  const lowerText = text.toLowerCase()
  const words = extractWords(lowerText)

  return {
    formality: calculateFormality(words, lowerText),
    humor: calculateHumor(words, lowerText),
    sarcasm: calculateSarcasm(text, lowerText),
    enthusiasm: calculateEnthusiasm(text),
    directness: calculateDirectness(text)
  }
}

function calculateFormality(words: string[], text: string): number {
  let score = 0.5 // Start neutral

  // Check for informal words
  const informalCount = words.filter(w => INFORMAL_WORDS.includes(w)).length
  score -= informalCount * 0.05

  // Check for formal words
  const formalCount = words.filter(w => FORMAL_WORDS.some(f => text.includes(f))).length
  score += formalCount * 0.05

  // Check for contractions (informal)
  const contractions = (text.match(/\w+\'\w+/g) || []).length
  score -= contractions * 0.02

  // Check for sentence complexity
  const sentences = extractSentences(text)
  const avgLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / (sentences.length || 1)
  if (avgLength > 20) score += 0.1
  if (avgLength < 10) score -= 0.1

  return Math.max(0, Math.min(1, score))
}

function calculateHumor(words: string[], text: string): number {
  const humorCount = words.filter(w => HUMOR_INDICATORS.includes(w)).length
  const humorRatio = humorCount / (words.length || 1)
  return Math.min(1, humorRatio * 10 + 0.2)
}

function calculateSarcasm(originalText: string, lowerText: string): number {
  let score = 0.2 // Base low

  // Quotes often indicate sarcasm
  const quotedPhrases = (originalText.match(/"[^"]+"/g) || []).length
  score += quotedPhrases * 0.1

  // "Sure..." or "Right..." patterns
  if (/^(sure|right|yeah|ok)\.\.\./i.test(lowerText)) score += 0.3

  // Mixed caps can indicate sarcasm
  const mixedCaps = /[a-z][A-Z]|[A-Z]{2,}[a-z]/.test(originalText)
  if (mixedCaps) score += 0.2

  return Math.min(1, score)
}

function calculateEnthusiasm(text: string): number {
  let score = 0.5

  // Multiple exclamations
  const multiExclamations = (text.match(/!{2,}/g) || []).length
  score += multiExclamations * 0.15

  // All caps words
  const allCaps = (text.match(/\b[A-Z]{2,}\b/g) || []).length
  score += allCaps * 0.05

  // Positive words
  const positiveWords = ['amazing', 'awesome', 'incredible', 'fantastic', 'wonderful', 'love', 'best', 'great']
  const positiveCount = positiveWords.filter(w => text.toLowerCase().includes(w)).length
  score += positiveCount * 0.05

  return Math.min(1, Math.max(0, score))
}

function calculateDirectness(text: string): number {
  const sentences = extractSentences(text)
  let score = 0.5

  // Short sentences tend to be more direct
  const avgLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / (sentences.length || 1)
  if (avgLength < 8) score += 0.2
  if (avgLength > 20) score -= 0.2

  // Imperative verbs (commands)
  const imperatives = /^(go|do|make|get|take|give|let|put|try|use|check)/im
  if (imperatives.test(text)) score += 0.1

  return Math.max(0, Math.min(1, score))
}
```

**Step 4: Run test to verify it passes**

Run: `cd packages/core && pnpm test analyzer-nlp.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/core/src/analyzer-nlp.ts packages/core/src/__tests__/analyzer-nlp.test.ts
git commit -m "feat(core): add voice trait analysis

- Add formality detection
- Add humor detection
- Add sarcasm indicators
- Add enthusiasm calculation
- Add directness analysis

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

## Part B: Twitter Platform Adapter

### Task 3: Create Twitter adapter package structure

**Files:**
- Create: `packages/adapter-twitter/package.json`
- Create: `packages/adapter-twitter/tsconfig.json`
- Create: `packages/adapter-twitter/src/index.ts`
- Create: `packages/adapter-twitter/src/adapter.ts`
- Create: `packages/adapter-twitter/src/types.ts`

**Step 1: Create package directory and package.json**

Create `packages/adapter-twitter/package.json`:

```json
{
  "name": "@idiomark/adapter-twitter",
  "version": "0.1.0",
  "description": "Twitter/X platform adapter for PCP Protocol",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@idiomark/core": "workspace:*"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "vitest": "^1.2.0",
    "tsup": "^8.0.0"
  },
  "peerDependencies": {
    "twitter-api-v2": "^1.15.0"
  },
  "peerDependenciesMeta": {
    "twitter-api-v2": {
      "optional": true
    }
  }
}
```

**Step 2: Create tsconfig.json**

Create `packages/adapter-twitter/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "__tests__"]
}
```

**Step 3: Create types**

Create `packages/adapter-twitter/src/types.ts`:

```typescript
/**
 * Twitter adapter types
 */
export interface TwitterAuth {
  bearerToken?: string
  apiKey?: string
  apiSecret?: string
  accessToken?: string
  accessSecret?: string
}

export interface TwitterUser {
  id: string
  username: string
  name: string
  description?: string
  public_metrics?: {
    followers_count?: number
    following_count?: number
    tweet_count?: number
  }
}

export interface TwitterTweet {
  id: string
  text: string
  created_at: string
  public_metrics?: {
    like_count?: number
    retweet_count?: number
    reply_count?: number
  }
  user?: TwitterUser
}

export interface TwitterFetchOptions {
  username?: string
  userId?: string
  limit?: number
  includeReplies?: boolean
  includeRetweets?: boolean
  startDate?: Date
  endDate?: Date
}
```

**Step 4: Create base adapter stub**

Create `packages/adapter-twitter/src/adapter.ts`:

```typescript
import type { PlatformAdapter, NormalizedContent, RawContent, FetchOptions } from '@idiomark/core'
import type { TwitterAuth, TwitterTweet, TwitterFetchOptions } from './types'

/**
 * Twitter/X platform adapter for PCP extraction
 */
export class TwitterAdapter implements PlatformAdapter {
  readonly name = 'twitter'
  private auth: TwitterAuth
  private client: any = null

  constructor(auth: TwitterAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    // If no auth provided, return false
    if (!this.auth.bearerToken && !this.auth.apiKey) {
      return false
    }

    // Lazy load twitter-api-v2 if available
    try {
      const { TwitterApi } = await import('twitter-api-v2')

      if (this.auth.bearerToken) {
        this.client = new TwitterApi(this.auth.bearerToken)
      } else {
        this.client = new TwitterApi({
          appKey: this.auth.apiKey!,
          appSecret: this.auth.apiSecret!,
          accessToken: this.auth.accessToken!,
          accessSecret: this.auth.accessSecret!
        })
      }

      return true
    } catch {
      console.warn('twitter-api-v2 not installed. Install with: pnpm add twitter-api-v2')
      return false
    }
  }

  async fetchData(options: FetchOptions): Promise<TwitterTweet[]> {
    if (!this.client) {
      throw new Error('Not authenticated. Call authenticate() first.')
    }

    // This would use the actual Twitter API
    // For now, return empty array as placeholder
    throw new Error('Twitter API fetch not implemented. Use mock data for testing.')
  }

  normalize(tweet: TwitterTweet): NormalizedContent {
    return {
      id: tweet.id,
      platform: 'twitter',
      type: 'post',
      text: tweet.text,
      timestamp: tweet.created_at,
      author: {
        id: tweet.user?.id || 'unknown',
        username: tweet.user?.username || 'unknown',
        name: tweet.user?.name || 'Unknown'
      },
      metrics: {
        likes: tweet.public_metrics?.like_count,
        shares: tweet.public_metrics?.retweet_count,
        replies: tweet.public_metrics?.reply_count
      },
      raw: tweet
    }
  }

  /**
   * Create mock tweets for testing
   */
  static createMockTweets(count: number): TwitterTweet[] {
    const mockTexts = [
      'Just shipped a new feature! 🚀 So excited to see people use it.',
      'The key to good software is listening to users. Always be learning.',
      'Hot take: TypeScript is worth the learning curve. Fight me.',
      'Working on something cool today. Can\'t wait to share more soon!',
      'Why does debugging feel like detective work? Because it is. 🔍',
      'Remember: done is better than perfect. Ship it, iterate, improve.',
      'Coffee count: 3. Productivity level: questionable.',
      'Just had the best idea in the shower. Why didn\'t I write it down?!',
      'Open source is not just code. It\'s community, trust, and shared purpose.',
      'Testing in production is just live debugging with extra steps. Change my mind.'
    ]

    return Array.from({ length: count }, (_, i) => ({
      id: `mock_tweet_${i}`,
      text: mockTexts[i % mockTexts.length],
      created_at: new Date(Date.now() - i * 86400000).toISOString(),
      public_metrics: {
        like_count: Math.floor(Math.random() * 100),
        retweet_count: Math.floor(Math.random() * 20),
        reply_count: Math.floor(Math.random() * 10)
      },
      user: {
        id: 'mock_user_1',
        username: 'mockuser',
        name: 'Mock User'
      }
    }))
  }
}

export default TwitterAdapter
```

**Step 5: Create index.ts**

Create `packages/adapter-twitter/src/index.ts`:

```typescript
export { TwitterAdapter } from './adapter'
export type { TwitterAuth, TwitterTweet, TwitterUser, TwitterFetchOptions } from './types'
```

**Step 6: Commit**

```bash
git add packages/adapter-twitter/
git commit -m "feat(adapter-twitter): add Twitter platform adapter

- Add package structure
- Add Twitter auth types
- Add adapter with mock data support
- Add normalize function for tweets

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

### Task 4: Add Twitter adapter tests

**Files:**
- Create: `packages/adapter-twitter/src/__tests__/adapter.test.ts`

**Step 1: Write the test**

Create `packages/adapter-twitter/src/__tests__/adapter.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { TwitterAdapter } from '../adapter'

describe('TwitterAdapter', () => {
  describe('normalize', () => {
    it('should normalize a tweet to NormalizedContent', () => {
      const adapter = new TwitterAdapter({})
      const tweet = {
        id: '123',
        text: 'Hello world! This is a test tweet.',
        created_at: '2024-01-15T10:30:00Z',
        user: {
          id: '456',
          username: 'testuser',
          name: 'Test User'
        },
        public_metrics: {
          like_count: 10,
          retweet_count: 5,
          reply_count: 2
        }
      }

      const result = adapter.normalize(tweet)

      expect(result.id).toBe('123')
      expect(result.platform).toBe('twitter')
      expect(result.type).toBe('post')
      expect(result.text).toBe('Hello world! This is a test tweet.')
      expect(result.author.username).toBe('testuser')
      expect(result.metrics?.likes).toBe(10)
    })

    it('should handle missing optional fields', () => {
      const adapter = new TwitterAdapter({})
      const tweet = {
        id: '123',
        text: 'Minimal tweet',
        created_at: '2024-01-15T10:30:00Z'
      }

      const result = adapter.normalize(tweet)

      expect(result.author.username).toBe('unknown')
      expect(result.metrics).toBeUndefined()
    })
  })

  describe('createMockTweets', () => {
    it('should create mock tweets for testing', () => {
      const tweets = TwitterAdapter.createMockTweets(10)

      expect(tweets).toHaveLength(10)
      expect(tweets[0].id).toBe('mock_tweet_0')
      expect(tweets[0].text).toBeDefined()
      expect(tweets[0].created_at).toBeDefined()
    })

    it('should create varied timestamps', () => {
      const tweets = TwitterAdapter.createMockTweets(5)
      const timestamps = tweets.map(t => new Date(t.created_at).getTime())

      // Each tweet should be older than the previous
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeLessThan(timestamps[i - 1])
      }
    })
  })

  describe('authenticate', () => {
    it('should return false without auth', async () => {
      const adapter = new TwitterAdapter({})
      const result = await adapter.authenticate()

      expect(result).toBe(false)
    })
  })
})
```

**Step 2: Run test to verify it passes**

Run: `cd packages/adapter-twitter && pnpm test`
Expected: PASS

**Step 3: Commit**

```bash
git add packages/adapter-twitter/src/__tests__/
git commit -m "test(adapter-twitter): add adapter tests

- Test normalize function
- Test mock tweet generation
- Test authenticate without credentials

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

## Part C: SDK Package

### Task 5: Create SDK package structure

**Files:**
- Create: `packages/sdk/package.json`
- Create: `packages/sdk/src/index.ts`
- Create: `packages/sdk/src/extract.ts`
- Create: `packages/sdk/src/validate.ts`
- Test: `packages/sdk/src/__tests__/extract.test.ts`

**Step 1: Create package.json**

Create `packages/sdk/package.json`:

```json
{
  "name": "@idiomark/sdk",
  "version": "0.1.0",
  "description": "Developer SDK for PCP Protocol - extract, validate, and use personality profiles",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  },
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@idiomark/core": "workspace:*",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "vitest": "^1.2.0",
    "tsup": "^8.0.0"
  }
}
```

**Step 2: Create extract helper**

Create `packages/sdk/src/extract.ts`:

```typescript
import { PCPExtractor } from '@idiomark/core'
import type { PCPResult, ExtractionOptions } from '@idiomark/core'

export interface QuickExtractOptions {
  /** Text samples to analyze */
  texts: string[]
  /** Source name (default: 'text') */
  source?: string
  /** Timestamps for each text (optional) */
  timestamps?: string[]
  /** Enable verbose logging */
  verbose?: boolean
}

/**
 * Quick extract personality from text samples
 *
 * @example
 * ```ts
 * import { extractPersonality } from '@idiomark/sdk'
 *
 * const result = await extractPersonality({
 *   texts: [
 *     "I love building things! 🚀",
 *     "Just shipped a new feature.",
 *     "Open source is the future."
 *   ]
 * })
 *
 * console.log(result.personality.voice.formality) // 0.3
 * console.log(result.confidence) // 0.75
 * ```
 */
export async function extractPersonality(options: QuickExtractOptions): Promise<PCPResult> {
  const { texts, source = 'text', timestamps, verbose = false } = options

  const extractor = new PCPExtractor({
    sources: [source],
    sampleSize: texts.length,
    verbose
  })

  return extractor.extractFromText(texts, {
    platform: source,
    timestamps
  })
}

/**
 * Extract personality from a single text string
 */
export async function extractFromText(text: string): Promise<PCPResult> {
  return extractPersonality({ texts: [text] })
}

/**
 * Extract personality from multiple text strings
 */
export async function extractFromTexts(
  texts: string[],
  options?: { source?: string; timestamps?: string[] }
): Promise<PCPResult> {
  return extractPersonality({ texts, ...options })
}
```

**Step 3: Create validate helper**

Create `packages/sdk/src/validate.ts`:

```typescript
import type { PCPFile } from '@idiomark/core'

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

/**
 * Validate a PCP file structure
 *
 * @example
 * ```ts
 * import { validatePCPFile } from '@idiomark/sdk'
 *
 * const result = validatePCPFile(pcpFile)
 * if (!result.valid) {
 *   console.error('Invalid PCP file:', result.errors)
 * }
 * ```
 */
export function validatePCPFile(file: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Check if it's an object
  if (!file || typeof file !== 'object') {
    return { valid: false, errors: ['File must be an object'], warnings: [] }
  }

  const pcp = file as Record<string, any>

  // Required fields
  if (!pcp.pcp) errors.push('Missing required field: pcp (version)')
  if (!pcp.id) errors.push('Missing required field: id')
  if (!pcp.created) errors.push('Missing required field: created')
  if (!pcp.personality) errors.push('Missing required field: personality')

  // Validate version format
  if (pcp.pcp && !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(pcp.pcp)) {
    errors.push('Invalid version format. Expected: X.Y.Z or X.Y.Z-suffix')
  }

  // Validate personality structure
  if (pcp.personality) {
    const p = pcp.personality

    if (!p.voice) errors.push('Missing personality.voice')
    if (!p.patterns) errors.push('Missing personality.patterns')
    if (!p.domains) warnings.push('Missing personality.domains (optional but recommended)')
    if (!p.values) warnings.push('Missing personality.values (optional but recommended)')
    if (!p.knowledge) warnings.push('Missing personality.knowledge (optional but recommended)')

    // Validate voice values are in range 0-1
    if (p.voice) {
      const voiceFields = ['formality', 'humor', 'sarcasm', 'enthusiasm', 'directness']
      for (const field of voiceFields) {
        if (typeof p.voice[field] === 'number') {
          if (p.voice[field] < 0 || p.voice[field] > 1) {
            errors.push(`voice.${field} must be between 0 and 1`)
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  }
}

/**
 * Check if a value looks like a valid PCP file
 */
export function isPCPFile(value: unknown): value is PCPFile {
  const result = validatePCPFile(value)
  return result.valid
}
```

**Step 4: Create index.ts**

Create `packages/sdk/src/index.ts`:

```typescript
// Re-export core types
export type {
  PCPFile,
  PCPResult,
  Personality,
  Voice,
  Patterns,
  Domain,
  Value,
  Knowledge
} from '@idiomark/core'

// SDK functions
export { extractPersonality, extractFromText, extractFromTexts } from './extract'
export { validatePCPFile, isPCPFile } from './validate'
export type { QuickExtractOptions, ValidationResult } from './types'

// Version
export const SDK_VERSION = '0.1.0'
```

**Step 5: Create types.ts**

Create `packages/sdk/src/types.ts`:

```typescript
export interface QuickExtractOptions {
  texts: string[]
  source?: string
  timestamps?: string[]
  verbose?: boolean
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}
```

**Step 6: Commit**

```bash
git add packages/sdk/
git commit -m "feat(sdk): add developer SDK package

- Add extractPersonality helper
- Add validatePCPFile helper
- Add isPCPFile type guard
- Re-export core types

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

### Task 6: Add SDK tests

**Files:**
- Create: `packages/sdk/src/__tests__/extract.test.ts`
- Create: `packages/sdk/src/__tests__/validate.test.ts`

**Step 1: Write extract tests**

Create `packages/sdk/src/__tests__/extract.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { extractPersonality, extractFromText } from '../extract'

describe('extractPersonality', () => {
  it('should extract personality from text samples', async () => {
    const texts = [
      'I love building things! 🚀 This is amazing!',
      'Just shipped a new feature. Really excited about it.',
      'Open source is the future. Collaboration is key.'
    ]

    const result = await extractPersonality({ texts })

    expect(result.file).toBeDefined()
    expect(result.file.pcp).toBe('1.0.0')
    expect(result.file.personality).toBeDefined()
    expect(result.confidence).toBeGreaterThanOrEqual(0)
    expect(result.confidence).toBeLessThanOrEqual(1)
  })

  it('should include source in metadata', async () => {
    const result = await extractPersonality({
      texts: ['Test text'],
      source: 'twitter'
    })

    expect(result.metadata.sources).toContain('twitter')
  })
})

describe('extractFromText', () => {
  it('should extract from single text', async () => {
    const result = await extractFromText('Hello world!')

    expect(result.file).toBeDefined()
    expect(result.metadata.sampleSize).toBe(1)
  })
})
```

**Step 2: Write validate tests**

Create `packages/sdk/src/__tests__/validate.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { validatePCPFile, isPCPFile } from '../validate'
import type { PCPFile } from '@idiomark/core'

describe('validatePCPFile', () => {
  it('should validate a correct PCP file', () => {
    const file: PCPFile = {
      pcp: '1.0.0',
      id: 'test_123',
      created: '2024-01-15T10:00:00Z',
      updated: '2024-01-15T10:00:00Z',
      metadata: {
        entity: { type: 'human', sources: ['test'] },
        extraction: {
          date: '2024-01-15T10:00:00Z',
          sample_size: 1,
          timeframe: { from: '2024-01-01', to: '2024-01-15' }
        }
      },
      personality: {
        voice: {
          tone: { primary: 'casual', confidence: 0.8 },
          formality: 0.3,
          humor: 0.5,
          sarcasm: 0.2,
          enthusiasm: 0.7,
          directness: 0.6
        },
        patterns: {
          sentence_length: { mean: 10, stddev: 5 },
          emoji_usage: { frequency: 'medium', top_emojis: ['🚀'] },
          punctuation: { exclamation_frequency: 0.1, question_frequency: 0.05, ellipsis_usage: 'low' }
        },
        domains: [],
        values: [],
        knowledge: { frequent_terms: [], mentions: {}, topics: { primary: [] } }
      }
    }

    const result = validatePCPFile(file)

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('should fail for missing required fields', () => {
    const result = validatePCPFile({})

    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Missing required field: pcp (version)')
    expect(result.errors).toContain('Missing required field: id')
  })

  it('should fail for invalid version format', () => {
    const result = validatePCPFile({
      pcp: 'invalid',
      id: 'test',
      created: '2024-01-15',
      personality: {}
    })

    expect(result.errors).toContain('Invalid version format. Expected: X.Y.Z or X.Y.Z-suffix')
  })

  it('should fail for voice values out of range', () => {
    const result = validatePCPFile({
      pcp: '1.0.0',
      id: 'test',
      created: '2024-01-15',
      personality: {
        voice: {
          formality: 1.5 // Invalid: > 1
        },
        patterns: {}
      }
    })

    expect(result.errors).toContain('voice.formality must be between 0 and 1')
  })

  it('should return warnings for optional fields', () => {
    const result = validatePCPFile({
      pcp: '1.0.0',
      id: 'test',
      created: '2024-01-15',
      personality: {
        voice: {},
        patterns: {}
      }
    })

    expect(result.warnings.length).toBeGreaterThan(0)
  })
})

describe('isPCPFile', () => {
  it('should return true for valid files', () => {
    const file = {
      pcp: '1.0.0',
      id: 'test',
      created: '2024-01-15',
      updated: '2024-01-15',
      metadata: {},
      personality: {
        voice: {},
        patterns: {}
      }
    }

    expect(isPCPFile(file)).toBe(true)
  })

  it('should return false for invalid files', () => {
    expect(isPCPFile(null)).toBe(false)
    expect(isPCPFile({})).toBe(false)
    expect(isPCPFile('not an object')).toBe(false)
  })
})
```

**Step 3: Run tests**

Run: `cd packages/sdk && pnpm test`
Expected: PASS

**Step 4: Commit**

```bash
git add packages/sdk/src/__tests__/
git commit -m "test(sdk): add SDK tests

- Test extractPersonality function
- Test validatePCPFile function
- Test isPCPFile type guard

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

## Part D: Integration

### Task 7: Update workspace configuration

**Files:**
- Modify: `pnpm-workspace.yaml`

**Step 1: Verify workspace includes new packages**

Check that `pnpm-workspace.yaml` includes:
```yaml
packages:
  - 'packages/*'
```

If not, add it.

**Step 2: Install dependencies**

Run: `pnpm install`

**Step 3: Build all packages**

Run: `pnpm build`

**Step 4: Commit**

```bash
git add pnpm-lock.yaml
git commit -m "chore: update lockfile for new packages

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

### Task 8: Create example usage

**Files:**
- Create: `examples/extract-personality.ts`

**Step 1: Create example script**

Create `examples/extract-personality.ts`:

```typescript
/**
 * Example: Extract personality from text using PCP SDK
 */

import { extractPersonality, validatePCPFile } from '@idiomark/sdk'

async function main() {
  console.log('PCP Protocol - Personality Extraction Example\n')

  // Sample texts (e.g., from social media posts)
  const texts = [
    'Just shipped a new feature! 🚀 So excited to see people use it.',
    'The key to good software is listening to users. Always be learning.',
    'Hot take: TypeScript is worth the learning curve. The type safety is amazing.',
    'Working on something cool today. Can\'t wait to share more soon!',
    'Remember: done is better than perfect. Ship it, iterate, improve.',
    'Coffee count: 3. Productivity level: questionable. ☕',
    'Open source is not just code. It\'s community, trust, and shared purpose.',
    'Testing in production is just live debugging with extra steps.'
  ]

  console.log(`Analyzing ${texts.length} text samples...\n`)

  // Extract personality
  const result = await extractPersonality({
    texts,
    source: 'example',
    verbose: true
  })

  // Validate the result
  const validation = validatePCPFile(result.file)

  console.log('\n=== Results ===\n')
  console.log(`Valid: ${validation.valid}`)
  console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`)
  console.log(`Sample size: ${result.metadata.sampleSize}`)
  console.log(`Timeframe: ${result.metadata.timeframe}`)

  console.log('\n=== Personality ===\n')
  console.log('Voice:')
  console.log(`  Formality: ${result.file.personality.voice.formality.toFixed(2)}`)
  console.log(`  Humor: ${result.file.personality.voice.humor.toFixed(2)}`)
  console.log(`  Enthusiasm: ${result.file.personality.voice.enthusiasm.toFixed(2)}`)
  console.log(`  Directness: ${result.file.personality.voice.directness.toFixed(2)}`)

  console.log('\nPatterns:')
  console.log(`  Sentence length (mean): ${result.file.personality.patterns.sentence_length.mean}`)
  console.log(`  Emoji frequency: ${result.file.personality.patterns.emoji_usage.frequency}`)
  console.log(`  Top emojis: ${result.file.personality.patterns.emoji_usage.top_emojis.join(', ')}`)

  if (validation.warnings.length > 0) {
    console.log('\nWarnings:')
    validation.warnings.forEach(w => console.log(`  - ${w}`))
  }

  // Save to file (optional)
  // await result.save('./output')
}

main().catch(console.error)
```

**Step 2: Commit**

```bash
git add examples/extract-personality.ts
git commit -m "docs: add personality extraction example

Refs: 2026-02-19-pcp-extraction-sdk"
```

---

## Summary

This implementation plan covers:

1. **Core Analyzer Enhancement** - Real NLP analysis for text patterns and voice traits
2. **Twitter Adapter** - Platform-specific adapter with mock data support
3. **SDK Package** - Developer-friendly API for extraction and validation
4. **Integration** - Workspace updates and example usage

**Estimated time:** 2-3 hours

**Dependencies:**
- All tasks can run independently after the core types are in place
- Tests use mock data, no external API keys required

**Next steps after this plan:**
- Add more platform adapters (GitHub, Reddit)
- Add AI model integrations for using .pcp files
- Build web UI for personality visualization
- Add cryptographic signing for authenticity
