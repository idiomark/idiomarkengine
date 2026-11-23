# PCP-Fun V0 Design Document

**Status:** Draft
**Date:** 2026-02-13
**Version:** 0.1.0-draft
**Authors:** PCP Protocol Contributors

---

## Table of Contents

1. [Vision](#vision)
2. [Product Positioning](#product-positioning)
3. [Architecture](#architecture)
4. [Data Flow](#data-flow)
5. [Export Formats](#export-formats)
6. [Fun Layer](#fun-layer)
7. [Ethical Guardrails](#ethical-guardrails)
8. [Implementation Phases](#implementation-phases)
9. [Success Metrics](#success-metrics)

---

## Vision

PCP-Fun V0 is a **lightweight minting tool** for creating PCP personality profiles from public data. It is not a platform—it's a gateway to the PCP ecosystem.

**Core Thesis:**
> Make it dead simple to create a PCP file in a fun, engaging way—then users take that file wherever they want.

**What V0 Is:**
- ✅ Fun way to extract personality from public GitHub/Twitter data
- ✅ Playful presentation of personality insights
- ✅ Silly Tavern-compatible card generator
- ✅ Viral on-ramp to PCP protocol

**What V0 Is NOT:**
- ❌ A social platform (no profiles, following, communities)
- ❌ A destination (users download and leave)
- ❌ A persistent service (no accounts, no database)
- ❌ A walled garden (files work everywhere)

---

## Product Positioning

### The "Gateway Drug" Strategy

```
                ┌──────────────────┐
                │  Public Data    │
                │  (GitHub, etc.)  │
                └────────┬─────────┘
                         │
                         ▼
                ┌──────────────────┐
                │  PCP-Fun V0     │  ← Fun, viral minting tool
                │                  │     (30 seconds → file)
                └────────┬─────────┘
                         │
                         ▼
                ┌─────────────────────────────────┐
                │   PCP File (Portable)        │  ← The actual product
                └─────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    Tavern          Cursor        Future Tools
  (existing)      (existing)      (built by others)
```

### V0's Job: Mint, Don't Hoard

| Responsibility | V0 | Ecosystem |
|---------------|------|-----------|
| Extract public data | ✅ | |
| Infer personality | ✅ | |
| Fun presentation | ✅ | |
| Persistent profiles | | ✅ Someone builds `pcp.social` |
| Comparisons | | ✅ Someone builds `pcp-compare.com` |
| Communities | | ✅ Discord servers, forums |
| Leaderboards | | ✅ Games, competitive sites |

**Key Insight:** V0 succeeds when **other tools** build valuable experiences on top of PCP files.

---

## Architecture

### Design Principles

1. **Stateless** - No database, no user accounts, no session storage
2. **Serverless** - Deploy on edge (Vercel/Cloudflare) for instant scale
3. **Single-purpose** - One API endpoint, one job: mint PCP files
4. **Ephemeral** - Temporary URLs expire in 24 hours (viral sharing, not persistence)

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User Browser                       │
├─────────────────────────────────────────────────────────────┤
│                                                           │
│  POST /api/mint {                                    │
│    source: "github",                                   │
│    query: "username"                                    │
│  }                                                      │
│                                                           │
│                    ↓                                       │
│  ┌───────────────────────────────────┐              │
│  │  Edge Function (serverless)      │              │
│  │  ├─ Rate limiter (10 req/min)    │              │
│  │  ├─ Adapter: fetch public data    │              │
│  │  ├─ Analyzer: extract traits       │              │
│  │  ├─ Fun layer: roast/facts       │              │
│  │  └─ Export: build formats         │              │
│  └───────────────────────────────────┘              │
│                    ↓                                       │
│  ┌───────────────────────────────────┐              │
│  │  Response (instant)              │              │
│  │  {                           │              │
│  │    tavernCard: "..." ,          │              │
│  │    pcpFile: {...},            │              │
│  │    shareUrl: "https://..."     │              │
│  │  }                           │              │
│  └───────────────────────────────────┘              │
│                                                           │
└─────────────────────────────────────────────────────────────┘
```

### Tech Stack

**Frontend:**
```typescript
// packages/web-v0/
- Next.js 14 (App Router)
- shadcn/ui (polished components)
- Framer Motion (fun animations)
- Tailwind CSS
```

**Backend:**
```typescript
// packages/api-v0/
- Next.js Route Handlers (/api/mint)
- @idiomark/core (PersonalityAnalyzer, adapters)
- Redis (optional, for rate limiting cache only)
- Upstash/Cloudflare KV (edge-compatible KV)
```

**Infrastructure:**
- Vercel Edge Functions (or Cloudflare Workers)
- No database required
- CDN caching for static assets

---

## Data Flow

### Complete Minting Pipeline

```
1. INPUT
   User enters: github.com/username OR twitter/username
   └─ Validation: is public? is rate-limited?

2. FETCH
   └─ Adapter extracts: commits, issues, PRs, comments
   └─ Normalizes to RawContent[]
   └─ Time: 5-15 seconds

3. ANALYZE
   └─ PersonalityAnalyzer.process(samples)
   └─ LLM inference (mock or real)
   └─ Returns: Personality, confidence, metadata
   └─ Time: 10-30 seconds

4. FUN LAYER
   └─ Roast generator (pattern matching on traits)
   └─ Fun facts (statistical anomalies)
   └─ Visual metrics (radar chart, emoji clouds)
   └─ Time: <1 second

5. EXPORT
   └─ Tavern Card V3 (extensions.pcp embedded)
   └─ PCP File (standard JSON)
   └─ Copy-paste (system prompt text)
   └─ Time: <1 second

6. RESPONSE
   └─ JSON with all formats
   └─ Shareable URL (optional, stored in KV 24hr)
   └─ Total time: 20-45 seconds
```

### No Persistence

**What we DON'T store:**
- ❌ User profiles
- ❌ Generated personalities
- ❌ Any PII

**What we MIGHT cache (ephemeral):**
- ✅ Rate limit counters (per IP, 5min TTL)
- ✅ Share URLs (encrypted, 24hr TTL)
- ✅ Public data fetch cache (5min TTL, same query)

---

## Export Formats

### Primary: Silly Tavern V3 Card

```json
{
  "spec": "chara_card_v2",
  "spec_version": "2.0",
  "data": {
    "name": "{{username}}",
    "description": "{{fun_fact}} • PCP profile generated {{date}}",
    "personality": "{{summary_tone}}",
    "first_mes": "{{opening_message}}",
    "extensions": {
      "pcp": {
        "pcp": "1.0.0",
        "personality": { /* full PCP personality */ },
        "metadata": {
          "generated_at": "2026-02-13T...",
          "source": "github",
          "fun_version": "0.1.0"
        }
      }
    }
  }
}
```

### Secondary Formats

| Format | Use Case | Delivery |
|---------|-----------|-----------|
| **PCP File** | Standard protocol, future tools | Download JSON |
| **System Prompt** | Paste into Cursor, VS Code, Copilot | Copy to clipboard |
| **Markdown** | GitHub README, documentation | Display + copy |
| **PNG + Metadata** | Visual preview, Tavern auto-import | Download image with `chara` field |

### Export UI

```
┌─────────────────────────────────────────┐
│  Your AI Personality is Ready!      │
├─────────────────────────────────────────┤
│                                   │
│  [Preview Card]                   │
│  ┌───────────────────────────┐    │
│  │  👨‍💻 username          │    │
│  │                         │    │
│  │  Tone: Casual-Technical  │    │
│  │  Functional: 0.72        │    │
│  │                         │    │
│  │  "You use unwrap like │    │
│  │   it's going out of       │    │
│  │   style."                │    │
│  └───────────────────────────┘    │
│                                   │
│  Download As:                     │
│  ┌───────────────────────────┐    │
│  │ 📥 Tavern Card (Recommended) │    │
│  │ 📄 PCP File               │    │
│  │ 📋 Copy System Prompt        │    │
│  │ 📑 Markdown Summary          │    │
│  │ 🖼️ PNG with Metadata         │    │
│  └───────────────────────────┘    │
│                                   │
│  [Share Link] [Create Another]       │
└─────────────────────────────────────────┘
```

---

## Fun Layer

### Roast Algorithm

**Principles:**
- Playful, not mean
- Specific, not generic
- Based on actual data, not random

```typescript
interface RoastGenerator {
  generate(personality: Personality, stats: ExtractionStats): string
}

// Pattern-based roasts (not LLM)
const roastPatterns = {
  functional_low: [
    "You write JavaScript like you're afraid of map()",
    "for loops called. They're lonely."
  ],
  emoji_high: [
    "Your commits are 80% emojis. Do you code or react?",
    "⚡️ 🔥 💡 ✨ - is this code or a rave?"
  ],
  commit_terse: [
    "Fixed. (that's the whole message)",
    "Your commit messages are so short they have negative length."
  ],
  sarcasm_high: [
    "Of course this works. Said everyone, never.",
    "You've been doing this 8 years and still comments like it's your first day."
  ]
}
```

### Fun Facts

**Statistical Anomalies:**
```typescript
// Derive from actual data
const funFactGenerator = (stats: ExtractionStats) => {
  const facts = []

  if (stats.commits_per_day.friday > stats.commits_per_day.average * 1.3) {
    facts.push("Commits 40% more on Fridays (TGIF?)")
  }

  if (stats.commit_length.shortest < 10) {
    facts.push("Shortest commit: 'fix' (guess it worked)")
  }

  if (stats.language_usage.typescript > 0.8 && stats.functional_preference < 0.3) {
    facts.push("Writes TypeScript like it's 2015 ES5")
  }

  if (stats.comment_reactions.own > stats.comment_reactions.others * 2) {
    facts.push("Loves own comments (self-appreciation?)")
  }

  return facts
}
```

### Visual Presentation

**Playful UI Elements:**
- Animated progress (scanning commits animation)
- Personality radar chart (big five traits)
- Emoji cloud (top emojis used)
- "Spicy meter" (roast severity level)
- Confetti on completion

---

## Ethical Guardrails

### Public Data Only

```typescript
const guardrails = {
  sources: {
    github: 'public repos only',
    twitter: 'public tweets only',
    reddit: 'public posts only'
  },
  private: {
    require_explicit_consent: false, // We never touch private data
    warning: 'Only analyzes publicly available data'
  }
}
```

### Rate Limiting

```typescript
// Per IP, per 5 minutes
const rateLimits = {
  maxRequests: 10,
  window: 60000, // 1 minute
  blockDuration: 300000, // 5 minutes
  errorMsg: 'Whoa there! Take a breath. Try again in 5 minutes.'
}
```

### No Persistence

```typescript
const dataPolicy = {
  storage: {
    userProfiles: false,
    generatedPersonalities: false,
    shareLinks: '24hr_ttl_only'
  },
  logging: {
    personalData: false,
    queries: 'aggregate_counts_only',
    errors: 'sanitized_only'
  }
}
```

### Legal Clarification

**V0 is a "gray area" tool. Mitigations:**
- ✅ Public data only (no scraping private repos)
- ✅ No PII storage (not even usernames)
- ✅ Rate limiting (prevents abuse)
- ✅ Clear disclosure (fun tool, not assessment)
- ✅ Opt-out available (email to remove data from cache)

---

## Implementation Phases

### Week 1: Core Extraction

**Goals:** Working end-to-end minting

| Task | Effort | Owner |
|-------|----------|--------|
| Set up Next.js project structure | 2h | |
| Implement `/api/mint` endpoint | 4h | |
| Integrate `@idiomark/core` analyzer | 3h | |
| Build roast generator (pattern-based) | 3h | |
| Create Tavern card V3 builder | 2h | |
| Basic UI (input → loading → result) | 6h | |
| Deploy to Vercel | 1h | |

**Deliverable:** Working minting tool, generates valid PCP + Tavern card

---

### Week 2: Polish & Viral

**Goals:** Shareability and "fun" factor

| Task | Effort | Owner |
|-------|----------|--------|
| Add animations (Framer Motion) | 4h | |
| Implement fun facts generator | 3h | |
| Build visual personality charts | 4h | |
| Add share URL (ephemeral) | 2h | |
| PNG export with metadata | 3h | |
| System prompt copy button | 1h | |
| Test on mobile devices | 2h | |
| Write documentation | 2h | |

**Deliverable:** Polished V0 ready for public launch

---

## Success Metrics

### V0 Success Criteria

| Metric | Target | Why |
|--------|----------|--------|
| **Completion rate** | >80% | Users finish the flow |
| **Share rate** | >30% | Users share results (viral loop) |
| **Tavern downloads** | >50% of exports | Primary format working |
| **Return visits** | >10% | "Create another" loop |
| **Time to mint** | <45 seconds | Fast, fun experience |

### V0 Failure Signals

| Metric | Red Flag | Action |
|--------|-----------|--------|
| **Bounce rate** | >60% | UI unclear, fix onboarding |
| **Error rate** | >15% | Extraction failing, improve adapters |
| **Zero shares** | <5% | Results not share-worthy, iterate fun layer |
| **Support requests** | High (for v0) | Too complex, simplify |

---

## Appendix A: API Specification

### POST /api/mint

**Request:**
```json
{
  "source": "github" | "twitter",
  "query": "string",
  "options": {
    "limit": 100,
    "include_replies": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "personality": { /* PCP Personality */ },
    "metadata": {
      "samples_analyzed": 847,
      "sources": ["commits", "issues", "comments"],
      "generated_at": "2026-02-13T...",
      "confidence": 0.76
    },
    "fun": {
      "roast": "You write TypeScript like you're afraid of 'any'",
      "facts": [
        "Commits 40% more on Fridays",
        "Uses 'unwrap' 2.3x more than average"
      ]
    },
    "exports": {
      "tavern_card": { /* V3 format */ },
      "pcp_file": { /* PCP 1.0.0 */ },
      "system_prompt": "You are a...",
      "markdown": "# AI Personality\n...",
      "share_url": "https://pcp.fun/s/abc123"
    }
  }
}
```

**Errors:**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Try again in 5 minutes.",
    "retry_after": 300
  }
}
```

---

## Appendix B: Open Questions

1. **Roast severity** - How "spicy" should we allow? (Slider? Auto-detect?)
2. **Share URL hosting** - Use Vercel blob storage or external service?
3. **Mobile experience** - Full feature parity or simplified view?
4. **Tavern auto-import** - Does PNG metadata actually work? (Needs testing)
5. **Future sources** - Reddit? Stack Overflow? (V0 = GitHub + Twitter only?)

---

## Appendix C: Design Decisions

| Decision | Rationale |
|----------|-----------|
| **No database** | Stateless is simpler, cheaper, privacy-first |
| **Pattern-based roasts** | Faster than LLM, consistent, deterministic |
| **Tavern card as primary** | Single file = more viral, immediate value |
| **Rate limiting aggressive** | Prevents abuse, encourages "one and done" usage |
| **Ephemeral shares** | No persistence cost, creates urgency |
| **Serverless/edge** | Instant scale, low latency globally |
