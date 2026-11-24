# @idiomark/cabinet-sdk

> Idiomark Cabinet SDK - Personality-as-a-Service for games, chat apps, and AI products

## Installation

```bash
npm install @idiomark/cabinet-sdk
# or
pnpm add @idiomark/cabinet-sdk
```

## Quick Start

```typescript
import { Cabinet } from '@idiomark/cabinet-sdk'

const cabinet = new Cabinet({ apiKey: 'your-api-key' })

// Get a specimen from the cabinet
const athena = await cabinet.specimens.get('athena-greek-pantheon')

console.log(athena.name) // "Athena"
console.log(athena.title) // "Goddess of Wisdom"
```

## Chat with Specimens

```typescript
// Simple chat
const response = await cabinet.getSpecimen('zeus-greek-pantheon')
const reply = await response.chat('What makes a good leader?')

console.log(reply.message.content)
```

## List & Search

```typescript
// List all specimens
const { data, pagination } = await cabinet.specimens.list({ limit: 20 })

// Search by name/expertise
const results = await cabinet.specimens.search('wisdom')

// Get by category
const gods = await cabinet.specimens.byCategory('greek-pantheon')
```

## Extract Your Personality

```typescript
// Extract from social platforms
const extracted = await cabinet.extract.extract({
  sources: ['twitter', 'github'],
  sampleSize: 1000,
  timeRange: {
    from: new Date('2024-01-01'),
    to: new Date(),
  },
})

console.log(extracted.confidence) // 0.85
console.log(extracted.matchedArchetypes) // [{ specimenId: 'athena...', similarity: 0.78 }]
```

## Game Dev Packs

```typescript
// List available packs
const packs = await cabinet.packs.list({ engine: 'unity' })

// Download a pack
const blob = await cabinet.packs.download('greek-pantheon-v1', 'unity')
```

## Build System Prompts

```typescript
const specimen = await cabinet.getSpecimen('sherlock-holmes')

// Get a system prompt for external LLMs
const prompt = specimen.buildSystemPrompt()
// "You are Sherlock Holmes, The Consulting Detective..."
```

## API Reference

### `Cabinet`

Main client class.

```typescript
const cabinet = new Cabinet({
  apiKey: string,      // Required
  baseUrl?: string,    // Default: https://api.cabinet.idiomarkprotocol.com/v1
  timeout?: number,    // Default: 30000
  fetch?: typeof fetch // Custom fetch for edge runtimes
})
```

### `cabinet.specimens`

| Method | Description |
|--------|-------------|
| `list(options?)` | List specimens with pagination |
| `get(id)` | Get single specimen |
| `search(query)` | Search by name/expertise |
| `byCategory(category)` | Filter by category |
| `wrap(id)` | Get wrapped specimen with convenience methods |

### `cabinet.extract`

| Method | Description |
|--------|-------------|
| `extract(options)` | Extract personality from platforms |
| `status(extractionId)` | Check async extraction status |
| `getAuthUrl(platform)` | Get OAuth URL for platform |
| `fromPlatform(platform)` | Extract from single platform |

### `cabinet.packs`

| Method | Description |
|--------|-------------|
| `list(options?)` | List available packs |
| `get(packId)` | Get pack details |
| `download(packId, format)` | Download pack (unity/unreal/godot/generic) |

## License

MIT
