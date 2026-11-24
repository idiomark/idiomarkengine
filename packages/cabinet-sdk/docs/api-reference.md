# Cabinet SDK API Reference

## Table of Contents

- [Client](#client)
- [Specimens](#specimens)
- [Extraction](#extraction)
- [Chat](#chat)
- [Packs](#packs)
- [Types](#types)
- [Errors](#errors)

---

## Client

### `Cabinet`

Main SDK client class.

```typescript
import { Cabinet } from '@idiomark/cabinet-sdk'

const cabinet = new Cabinet({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.cabinet.idiomarkprotocol.com/v1', // optional
  timeout: 30000, // optional
})
```

#### Options

| Option | Type | Required | Default | Description |
|--------|------|----------|---------|-------------|
| `apiKey` | `string` | Yes | - | API key for authentication |
| `baseUrl` | `string` | No | `https://api.cabinet.idiomarkprotocol.com/v1` | API base URL |
| `timeout` | `number` | No | `30000` | Request timeout in ms |
| `fetch` | `typeof fetch` | No | `globalThis.fetch` | Custom fetch for edge runtimes |

#### Methods

| Method | Description |
|--------|-------------|
| `getSpecimen(id)` | Shortcut to get a specimen with wrapper |
| `specimens.list(options?)` | List all specimens |
| `specimens.get(id)` | Get single specimen |
| `specimens.search(query)` | Search specimens |
| `specimens.byCategory(category)` | Filter by category |
| `extract.extract(options)` | Extract personality |
| `extract.status(id)` | Check extraction status |
| `chat.chat(specimenId, messages)` | Chat with specimen |
| `packs.list(options?)` | List game dev packs |
| `packs.get(id)` | Get pack details |
| `packs.download(id, format)` | Download pack |

---

## Specimens

### `cabinet.specimens.list(options?)`

List all specimens with pagination.

```typescript
const { data, pagination } = await cabinet.specimens.list({
  category: 'greek-pantheon',
  search: 'wisdom',
  page: 1,
  limit: 20,
  sort: 'name',
})
```

#### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `category` | `PersonalityCategory` | - | Filter by category |
| `search` | `string` | - | Search by name/expertise |
| `page` | `number` | `1` | Page number |
| `limit` | `number` | `20` | Items per page (max 100) |
| `sort` | `'name' \| 'category' \| 'spiciness'` | `'name'` | Sort field |

#### Response

```typescript
interface PaginatedResponse<SpecimenSummary> {
  data: SpecimenSummary[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}
```

---

### `cabinet.specimens.get(id)`

Get a single specimen by ID.

```typescript
const specimen = await cabinet.specimens.get('athena-greek-pantheon')

console.log(specimen.name)     // "Athena"
console.log(specimen.title)    // "Goddess of Wisdom"
console.log(specimen.category) // "greek-pantheon"
```

#### Response

```typescript
interface Specimen {
  id: string
  name: string
  shortName: string
  image: string
  color: string
  era: string
  title: string
  tagline: string
  quote: string
  category: PersonalityCategory
  profile: {
    voice: VoiceProfile
    expertise: string[]
  }
  fun: {
    spiciness: number
    roast: string
    facts: string[]
  }
}
```

---

### `cabinet.specimens.search(query)`

Search specimens by name, title, or expertise.

```typescript
const results = await cabinet.specimens.search('wisdom')
// Returns specimens where name, title, tagline, or expertise matches
```

---

### `cabinet.specimens.byCategory(category)`

Get all specimens in a category.

```typescript
const gods = await cabinet.specimens.byCategory('greek-pantheon')
const signs = await cabinet.specimens.byCategory('western-zodiac')
```

---

### `cabinet.getSpecimen(id)`

Get a wrapped specimen with convenience methods.

```typescript
const zeus = await cabinet.getSpecimen('zeus-greek-pantheon')

// Chat directly
const reply = await zeus.chat('What is power?')

// Build prompts
const systemPrompt = zeus.buildSystemPrompt()

// Get voice config
const voiceConfig = zeus.voiceConfig
```

---

## Extraction

### `cabinet.extract.extract(options)`

Extract a personality from user data.

```typescript
const extracted = await cabinet.extract.extract({
  sources: ['twitter', 'github'],
  sampleSize: 1000,
  timeRange: {
    from: '2024-01-01',
    to: '2024-12-31',
  },
  options: {
    includeReplies: true,
    includeReactions: false,
    verbose: true,
  },
})

console.log(extracted.confidence) // 0.85
console.log(extracted.voice.tone) // "witty, direct, technical"
console.log(extracted.matchedArchetypes)
// [{ specimenId: 'athena-greek-pantheon', similarity: 0.78 }]
```

#### Options

```typescript
interface ExtractionRequest {
  sources: ExtractionSource[]
  sampleSize?: number // 100-10000, default 500
  timeRange?: {
    from: string | Date
    to: string | Date
  }
  options?: {
    includeReplies?: boolean
    includeReactions?: boolean
    verbose?: boolean
  }
}
```

#### Sources

```typescript
type ExtractionSource =
  | 'twitter'
  | 'github'
  | 'discord'
  | 'reddit'
  | 'youtube'
  | 'linkedin'
  | 'bluesky'
  | 'mastodon'
  | 'file-upload'
```

---

### `cabinet.extract.status(extractionId)`

Check the status of an async extraction.

```typescript
const status = await cabinet.extract.status('ext_abc123')

if (status.status === 'completed') {
  console.log(status.result)
}
```

#### Response

```typescript
interface ExtractionStatus {
  extractionId: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress?: number // 0-100
  estimatedTime?: number // seconds remaining
  result?: ExtractedSpecimen
  error?: string
}
```

---

## Chat

### `cabinet.chat.chat(specimenId, messages)`

Chat with a specimen.

```typescript
const response = await cabinet.chat.chat('zeus-greek-pantheon', {
  messages: [
    { role: 'user', content: 'What makes a good leader?' },
  ],
  options: {
    temperature: 0.8,
    maxTokens: 500,
    stream: false,
  },
})

console.log(response.message.content)
```

#### Request

```typescript
interface ChatRequest {
  messages: ChatMessage[]
  options?: {
    temperature?: number // 0-2, default 0.7
    maxTokens?: number // default 500
    stream?: boolean // default false
  }
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}
```

#### Response

```typescript
interface ChatResponse {
  specimenId: string
  message: ChatMessage
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}
```

---

## Packs

### `cabinet.packs.list(options?)`

List available game dev packs.

```typescript
const packs = await cabinet.packs.list({
  engine: 'unity',
  category: 'greek-pantheon',
})
```

---

### `cabinet.packs.get(packId)`

Get pack details.

```typescript
const pack = await cabinet.packs.get('greek-pantheon-v1')

console.log(pack.name) // "Greek Pantheon NPC Pack"
console.log(pack.specimens.length) // 12
console.log(pack.engineFormats) // ['unity', 'unreal', 'godot', 'generic']
```

---

### `cabinet.packs.download(packId, format)`

Download a pack in engine-specific format.

```typescript
// Unity package
const unityBlob = await cabinet.packs.download('greek-pantheon-v1', 'unity')

// Unreal data tables
const unrealBlob = await cabinet.packs.download('greek-pantheon-v1', 'unreal')

// Generic JSON
const genericBlob = await cabinet.packs.download('greek-pantheon-v1', 'generic')
```

#### Formats

| Format | Description |
|--------|-------------|
| `unity` | Unity ScriptableObjects + DialogueTemplates |
| `unreal` | Unreal DataTables (JSON) |
| `godot` | Godot Resource files |
| `generic` | Engine-agnostic JSON |

---

## Types

### PersonalityCategory

```typescript
type PersonalityCategory =
  | 'western-zodiac'
  | 'chinese-zodiac'
  | 'greek-pantheon'
  | 'norse-pantheon'
  | 'egyptian-pantheon'
  | 'hindu-deities'
  | 'historical-icons'
  | 'artists-writers'
  | 'composers'
  | 'classic-toons'
  | 'philosophers'
  | 'scientists'
  | 'explorers'
  | 'cryptids-creatures'
  | 'emojis'
  | 'literary-characters'
  | 'tarot-archetypes'
  | 'japanese-yokai'
  | 'celtic-deities'
  | 'mesopotamian-gods'
  | 'african-orishas'
  | 'tech-visionaries'
  | 'sports-legends'
  | 'golden-age-comics'
  | 'fairy-tale-characters'
  | 'folk-heroes'
  | 'pirates'
  | 'arthurian-legends'
  | 'opera-characters'
  | 'fables-legends'
  | 'pre-columbian-deities'
  | 'slavic-deities'
  | 'polynesian-deities'
```

### VoiceProfile

```typescript
interface VoiceProfile {
  tone: string // Three-word tone description
  patterns: string[] // Speech patterns and habits
}
```

### SpecimenVoice

```typescript
interface SpecimenVoice extends VoiceProfile {
  formality: number // 0-1
  humor: number // 0-1
  sarcasm: number // 0-1
  enthusiasm: number // 0-1
  directness: number // 0-1
}
```

### GameDevProfile

```typescript
interface GameDevProfile {
  specimenId: string
  dialoguePatterns: DialoguePattern[]
  behaviorTraits: BehaviorTrait[]
  relationshipModifiers: RelationshipModifier[]
  voiceConfig?: VoiceConfig
  knowledgeDomains: string[]
}
```

---

## Errors

### CabinetSDKError

```typescript
import { CabinetSDKError } from '@idiomark/cabinet-sdk'

try {
  const specimen = await cabinet.specimens.get('invalid-id')
} catch (error) {
  if (error instanceof CabinetSDKError) {
    console.log(error.code) // 'SPECIMEN_NOT_FOUND'
    console.log(error.message) // 'Specimen not found: invalid-id'
    console.log(error.details) // { id: 'invalid-id' }
  }
}
```

### Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `UNAUTHORIZED` | 401 | Invalid or missing API key |
| `RATE_LIMITED` | 429 | Rate limit exceeded |
| `SPECIMEN_NOT_FOUND` | 404 | Specimen ID doesn't exist |
| `CATEGORY_NOT_FOUND` | 404 | Category ID doesn't exist |
| `PACK_NOT_FOUND` | 404 | Pack ID doesn't exist |
| `EXTRACTION_FAILED` | 400 | Extraction processing failed |
| `INVALID_REQUEST` | 400 | Invalid request parameters |
| `INTERNAL_ERROR` | 500 | Server error |
