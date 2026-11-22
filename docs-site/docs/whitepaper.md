# PCP Protocol White Paper
## Personality Characterization Protocol v1.0

**Status**: Living Document | **Version**: 1.1.0 | **Date**: February 2026

*This whitepaper presents the vision and technical specification for PCP. For current implementation status and detailed milestones, see the [roadmap](/docs/roadmap).*

---

## Abstract

**Intelligent Interoperability** is the ability for AI systems to exchange, interpret, and act on personality and behavioral data across platforms without platform lock-in. It sits between identity (who you are) and application (what you do), enabling the "Cheers effect" — everywhere you go, everything knows you — without surrendering your data to walled gardens.

The Personality Characterization Protocol (PCP) is the **reference implementation** of Intelligent Interoperability — an open standard for representing human personality and communication style in a structured, machine-readable format. PCP enables durable, portable personality profiles that can be extracted from **any** digital footprint and injected into **any** AI system.

Our vision is **universal personality capture**: the ability to represent any human's communication style so authentically that AI interactions become indistinguishable from talking to the actual person. PCP addresses the growing disconnect between AI capabilities and human communication expectations by providing a standardized approach to capturing, storing, and consuming personality characteristics across **infinite** platforms and applications.

This document outlines the technical specification, architecture, implementation patterns, and ambitious vision for PCP as the emerging standard for personality representation in AI systems — with the goal of supporting **every** platform where humans express themselves.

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
10. [Roadmap](#10-roadmap)
11. [Conclusion](#11-conclusion)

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

The ability to represent and inject personality becomes a fundamental requirement, not a feature.

### 1.3 PCP Vision

> **"The reference implementation of Intelligent Interoperability"** — a universal standard that enables any AI system to communicate with authentic, personalized voice.

The protocol stack for AI identity:

| Layer | Protocol | Purpose |
|-------|----------|---------|
| **Who you are** | OAuth | Identity verification |
| **What you can do** | MCP | Tool/action access |
| **Who you are as a person** | PCP | Personality/behavioral data |

PCP aims to become the de facto standard for personality injection across:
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
┌─────────────────────────────────────────────────────────────┐
│                   SOURCES                              │
│  Twitter │ GitHub │ Reddit │ LinkedIn │ Blogs │ ...      │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  PCP EXTRACTOR                        │
│  • OAuth authentication                                │
│  • Content fetching                                   │
│  • Normalization to intermediate format                 │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                   PCP ANALYZER                         │
│  • NLP processing (sentiment, tone)                   │
│  • Statistical analysis (frequencies, patterns)          │
│  • Domain extraction (topics, expertise)                 │
│  • Value inference (beliefs, positions)                │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  .PCP FILE OUTPUT                      │
│  {                                                 │
│    "pcp": "1.0.0",                               │
│    "personality": { ... }                             │
│  }                                                  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                INFERENCE INJECTION                     │
│  PCP + User Query → Enhanced System Prompt → AI        │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 Key Innovation: Portable Personality

PCP enables **personality portability**:

```typescript
// Extract once
const pcp = await IdiomarkExtractor.extract({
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

A `.pcp` file is a JSON document with the following structure:

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123def456",
  "created": "2025-02-12T00:00:00Z",
  "updated": "2025-02-12T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Optional Name",
      "type": "human|brand|bot|fictional",
      "sources": ["twitter", "github"]
    },
    "extraction": {
      "date": "2025-02-12T00:00:00Z",
      "sample_size": 2500,
      "timeframe": {
        "from": "2024-11-12T00:00:00Z",
        "to": "2025-02-12T00:00:00Z"
      }
    }
  },
  "personality": {
    "voice": { ... },
    "patterns": { ... },
    "domains": [ ... ],
    "values": [ ... ],
    "knowledge": { ... }
  },
  "signature": "sha256:..."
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
      "confidence": 0.78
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
      "people": ["@dan_abramov", "@sebastienlorber"],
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
|----------|----------|-----------|
| `1.x.x` | Stable | Core personality dimensions (voice, patterns, domains, values, knowledge) |
| `2.x.x-beta` | Beta | Experimental dimensions (Big Five, linguistic markers, cognitive patterns) |
| `1.1.x` | Graduated | Proven V2 features promoted to stable |

**Key Principle**: Never break compatibility. New features are optional extensions.

---

## 5. System Architecture

### 5.1 Component Overview

```
PCP Protocol (Monorepo)
│
├── @idiomark/core           # Extraction, validation, generation
├── @idiomark/adapters       # Platform integrations (Twitter, GitHub, etc.)
├── @idiomark/storage        # Multi-provider cloud storage
├── @idiomark/sync          # Real-time WebSocket synchronization
├── @idiomark/identity       # Privacy-preserving identity verification
├── @idiomark/teams         # Team collaboration with RBAC
├── @idiomark/cli            # Command-line interface
├── @idiomark/mobile-sdk-ios # Native iOS SDK
├── @idiomark/mobile-sdk-android # Native Android SDK
└── @idiomark/web           # Web application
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

### 5.3 Universal Platform Coverage

**Our Vision**: Support for **every platform where humans express themselves**.

PCP is designed with a pluggable adapter architecture that enables unlimited platform coverage. Our goal is not to support a fixed set of platforms, but to provide a framework where any platform with user-generated content can have a PCP adapter.

#### Current Coverage

As of February 2026, PCP supports **60+ adapters** across 10 categories:

| Category | Adapters | Examples |
|----------|----------|----------|
| **Social Media** | 12+ | Twitter, Reddit, Mastodon, Bluesky, Threads, TikTok, Snapchat, Facebook |
| **Development** | 7+ | GitHub, GitLab, Bitbucket, Codeberg, Stack Overflow, DEV.to |
| **Chat & Messaging** | 5+ | Discord, Slack, Telegram, WhatsApp, Signal |
| **Content Platforms** | 12+ | YouTube, Twitch, Spotify, Medium, WordPress, Substack |
| **Professional** | 3+ | LinkedIn, Behance, Yelp |
| **Gaming** | 7+ | Steam, Xbox, PlayStation, Roblox, Minecraft, VRChat |
| **Health & Fitness** | 4+ | Strava, Oura, Whoop, Fitbit |
| **Email** | 2+ | Gmail, Outlook |
| **Forums** | 6+ | Hacker News, Discourse, phpBB, XenForo, Quora |
| **Productivity** | 1+ | Notion |

#### The Adapter Framework

Any developer can build a PCP adapter for any platform:

```typescript
// @idiomark/adapter-yourplatform
import { PlatformAdapter } from '@idiomark/adapters'

export default class YourPlatformAdapter extends PlatformAdapter {
  async fetchContent(user: string): Promise<Content[]> {
    // Fetch from any API, scrape any site, parse any export
  }

  normalizeContent(raw: any): NormalizedContent {
    // Convert to PCP intermediate format
  }
}
```

**→ Universal access means universal personality capture.**

---

## 6. Personality Model

### 6.1 Theoretical Foundations

PCP's personality model draws from established psychological frameworks:

| Framework | Integration |
|-----------|-------------|
| **Big Five (OCEAN)** | Optional V2 dimension |
| **LIWC Categories** | Linguistic marker analysis |
| **Communication Theory** | Tone, formality, directness |
| **Domain Expertise** | TF-IDF + topic modeling |

### 6.2 Dimension Ranges

All numeric dimensions use **0.0 to 1.0** range:

| Dimension | 0.0 | 0.5 | 1.0 |
|-----------|------|------|------|
| **Formality** | Very casual (slang, no punctuation) | Mixed (professional but approachable) | Very formal (complete sentences, proper grammar) |
| **Humor** | Serious/no humor | Occasional jokes | Constant humor, jokes, puns |
| **Sarcasm** | Literal, sincere | Some sarcasm | Heavy sarcasm, irony |
| **Enthusiasm** | Flat, deadpan | Normal energy | High energy, exclamation marks |
| **Directness** | Indirect, euphemistic | Balanced | Blunt, straightforward |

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
function generatePCPPrompt(userQuery: string, pcpData: IdiomarkFile): string {
  const { voice, patterns, domains, values } = pcpData.personality

  return `You are an AI assistant with the following personality characteristics:

VOICE:
- Tone: ${voice.tone.primary} (confidence: ${voice.tone.confidence})
- Formality: ${voice.formality} (0.0=casual, 1.0=formal)
- Humor: ${voice.humor} (0.0=serious, 1.0=very humorous)
- Directness: ${voice.directness} (0.0=euphemistic, 1.0=blunt)

COMMUNICATION PATTERNS:
- Emoji usage: ${patterns.emoji_usage.frequency}
- Sentence length: ~${patterns.sentence_length.mean} words
- Exclamation frequency: ${patterns.punctuation.exclamation_frequency}

DOMAINS: ${domains.map(d => d.name).join(', ')}

VALUES: ${values.map(v => v.name).join(', ')}

Respond to the user's query following these personality characteristics.
Stay in character. Be authentic to this personality.

User query: ${userQuery}`
}
```

### 7.2 Model Compatibility

| Model | Integration Method | Status |
|-------|-------------------|--------|
| GPT-4/GPT-4o | System prompt | ✅ Supported |
| GPT-3.5 | System prompt | ✅ Supported |
| Claude 3/3.5/3.6 | System prompt | ✅ Supported |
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

**Result**: Authentic representation of lost voices.

### 9.5 Gaming and Virtual Worlds

**Problem**: Generic NPC dialogue breaks immersion.

**Solution**: PCP files define distinct personalities for each character.

**Result**: Rich, varied interactions in game worlds.

---

## 10. Roadmap: Toward Universal Personality Capture

**Note**: For detailed, up-to-date milestones and progress tracking, see the [main roadmap document](/docs/roadmap).

### 10.1 The Asymptotic Vision

PCP's ultimate goal is **universal personality capture** — the ability to extract personality from any source of human communication.

```
                    Platform Coverage
                            │
                            │
              ┌─────────────┴─────────────┐
              │                           │
         Current                  Our Vision
         (60+ adapters)          (∞ adapters)
              │                           │
              ▼                           ▼
    ┌─────────────────┐         ┌─────────────────┐
    │  Major Platforms │  →  │  Every Platform  │
    │  Social, Dev,   │         │  with Human     │
    │  Content, Chat  │         │  Expression     │
    └─────────────────┘         └─────────────────┘
```

### 10.2 Version Strategy

| Version | Focus | Target |
|---------|-------|--------|
| **1.0** | Foundation | Protocol, CLI, initial adapters ✅ |
| **1.1** | Expansion | OAuth, additional SDKs, hosting |
| **1.2** | Intelligence | Advanced analysis, temporal tracking |
| **2.0** | Ecosystem | Registry, marketplace, enterprise |
| **3.0** | Standardization | RFC, ISO, universal adoption |

### 10.3 Infinite Adaptability

The adapter framework is designed for **community-driven infinite expansion**:

```bash
# Anyone can build an adapter
pcp adapter create my-platform

# Contribute to the registry
# Automatic discovery and usage
```

**Goal**: Every platform with a public API or export format should have a PCP adapter.

### 10.4 Success Metrics

Our progress toward universal personality capture:

| Metric | v1.0 | v1.1 | v2.0 | Long Term |
|--------|------|------|------|-----------|
| Platform Adapters | 60 | 100+ | 500+ | ∞ |
| Language SDKs | 1 | 5 | 15+ | All major |
| AI Model Support | 5+ | All major | Universal | Native |
| Monthly Users | - | 1K+ | 100K+ | Millions |

**The ceiling doesn't exist.**

---

## 11. Conclusion

### 11.1 Summary

PCP Protocol addresses a fundamental gap in the AI landscape: the lack of a standardized format for personality representation. By providing:

1. **Open specification** - Free for anyone to implement
2. **Model agnostic** - Works with any AI system
3. **Privacy preserving** - User-controlled data
4. **Extensible** - Grows with community needs

PCP enables a future where AI interactions feel authentic, personalized, and human.

### 11.2 Call to Action

We invite participation in building the future of AI personality:

| Role | Contribution |
|-------|-------------|
| **Developers** | Build adapters, SDKs, integrations |
| **Researchers** | Validate personality models, publish findings |
| **Organizations** | Adopt PCP for customer-facing AI |
| **Individuals** | Create and share your PCP files |

### 11.3 Success Metrics: Path to Infinity

| Metric | v1.0 (Current) | v1.1 | v2.0 | Long Term |
|--------|----------------|------|------|-----------|
| Platform Adapters | 60 | 100+ | 500+ | **∞** |
| Language SDKs | 1 | 5 | 15+ | All major |
| Monthly Active Users | - | 1K+ | 100K+ | Millions |
| Model Integrations | 5+ | All major | Universal | Native standard |
| Documentation Languages | 8 | 15+ | 30+ | Universal |

**The goal is not a number — it's ubiquity.** Every platform, every language, every AI system.

---

## References

- **GitHub Repository**: [github.com/pcp-protocol/pcp-protocol](https://github.com/pcp-protocol/pcp-protocol)
- **npm Package**: [@idiomark/core](https://www.npmjs.com/package/@idiomark/core)
- **Documentation**: [docs.pcp.dev](https://docs.pcp.dev)

---

## Appendix A: Quick Start

### Installation

```bash
npm install -g @idiomark/cli
```

### Extract Personality

```bash
pcp extract --twitter --github -o my-personality.pcp.json
```

### Validate

```bash
pcp validate my-personality.pcp.json
```

### Chat with Personality

```bash
pcp chat my-personality.pcp.json
```

### Programmatic Usage

```typescript
import { IdiomarkReader, loadIdiomarkFile } from '@idiomark/core'

const reader = await IdiomarkReader.fromFile('./profile.pcp.json', {
  provider: 'anthropic',
  apiKey: process.env.ANTHROPIC_API_KEY
})

const response = await reader.respond("What's your opinion on React?")
console.log(response.content)
```

---

**Copyright © 2025 PCP Protocol Contributors**

**License**: MIT
