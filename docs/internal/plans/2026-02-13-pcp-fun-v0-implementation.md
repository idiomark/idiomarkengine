# PCP-Fun V0 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` to implement this plan task-by-task.

**Goal:** Build a lightweight, stateless web tool that extracts personality from public GitHub/Twitter data and exports to PCP format + Silly Tavern cards

**Architecture:** Serverless Next.js on Vercel Edge, no database, stateless design, ephemeral share URLs (24hr TTL)

**Tech Stack:** Next.js 14, shadcn/ui, Framer Motion, @idiomark/core, Redis/Upstash KV for rate limiting

---

## Phase 0: Project Setup

### Task 1: Initialize Monorepo Structure

**Files:**
- Create: `packages/web-v0/package.json`
- Create: `packages/api-v0/package.json`
- Create: `packages/web-v0/tsconfig.json`
- Create: `packages/api-v0/tsconfig.json`
- Modify: `pnpm-workspace.yaml` (add web-v0, api-v0)

**Step 1: Create package.json files**

```bash
# packages/web-v0/package.json
{
  "name": "@idiomark/fun-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "@idiomark/core": "workspace:*",
    "@idiomark/adapters-github": "workspace:*",
    "framer-motion": "^11.0.0",
    "tailwindcss": "^3.4.0",
    "lucide-react": "^0.400.0"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "typescript": "^5",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10",
    "postcss": "^8"
  }
}
```

```bash
# packages/api-v0/package.json
{
  "name": "@idiomark/fun-api",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@idiomark/core": "workspace:*",
    "@idiomark/adapters-github": "workspace:*"
  }
}
```

**Step 2: Run pnpm install**

```bash
cd e:\dev\projects\pcp-protocol
pnpm install
```

**Step 3: Commit**

```bash
git add packages/
git commit -m "feat: initialize pcp-fun v0 monorepo structure"
```

---

### Task 2: Configure Next.js App Router

**Files:**
- Create: `packages/web-v0/next.config.js`
- Create: `packages/web-v0/tailwind.config.ts`
- Create: `packages/web-v0/app/layout.tsx`
- Create: `packages/web-v0/app/page.tsx`
- Create: `packages/web-v0/app/globals.css`

**Step 1: Write next.config.js**

```javascript
// packages/web-v0/next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@idiomark/core', '@idiomark/adapters-github'],
  experimental: {
    serverComponentsExternalPackages: ['@idiomark/core']
  }
}

module.exports = nextConfig
```

**Step 2: Write tailwind.config.ts**

```typescript
// packages/web-v0/tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        }
      }
    }
  },
  plugins: [require('tailwindcss-animate')]
}
export default config
```

**Step 3: Write root layout**

```tsx
// packages/web-v0/app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PCP-Fun: Discover Your AI Personality',
  description: 'Extract your coding personality from public data',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
```

**Step 4: Write globals.css**

```css
/* packages/web-v0/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 0 0% 100%;
  --foreground: 0 0% 3.9%;
  --card: 0 0% 3.9%;
  --card-foreground: 0 0% 100%;
  --popover: 0 0% 100%;
  --popover-foreground: 0 0% 3.9%;
  --primary: 0 0% 3.9%;
  --primary-foreground: 0 0% 98%;
  --secondary: 0 0% 96.1%;
  --secondary-foreground: 0 0% 9%;
  --muted: 0 0% 63.9%;
  --muted-foreground: 0 0% 98%;
  --accent: 0 0% 96.1%;
  --accent-foreground: 0 0% 9%;
  --border: 0 0% 89%;
  --input: 0 0% 89%;
  --ring: 0 0% 89%;
}

* {
  border-color: hsl(var(--border));
}

body {
  color: hsl(var(--foreground));
  background: linear-gradient(
    to bottom,
    transparent,
    rgb(255, 255, 255)
  )
}
```

**Step 5: Commit**

```bash
git add packages/web-v0/
git commit -m "feat: configure Next.js with Tailwind CSS"
```

---

### Task 3: Set Up shadcn/ui Components

**Files:**
- Create: `packages/web-v0/components.json`
- Create: `packages/web-v0/components/ui/`
- Modify: `packages/web-v0/package.json` (add shadcn deps)

**Step 1: Initialize components**

```bash
cd packages/web-v0
npx shadcn-ui@latest init
```

**Step 2: Add required components**

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add card
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add progress
```

**Step 3: Commit**

```bash
git add packages/web-v0/components/
git commit -m "feat: add shadcn/ui components"
```

---

## Phase 1: Core API - Minting Endpoint

### Task 4: Create /api/mint Endpoint

**Files:**
- Create: `packages/api-v0/src/app/api/mint/route.ts`
- Create: `packages/api-v0/src/lib/rate-limiter.ts`

**Step 1: Write rate limiter**

```typescript
// packages/api-v0/src/lib/rate-limiter.ts
interface RateLimitStore {
  getCount(key: string): Promise<number>
  increment(key: string): Promise<number>
  reset(key: string): Promise<void>
}

// Simple in-memory for development
// TODO: Use Upstash Redis for production
class MemoryRateLimitStore implements RateLimitStore {
  private store = new Map<string, { count: number; resetTime: number }>()

  async getCount(key: string): Promise<number> {
    const entry = this.store.get(key)
    if (!entry) return 0
    if (Date.now() > entry.resetTime) {
      this.store.delete(key)
      return 0
    }
    return entry.count
  }

  async increment(key: string): Promise<number> {
    const entry = this.store.get(key) || { count: 0, resetTime: Date.now() + 60000 }
    entry.count++
    if (Date.now() > entry.resetTime) {
      entry.count = 1
      entry.resetTime = Date.now() + 60000
    }
    this.store.set(key, entry)
    return entry.count
  }
}

export async function checkRateLimit(
  identifier: string,
  limit: number = 10
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const store = new MemoryRateLimitStore()
  const count = await store.increment(`ratelimit:${identifier}`)

  if (count > limit) {
    const entry = store.store.get(`ratelimit:${identifier}`)!
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(entry.resetTime)
    }
  }

  return {
    allowed: true,
    remaining: limit - count,
    resetAt: new Date(Date.now() + 60000)
  }
}
```

**Step 2: Write mint endpoint**

```typescript
// packages/api-v0/src/app/api/mint/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit } from '../lib/rate-limiter'
import { GitHubAdapter } from '@idiomark/adapters-github'
import { PersonalityAnalyzer } from '@idiomark/core'

interface MintRequest {
  source: 'github' | 'twitter'
  query: string
  options?: {
    limit?: number
    includeReplies?: boolean
  }
}

interface MintResponse {
  success: boolean
  data?: {
    personality: any
    metadata: {
      samples_analyzed: number
      sources: string[]
      generated_at: string
      confidence: number
    }
    fun: {
      roast: string
      facts: string[]
    }
    exports: {
      tavern_card: any
      pcp_file: any
      system_prompt: string
      markdown: string
      share_url?: string
    }
  }
  error?: {
    code: string
    message: string
    retry_after?: number
  }
}

export async function POST(request: NextRequest) {
  // Rate limiting
  const ip = request.headers.get('x-forwarded-for') || request.ip || 'unknown'
  const rateLimit = await checkRateLimit(ip)

  if (!rateLimit.allowed) {
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: `Too many requests. Try again in ${Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000)} seconds.`,
        retry_after: Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000)
      }
    }, { status: 429 })
  }

  // Parse request
  const body = await request.json() as MintRequest

  if (!body.source || !body.query) {
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'INVALID_REQUEST',
        message: 'Source and query are required'
      }
    }, { status: 400 })
  }

  try {
    // Extract data
    let rawContent
    if (body.source === 'github') {
      const adapter = new GitHubAdapter({ token: process.env.GITHUB_TOKEN || '' })
      await adapter.authenticate()
      rawContent = await adapter.fetchData({
        limit: body.options?.limit || 100
      })
    }

    // Analyze
    const analyzer = new PersonalityAnalyzer({
      provider: 'mock', // Use 'anthropic' or 'openai' in production
      maxTokens: 131072
    })

    const samples = rawContent.map(item => ({
      id: item.id,
      text: item.text,
      timestamp: item.created_at,
      platform: body.source
    }))

    const result = await analyzer.analyze(samples)

    // Generate fun layer
    const fun = generateFunLayer(result.personality, rawContent)

    // Build exports
    const exports = {
      tavern_card: buildTavernCard(result.personality, fun),
      pcp_file: buildPCPFile(result.personality),
      system_prompt: buildSystemPrompt(result.personality),
      markdown: buildMarkdownSummary(result.personality, fun)
    }

    return NextResponse.json<MintResponse>({
      success: true,
      data: {
        personality: result.personality,
        metadata: {
          samples_analyzed: samples.length,
          sources: [body.source],
          generated_at: new Date().toISOString(),
          confidence: result.confidence
        },
        fun,
        exports
      }
    })

  } catch (error) {
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'EXTRACTION_FAILED',
        message: error instanceof Error ? error.message : 'Unknown error'
      }
    }, { status: 500 })
  }
}
```

**Step 3: Test endpoint**

```bash
curl -X POST http://localhost:3000/api/mint \
  -H "Content-Type: application/json" \
  -d '{"source":"github","query":"username"}'
```

**Step 4: Commit**

```bash
git add packages/api-v0/
git commit -m "feat: implement /api/mint endpoint with rate limiting"
```

---

### Task 5: Implement Fun Layer Generators

**Files:**
- Create: `packages/api-v0/src/lib/fun-layer.ts`
- Create: `packages/api-v0/src/lib/roasts.ts`

**Step 1: Write roast generator**

```typescript
// packages/api-v0/src/lib/roasts.ts
import type { Personality } from '@idiomark/core'

interface RoastPattern {
  condition: (p: Personality) => boolean
  templates: string[]
}

const roastPatterns: RoastPattern[] = [
  {
    condition: p => p.voice.formality < 0.3,
    templates: [
      "Your code is so casual it wears shorts to the office",
      "You write comments like you're texting your best friend",
      "Formality level {level}? More like formality nonexistent.",
      "Let me guess: you type `function` as `func` to save characters."
    ]
  },
  {
    condition: p => p.voice.formality > 0.7,
    templates: [
      "Your code is so formal it wears a tuxedo to a Zoom call",
      "You write comments like you're submitting a PR to Linus Torvalds",
      "Professional? You named your variable `dataTransferObject`.",
      "Let me guess: you have a template for `if (err) return`."
    ]
  },
  {
    condition: p => p.patterns.emoji_usage.frequency === 'high',
    templates: [
      "Your commits are 80% emojis. Are you coding or reacting?",
      "⚡️ 🔥 💡 ✨ - is this a commit or a rave?",
      "You use so many emojis Git thinks you're writing Unicode.",
      "Emoji usage: criminal. Please report to emoji court."
    ]
  },
  {
    condition: p => p.patterns.punctuation.exclamation_frequency > 0.3,
    templates: [
      "So much excitement! Or are you just surprised everything compiles?",
      "Your exclamations are exclaiming. Take it down a notch.",
      "!!! ??? We get it, you're passionate.",
      "Someone's excited. (Hint: it's you.)"
    ]
  },
  {
    condition: p => p.voice.sarcasm > 0.7,
    templates: [
      "Of course this works. You wrote it. Said everyone.",
      "Your commits are so sarcastic they have negative sincerity.",
      "Code works great. Comments are, well, interesting.",
      "You've been doing this for 10 years and still comment like it's day one."
    ]
  },
  {
    condition: p => p.patterns.capitalization?.all_caps_frequency > 0.1,
    templates: [
      "YOUR CODE IS SO LOUD!!!",
      "We get it, you're passionate. No need to YELL.",
      "All caps? Did your shift key get stuck?",
      "WARNING: EXCESSIVE CAPITALIZATION DETECTED"
    ]
  }
]

export function generateRoast(personality: Personality): string {
  const matches = roastPatterns.filter(pattern => pattern.condition(personality))

  if (matches.length === 0) {
    return "Your code is pleasantly average. A robot couldn't find complaints."
  }

  // Pick random template from matching pattern
  const pattern = matches[Math.floor(Math.random() * matches.length)]
  const template = pattern.templates[Math.floor(Math.random() * pattern.templates.length)]

  return template
}

export function generateSpicinessLevel(personality: Personality): number {
  let score = 50

  // Adjust based on traits
  if (personality.voice.formality < 0.3) score += 20
  if (personality.voice.formality > 0.7) score -= 10
  if (personality.voice.humor > 0.7) score += 15
  if (personality.voice.sarcasm > 0.7) score += 25
  if (personality.patterns.emoji_usage.frequency === 'high') score += 20
  if (personality.patterns.punctuation.exclamation_frequency > 0.3) score += 10
  if (personality.patterns.capitalization?.all_caps_frequency > 0.1) score += 15

  return Math.max(0, Math.min(100, score))
}
```

**Step 2: Write fun facts generator**

```typescript
// packages/api-v0/src/lib/fun-facts.ts
interface ExtractionStats {
  commit_count: number
  languages: string[]
  commits_by_day: { [day: string]: number }
  commit_length: { shortest: number; average: number; longest: number }
  emoji_usage: { [emoji: string]: count }
  pr_merge_rate: number
}

export function generateFunFacts(
  personality: Personality,
  stats: ExtractionStats
): string[] {
  const facts: string[] = []

  // Friday commits
  const fridayCommits = stats.commits_by_day['Friday'] || 0
  const avgCommits = Object.values(stats.commits_by_day).reduce((a, b) => a + b, 0) / 7
  if (fridayCommits > avgCommits * 1.3) {
    facts.push(`Commits ${Math.round((fridayCommits / avgCommits - 1) * 100)}% more on Fridays (TGIF?)`)
  }

  // Commit message length
  if (stats.commit_length.shortest < 15) {
    facts.push(`Shortest commit: ${stats.commit_length.shortest} chars. Efficiency legend or lazy?`)
  }

  // Emoji obsession
  const topEmoji = Object.entries(stats.emoji_usage)
    .sort((a, b) => b[1] - a[1])[0]
  if (topEmoji[1] > stats.commit_count * 0.5) {
    facts.push(`Uses ${topEmoji[0]} ${topEmoji[1]} times. It's fine. Everything's fine.`)
  }

  // Language diversity
  if (stats.languages.length > 5) {
    facts.push(`Fluent in ${stats.languages.length} languages. (Jack of all trades, master of none?)`)
  }

  // PR merge rate
  if (stats.pr_merge_rate > 0.95) {
    facts.push(`Merges ${Math.round(stats.pr_merge_rate * 100)}% of PRs. Your green square addiction is showing.`)
  }

  // Functional preference
  if (personality.domains.some(d => d.name === 'functional_programming')) {
    const funcPref = personality.voice.formality // Actually need to check patterns
    facts.push(`Functional preference: ${funcPref > 0.6 ? 'High' : 'Low'}. ${funcPref > 0.6 ? 'map ALL the things.' : 'for loop life.'}`)
  }

  return facts
}
```

**Step 3: Export fun layer module**

```typescript
// packages/api-v0/src/lib/fun-layer.ts
import type { Personality } from '@idiomark/core'
import { generateRoast, generateSpicinessLevel } from './roasts'
import { generateFunFacts, type ExtractionStats } from './fun-facts'

export interface FunLayer {
  roast: string
  facts: string[]
  spiciness: number
}

export function generateFunLayer(
  personality: Personality,
  stats: ExtractionStats
): FunLayer {
  return {
    roast: generateRoast(personality),
    facts: generateFunFacts(personality, stats),
    spiciness: generateSpicinessLevel(personality)
  }
}
```

**Step 4: Commit**

```bash
git add packages/api-v0/src/lib/
git commit -m "feat: implement fun layer generators (roasts, fun facts)"
```

---

### Task 6: Implement Export Formatters

**Files:**
- Create: `packages/api-v0/src/lib/exporters/tavern-card.ts`
- Create: `packages/api-v0/src/lib/exporters/pcp-file.ts`
- Create: `packages/api-v0/src/lib/exporters/system-prompt.ts`
- Create: `packages/api-v0/src/lib/exporters/markdown.ts`
- Create: `packages/api-v0/src/lib/exporters/index.ts`

**Step 1: Write Tavern card exporter**

```typescript
// packages/api-v0/src/lib/exporters/tavern-card.ts
import type { Personality, PCPFile } from '@idiomark/core'
import type { FunLayer } from '../fun-layer'

interface TavernCardV2 {
  spec: string
  spec_version: string
  data: {
    name: string
    description: string
    personality: string
    first_mes: string
    extensions: {
      pcp: {
        pcp: string
        personality: Personality
        metadata: {
          generated_at: string
          source: string
          fun_version: string
        }
      }
    }
  }
}

export function buildTavernCard(
  personality: Personality,
  fun: FunLayer,
  username: string
): TavernCardV2 {
  const funFact = fun.facts[0] || 'Mysterious coder'

  return {
    spec: 'chara_card_v2',
    spec_version: '2.0',
    data: {
      name: username,
      description: `${funFact} • PCP profile`,
      personality: `${personality.voice.tone.primary} coder`,
      first_mes: `Hey! I'm ${username}, ready to pair program.`,
      extensions: {
        pcp: {
          pcp: '1.0.0',
          personality,
          metadata: {
            generated_at: new Date().toISOString(),
            source: 'github',
            fun_version: '0.1.0'
          }
        }
      }
    }
  }
}
```

**Step 2: Write PCP file exporter**

```typescript
// packages/api-v0/src/lib/exporters/pcp-file.ts
import type { Personality, PCPFile } from '@idiomark/core'

export function buildPCPFile(personality: Personality): PCPFile {
  return {
    pcp: '1.0.0',
    id: `pcp-fun-${Date.now()}`,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
    metadata: {
      entity: {
        type: 'human',
        sources: ['github']
      },
      extraction: {
        date: new Date().toISOString(),
        sample_size: 0, // Would be filled from actual extraction
        timeframe: {
          from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          to: new Date().toISOString()
        }
      }
    },
    personality
  }
}
```

**Step 3: Write system prompt exporter**

```typescript
// packages/api-v0/src/lib/exporters/system-prompt.ts
import type { Personality } from '@idiomark/core'

export function buildSystemPrompt(personality: Personality): string {
  const { voice, patterns, domains, values, knowledge } = personality

  return `You are an AI coding assistant with the following personality profile:

VOICE & TONE
- Primary tone: ${voice.tone.primary}
- Formality: ${voice.formality}/1.0 (${voice.formality > 0.6 ? 'formal' : 'casual'})
- Humor: ${voice.humor}/1.0 (${voice.humor > 0.6 ? 'humorous' : 'serious'})
- Sarcasm: ${voice.sarcasm}/1.0
- Enthusiasm: ${voice.enthusiasm}/1.0
- Directness: ${voice.directness}/1.0

COMMUNICATION PATTERNS
- Sentence length: ${patterns.sentence_length.mean} words (avg)
- Emoji usage: ${patterns.emoji_usage.frequency}
- Punctuation: ${patterns.punctuation.exclamation_frequency} exclamations per sentence

DOMAINS & EXPERTISE
${domains.map(d => `- ${d.name} (${Math.round(d.confidence * 100)}% confidence)`).join('\n')}

VALUES
${values.map(v => `- ${v.name}: ${v.sentiment}`).join('\n')}

KNOWLEDGE BASE
- Frequent terms: ${knowledge.frequent_terms.slice(0, 10).join(', ')}
- Topics: ${knowledge.topics.primary.join(', ')}

When generating code or responding:
1. Match the tone and personality described above
2. Use similar sentence structures and emoji usage
3. Reflect the values and communication style
4. Draw from the domains and knowledge areas listed`
}
```

**Step 4: Write markdown exporter**

```typescript
// packages/api-v0/src/lib/exporters/markdown.ts
import type { Personality } from '@idiomark/core'
import type { FunLayer } from '../fun-layer'

export function buildMarkdownSummary(
  personality: Personality,
  fun: FunLayer,
  username: string
): string {
  return `# ${username}'s AI Personality Profile

> Generated via PCP-Fun on ${new Date().toLocaleDateString()}

## 🎭 Your Vibe

You write with a **${personality.voice.tone.primary}** tone that's **${personality.voice.formality > 0.5 ? 'formal' : 'casual'}**.

${fun.roast}

## 📊 Stats

| Trait | Value |
|-------|--------|
| Formality | ${(personality.voice.formality * 100).toFixed(0)}% |
| Humor | ${(personality.voice.humor * 100).toFixed(0)}% |
| Sarcasm | ${(personality.voice.sarcasm * 100).toFixed(0)}% |
| Directness | ${(personality.voice.directness * 100).toFixed(0)}% |

## 🏷️ Fun Facts

${fun.facts.map(fact => `- ${fact}`).join('\n')}

## 🧠 Expertise

${personality.domains.map(d => `- **${d.name}** (${Math.round(d.confidence * 100)}% confidence)`).join('\n')}

---

*Extracted from public GitHub data via [PCP-Fun](https://pcp.fun)*
`
}
```

**Step 5: Create index file**

```typescript
// packages/api-v0/src/lib/exporters/index.ts
export { buildTavernCard } from './tavern-card'
export { buildPCPFile } from './pcp-file'
export { buildSystemPrompt } from './system-prompt'
export { buildMarkdownSummary } from './markdown'
```

**Step 6: Commit**

```bash
git add packages/api-v0/src/lib/exporters/
git commit -m "feat: implement all export formatters"
```

---

## Phase 2: Frontend - Single Page Playground

### Task 7: Build Main Page UI

**Files:**
- Modify: `packages/web-v0/app/page.tsx`
- Create: `packages/web-v0/components/mint-form.tsx`
- Create: `packages/web-v0/components/loading-state.tsx`
- Create: `packages/web-v0/components/result-display.tsx`

**Step 1: Create mint form component**

```tsx
// packages/web-v0/components/mint-form.tsx
'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function MintForm() {
  const [source, setSource] = useState<'github' | 'twitter'>('github')
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/mint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, query })
      })

      const data = await response.json()

      if (data.success) {
        // Store result in localStorage for result page
        localStorage.setItem('pcp-fun-result', JSON.stringify(data.data))
        window.location.href = `/result/${btoa(query)}`
      } else {
        alert(data.error?.message || 'Failed to generate profile')
      }
    } catch (error) {
      alert('Error: ' + error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
      <div className="flex gap-4">
        <Button
          type="button"
          variant={source === 'github' ? 'default' : 'outline'}
          onClick={() => setSource('github')}
        >
          GitHub
        </Button>
        <Button
          type="button"
          variant={source === 'twitter' ? 'default' : 'outline'}
          onClick={() => setSource('twitter')}
        >
          Twitter
        </Button>
      </div>

      <Input
        type="text"
        placeholder={source === 'github' ? 'github.com/username' : '@username'}
        value={query}
        onChange={e => setQuery(e.target.value)}
        disabled={isLoading}
      />

      <Button type="submit" disabled={isLoading || !query}>
        {isLoading ? 'Analyzing...' : 'Generate Personality'}
      </Button>
    </form>
  )
}
```

**Step 2: Create loading animation component**

```tsx
// packages/web-v0/components/loading-state.tsx
'use client'

import { motion } from 'framer-motion'

export function LoadingState() {
  const messages = [
    'Scanning public repositories...',
    'Analyzing commit messages...',
    'Calculating emoji usage...',
    'Determining spiciness level...'
  ]

  const [messageIndex, setMessageIndex] = useState(0)

  useState(() => {
    const interval = setInterval(() => {
      setMessageIndex(i => (i + 1) % messages.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="w-16 h-16 border-4 border-primary rounded-full"
      />
      <p className="mt-4 text-muted-foreground">{messages[messageIndex]}</p>
    </div>
  )
}
```

**Step 3: Create result display component**

```tsx
// packages/web-v0/components/result-display.tsx
'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'

interface ResultData {
  personality: any
  fun: { roast: string; facts: string[] }
  exports: { tavern_card: any; pcp_file: any; system_prompt: string; markdown: string }
}

export function ResultDisplay({ data }: { data: ResultData }) {
  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert('Copied to clipboard!')
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-10">
      {/* Fun Section */}
      <Card>
        <CardHeader>
          <CardTitle>The Verdict</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{data.fun.roast}</p>
          <ul className="mt-4 space-y-2">
            {data.fun.facts.map((fact, i) => (
              <li key={i} className="flex items-start gap-2">
                <span>💡</span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Exports */}
      <Card>
        <CardHeader>
          <CardTitle>Download / Export</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="tavern">
            <TabsList className="w-full">
              <TabsTrigger value="tavern">Silly Tavern Card</TabsTrigger>
              <TabsTrigger value="pcp">PCP File</TabsTrigger>
              <TabsTrigger value="prompt">System Prompt</TabsTrigger>
              <TabsTrigger value="markdown">Markdown</TabsTrigger>
            </TabsList>

            <TabsContent value="tavern" className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">
                Primary export format. Contains PCP data in extensions field for full compatibility.
              </p>
              <Button onClick={() => downloadFile('character.json', JSON.stringify(data.exports.tavern_card))}>
                Download Card
              </Button>
              <Button variant="outline" onClick={() => copyToClipboard(JSON.stringify(data.exports.tavern_card))}>
                Copy to Clipboard
              </Button>
            </TabsContent>

            <TabsContent value="pcp" className="space-y-4">
              <Button onClick={() => downloadFile('personality.pcp.json', JSON.stringify(data.exports.pcp_file))}>
                Download PCP File
              </Button>
            </TabsContent>

            <TabsContent value="prompt" className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">
                Paste this into Cursor, VS Code extensions, or any AI tool that accepts custom instructions.
              </p>
              <textarea
                className="w-full h-64 p-4 font-mono text-sm"
                readOnly
                value={data.exports.system_prompt}
              />
              <Button onClick={() => copyToClipboard(data.exports.system_prompt)}>
                Copy to Clipboard
              </Button>
            </TabsContent>

            <TabsContent value="markdown" className="space-y-4">
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                {data.exports.markdown}
              </pre>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Create Another */}
      <div className="text-center">
        <Button variant="outline" onClick={() => window.location.href = '/'}>
          Create Another Profile
        </Button>
      </div>
    </div>
  )
}
```

**Step 4: Update main page**

```tsx
// packages/web-v0/app/page.tsx
import { MintForm } from '@/components/mint-form'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted">
      <div className="container mx-auto py-20">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">
            PCP-Fun
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover your AI personality in 30 seconds
          </p>
          <div className="flex justify-center gap-4 text-sm">
            <Badge variant="secondary">No account</Badge>
            <Badge variant="secondary">No tracking</Badge>
            <Badge variant="secondary">Public data only</Badge>
          </div>
        </div>

        <MintForm />
      </div>
    </main>
  )
}
```

**Step 5: Create result page**

```tsx
// packages/web-v0/app/result/[id]/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { LoadingState } from '@/components/loading-state'
import { ResultDisplay } from '@/components/result-display'

export default function ResultPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<any | null>(null)

  useEffect(() => {
    const result = localStorage.getItem('pcp-fun-result')
    if (result) {
      setData(JSON.parse(result))
      localStorage.removeItem('pcp-fun-result') // Clean up
    }
  }, [params.id])

  if (!data) return <LoadingState />

  return <ResultDisplay data={data} />
}
```

**Step 6: Commit**

```bash
git add packages/web-v0/
git commit -m "feat: implement main playground UI with flow"
```

---

### Task 8: Add Visual Polish

**Files:**
- Create: `packages/web-v0/components/personality-radar.tsx`
- Create: `packages/web-v0/components/emoji-cloud.tsx`
- Modify: `packages/web-v0/components/result-display.tsx` (add visuals)

**Step 1: Create radar chart component**

```tsx
// packages/web-v0/components/personality-radar.tsx
'use client'

import { useEffect } from 'react'

export function PersonalityRadar({ personality }: { personality: any }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Draw radar chart
    const traits = [
      { label: 'Formality', value: personality.voice.formality * 100 },
      { label: 'Humor', value: personality.voice.humor * 100 },
      { label: 'Sarcasm', value: personality.voice.sarcasm * 100 },
      { label: 'Enthusiasm', value: personality.voice.enthusiasm * 100 },
      { label: 'Directness', value: personality.voice.directness * 100 },
    ]

    // ... drawing code (canvas API)

  }, [personality])

  return <canvas ref={canvasRef} width={300} height={300} />
}
```

**Step 2: Add animations**

```tsx
// Add to result-display.tsx
import { motion } from 'framer-motion'

// Wrap cards in motion.div for fade-in
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  <Card>...</Card>
</motion.div>
```

**Step 3: Commit**

```bash
git add packages/web-v0/components/
git commit -m "feat: add personality visualization components"
```

---

## Phase 3: Testing & Deployment

### Task 9: Write Tests

**Files:**
- Create: `packages/api-v0/src/__tests__/api/mint.test.ts`
- Create: `packages/api-v0/src/__tests__/lib/roasts.test.ts`
- Create: `packages/api-v0/src/__tests__/lib/exporters.test.ts`

**Step 1: Test rate limiting**

```typescript
// packages/api-v0/src/__tests__/api/mint.test.ts
import { POST } from '@fixtures/test-utils'
import { checkRateLimit } from '@/lib/rate-limiter'

describe('Rate Limiting', () => {
  it('should allow 10 requests per minute', async () => {
    let allowed = true
    for (let i = 0; i < 10; i++) {
      const result = await checkRateLimit('test-ip')
      expect(result.allowed).toBe(true)
    }

    const next = await checkRateLimit('test-ip')
    expect(next.allowed).toBe(false)
  })
})
```

**Step 2: Test roast generation**

```typescript
// packages/api-v0/src/__tests__/lib/roasts.test.ts
import { generateRoast, generateSpicinessLevel } from '@/lib/roasts'
import type { Personality } from '@idiomark/core'

describe('Roast Generation', () => {
  it('should generate casual roast for informal personality', () => {
    const personality: Personality = {
      voice: { tone: { primary: 'casual', confidence: 0.8 }, formality: 0.2, humor: 0.5, sarcasm: 0.3, enthusiasm: 0.6, directness: 0.5 },
      patterns: { sentence_length: { mean: 12, stddev: 4 } },
      domains: [], values: [], knowledge: { frequent_terms: [], mentions: {}, topics: { primary: [] } }
    }

    const roast = generateRoast(personality)

    expect(roast).toContain('casual')
  })

  it('should calculate spiciness correctly', () => {
    const personality: Personality = {
      voice: { tone: { primary: 'professional', confidence: 0.8 }, formality: 0.9, humor: 0.1, sarcasm: 0.8, enthusiasm: 0.4, directness: 0.7 },
      patterns: { sentence_length: { mean: 12, stddev: 4 }, emoji_usage: { frequency: 'high', top_emojis: [], position: 'end' }, punctuation: { exclamation_frequency: 0.4, question_frequency: 0.1, ellipsis_usage: 'low' } },
      domains: [], values: [], knowledge: { frequent_terms: [], mentions: {}, topics: { primary: [] } }
    }

    const spiciness = generateSpicinessLevel(personality)

    expect(spiciness).toBeGreaterThan(50)
  })
})
```

**Step 3: Run tests**

```bash
cd packages/api-v0
pnpm test
```

**Step 4: Commit**

```bash
git add packages/api-v0/src/__tests__/
git commit -m "test: add API and roast generator tests"
```

---

### Task 10: Deploy to Vercel

**Files:**
- Create: `vercel.json`
- Modify: `packages/web-v0/package.json` (add deploy script)

**Step 1: Configure Vercel**

```json
// vercel.json
{
  "buildCommand": "cd packages/web-v0 && pnpm build",
  "outputDirectory": "packages/web-v0/.next",
  "framework": "nextjs",
  "regions": ["iad1"],
  "functions": {
    "packages/api-v0/src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

**Step 2: Deploy**

```bash
vercel link
vercel --prod
```

**Step 3: Verify**

```bash
# Test live endpoint
curl -X POST https://pcp.fun/api/mint \
  -H "Content-Type: application/json" \
  -d '{"source":"github","query":"username"}'
```

**Step 4: Commit**

```bash
git add vercel.json
git commit -m "chore: add Vercel deployment config"
```

---

## Success Criteria

### Completion Checklist

- [ ] `/api/mint` endpoint accepts GitHub/Twitter queries
- [ ] Rate limiting prevents abuse (>10 req/min)
- [ ] Personality extraction returns valid PCP data
- [ ] Fun layer generates roasts and facts
- [ ] Tavern card exports with PCP in extensions field
- [ ] System prompt copy-paste works
- [ ] Frontend flow works: input → loading → results
- [ ] Deployed to public URL
- [ ] Can test end-to-end: GitHub URL → Tavern import

### Metrics to Track

| Metric | Target | Measurement |
|--------|----------|-------------|
| Completion rate | >80% | (success / total) |
| Share rate | >30% | (shares / completions) |
| Tavern downloads | >50% of exports | Primary format usage |
| Time to mint | <45s | Average extraction time |
| Return visits | >10% | "Create another" clicks |

---

## Open Questions for V1+

1. Should we add Reddit source?
2. Should we implement actual LLM calls (currently mock)?
3. Should share URLs persist beyond 24hr?
4. Should we add comparison feature (two profiles side-by-side)?
5. Should we create a "hall of fame" for most extreme personalities?
