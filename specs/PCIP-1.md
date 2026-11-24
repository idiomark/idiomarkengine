---
pcip: 1
title: "Core Protocol Specification"
status: Draft
type: Core
created: "2026-02-18"
---

# Abstract

This PCIP defines the core Idiomark specification, including the personality model, extraction process, and fundamental data structures. Idiomark enables users to extract, represent, and port their digital personality across platforms and AI systems.

# Motivation

Every platform has "a version of you" - your Twitter voice, your GitHub commits, your LinkedIn profile. These platforms own that data. Idiomark gives users ownership and control over their digital personality, enabling:

1. **Portability:** Take your personality data between platforms
2. **AI Consistency:** Make any AI assistant sound like you
3. **Authenticity:** Prove content is genuinely yours
4. **User Control:** Revoke access, delete data, own your identity

# Specification

## Personality Model

A Idiomark personality consists of five dimensions:

### 1. Voice

How someone communicates:

```json
"voice": {
  "tone": {
    "primary": "casual",
    "secondary": "enthusiastic",
    "confidence": 0.85
  },
  "formality": 0.3,
  "humor": 0.6,
  "sarcasm": 0.2,
  "enthusiasm": 0.75,
  "directness": 0.8
}
```

| Dimension | Range | Description |
|-----------|-------|-------------|
| formality | 0.0-1.0 | Casual (0) to Formal (1) |
| humor | 0.0-1.0 | Serious (0) to Humorous (1) |
| sarcasm | 0.0-1.0 | Sincere (0) to Sarcastic (1) |
| enthusiasm | 0.0-1.0 | Subdued (0) to High-energy (1) |
| directness | 0.0-1.0 | Indirect (0) to Blunt (1) |

### 2. Patterns

Statistical communication patterns:

```json
"patterns": {
  "sentence_length": {
    "mean": 12.4,
    "stddev": 5.2
  },
  "paragraph_length": {
    "mean": 2.1
  },
  "emoji_usage": {
    "frequency": "high",
    "top_emojis": ["🚀", "💻", "🔥"]
  },
  "punctuation": {
    "exclamation_frequency": 0.12,
    "question_frequency": 0.08
  }
}
```

### 3. Domains

Areas of expertise:

```json
"domains": [
  {
    "name": "javascript",
    "confidence": 0.92,
    "evidence": ["technical_terms", "code_blocks"]
  },
  {
    "name": "cryptography",
    "confidence": 0.78
  }
]
```

### 4. Values

Inferred beliefs and positions:

```json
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
```

### 5. Knowledge

Entities and concepts frequently referenced:

```json
"knowledge": {
  "frequent_terms": ["react", "typescript", "web3"],
  "mentions": {
    "projects": ["nextjs", "tailwindcss"],
    "organizations": ["vercel", "openai"]
  },
  "topics": {
    "primary": ["frontend", "web_development"],
    "secondary": ["ai", "crypto"]
  }
}
```

## File Format

### Structure

```json
{
  "idiomark": "1.0.0",
  "identity": {
    "public_key": "npub1...",
    "created": "2026-02-18T00:00:00Z",
    "version": 1
  },
  "personality": {
    "voice": {},
    "patterns": {},
    "domains": [],
    "values": [],
    "knowledge": {}
  },
  "metadata": {
    "extraction_date": "2026-02-18T00:00:00Z",
    "sources": ["twitter", "github"],
    "sample_size": 2500
  },
  "signature": {
    "algorithm": "sha256",
    "hash": "..."
  }
}
```

### File Extension

`.idiomark` - Idiomark personality file

### Validation

All `.idiomark` files must:
1. Include required fields
2. Pass JSON schema validation
3. Have valid signature (if present)

## Extraction Process

### Supported Sources

| Platform | Data Types | Status |
|----------|------------|--------|
| Twitter/X | Tweets, replies | Planned |
| GitHub | Issues, PRs, repos | Planned |
| Reddit | Posts, comments | Planned |
| Generic | RSS, JSON feeds | Planned |

### Sample Requirements

| Level | Words | Posts | Time Range |
|-------|-------|-------|------------|
| Minimum | 500 | ~50 | 1 month |
| Recommended | 2,500 | ~250 | 6 months |
| Optimal | 10,000+ | 1,000+ | 12+ months |

# Personality Impact

This PCIP defines the core personality model. All other PCIPs build on this foundation.

# Rationale

The five-dimension model captures:
- **Voice:** How someone speaks (style)
- **Patterns:** Statistical habits (behavior)
- **Domains:** What they know (expertise)
- **Values:** What they believe (philosophy)
- **Knowledge:** What they reference (context)

This balances completeness with practicality.

# Backwards Compatibility

This is the initial specification. No backwards compatibility concerns.

# Reference Implementation

- Repository: `github.com/idiomark/idiomarkengine-core`
- Status: In development

# Security Considerations

- **Privacy:** Extraction requires explicit consent
- **Data Minimization:** Only collect necessary data
- **User Control:** Users can delete their `.idiomark` files
- **No Raw Storage:** Platform data not stored permanently

# Test Cases

## Valid Personality File

```json
{
  "idiomark": "1.0.0",
  "personality": {
    "voice": {
      "formality": 0.5
    }
  }
}
```
Expected: Valid

## Missing Required Field

```json
{
  "idiomark": "1.0.0"
}
```
Expected: Invalid - missing personality

# Changelog

- **2026-02-18**: Initial draft

# Copyright

This PCIP is licensed under MIT License.

---

**Authors:** Idiomark Team
