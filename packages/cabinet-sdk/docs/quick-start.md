# Cabinet SDK Quick Start

Get up and running with the Cabinet SDK in 5 minutes.

## 1. Install

```bash
npm install @idiomark/cabinet-sdk
```

## 2. Get API Key

1. Sign up at [cabinet.idiomarkprotocol.com](https://cabinet.idiomarkprotocol.com)
2. Go to Settings → API Keys
3. Create a new key

## 3. Initialize Client

```typescript
import { Cabinet } from '@idiomark/cabinet-sdk'

const cabinet = new Cabinet({
  apiKey: process.env.CABINET_API_KEY!
})
```

## 4. First Request

### Get a Specimen

```typescript
const zeus = await cabinet.getSpecimen('zeus-greek-pantheon')

console.log(zeus.name)   // "Zeus"
console.log(zeus.title)  // "King of the Gods"
console.log(zeus.quote)  // "I am the thunder that..."
```

### Chat with a Specimen

```typescript
const reply = await zeus.chat('What makes a good leader?')

console.log(reply.message.content)
// "Leadership demands authority earned through wisdom, not merely claimed through power..."
```

### List Categories

```typescript
const categories = await cabinet.categories.list()

categories.forEach(cat => {
  console.log(`${cat.displayName}: ${cat.specimenCount} specimens`)
})
```

### Search Specimens

```typescript
const results = await cabinet.specimens.search('wisdom')

results.forEach(s => {
  console.log(`${s.name} - ${s.title}`)
})
```

## 5. Extract Your Personality

```typescript
const extracted = await cabinet.extract.extract({
  sources: ['twitter', 'github'],
  sampleSize: 500,
})

console.log('Your voice:', extracted.voice.tone)
console.log('Matched archetype:', extracted.matchedArchetypes?.[0]?.specimenId)
```

## Common Patterns

### Build a Chatbot

```typescript
import { Cabinet } from '@idiomark/cabinet-sdk'

const cabinet = new Cabinet({ apiKey: process.env.CABINET_API_KEY })

async function chat(specimenId: string, userMessage: string) {
  const specimen = await cabinet.getSpecimen(specimenId)
  const response = await specimen.chat(userMessage)
  return response.message.content
}

// Usage
const reply = await chat('athena-greek-pantheon', 'How should I approach this problem?')
```

### Match User to Archetype

```typescript
async function findMatch(userPlatforms: string[]) {
  const extracted = await cabinet.extract.extract({
    sources: userPlatforms as any,
  })

  const bestMatch = extracted.matchedArchetypes?.[0]

  if (bestMatch) {
    const archetype = await cabinet.getSpecimen(bestMatch.specimenId)
    return {
      similarity: bestMatch.similarity,
      archetype: archetype.name,
      title: archetype.title,
    }
  }

  return null
}
```

### Generate System Prompt

```typescript
async function buildPrompt(specimenId: string) {
  const specimen = await cabinet.getSpecimen(specimenId)
  return specimen.buildSystemPrompt()
}

// Use with any LLM
const systemPrompt = await buildPrompt('sherlock-holmes')
// "You are Sherlock Holmes, The Consulting Detective. Your voice is analytical,
//  precise, and impatient with mediocrity. You observe what others miss..."
```

## Error Handling

```typescript
import { Cabinet, CabinetSDKError } from '@idiomark/cabinet-sdk'

try {
  const specimen = await cabinet.getSpecimen('invalid-id')
} catch (error) {
  if (error instanceof CabinetSDKError) {
    switch (error.code) {
      case 'SPECIMEN_NOT_FOUND':
        console.log('Specimen does not exist')
        break
      case 'RATE_LIMITED':
        console.log('Slow down! Rate limit hit')
        break
      default:
        console.log('API error:', error.message)
    }
  }
}
```

## Edge Runtime Support

For Vercel Edge, Cloudflare Workers, etc.:

```typescript
const cabinet = new Cabinet({
  apiKey: process.env.CABINET_API_KEY,
  fetch: fetch, // Use platform's fetch
})
```

## What's Next?

- [API Reference](./api-reference.md) - Full API documentation
- [Game Dev Guide](./game-dev-guide.md) - Unity/Unreal integration
- [Examples](./examples/) - Code examples
