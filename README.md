# PCP - Personality Characterization Protocol

> The missing standard for AI personality representation.
>
> *(No, not that one.)*

---

## What is PCP?

**PCP** is an open protocol for extracting, structuring, and standardizing human personality and communication style for AI applications.

Think of it as:
- **OAuth** for personality authorization
- **RSS** for personality feeds
- **ActivityPub** for personality federation

### The Problem

```
Current State:
User → AI Model → Generic Corporate Response

With PCP:
User → AI Model → PCP Layer → "You-like" Response
```

AI inference is commoditized (OpenRouter, etc.). The **post-inference personality layer** is wide open.

### What PCP Does

1. **Extract** - Connect to any platform (Twitter, GitHub, Reddit, etc.) and fetch user activity
2. **Analyze** - Extract voice, tone, humor, thought patterns, knowledge domains
3. **Standardize** - Output a structured `.pcp` file that works with any AI model
4. **Deploy** - Use your personality blueprint anywhere

---

## Quick Start

```bash
# Install the CLI
npm install -g @pcp/cli

# Extract your personality
pcp extract --twitter --github --output me.pcp

# Validate a PCP file
pcp validate me.pcp

# Serve your personality (local inference)
pcp serve me.pcp --port 3000
```

---

## The PCP File Format

A `.pcp` file is a structured JSON document representing personality:

```json
{
  "version": "1.0.0",
  "metadata": {
    "id": "pcp_abc123",
    "created": "2026-02-10T00:00:00Z",
    "sources": ["twitter", "github", "reddit"]
  },
  "personality": {
    "voice": {
      "tone": "casual",
      "formality": 0.3,
      "humor": 0.8,
      "sarcasm": 0.6
    },
    "patterns": {
      "sentence_length": "medium",
      "emoji_usage": "high",
      "exclamation_frequency": "low"
    },
    "domains": ["javascript", "gaming", "crypto"],
    "values": ["open_source", "privacy", "decentralization"]
  }
}
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    PCP ECOSYSTEM                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   PCP-CLI    │    │   PCP-API    │    │   PCP-REG    │  │
│  │   (Extract)  │───▶│   (Inference)│───▶│  (Registry)  │  │
│  │    Free      │    │     Paid     │    │    Freemium  │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│         ↓                    ↓                    ↓         │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              OPEN SOURCE PROTOCOL                   │   │
│  │     (Spec + Reference Implementation)               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Roadmap

### Phase 1: Foundation (Current)
- [x] Protocol specification
- [ ] CLI tool (basic extraction)
- [ ] `.pcp` file format v1.0
- [ ] Initial platform adapters (Twitter, GitHub)

### Phase 2: Ecosystem
- [ ] PCP Registry (GitHub for personalities)
- [ ] Web dashboard (no-code personality extraction)
- [ ] Inference API (your personality, any model)
- [ ] Platform SDKs (JS, Python, Go)

### Phase 3: Enterprise
- [ ] Brand personality extraction
- [ ] White-label deployments
- [ ] Analytics dashboard
- [ ] Team/persona management

---

## Why Open Source?

The "Red Hat + Docker" playbook:

1. **Open Protocol** → Community contributions, ecosystem adoption
2. **Proprietary Infra** → Things companies will pay to not build themselves
3. **Standard Becomes Moat** → If we're the standard, we win

**Revenue Engines**:
- Managed extraction service (one-click GUI)
- Personality registry (encrypted storage)
- Inference API (revenue share with model providers)
- Analytics dashboard (brand monitoring)

---

## Contributing

We're moving fast. Join the discord: [coming soon]

Read the spec: [docs/SPEC.md](docs/SPEC.md)

---

## License

MIT - The protocol is open. The infrastructure is proprietary.

---

## The Other PCP

Yes, we know. We're going to own the acronym.

Search for "PCP protocol" in 6 months. Guess what comes up first? 😉

---

**Made with ⚡ by people who think AI should sound like you**
