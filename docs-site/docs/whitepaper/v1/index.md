# PCP Protocol White Paper v1.0

## Personality Characterization Protocol v1.0

**Status**: Stable | **Version**: 1.1.0 | **Date**: February 2026

*This is the **stable specification** for PCP v1.0 - what's implemented and working today. For aspirational vision of what PCP could become, see [roadmap](/docs/roadmap).*

---

## Abstract

The Personality Characterization Protocol (PCP) is an open standard for representing human personality and communication style in a structured, machine-readable format. This paper presents PCP as a solution to fundamental problem of generic, impersonal AI interactions — enabling durable, portable personality profiles that can be extracted from **any** digital footprint and injected into **any** AI system.

Our vision is **universal personality capture**: ability to represent any human's communication style so authentically that AI interactions become indistinguishable from talking to actual person. PCP addresses growing disconnect between AI capabilities and human communication expectations by providing a standardized approach to capturing, storing, and consuming personality characteristics across **infinite** platforms and applications.

This document outlines technical specification, architecture, implementation patterns and current status for PCP v1.0 — with 60+ platform adapters, multi-language documentation, and a growing ecosystem.

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Problem Statement](#2-problem-statement)
3. [Solution Overview](#3-solution-overview)
4. [Technical Specification](#4-technical-specification)
5. [System Architecture](#5-system-architecture)
6. [Personality Model](#6-personality-model)
7. [Implementation Patterns](#7-implementation-patterns)
8. [Security and Privacy](#8-security-and-privacy)
9. [Use Cases](#9-use-cases)
10. [Conclusion](#10-conclusion)

---

## 1. Introduction

### 1.1 The Missing Standard

The AI landscape has established standards for many aspects of human-computer interaction:

| Domain | Standard | Purpose |
|---------|-----------|---------|
| Authentication | OAuth 2.0, OpenID Connect | Identity verification |
| Data Exchange | JSON:API, GraphQL | Structured data transfer |
| Messaging | ActivityPub, Matrix | Federated communication |
| Payments | ISO 8583, EMV | Financial transactions |

**Personality representation has no equivalent standard.**

### 1.2 Why Personality Matters

As AI systems become integrated into:
- **Customer service**: Brand consistency across automated support
- **Content creation**: Authentic voice in generated materials
- **Personal assistants**: Familiar, trusted interactions
- **Social platforms**: Engaging, personalized experiences
- **Gaming and virtual worlds**: NPCs with distinct personalities

The ability to represent and inject personality becomes a fundamental requirement, not a feature.

### 1.3 PCP Vision

> **"OAuth for personality"** — a universal standard that enables any AI system to communicate with an authentic, personalized voice.

PCP aims to become de facto standard for personality injection across:
- AI model providers (OpenAI, Anthropic, Meta, etc.)
- Application platforms (customer service, content tools, social apps)
- Developer frameworks (SDKs, APIs, middleware)

---

## 2. Problem Statement

### 2.1 The Generic AI Problem

Current AI systems default to a generic, corporate persona characterized by:
- Excessive politeness and hedging
- Lack of opinion or stance
- Inconsistent responses across sessions
- No recognition of user preferences or context

**Result**: Interactions feel transactional, impersonal, and mechanical.

### 2.2 Existing Solutions' Limitations

| Approach | Limitations |
|-----------|-------------|
| **Manual prompting** | Not scalable, inconsistent, requires expertise |
| **Fine-tuning** | Expensive, platform-specific, slow to iterate |
| **Proprietary systems** | Vendor lock-in, no portability, closed ecosystems |
| **Template libraries** | Static, rigid, don't capture authentic personality |

### 2.3 Market Gap

**No standardized, portable format exists for:**
1. Extracting personality from existing digital content
2. Storing personality profiles in a structured format
3. Injecting personality into any AI system
4. Maintaining personality consistency across platforms

PCP fills this gap with an open, extensible protocol.

---

## 3. Solution Overview

### 3.1 PCP Design Principles

| Principle | Description |
|-----------|-------------|
| **Model Agnostic** | Works with any AI provider (OpenAI, Anthropic, open source) |
| **Platform Universal** | Extract from any platform with public/published content |
| **Privacy First** | Raw data never leaves user control; PCP files are owner-controlled |
| **Extensible** | New personality dimensions add without breaking compatibility |
| **Human Readable** | JSON format; debuggable and inspectable |

### 3.2 High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   SOURCES                              │
│  Twitter │ GitHub │ Reddit │ LinkedIn │ Blogs │ ...      │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│                  PCP EXTRACTOR                      │
│  • OAuth authentication                               │
│  • Content fetching                                  │
│  • Normalization to intermediate format         │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│                  PCP ANALYZER                         │
│  • NLP processing (sentiment, tone)             │
│  • Statistical analysis (frequencies, patterns)    │
│  • Domain extraction (topics, expertise)           │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│                  .PCP FILE OUTPUT                      │
│ {                                                  │
│    "pcp": "1.0.0",                               │
│    "personality": { ... }                           │
│ }                                                  │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│                INFERENCE INJECTION                     │
│  PCP + User Query → Enhanced System Prompt → AI    │
└─────────────────────────────────────────────────────┘
```

### 3.3 Key Innovation: Portable Personality

PCP enables **personality portability**:

```typescript
// Extract once
const pcp = await PCPExtractor.extract({
  sources: ['twitter', 'github'],
  user: '@developer'
})

// Consume anywhere
await openai.generate('Write a blog post', { personality: pcp })
await anthropic.generate('Review this PR', { personality: pcp })
await llama.generate('Explain this concept', { personality: pcp })
```

---

## 4. Technical Specification

### 4.1 File Format

A `.pcp` file is a JSON document with following structure:

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123def456",
  "created": "2025-01-15T00:00:00Z",
  "updated": "2025-01-15T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Optional Name",
      "type": "human|brand|bot",
      "sources": ["twitter", "github"]
    },
    "extraction": {
      "date": "2025-01-15T00:00:00Z",
      "sample_size": 2500,
      "timeframe": {
        "from": "2024-10-15T00:00:00Z",
        "to": "2025-01-15T00:00:00Z"
      }
    }
  },
  "personality": {
    "voice": { ... },
    "patterns": { ... },
    "domains": [ ... ],
    "values": [ ... ],
    "knowledge": { ... }
  }
}
```

### 4.2 Personality Dimensions

#### Voice

Defines *how* an entity communicates:

```json
{
  "voice": {
    "tone": {
      "primary": "casual",
      "secondary": "humorous",
      "confidence": 0.87
    },
    "formality": 0.3,      // 0.0 = casual, 1.0 = formal
    "humor": 0.8,         // 0.0 = serious, 1.0 = very humorous
    "sarcasm": 0.6,        // 0.0 = sincere, 1.0 = heavily sarcastic
    "enthusiasm": 0.7,     // 0.0 = flat, 1.0 = high energy
    "directness": 0.5       // 0.0 = euphemistic, 1.0 = blunt
  }
}
```

#### Patterns

Statistical communication patterns:

```json
{
  "patterns": {
    "sentence_length": {
      "mean": 12.4,
      "stddev": 5.2
    },
    "emoji_usage": {
      "frequency": "high",
      "top_emojis": ["🚀", "💻", "🔥"],
      "position": "end"
    },
    "punctuation": {
      "exclamation_frequency": 0.12,
      "question_frequency": 0.08,
      "ellipsis_usage": "low"
    }
  }
}
```

#### Domains

Areas of expertise:

```json
{
  "domains": [
    {
      "name": "javascript",
      "confidence": 0.92,
      "evidence": ["technical_terms", "code_blocks"]
    },
    {
      "name": "web3",
      "confidence": 0.78,
      "evidence": ["three_js", "next_js", "react_hooks"]
    }
  ]
}
```

#### Values

Inferred beliefs and positions:

```json
{
  "values": [
    {
      "name": "open_source",
      "sentiment": "positive",
      "confidence": 0.89
    },
    {
      "name": "privacy",
      "sentiment": "positive",
      "confidence": 0.85
    }
  ]
}
```

#### Knowledge

Specific entities and concepts:

```json
{
  "knowledge": {
    "frequent_terms": ["react", "typescript", "web3"],
    "mentions": {
      "people": ["@dan_abramov", "@sebastianlorber"],
      "projects": ["react", "nextjs"],
      "organizations": ["vercel", "facebook"]
    },
    "topics": {
      "primary": ["frontend", "web_development"],
      "secondary": ["ai", "crypto"]
    }
  }
}
```

### 4.3 Versioning Strategy

PCP follows **Meta-style parallel development**:

| Version | Status | Features |
|---------|--------|-----------|
| `1.x.x` | **Stable** | V1 Core personality dimensions (voice, patterns, domains, values, knowledge) |
| `2.x.x-beta` | **Beta** | V1 Core + Experimental dimensions (Big Five, linguistic markers, cognitive patterns) |
| `1.1.x` | **Graduated** | Proven V2 features promoted to core; backward compatible with 1.x.x |

**Key Principle**: Never break compatibility. New features are optional extensions.

---

## 5. System Architecture

### 5.1 Component Overview

```
PCP Protocol (Monorepo)
├── @pcp/core           # Extraction, validation, generation
├── @pcp/adapters       # Platform integrations (Twitter, GitHub, etc.)
├── @pcp/storage        # Multi-provider cloud storage
├── @pcp/sync           # Real-time WebSocket synchronization
├── @pcp/identity        # Privacy-preserving identity verification
├── @pcp/teams          # Team collaboration with RBAC
├── @pcp/versioning      # Git-based version control for PCP files
├── @pcp/cli            # Command-line interface
├── @pcp/mobile-sdk-ios  # Native iOS SDK
├── @pcp/mobile-sdk-android # Native Android SDK
├── @pcp/web            # Web application
```

### 5.2 Extraction Pipeline

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant Adapter
    participant Analyzer
    participant Output
    User->>CLI: pcp extract --twitter --github
    CLI->>Adapter: OAuth authorization
    Adapter-->>CLI: Access token
    CLI->>Adapter: Fetch recent content
    Adapter-->>CLI: Raw data (posts, comments)
    CLI->>Analyzer: Normalize and analyze
    Analyzer->>Analyzer: NLP processing
    Analyzer-->>Output: Personality metrics
    Output-->>User: entity.pcp file
```

### 5.3 Supported Platforms

**Current Coverage (as of February 2026)**: PCP supports **60+ adapters** across 10 categories:

| Category | Adapters | Examples |
|----------|----------|----------|
| **Social Media** | 12+ | Twitter, Reddit, Mastodon, Bluesky, Pinterest, Instagram, TikTok, Threads, Tumblr, Snapchat, Facebook, Ask.fm |
| **Development** | 7+ | GitHub, GitLab, Bitbucket, Codeberg, DEV.to, Codewars, LeetCode |
| **Forums** | 6+ | Stack Exchange, Hacker News, Discourse, phpBB, XenForo, Quora |
| **Chat & Messaging** | 5+ | Discord, Slack, Telegram, WhatsApp, Signal |
| **Content Platforms** | 12+ | YouTube, Flickr, Medium, Twitch, Vimeo, SoundCloud, Spotify, WordPress, Substack, Goodreads, Letterboxd, TripAdvisor |
| **Professional** | 3+ | LinkedIn, Behance, Yelp |
| **Gaming** | 7+ | Steam, Xbox, PlayStation, Roblox, Minecraft, VRChat |
| **Health & Fitness** | 4+ | Strava, Oura Ring, Whoop, Fitbit |
| **Email** | 2+ | Gmail, Outlook |
| **Forums** | 6+ | Hacker News, Discourse, phpBB, XenForo, Quora |
| **Productivity** | 1+ | Notion |

---

## 6. Personality Model

### 6.1 Theoretical Foundations

PCP's personality model draws from established psychological frameworks:

| Framework | Integration |
|-----------|-------------|
| **Big Five (OCEAN)** | Optional V2 dimension |
| **LIWC Categories** | Linguistic marker analysis |
| **Communication Theory** | Tone, formality, directness |
| **Domain Expertise** | TF-IDF + topic modeling (LDA/BERTopic) |

### 6.2 Dimension Ranges

All numeric dimensions use **0.0 to 1.0** range:

| Dimension | 0.0 | 0.5 | 1.0 |
|-----------|------|------|------|
| **Formality** | Very casual (slang, no punctuation) | Mixed (professional but approachable) | Very formal (complete sentences, proper grammar) |
| **Humor** | Serious/no humor | Occasional jokes | Constant humor, jokes, puns |
| **Sarcasm** | Literal, sincere | Some sarcasm, irony | Heavy sarcasm, irony |
| **Enthusiasm** | Flat, deadpan | Normal energy | High energy, many exclamations |
| **Directness** | Euphemistic | Balanced | Blunt, straightforward |

### 6.3 Analysis Algorithms

| Component | Method | Validation |
|-----------|---------|-------------|
| **Tone Classification** | Transformer-based sentiment + pattern matching | Social media corpus with labeled tones |
| **Pattern Extraction** | Statistical analysis of n-grams, punctuation, emoji | Moving average over time |
| **Domain Extraction** | TF-IDF + topic modeling (LDA/BERTopic) | Cross-reference with known vocabularies |

---

## 7. Implementation Patterns

### 7.1 Personality Injection

The core innovation is converting PCP data into enhanced system prompts:

```typescript
function generatePCPPrompt(userQuery: string, pcpData: PCPFile): string {
  const { voice, patterns, domains, values } = pcpData.personality

  return `You are an AI assistant with the following personality characteristics:

VOICE:
- Tone: ${voice.tone.primary} (confidence: ${voice.tone.confidence})
- Formality: ${voice.formality} (0.0=casual, 1.0=formal)
- Humor: ${voice.humor} (0.0=serious, 1.0=very humorous)
- Sarcasm: ${voice.sarcasm} (0.0=sincere, 1.0=heavily sarcastic)
- Enthusiasm: ${voice.enthusiasm} (0.0=flat, 1.0=high energy)
- Directness: ${voice.directness} (0.0=euphemistic, 1.0=blunt)

COMMUNICATION PATTERNS:
- Emoji usage: ${patterns.emoji_usage.frequency}
- Sentence length: ~${patterns.sentence_length.mean} words
- Exclamation frequency: ${patterns.punctuation.exclamation_frequency}
- Question frequency: ${patterns.punctuation.question_frequency}

DOMAINS: ${domains.map(d => d.name).join(', ')}

VALUES: ${values.map(v => v.name).join(', ')}

Respond to the user's query following these personality characteristics.
Stay in character. Be authentic to this personality.`
}
```

### 7.2 Model Compatibility

| Model | Integration Method | Status |
|-------|-------------------|--------|
| GPT-4/GPT-4o | System prompt | ✅ Supported |
| GPT-3.5 | System prompt | ✅ Supported |
| Claude 3/3.5/3.6 | System prompt | ✅ Supported |
| Claude 3/3.6 Haiku | System prompt | ✅ Supported |
| Llama 2/3 | Prompt prefix | ✅ Supported |
| Mistral | Prompt prefix | ✅ Supported |
| Gemini | System instructions | ✅ Supported |

### 7.3 Quality Metrics

```typescript
interface QualityMetrics {
  tone_match: number          // 0.0 - 1.0
  pattern_match: number       // 0.0 - 1.0
  vocabulary_match: number    // 0.0 - 1.0
  overall_score: number       // 0.0 - 1.0
}
```

---

## 8. Security and Privacy

### 8.1 Privacy Requirements

| Requirement | Implementation |
|-------------|----------------|
| **User Consent** | Explicit consent required for extraction |
| **Data Minimization** | Only collect necessary data |
| **Right to Deletion** | Users can delete PCP files |
| **No Raw Storage** | Raw platform data not stored permanently |
| **Client-Side Encryption** | AES-256-GCM before upload |

### 8.2 File Integrity

PCP files support optional cryptographic signatures:

```json
{
  "signature": {
    "algorithm": "sha256",
    "hash": "a1b2c3d4e5f6...",
    "signed_by": "optional-identity"
  }
}
```

### 8.3 OAuth Scopes

| Platform | Required Scopes |
|----------|-----------------|
| Twitter | `tweet.read`, `users.read` |
| GitHub | `read:org`, `read:user`, `repo` |
| Reddit | `history`, `read`, `subscribe` |

### 8.4 Rate Limiting

All extraction respects platform rate limits:

```javascript
const RATE_LIMITS = {
  twitter: { requests: 300, window: '3h' },
  github: { requests: 5000, window: '1h' },
  reddit: { requests: 60, window: '1m' }
}
```

---

## 9. Use Cases

### 9.1 Customer Service

**Problem**: Generic support responses damage brand perception.

**Solution**: Extract brand personality from existing content; inject into AI support agents.

**Result**: Consistent brand voice across all automated interactions.

### 9.2 Content Creation

**Problem**: AI-generated content lacks authentic voice.

**Solution**: Authors extract their personality; use to generate first drafts in their voice.

**Result**: Reduced editing time; consistent personal brand.

### 9.3 Social Media Management

**Problem**: Maintaining consistent voice across platforms at scale.

**Solution**: Single PCP file injected into content generation for all platforms.

**Result**: Coherent personal/brand presence everywhere.

### 9.4 Digital Legacy

**Problem**: Loss of personal voice when creators pass away.

**Solution**: PCP files preserve communication style for future generations.

**Result**: Authentic representation of lost voices for descendants.

### 9.5 Gaming and Virtual Worlds

**Problem**: Generic NPC dialogue breaks immersion.

**Solution**: PCP files define distinct personalities for each character.

**Result**: Rich, varied interactions in game worlds.

---

## 10. Conclusion

### 10.1 Summary

PCP Protocol addresses a fundamental gap in AI landscape: lack of a standardized format for personality representation. By providing:

1. **Open specification** - Free for anyone to implement
2. **Model agnostic** - Works with any AI system
3. **Privacy first** - Raw data never leaves user control; PCP files are owner-controlled
4. **Extensible** - New personality dimensions add without breaking compatibility
5. **Human readable** - JSON format; debuggable and inspectable

PCP enables a future where AI interactions feel authentic, personalized, and human — not mechanical, corporate, or generic.

### 10.2 Call to Action

We invite participation in building future of AI personality:

| Role | Contribution |
|-------|-------------|
| **Developers** | Build adapters, SDKs, integrations |
| **Researchers** | Validate personality models, publish findings |
| **Organizations** | Adopt PCP for customer-facing AI |
| **Individuals** | Create and share your PCP files |

---

## Appendix A: Quick Start

### Installation

```bash
npm install -g @pcp/cli
```

### Extract Personality

```bash
# Extract from Twitter and GitHub
pcp extract --twitter --github -o my-personality.pcp.json

# Validate
pcp validate my-personality.pcp.json
```

### Chat with Personality

```bash
pcp chat my-personality.pcp.json
```

### Programmatic Usage

```typescript
import { PCPReader, loadPCPFile } from '@pcp/core'

const reader = await PCPReader.fromFile('./profile.pcp.json', {
  provider: 'anthropic',
  apiKey: process.env.ANTHROPIC_API_KEY
})

const response = await reader.respond("What's your opinion on React?")
console.log(response.content)
```

---

**Copyright © 2026 PCP Protocol Contributors**

**License**: MIT
