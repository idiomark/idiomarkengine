# PCP SDK Guide

Developer guide for integrating PCP into your applications.

## Installation

```bash
npm install @pcp/sdk
# or
pnpm add @pcp/sdk
# or
yarn add @pcp/sdk
```

## Quick Start

### Basic Usage

```typescript
import { PCPClient } from '@pcp/sdk'

// Initialize the client
const client = new PCPClient({
  apiKey: process.env.PCP_API_KEY,
  model: 'gpt-4'
})

// Load a personality file
const personality = require('./demo.pcp')

// Generate a response
const result = await client.generate({
  message: "What's the best way to learn React?",
  personality: personality
})

console.log(result.response)
```

### With Environment Variables

```bash
# .env
PCP_API_KEY=your-key-here
PCP_MODEL=gpt-4
```

```typescript
import { PCPClient } from '@pcp/sdk'

const client = new PCPClient() // Uses env vars
```

## API Reference

### `PCPClient`

Main client for interacting with PCP services.

#### Constructor

```typescript
new PCPClient(options?: PCPClientOptions)
```

**Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiKey` | `string` | `process.env.PCP_API_KEY` | API key |
| `baseUrl` | `string` | `'https://api.pcp.protocol'` | API base URL |
| `model` | `string` | `'gpt-4'` | Default AI model |

#### Methods

##### `generate(options)`

Generate a response with personality injection.

```typescript
await client.generate({
  message: string,
  personality: PCPFile,
  temperature?: number,
  maxTokens?: number
})
```

**Options:**

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `message` | `string` | - | User message |
| `personality` | `PCPFile` | - | Personality blueprint |
| `temperature` | `number` | `0.7` | Response randomness (0-1) |
| `maxTokens` | `number` | `500` | Max response length |

**Returns:**

```typescript
{
  response: string,
  personality: {
    tone: string,
    confidence: number
  },
  model: string,
  tokensUsed?: number
}
```

##### `loadPersonality(file)`

Load a .pcp file from disk.

```typescript
const personality = await client.loadPersonality('./me.pcp')
```

##### `validatePersonality(data)`

Validate personality data.

```typescript
const isValid = await client.validatePersonality(data)
```

### `generatePrompt()`

Generate a prompt with personality injection (standalone function).

```typescript
import { generatePrompt } from '@pcp/sdk'

const prompt = generatePrompt("Hello!", personality)
console.log(prompt)
```

## Use Cases

### Chatbot with Personality

```typescript
import { PCPClient } from '@pcp/sdk'

const client = new PCPClient()
const personality = require('./brand-personality.pcp')

async function chat(message: string) {
  const result = await client.generate({
    message,
    personality,
    temperature: 0.8
  })

  return result.response
}

// Usage
console.log(await chat("What's your return policy?"))
```

### Customer Service Bot

```typescript
import { PCPClient } from '@pcp/sdk'

const client = new PCPClient({
  model: 'gpt-4'
})

const brandPersonality = require('./wendys-personality.pcp')

async function customerService(query: string) {
  const result = await client.generate({
    message: query,
    personality: brandPersonality,
    temperature: 0.5,  // Lower temp for consistency
    maxTokens: 300     // Shorter responses for CS
  })

  return result.response
}
```

### Content Generator

```typescript
import { PCPClient } from '@pcp/sdk'

async function generateTweet(topic: string, personality: PCPFile) {
  const result = await client.generate({
    message: `Write a tweet about ${topic}`,
    personality,
    temperature: 0.9,  // Higher for creativity
    maxTokens: 100     // Twitter limit
  })

  return result.response
}
```

### Multiple Personalities

```typescript
import { PCPClient } from '@pcp/sdk'

const client = new PCPClient()

const personalities = {
  professional: require('./prof.pcp'),
  casual: require('./casual.pcp'),
  sarcastic: require('./sarcasm.pcp')
}

async function respond(message: string, tone: string) {
  const personality = personalities[tone] || personalities.casual

  const result = await client.generate({
    message,
    personality
  })

  return result.response
}
```

## Advanced Usage

### Custom Model Configuration

```typescript
const client = new PCPClient({
  model: 'claude-3-opus',
  baseUrl: 'https://custom-api.com'
})
```

### Streaming Responses

```typescript
// Coming in v1.1.0
const stream = await client.generateStream({
  message: "Tell me a story",
  personality
})

for await (const chunk of stream) {
  process.stdout.write(chunk)
}
```

### Batch Generation

```typescript
const messages = [
  "What's PCP?",
  "How does it work?",
  "Why open source?"
]

const results = await Promise.all(
  messages.map(msg => client.generate({
    message: msg,
    personality
  }))
)
```

## Framework Integrations

### Next.js

```typescript
// app/api/chat/route.ts
import { PCPClient } from '@pcp/sdk'
import personality from '@/lib/brand-personality.pcp'

const client = new PCPClient()

export async function POST(req: Request) {
  const { message } = await req.json()

  const result = await client.generate({
    message,
    personality
  })

  return Response.json({ response: result.response })
}
```

### Express

```typescript
import express from 'express'
import { PCPClient } from '@pcp/sdk'

const app = express()
const client = new PCPClient()

app.post('/chat', async (req, res) => {
  const { message } = req.body
  const personality = req.app.locals.personality

  const result = await client.generate({
    message,
    personality
  })

  res.json({ response: result.response })
})
```

### Vite + Vue

```typescript
// src/lib/pcp.ts
import { PCPClient } from '@pcp/sdk'
import personality from '../assets/personality.pcp'

export const client = new PCPClient()

export async function chat(message: string) {
  const result = await client.generate({
    message,
    personality
  })

  return result.response
}
```

## Error Handling

```typescript
import { PCPClient, PCPError } from '@pcp/sdk'

const client = new PCPClient()

try {
  const result = await client.generate({
    message: "Hello",
    personality: invalidData  // Invalid PCP file
  })
} catch (error) {
  if (error instanceof PCPError) {
    console.error('PCP Error:', error.code, error.message)

    if (error.code === 'INVALID_PERSONALITY') {
      // Handle invalid personality
    } else if (error.code === 'API_ERROR') {
      // Handle API error
    }
  }
}
```

## TypeScript Support

All types are exported:

```typescript
import type {
  PCPFile,
  PCPMetadata,
  Personality,
  Voice,
  Patterns,
  GenerateOptions,
  GenerateResponse
} from '@pcp/sdk'
```

## Best Practices

1. **Cache personality files** - Don't reload on every request
2. **Reuse the client** - One client instance per application
3. **Set appropriate temperature** - Lower for consistency, higher for creativity
4. **Handle errors gracefully** - Always wrap in try/catch
5. **Validate input** - Check message length and content

## Performance Tips

```typescript
// ❌ Bad: Creates new client each time
async function chat(message: string) {
  const client = new PCPClient()  // Slow!
  return await client.generate({ message, personality })
}

// ✅ Good: Reuse client
const client = new PCPClient()  // Create once
async function chat(message: string) {
  return await client.generate({ message, personality })
}
```

## Examples

See the [examples](../examples/) directory for full working examples.
