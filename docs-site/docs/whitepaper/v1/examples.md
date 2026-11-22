# PCP v1.0 Examples

**Current**: Production | **Version**: 1.0.0 | **Status**: Stable

---

## Basic Personality Extraction

### Extract from Single Platform

```bash
# Extract from Twitter only
pcp extract --twitter -o my-personality.pcp.json

# Extract with specific sample size
pcp extract --github --sample-size 5000 -o dev-personality.pcp.json
```

### Extract from Multiple Platforms

```bash
# Extract from Twitter and GitHub
pcp extract --twitter --github -o my-personality.pcp.json

# Extract from all available platforms
pcp extract --twitter --github --reddit --linkedin -o my-personality.pcp.json

# Validate the extracted PCP file
pcp validate my-personality.pcp.json --strict
```

---

## Programmatic Usage

### Basic Reader

```typescript
import { IdiomarkReader, loadIdiomarkFile } from '@idiomark/core'

// Load a PCP file
const reader = await IdiomarkReader.fromFile('./profile.pcp.json', {
  provider: 'anthropic',
  apiKey: process.env.ANTHROPIC_API_KEY
})

// Generate a single response
const result = await reader.respond("What's your opinion on React?")
console.log(result.content)
```

### Interactive Chat

```typescript
// Start interactive chat session
await reader.chat(async (input) => {
  console.log(`User: ${input}`)
  // Returns AI response with personality injected
  return input
})
```

### Get Personality Summary

```typescript
// Get human-readable personality summary
const summary = reader.getPersonalitySummary()
console.log(summary)
// Output:
// Voice: Casual, humorous, enthusiastic (87% confidence)
// Domains: javascript, react
// Values: open_source, innovation
```

---

## CLI Examples

### Extract and Validate

```bash
# 1. Extract personality
pcp extract --twitter --github -o my-personality.pcp.json

# 2. View personality info
pcp info my-personality.pcp.json

# 3. Validate PCP file
pcp validate my-personality.pcp.json --strict

# 4. Generate single response
pcp respond my-personality.pcp.json "What's your opinion on TypeScript?"
```

### Interactive Chat

```bash
# Start chat session with personality
pcp chat my-personality.pcp.json

# Chat with specific AI provider
pcp chat my-personality.pcp.json --provider openai

# Chat with custom model
pcp chat my-personality.pcp.json --model gpt-4o
```

### Inference Server

```bash
# Start inference server
pcp serve my-personality.pcp.json -p 3000

# Server provides HTTP API:
# POST /generate
# {
#   "query": "What's your opinion on React?"
# }
# Response:
# {
#   "content": "React is awesome! ..."
# }
```

---

## PCP File Examples

### Minimal V1 PCP File

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123",
  "created": "2025-01-15T00:00:00Z",
  "updated": "2025-01-15T00:00:00Z",
  "personality": {
    "voice": {
      "tone": {
        "primary": "casual",
        "secondary": "humorous",
        "confidence": 0.87
      },
      "formality": 0.3,
      "humor": 0.8
    },
    "patterns": {
      "sentence_length": { "mean": 12.4, "stddev": 5.2 }
    },
    "domains": [
      { "name": "javascript", "confidence": 0.92 }
    ]
  }
}
```

### Complete V1 PCP File

```json
{
  "pcp": "1.0.0",
  "id": "pcp_complete_example",
  "created": "2025-01-15T00:00:00Z",
  "updated": "2025-01-15T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Jane Developer",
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
    "voice": {
      "tone": {
        "primary": "casual",
        "secondary": "humorous",
        "confidence": 0.87
      },
      "formality": 0.3,
      "humor": 0.8,
      "sarcasm": 0.6,
      "enthusiasm": 0.7,
      "directness": 0.5
    },
    "patterns": {
      "sentence_length": {
        "mean": 12.4,
        "stddev": 5.2
      },
      "emoji_usage": {
        "frequency": "high",
        "top_emojis": ["🚀", "💻", "🔥"]
      },
      "punctuation": {
        "exclamation_frequency": 0.12,
        "question_frequency": 0.08,
        "ellipsis_usage": "low"
      }
    },
    "domains": [
      {
        "name": "javascript",
        "confidence": 0.92,
        "evidence": ["technical_terms", "code_blocks"]
      },
      {
        "name": "react",
        "confidence": 0.88,
        "evidence": ["framework_discussions", "code_examples"]
      }
    ],
    "values": [
      {
        "name": "open_source",
        "sentiment": "positive",
        "confidence": 0.89
      },
      {
        "name": "innovation",
        "sentiment": "positive",
        "confidence": 0.85
      }
    ],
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
}
```

---

## Platform-Specific Examples

### GitHub Adapter

```bash
# Extract from GitHub
pcp extract --github --user username -o github-personality.pcp.json

# Extract with specific repositories
pcp extract --github --repos org/repo1,org/repo2 -o github-personality.pcp.json
```

### Twitter Adapter

```bash
# Extract from Twitter
pcp extract --twitter --handle @username -o twitter-personality.pcp.json

# Extract with specific tweet count
pcp extract --twitter --count 1000 -o twitter-personality.pcp.json
```

---

## Use Case Examples

### Customer Service Bot

```typescript
import { IdiomarkReader } from '@idiomark/core'

// Extract brand personality from existing content
const brandPCP = await IdiomarkReader.fromFile('./brand-personality.pcp.json')

// Use in customer service bot
app.post('/support', async (req, res) => {
  const userQuery = req.body.query
  const response = await brandPCP.respond(userQuery, {
    context: 'customer_support',
    tone: 'helpful'
  })
  
  res.json({ response: response.content })
})
```

### Content Generation

```typescript
// Generate blog posts with brand voice
const blogPost = await brandPCP.respond(
  `Write a blog post about ${topic}`,
  {
    format: 'blog_post',
    length: 'medium',
    includeCallToAction: true
  }
)
```

---

## CLI Output Examples

### info Command Output

```bash
$ pcp info my-personality.pcp.json

PCP File: my-personality.pcp.json
Version: 1.0.0
ID: pcp_abc123def456

Entity:
  Name: Jane Developer
  Type: human
  Sources: twitter, github

Personality Summary:
  Voice: Casual, humorous (87% confidence)
  Formality: 0.3 (somewhat casual)
  Humor: 0.8 (very humorous)
  Domains: javascript (0.92), react (0.88)
  Values: open_source (0.89), innovation (0.85)

Extraction:
  Sample Size: 2500 items
  Timeframe: 2024-10-15 to 2025-01-15
```

---

**Copyright © 2026 PCP Protocol Contributors**

**License**: MIT
