---
title: PCP Protocol | Personality Characterization for AI
description: A standardized format for capturing, storing, and using human personality traits for AI generation. Create consistent, portable AI personalities.
keywords: [pcp, personality, ai, protocol, characterization, ai personality, digital twin, portable personality]
sidebar_position: 1
slug: /intro
---

# PCP — Personality Characterization Protocol

<div style={{display: 'flex', gap: '0.5rem', marginBottom: '1rem'}}>
  <span style={{
    background: 'rgba(201, 168, 108, 0.15)',
    color: '#C9A86C',
    padding: '0.25rem 0.75rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  }}>v1.0 Stable</span>
  <span style={{
    background: 'rgba(201, 168, 108, 0.08)',
    color: '#D4A574',
    padding: '0.25rem 0.75rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '500'
  }}>MIT License</span>
  <span style={{
    background: 'rgba(201, 168, 108, 0.08)',
    color: '#D4A574',
    padding: '0.25rem 0.75rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '500'
  }}>TypeScript</span>
</div>

**The missing standard for AI personality.** Extract your voice from any platform, generate a single `.pcp` file, and use it with any AI system.

---

## What is PCP?

**PCP** (Personality Characterization Protocol) is a JSON-based file format that describes a person's:

- 🗣️ **Voice & tone** - How they communicate
- 📝 **Writing patterns** - Sentence structure, emoji usage, punctuation
- 🧠 **Domain knowledge** - Expertise areas and technical depth
- 💭 **Values & beliefs** - What they care about
- 🧠 **Cognitive style** - How they think and solve problems
- 🎭 **Communication style** - Social dynamics and interaction patterns
- 🌊 **Big Five traits** - Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism

### Why PCP?

AI models generate generic responses by default. PCP files give AI **durable, portable personality profiles** that:

- ✅ Produce consistent, recognizable responses
- ✅ Capture subtle personality nuances (hedging, absolutist language, social dynamics)
- ✅ Enable personality portability across different AI systems
- ✅ Allow versioning and experimentation without breaking compatibility

---

## Quick Start

:::tip New here?
Start with the [Quickstart Guide](quickstart.md) to create your first personality profile in under 5 minutes - no prior experience needed!
:::

### Installation

```bash
# Install CLI
npm install -g @idiomark/cli

# Or use with a project
npm install @idiomark/core
```

### Basic Usage

```bash
# 1. Extract a personality from text
pcp extract --twitter --github -o my-personality.pcp.json

# 2. View the personality profile
pcp info my-personality.pcp.json

# 3. Chat with the personality
pcp chat my-personality.pcp.json

# 4. Start an inference server
pcp serve my-personality.pcp.json -p 3000
```

---

## Documentation

| Document                      | Description                          |
| ----------------------------- | ------------------------------------ |
| [Quick Start](quickstart.md)  | Get up and running in 5 minutes      |
| [Specification](spec.md)      | Full PCP file format specification   |
| [CLI Reference](cli.md)       | Command-line interface documentation |
| [SDK Guide](sdk.md)           | Programmatic usage                   |
| [Adapters](adapters/index.md) | Building custom platform adapters    |

---

## PCP File Structure

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123",
  "created": "2025-01-15T00:00:00Z",
  "updated": "2025-01-15T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Optional Name",
      "type": "human",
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

---

## Versioning Strategy: V1 Core + V2 Beta

:::info Parallel Development Model
PCP follows **Meta-style parallel development** - stable core and experimental features run simultaneously. This means you can rely on stable V1 features while optionally exploring cutting-edge V2 capabilities.
:::

| Version      | Status        | Features                                                                             |
| ------------ | ------------- | ------------------------------------------------------------------------------------ |
| `1.x.x`      | **Stable**    | V1 Core personality dimensions (voice, patterns, domains, values, knowledge)         |
| `2.x.x-beta` | **Beta**      | V1 Core + Experimental dimensions (Big Five, linguistic markers, cognitive patterns) |
| `1.1.x`      | **Graduated** | Proven V2 features promoted to core                                                  |

**Key Principle:** Never break compatibility. V2 features are **optional** and **backward compatible**.

See [V2 Usage Guide](v2-usage.md) for complete experimental features documentation.

---

## Links

- **npm**: [@idiomark/cli](https://www.npmjs.com/package/@idiomark/cli)
- **GitHub**: [pcp-protocol](https://github.com/pcp-protocol/pcp-protocol)
- **Discord**: [Join the community](https://discord.gg/pcp)

---

<div align="center">

**Built with 🤍 by people who think AI should sound like you**

</div>
