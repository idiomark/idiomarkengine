# Reddit Posts: Subreddit-Specific Content

**Tailored posts for different Reddit communities**

---

## r/cryptocurrency - "Why World ID's closed approach can't win"

Worldcoin hit 10M+ users with their Orb. Impressive. But they made a fundamental mistake that open source will exploit.

**They built a moat around a commodity.**

Here's the problem:

The Orb proves you're a unique human. That's valuable. But it's a binary proof: human or not. No personality. No cross-platform identity. No portability.

And it only works within their ecosystem.

Compare to what's possible with open identity:

```
WORLD ID:
├── Biometric proof: ✅
├── Cross-platform: ❌ (closed system)
├── Personality data: ❌
├── No hardware dependency: ❌
└── Open source: ❌

OPEN IDENTITY (PCP):
├── Biometric proof: ⚠️ Optional (can integrate World ID)
├── Cross-platform: ✅ (any platform)
├── Personality data: ✅ (extraction from 43+ platforms)
├── No hardware dependency: ✅
└── Open source: ✅
```

The key insight: You don't need an Orb to prove uniqueness.

Semaphore protocol + nullifiers + OAuth verification = Sybil resistance without biometrics.

And you get personality extraction as a bonus.

World ID proved the market exists. Now open source will eat their lunch.

We're building PCP (Personality Characterization Protocol) - the open identity layer.

No token. No closed ecosystem. Just infrastructure anyone can build on.

---

*Context: I'm building [github.com/pcp-protocol](https://github.com/pcp-protocol)*

---

## r/programming - "I built a portable personality format for AI"

Every AI code assistant I've used has the same problem: it doesn't know how I code.

Copilot? Generic suggestions.
Cursor? Starts from scratch.
Claude? No memory of my preferences.

Meanwhile, GitHub has years of my commit history. It knows:
- My naming conventions
- My comment style
- My preferred patterns
- My testing habits

But that data is trapped.

So I built PCP (Personality Characterization Protocol):

```
1. Extract personality from platforms (GitHub, Twitter, etc.)
2. Generate a .pcp file (JSON format)
3. Inject into any AI system
4. AI now responds in YOUR voice
```

Technical details:

- **Extraction**: LLM-based analysis of your content across 43+ platform adapters
- **Format**: Versioned JSON schema with core traits + experimental V2 dimensions
- **Injection**: Convert to system prompts or use MCP server for real-time context
- **Privacy**: Local-first, you own the file, optional ZK proofs

Example output:

```json
{
  "pcp": "1.0.0",
  "personality": {
    "voice": {
      "formality": 0.6,
      "technical_depth": 0.8,
      "humor": 0.3
    },
    "patterns": {
      "sentence_length": "medium",
      "hedging": "low",
      "absolutist_language": "high"
    }
  }
}
```

Open source (MIT). CLI tool available. Building MCP server for Claude integration.

Would love feedback from fellow devs: What would you want in a portable personality format?

GitHub: [github.com/pcp-protocol](https://github.com/pcp-protocol)

---

## r/gaming - "Your gaming identity is trapped. Let's fix it."

You've spent thousands of hours gaming.

- 500+ games on Steam
- 50,000 Xbox gamerscore
- 200 PlayStation platinum trophies
- Friends lists on each platform

And it's all trapped.

Steam doesn't talk to Xbox. Xbox doesn't talk to PlayStation. Epic doesn't talk to anyone.

I'm working on fixing this.

The idea: One gaming identity file that works everywhere.

```
GAMING PCP FILE:
├── Verified Steam account + achievements
├── Verified Xbox gamertag + gamerscore
├── Verified PSN ID + trophies
├── Verified Epic account
├── Gaming personality (playstyle, genres, preferences)
└── Cross-platform friend linking
```

You own it. Not Steam. Not Microsoft. Not Sony. You.

Use cases:
- Cross-platform profiles
- Matchmaking by personality (not just skill)
- NPCs that know your playstyle
- Prove you're not a smurf

Technical approach:
- OAuth for platform verification
- API integration for achievement import
- ZK proofs for privacy (prove you're verified without doxxing yourself)

Still early, but building in the open. Would love to hear what gamers actually want.

What features would make this useful for you?

---

## r/artificial - "The missing piece for personalized AI"

200M+ people use ChatGPT weekly. Every one of them gets the same generic experience.

We've solved:
- Context windows (longer conversations)
- RAG (access to your documents)
- Function calling (AI can use tools)

But we haven't solved: **AI that knows YOU.**

Your communication style. Your values. Your preferences. Your expertise level.

I've been building PCP (Personality Characterization Protocol) to fix this.

```
HOW IT WORKS:
1. Connect your platforms (GitHub, Twitter, etc.)
2. AI extracts your personality (not just keywords)
3. Download your .pcp file (you own it)
4. Inject into any AI system
5. Every AI now responds in YOUR voice
```

The key difference from "custom instructions":

| Custom Instructions | PCP |
|---------------------|-----|
| Manual entry | Extracted from your content |
| Static | Can be updated |
| One AI system | Portable across all AIs |
| You describe yourself | AI learns from your output |

Real example - my .pcp file knows:
- I write short, direct sentences
- I use code examples frequently
- I avoid hedging language
- I prefer technical depth over accessibility

And I can inject that into Claude, GPT, or any future AI.

Open source. No lock-in. Your personality, portable.

GitHub: [github.com/pcp-protocol](https://github.com/pcp-protocol)

What personality traits would you want AI to know about you?

---

## r/privacy - "Privacy-preserving identity is possible. Here's the tech."

The common assumption: You can't have privacy AND verification.

That's wrong.

Zero-knowledge proofs let you prove things WITHOUT revealing the underlying data.

```
TRADITIONAL:
"Here's my ID" → Verifier knows EVERYTHING about you

ZK APPROACH:
"Here's proof I'm verified" → Verifier knows only what you proved
```

The primitives that make this work:

**1. Blind Signatures (1982)**
- Authority signs your document without seeing it
- Used for: Anonymous voting, privacy-preserving credentials

**2. Semaphore Protocol**
- Prove you're in a group without revealing which member
- Nullifiers prevent double-actions without tracking you
- Used for: Anonymous voting, unique-but-private accounts

**3. Selective Disclosure**
- Prove specific properties without revealing the whole
- Example: Prove you're 21+ without revealing your DOB

We're using these techniques to build PCP - an identity layer that gives you:

- Privacy by default
- Verification when needed
- You choose what to share
- No central authority tracking you

The tech exists. The implementations are battle-tested (Semaphore has 10M+ users via World ID). We just need to make it accessible.

Open source. No token. Just privacy-preserving identity infrastructure.

Would love input from privacy advocates: What concerns would you have about this approach?

---

## r/opensource - "Show HN: PCP - Portable personality for AI (MIT)"

Hi r/opensource,

I've been building an open protocol for portable personality - think "MP3 for your identity."

**The problem:**
- Your AI code assistant doesn't know your style
- Your gaming identity is trapped on each platform
- Your communication style is lost when you switch tools

**The solution:**
PCP (Personality Characterization Protocol) - a JSON format that captures your personality and works everywhere.

```
EXTRACT → From GitHub, Twitter, Steam, etc.
OWN     → Download your .pcp file (you control it)
USE     → Inject into AI apps, games, platforms
```

**Technical details:**
- 43+ platform adapters
- LLM-based extraction
- Versioned schema (v1.0 stable, v2 experimental)
- MCP server for Claude integration
- CLI tool for extraction/injection

**License:** MIT

**Status:** Core protocol complete, building in the open

GitHub: [github.com/pcp-protocol](https://github.com/pcp-protocol)

Would love feedback from the community:
1. Is this a problem you've experienced?
2. What platforms should we prioritize?
3. What would make you actually use this?

---

## r/programming - "The technical architecture behind portable personality"

I've been getting questions about how PCP actually works under the hood. Here's the technical breakdown:

**Layer 1: Extraction Engine**

```
Input: Raw content from platforms (tweets, commits, posts)
Process: LLM-based analysis with structured prompts
Output: Personality dimensions (voice, patterns, values)
```

The prompts are the "secret sauce" - tuned over months to capture:
- Communication style (formality, technical depth, humor)
- Writing patterns (sentence length, hedging, absolutism)
- Domain knowledge (expertise areas)
- Values (what you care about)

**Layer 2: Schema**

```typescript
interface PCPFile {
  pcp: string              // Version
  id: string               // Unique ID
  personality: {
    voice: VoiceTraits
    patterns: WritingPatterns
    domains: DomainKnowledge[]
    values: ValuePreferences[]
  }
  personality_v2?: {       // Experimental
    big_five: BigFiveTraits
    linguistic_markers: LinguisticMarkers
  }
}
```

V1 is stable. V2 is experimental (Big Five, cognitive patterns).

**Layer 3: Injection**

Two approaches:
1. **Static**: Convert .pcp → system prompt → paste into AI
2. **Dynamic**: MCP server → real-time context injection

MCP (Model Context Protocol) is the cleaner approach - Claude can query your personality in real-time.

**Layer 4: Verification (in progress)**

Using Semaphore protocol:
- Generate identity commitment
- Join verified group
- Prove membership with ZK proofs
- Nullifiers for uniqueness

This enables privacy-preserving identity claims.

**What's next:**
- Browser extension for auto-injection
- Gaming identity integration
- Enterprise brand voice extraction

Happy to answer technical questions.

---

## Posting Guidelines

**Best times:**
- r/programming: Tuesday-Thursday, 9am-12pm EST
- r/cryptocurrency: Any weekday, avoid weekends
- r/gaming: Evening (7-10pm EST)
- r/privacy: Tuesday-Wednesday

**Karma requirements:**
- Some subs require 100+ karma to post
- Build karma with comments first if needed

**Title optimization:**
- r/programming: Technical, specific
- r/cryptocurrency: Controversial takes get engagement
- r/gaming: Problem-focused, ask for input

**Engagement:**
- Reply to all comments in first 2 hours
- Be genuine, not promotional
- Accept criticism gracefully
