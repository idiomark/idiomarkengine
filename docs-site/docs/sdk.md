# PCP SDK Guide

Developer guide for integrating PCP into your applications.

## Installation

```bash
npm install @idiomark/sdk
# or
pnpm add @idiomark/sdk
# or
yarn add @idiomark/sdk
```

## Quick Start

### Basic Usage

```typescript
import { PCPClient } from '@idiomark/sdk'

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
import { PCPClient } from '@idiomark/sdk'

const client = new PCPClient() // Uses env vars
```

---

# Complete API Reference

## Packages

The PCP Protocol provides several npm packages for different use cases:

| Package | Description |
|---------|-------------|
| `@idiomark/sdk` | Full-featured SDK with storage, sync, and inference |
| `@idiomark/core` | Core functionality: extraction, validation, analysis |
| `@idiomark/core/adapters` | Platform adapter framework for data extraction |

---

## @idiomark/sdk

The main SDK package providing unified access to all PCP functionality.

### IdiomarkSDK Class

The main SDK class providing unified access to storage, sync, and inference.

```typescript
import { IdiomarkSDK } from '@idiomark/sdk'

const sdk = new IdiomarkSDK({
  apiKey: process.env.PCP_API_KEY
})

await sdk.initialize()
```

#### Constructor

```typescript
new IdiomarkSDK(config?: PCPConfig)
```

#### Configuration Options

```typescript
interface PCPConfig {
  /** Storage API base URL (default: https://api.pcp.protocol/storage) */
  baseURL?: string

  /** Inference API base URL (default: derived from baseURL) */
  inferenceURL?: string

  /** Sync WebSocket URL (default: wss://api.pcp.protocol/ws) */
  syncURL?: string

  /** API key for authentication (or set PCP_API_KEY env var) */
  apiKey?: string

  /** Local storage path for caching (default: ./pcp-cache) */
  storagePath?: string

  /** Enable automatic synchronization (default: true) */
  enableSync?: boolean

  /** Enable client-side encryption (default: true) */
  enableEncryption?: boolean

  /** Enable caching (default: true) */
  enableCache?: boolean

  /** Sync interval in milliseconds (default: 300000 / 5 min) */
  syncInterval?: number

  /** Heartbeat interval in milliseconds (default: 60000 / 1 min) */
  heartbeatInterval?: number

  /** Connection timeout in milliseconds (default: 30000) */
  timeout?: number

  /** Maximum retry attempts (default: 3) */
  maxRetries?: number

  /** Enable automatic reconnection (default: true) */
  enableReconnect?: boolean

  /** Enable offline event queue (default: true) */
  enableOfflineQueue?: boolean

  /** Enable debug logging (default: false) */
  debug?: boolean
}
```

#### Methods

##### `initialize(): Promise<void>`

Initialize the SDK. Must be called before using other methods.

```typescript
await sdk.initialize()
```

##### `load(id: string): Promise<IdiomarkFile>`

Load a PCP file by ID.

```typescript
const file = await sdk.load('personality-123')
console.log(file.personality.voice.tone.primary)
```

##### `save(file: IdiomarkFile): Promise<SaveResult>`

Save a PCP file.

```typescript
const result = await sdk.save({
  pcp: '1.0.0',
  id: 'my-personality',
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
  metadata: { ... },
  personality: { ... }
})

console.log(result.id, result.etag)
```

##### `delete(id: string): Promise<void>`

Delete a PCP file.

```typescript
await sdk.delete('personality-123')
```

##### `list(options?: ListOptions): Promise<ListResult>`

List PCP files with optional filters.

```typescript
const result = await sdk.list({
  source: 'twitter',
  entityType: 'human',
  limit: 50
})

for (const file of result.files) {
  console.log(file.id)
}

if (result.nextCursor) {
  const next = await sdk.list({ cursor: result.nextCursor })
}
```

##### `respond(options: GenerateOptions): Promise<GenerateResponse>`

Generate a response with personality.

```typescript
const response = await sdk.respond({
  message: 'Hello!',
  personalityId: 'personality-123',
  temperature: 0.7,
  maxTokens: 500
})

console.log(response.response)
console.log(response.tone)
console.log(response.confidence)
```

##### `setPersonality(personality: Personality): void`

Set active personality for subsequent responses.

```typescript
sdk.setPersonality(file.personality)
```

##### `clearPersonality(): void`

Clear the active personality.

```typescript
sdk.clearPersonality()
```

##### `startSync(): Promise<void>`

Start real-time synchronization.

```typescript
await sdk.startSync()
```

##### `stopSync(): Promise<void>`

Stop synchronization.

```typescript
await sdk.stopSync()
```

##### `subscribe(fileId: string): void`

Subscribe to file updates via WebSocket.

```typescript
sdk.subscribe('personality-123')
```

##### `unsubscribe(fileId: string): void`

Unsubscribe from file updates.

```typescript
sdk.unsubscribe('personality-123')
```

##### `getState(): SDKState`

Get current SDK state.

```typescript
const state = sdk.getState()
console.log(state.ready, state.connected, state.pendingEvents)
```

##### `isReady(): boolean`

Check if SDK is initialized and ready.

```typescript
if (sdk.isReady()) {
  // Safe to use SDK methods
}
```

##### `isConnected(): boolean`

Check if connected to sync server.

```typescript
if (sdk.isConnected()) {
  // Real-time sync is active
}
```

##### `onStateChange(callback): () => void`

Listen to state changes. Returns unsubscribe function.

```typescript
const unsubscribe = sdk.onStateChange((state) => {
  console.log('State changed:', state)
})

// Later: unsubscribe()
```

##### `onFileChanged` (setter)

Set callback for file change events.

```typescript
sdk.onFileChanged = (file) => {
  console.log('File updated:', file.id)
}
```

##### `onSyncComplete` (setter)

Set callback for sync completion events.

```typescript
sdk.onSyncComplete = (result) => {
  console.log(`Synced ${result.fileCount} files in ${result.duration}ms`)
}
```

##### `onError` (setter)

Set callback for error events.

```typescript
sdk.onError = (error) => {
  console.error('SDK error:', error)
}
```

##### `dispose(): Promise<void>`

Clean up SDK resources. Call when done using the SDK.

```typescript
await sdk.dispose()
```

---

### Storage Manager

Low-level storage operations. Access via SDK or instantiate directly.

```typescript
import { Storage } from '@idiomark/sdk'

const storage = new Storage({
  baseURL: 'https://api.pcp.protocol/storage',
  apiKey: 'your-key',
  enableCache: true,
  timeout: 30000,
  maxRetries: 3,
  debug: false
})
```

#### Methods

| Method | Description |
|--------|-------------|
| `read(id, options?)` | Read a PCP file by ID |
| `create(file)` | Create a new PCP file |
| `update(file)` | Update an existing file |
| `save(file)` | Create or update (smart save) |
| `delete(id)` | Delete a file |
| `list(options?)` | List files with filters |
| `validate(file)` | Validate a PCP file structure |
| `clearCache()` | Clear the in-memory cache |
| `getCacheStats()` | Get cache statistics |

#### Read Options

```typescript
interface ReadOptions {
  /** Use cached version if available (default: true) */
  useCache?: boolean
  /** Specific version to retrieve */
  version?: string
}
```

#### List Options

```typescript
interface ListOptions {
  /** Filter by source platform */
  source?: string
  /** Filter by entity type */
  entityType?: 'human' | 'brand' | 'bot' | 'fictional'
  /** Maximum results (default: 50) */
  limit?: number
  /** Pagination cursor */
  cursor?: string
}
```

---

### Sync Manager

Real-time WebSocket synchronization.

```typescript
import { Sync } from '@idiomark/sdk'

const sync = new Sync({
  serverURL: 'wss://api.pcp.protocol/ws',
  token: 'your-api-key',
  reconnect: true,
  heartbeatInterval: 60000,
  queueOfflineEvents: true,
  timeout: 30000,
  debug: false
})
```

#### Methods

| Method | Description |
|--------|-------------|
| `connect()` | Connect to sync server |
| `disconnect()` | Disconnect from server |
| `subscribe(fileId)` | Subscribe to file updates |
| `unsubscribe(fileId)` | Unsubscribe from updates |
| `updatePresence(status)` | Update presence status |
| `sync(file)` | Push file update |
| `getState()` | Get current sync state |
| `onStateChange(callback)` | Listen to state changes |
| `on(eventType, callback)` | Listen to sync events |
| `isConnected()` | Check connection status |
| `getPendingEventsCount()` | Get queued event count |

#### Sync Events

```typescript
type SyncEventType =
  | 'connected'
  | 'disconnected'
  | 'reconnecting'
  | 'file_created'
  | 'file_updated'
  | 'file_deleted'
  | 'error'
  | 'sync_complete'
```

```typescript
sync.on('file_updated', (event) => {
  console.log('File updated:', event.file.id)
})

sync.on('error', (event) => {
  console.error('Sync error:', event.error)
})
```

---

### Inference Manager

AI inference with personality injection.

```typescript
import { Inference } from '@idiomark/sdk'

const inference = new Inference({
  baseURL: 'https://api.pcp.protocol/inference',
  apiKey: 'your-key',
  enableCache: true,
  timeout: 30000,
  maxRetries: 3,
  debug: false
})
```

#### Methods

| Method | Description |
|--------|-------------|
| `respond(options)` | Generate response with personality |
| `respondWithSystemPrompt(message, personality, model?, temp?, tokens?)` | Use system prompt format |
| `generateSimulatedResponse(message)` | Fallback when API unavailable |
| `listModels()` | List available models |
| `setPersonality(personality)` | Set active personality |
| `clearPersonality()` | Clear active personality |
| `getActivePersonality()` | Get current active personality |
| `validatePersonality(personality)` | Validate personality structure |

#### Generate Options

```typescript
interface GenerateOptions {
  /** User message to respond to */
  message: string
  /** Personality ID to use */
  personalityId?: string
  /** Personality file (overrides personalityId) */
  personality?: Personality
  /** Temperature: 0.0 - 1.0 (default: 0.7) */
  temperature?: number
  /** Max tokens (default: 500) */
  maxTokens?: number
  /** Sampling strategy */
  sampling?: 'temperature' | 'top_k' | 'top_p'
  /** Include raw response data */
  includeRaw?: boolean
}
```

#### Generate Response

```typescript
interface GenerateResponse {
  /** Generated response text */
  response: string
  /** Tone used */
  tone: string
  /** Confidence score (0.0 - 1.0) */
  confidence: number
  /** Model used for generation */
  model: string
  /** Tokens used */
  tokensUsed?: number
  /** Generation time in ms */
  duration?: number
  /** Raw API response (if includeRaw=true) */
  raw?: unknown
}
```

---

### Prompt Generation Utilities

Standalone functions for generating personality-enhanced prompts.

```typescript
import { generatePrompt, generateSystemPrompt } from '@idiomark/sdk'
```

#### `generatePrompt(userQuery: string, pcpData: IdiomarkFile): string`

Generate a full prompt with personality injection.

```typescript
const prompt = generatePrompt("What's the best way to learn React?", personality)
// Returns detailed prompt with voice, patterns, domains, values
```

#### `generateSystemPrompt(pcpData: IdiomarkFile): string`

Generate a concise system prompt for chat completion APIs.

```typescript
const systemPrompt = generateSystemPrompt(personality)
// Returns: "You are an AI with a friendly tone. You communicate casually..."
```

---

### Legacy PCPClient

> **Deprecated**: Use `IdiomarkSDK` instead. This class is kept for backward compatibility.

```typescript
import { PCPClient } from '@idiomark/sdk'

// @deprecated - Use IdiomarkSDK instead
const client = new PCPClient({
  apiKey: process.env.PCP_API_KEY,
  baseUrl: 'https://api.pcp.protocol',
  model: 'gpt-4'
})

interface PCPClientOptions {
  apiKey?: string
  baseUrl?: string
  model?: string
}
```

---

## @idiomark/core

Core functionality for extraction, validation, and analysis.

### Extraction

```typescript
import {
  IdiomarkExtractor,
  extractFromTextString,
  extractFromTextStrings,
  extractFromPlatforms,
  getSupportedPlatforms,
  isPlatformSupported,
  getAdapterPackage
} from '@idiomark/core'
```

| Export | Description |
|--------|-------------|
| `IdiomarkExtractor` | Main extractor class |
| `extractFromTextString(text)` | Extract from single text |
| `extractFromTextStrings(texts)` | Extract from multiple texts |
| `extractFromPlatforms(platforms, options)` | Extract from platforms |
| `getSupportedPlatforms()` | List supported platforms |
| `isPlatformSupported(platform)` | Check if platform is supported |
| `getAdapterPackage(platform)` | Get adapter package name |

### Validation

```typescript
import { IdiomarkValidator, PCPDValidator, validatePCPD } from '@idiomark/core'

const validator = new IdiomarkValidator()
const result = validator.validate(pcpFile)

if (!result.valid) {
  console.log('Errors:', result.errors)
}
```

### Analysis

```typescript
import {
  PersonalityAnalyzer,
  analyzeText,
  createTextSamples,
  DeveloperBehaviorAnalyzer,
  analyzeDeveloperBehavior
} from '@idiomark/core'

// Text analysis
const result = await analyzeText(textSamples)
console.log(result.personality)

// Developer behavior analysis
const devResult = await analyzeDeveloperBehavior(codeSamples)
```

### AST Analysis

```typescript
import { ASTAnalyzer, analyzeCodeAST } from '@idiomark/core'

const astResult = await analyzeCodeAST(sourceCode)
console.log(astResult.metrics)
```

### PCP File Loading

```typescript
import {
  loadIdiomarkFile,
  loadPCPById,
  listIdiomarkFiles,
  loadAllIdiomarkFiles,
  writeIdiomarkFile,
  deleteIdiomarkFile
} from '@idiomark/core'

// Load from file path
const file = await loadIdiomarkFile('./personality.pcp')

// Load by ID from storage
const file = await loadPCPById('personality-123')

// List all files
const files = await listIdiomarkFiles('./personalities')

// Write to file
await writeIdiomarkFile('./output.pcp', pcpFile)
```

### Response Generation

```typescript
import {
  PCPGenerator,
  createGenerator,
  generateResponse
} from '@idiomark/core'

const generator = createGenerator({ model: 'gpt-4' })
const response = await generator.generate({
  message: 'Hello!',
  personality: file.personality
})
```

### PCP Reader

```typescript
import { IdiomarkReader, loadReader, createReader } from '@idiomark/core'

const reader = await loadReader('./personality.pcp')
const response = await reader.respond('What do you think?')
```

### Personality Prompt Building

```typescript
import {
  buildSystemPrompt,
  buildResponsePrompt,
  buildChatHistoryPrompt,
  buildSystemPromptV2,
  buildResponsePromptV2,
  buildResponsePromptFromIdiomarkFile
} from '@idiomark/core'

// V1 prompts
const system = buildSystemPrompt(personality)
const response = buildResponsePrompt(personality, userQuery)

// V2 enhanced prompts
const v2System = buildSystemPromptV2(personalityV2)
const v2Response = buildResponsePromptFromIdiomarkFile(pcpFile)
```

### Inference Server

```typescript
import { IdiomarkInferenceServer } from '@idiomark/core'

const server = new IdiomarkInferenceServer({
  port: 3000,
  model: 'gpt-4'
})

await server.start()
```

---

## @idiomark/core/adapters

Platform adapter framework for data extraction.

### Base Adapter

```typescript
import {
  BaseAdapter,
  RateLimiter,
  CacheManager,
  RetryHandler,
  AuthManager,
  ErrorHandler,
  MetricsCollector,
  sleep
} from '@idiomark/core/adapters'
```

### Adapter Configuration

```typescript
interface AdapterConfig {
  name: string
  version: string
  rateLimits?: RateLimiterConfig
  cache?: CacheConfig
  retry?: RetryConfig
  auth?: AuthConfig
}

interface RateLimiterConfig {
  requestsPerSecond?: number
  requestsPerMinute?: number
  requestsPerHour?: number
}

interface CacheConfig {
  enabled?: boolean
  ttl?: number
  maxSize?: number
}

interface RetryConfig {
  maxRetries?: number
  baseDelay?: number
  maxDelay?: number
}

interface AuthConfig {
  type: AuthType
  credentials: Record<string, any>
}

type AuthType = 'none' | 'api_key' | 'oauth2' | 'basic' | 'bearer'
```

### Creating a Custom Adapter

```typescript
import { BaseAdapter, type NormalizedContent, type FetchOptions } from '@idiomark/core/adapters'

class MyPlatformAdapter extends BaseAdapter {
  constructor(config: AdapterConfig) {
    super(config)
  }

  async fetchContent(options: FetchOptions): Promise<NormalizedContent[]> {
    // Implement platform-specific fetching
    const response = await this.request('/api/posts', options)
    return response.map(this.normalize.bind(this))
  }

  normalize(raw: any): NormalizedContent {
    return {
      id: raw.id,
      platform: 'my-platform',
      type: 'post',
      text: raw.content,
      timestamp: raw.created_at,
      author: {
        id: raw.author.id,
        username: raw.author.username,
        name: raw.author.name
      },
      metrics: {
        likes: raw.likes,
        shares: raw.shares
      },
      raw
    }
  }
}
```

### Adapter Registry

```typescript
import {
  AdapterRegistry,
  adapterRegistry,
  registerAdapter,
  registerAdapters,
  getAdapter,
  listAdapters,
  searchAdapters,
  checkAdapterHealth,
  extractFromMultiple
} from '@idiomark/core/adapters'

// Register an adapter
registerAdapter('twitter', TwitterAdapter)

// Get an adapter instance
const adapter = await getAdapter('twitter', config)

// List all registered adapters
const adapters = listAdapters()

// Search adapters by category
const socialAdapters = searchAdapters({ category: 'social' })

// Check adapter health
const health = await checkAdapterHealth('twitter')

// Extract from multiple platforms at once
const results = await extractFromMultiple(['twitter', 'github'], {
  limit: 100
})
```

### REST Adapter Template

```typescript
import { RESTAdapterTemplate, createRESTAdapter } from '@idiomark/core/adapters'

const myAdapter = createRESTAdapter({
  name: 'my-api',
  baseUrl: 'https://api.example.com',
  endpoints: {
    posts: '/users/{username}/posts',
    post: '/posts/{id}'
  },
  auth: {
    type: 'bearer',
    token: 'your-token'
  }
})
```

### Adapter Testing Utilities

```typescript
import {
  createMockServer,
  createAdapterTestSuite,
  benchmarkAdapter,
  assertNormalizedFormat,
  assertDateRange,
  assertLimit,
  assertUniqueIds,
  generateMockContent,
  generateMockOptions,
  createSpy,
  detectMemoryLeaks
} from '@idiomark/core/adapters'

// Create a mock server for testing
const mockServer = await createMockServer({
  port: 9999,
  routes: [
    { method: 'GET', path: '/posts', response: mockPosts }
  ]
})

// Run test suite
const testSuite = createAdapterTestSuite(adapter, {
  mockServer,
  timeout: 5000
})

await testSuite.runAll()

// Benchmark performance
const benchmark = await benchmarkAdapter(adapter, {
  iterations: 100,
  concurrency: 10
})

console.log(benchmark.avgLatency, benchmark.throughput)
```

---

# Type Definitions

## Core Types

### IdiomarkFile

The main PCP file structure.

```typescript
interface IdiomarkFile {
  pcp: string                     // Version: "1.0.0", "2.0.0-beta"
  id: string
  created: string                 // ISO timestamp
  updated: string                 // ISO timestamp
  metadata: PCPMetadata
  personality: Personality        // V1 core (stable)
  personality_v2?: PersonalityV2  // V2 experimental (optional)
  signature?: string
}
```

### PCPMetadata

```typescript
interface PCPMetadata {
  entity: {
    name?: string
    type: 'human' | 'brand' | 'bot' | 'fictional'
    sources: string[]
  }
  extraction: {
    date: string
    sample_size: number
    timeframe: {
      from: string
      to: string
    }
  }
  validator?: string
}
```

### Personality (V1)

```typescript
interface Personality {
  voice: Voice
  patterns: Patterns
  domains: Domain[]
  values: Value[]
  knowledge: Knowledge
}
```

### Voice

```typescript
interface Voice {
  tone: {
    primary: string
    secondary?: string
    confidence: number  // 0.0 - 1.0
  }
  formality: number       // 0.0 - 1.0
  humor: number           // 0.0 - 1.0
  sarcasm: number         // 0.0 - 1.0
  enthusiasm: number      // 0.0 - 1.0
  directness: number      // 0.0 - 1.0
  // Big Five / OCEAN traits (optional)
  openness?: number
  conscientiousness?: number
  extraversion?: number
  agreeableness?: number
  neuroticism?: number
}
```

### Patterns

```typescript
interface Patterns {
  sentence_length: {
    mean: number
    stddev: number
  }
  paragraph_length?: {
    mean: number
    stddev: number
  }
  emoji_usage: {
    frequency: 'none' | 'low' | 'medium' | 'high'
    top_emojis: string[]
    position?: 'start' | 'end' | 'mixed'
  }
  punctuation: {
    exclamation_frequency: number
    question_frequency: number
    ellipsis_usage: 'none' | 'low' | 'medium' | 'high'
  }
  capitalization?: {
    all_caps_frequency: number
    random_caps: boolean
  }
  liwc_categories?: {
    first_person_singular: number
    first_person_plural: number
    third_person: number
    positive_emotion: number
    negative_emotion: number
    cognitive_process: number
    social_words: number
    work_words: number
    achievement_words: number
    articles: number
    long_words: number
  }
}
```

### Domain, Value, Knowledge

```typescript
interface Domain {
  name: string
  confidence: number  // 0.0 - 1.0
  evidence?: string[]
}

interface Value {
  name: string
  sentiment: 'positive' | 'negative' | 'neutral'
  confidence: number
}

interface Knowledge {
  frequent_terms: string[]
  mentions: {
    people?: string[]
    projects?: string[]
    organizations?: string[]
  }
  topics: {
    primary: string[]
    secondary?: string[]
  }
}
```

## V2 Experimental Types

```typescript
interface PersonalityV2 extends Personality {
  // Big Five personality traits (OCEAN model)
  big_five?: BigFiveTraits

  // Linguistic markers from psycholinguistics
  linguistic_markers?: LinguisticMarkers

  // Communication style patterns
  communication_style?: CommunicationStyle

  // Cognitive patterns and thinking style
  cognitive_patterns?: CognitivePatterns

  // Emotional patterns
  emotional_patterns?: EmotionalPatterns

  // Social dynamics and interaction patterns
  social_dynamics?: SocialDynamics

  _meta?: PersonalityV2Meta
}
```

### BigFiveTraits

```typescript
interface BigFiveTraits {
  openness: number          // 0.0 - 1.0
  conscientiousness: number // 0.0 - 1.0
  extraversion: number      // 0.0 - 1.0
  agreeableness: number     // 0.0 - 1.0
  neuroticism: number       // 0.0 - 1.0
  confidence: number        // 0.0 - 1.0
}
```

### LinguisticMarkers

```typescript
interface LinguisticMarkers {
  pronouns?: {
    first_person_singular: number
    first_person_plural: number
    second_person: number
  }
  hedging?: {
    frequency: 'low' | 'medium' | 'high'
    common_hedges: string[]
    confidence: number
  }
  absolutist_language?: {
    frequency: number
    common_absolutes: string[]
  }
  concreteness?: {
    score: number       // -1.0 (concrete) to 1.0 (abstract)
    confidence: number
  }
}
```

### CommunicationStyle

```typescript
interface CommunicationStyle {
  question_frequency: number
  self_disclosure: number
  task_vs_social: number  // -1.0 (task) to 1.0 (social)
  conflict_approach: 'direct' | 'diplomatic' | 'avoidant' | 'collaborative' | 'competitive'
  explanation_style: 'terse' | 'concise' | 'balanced' | 'detailed' | 'comprehensive'
  response_pattern?: {
    average_delay_seconds?: number
    burst_frequency?: number
  }
}
```

### CognitivePatterns

```typescript
interface CognitivePatterns {
  thinking_style: 'analytical' | 'intuitive' | 'creative' | 'pragmatic' | 'scientific' | 'artistic'
  decision_making: 'quick' | 'deliberate' | 'collaborative' | 'data_driven' | 'gut_instinct'
  information_processing: 'detailed' | 'big_picture' | 'synthesizing' | 'filtering'
  learning_preference: 'theoretical' | 'hands_on' | 'observational' | 'experimental' | 'collaborative'
  problem_solving: {
    structured?: boolean
    iterative?: boolean
    lateral?: boolean
  }
}
```

### EmotionalPatterns

```typescript
interface EmotionalPatterns {
  baseline_tone: 'optimistic' | 'neutral' | 'realistic' | 'pessimistic' | 'skeptical'
  expressiveness: number
  emotional_contagion: number
  stress_indicators?: string[]
  excitement_indicators?: string[]
  emotion_word_diversity: 'low' | 'medium' | 'high'
  empathy_markers?: {
    perspective_taking: number
    validation_responses: number
  }
}
```

### SocialDynamics

```typescript
interface SocialDynamics {
  leadership_style: 'directive' | 'collaborative' | 'supportive' | 'delegative' | 'situational'
  status_orientation: number
  ingroup_signals?: {
    jargon: string[]
    cultural_references: string[]
    community_phrases: string[]
  }
  humor_targets?: {
    self_deprecating: boolean
    targets_others: boolean
    targets_situations: boolean
    targets_absurd: boolean
    taboo_topics: string[]
  }
  community_engagement?: {
    helping_behavior: number
    mentoring: number
    conflict_mediation: number
  }
}
```

## Error Types

```typescript
enum PCPErrorCode {
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',
  SYNC_NOT_AVAILABLE = 'SYNC_NOT_AVAILABLE',
  STORAGE_NOT_AVAILABLE = 'STORAGE_NOT_AVAILABLE',
  INFERENCE_NOT_AVAILABLE = 'INFERENCE_NOT_AVAILABLE',
  INVALID_CONFIG = 'INVALID_CONFIG',
  NETWORK_ERROR = 'NETWORK_ERROR',
  AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
  RATE_LIMITED = 'RATE_LIMITED',
  INVALID_RESPONSE = 'INVALID_RESPONSE',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN'
}

class PCPError extends Error {
  readonly code: PCPErrorCode
  readonly statusCode?: number
  readonly retryable: boolean

  static fromResponse(statusCode: number, message: string): PCPError
  static network(error: Error): PCPError
  static timeout(message?: string): PCPError
}
```

## Adapter Types

```typescript
interface PlatformAdapter {
  readonly name: string
  authenticate(): Promise<boolean>
  fetchData(options: FetchOptions): Promise<RawContent[]>
  fetchContent?(options: FetchOptions): Promise<RawContent[]>
  normalize(raw: RawContent): NormalizedContent
  extract?(options: FetchOptions): Promise<NormalizedContent[]>
  healthCheck?(): Promise<{ healthy: boolean; latency?: number; error?: string }>
  reset?(): Promise<void>
  dispose?(): Promise<void>
  getMetrics?(): AdapterMetrics
}

interface NormalizedContent {
  id: string
  platform: string
  type: 'post' | 'comment' | 'reply'
  text: string
  timestamp: string
  author: {
    id: string
    username: string
    name: string
  }
  metrics?: {
    likes?: number
    shares?: number
    replies?: number
  }
  metadata?: Record<string, any>
  raw: any
}

interface FetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includeReactions?: boolean
}
```

---

# Error Handling

## Basic Error Handling

```typescript
import { PCPClient, PCPError, PCPErrorCode } from '@idiomark/sdk'

const client = new PCPClient()

try {
  const result = await client.generate({
    message: "Hello",
    personality: invalidData
  })
} catch (error) {
  if (error instanceof PCPError) {
    console.error('PCP Error:', error.code, error.message)

    switch (error.code) {
      case PCPErrorCode.INVALID_RESPONSE:
        console.log('Invalid personality data')
        break
      case PCPErrorCode.AUTHENTICATION_FAILED:
        console.log('Check your API key')
        break
      case PCPErrorCode.RATE_LIMITED:
        console.log('Rate limited, retry later')
        break
      case PCPErrorCode.NETWORK_ERROR:
        if (error.retryable) {
          console.log('Network error, will retry')
        }
        break
    }
  }
}
```

## Error Callback Pattern

```typescript
const sdk = new IdiomarkSDK({ apiKey: process.env.PCP_API_KEY })

sdk.onError = (error) => {
  // Global error handler
  console.error('SDK Error:', error)
}

await sdk.initialize()
```

## Retry Logic

The SDK includes automatic retry with exponential backoff for retryable errors:

```typescript
const sdk = new IdiomarkSDK({
  apiKey: process.env.PCP_API_KEY,
  maxRetries: 5,        // Maximum retry attempts
  timeout: 60000,       // 60 second timeout
  enableReconnect: true // Auto-reconnect WebSocket
})
```

## Checking Retryability

```typescript
try {
  const response = await sdk.respond({ message: 'Hi', personalityId: '123' })
} catch (error) {
  if (error instanceof PCPError) {
    if (error.retryable) {
      // Safe to retry this operation
      console.log('Operation can be retried')
    }
  }
}
```

---

# Advanced Usage Patterns

## Singleton Pattern

```typescript
// lib/pcp.ts
import { IdiomarkSDK } from '@idiomark/sdk'

let sdkInstance: IdiomarkSDK | null = null

export async function getSDK(): Promise<IdiomarkSDK> {
  if (!sdkInstance) {
    sdkInstance = new IdiomarkSDK({
      apiKey: process.env.PCP_API_KEY
    })
    await sdkInstance.initialize()
  }
  return sdkInstance
}

// Usage
import { getSDK } from './lib/pcp'

const sdk = await getSDK()
const response = await sdk.respond({ message: 'Hello', personalityId: '123' })
```

## Connection State Management

```typescript
const sdk = new IdiomarkSDK({ apiKey: process.env.PCP_API_KEY })

await sdk.initialize()

// Monitor connection state
const unsubscribe = sdk.onStateChange((state) => {
  console.log('State:', {
    ready: state.ready,
    connected: state.connected,
    reconnecting: state.reconnecting,
    pendingEvents: state.pendingEvents
  })

  if (state.error) {
    console.error('Error:', state.error)
  }
})

await sdk.startSync()

// Later: unsubscribe()
```

## Real-time File Sync

```typescript
const sdk = new IdiomarkSDK({ enableSync: true })
await sdk.initialize()

// Listen for file changes
sdk.onFileChanged = (file) => {
  console.log('File changed:', file.id)
  // Update local cache/UI
}

// Subscribe to specific files
await sdk.startSync()
sdk.subscribe('personality-123')

// Unsubscribe when done
sdk.unsubscribe('personality-123')
```

## Batch Operations

```typescript
const sdk = new IdiomarkSDK()
await sdk.initialize()

// Batch load multiple personalities
const ids = ['id1', 'id2', 'id3', 'id4', 'id5']
const personalities = await Promise.all(
  ids.map(id => sdk.load(id))
)

// Batch generate responses
const messages = [
  'What is PCP?',
  'How does it work?',
  'Why open source?'
]

const responses = await Promise.all(
  messages.map(message =>
    sdk.respond({
      message,
      personalityId: 'brand-personality',
      temperature: 0.7
    })
  )
)
```

## Custom Model Configuration

```typescript
const sdk = new IdiomarkSDK({
  apiKey: process.env.PCP_API_KEY,
  inferenceURL: 'https://custom-inference.example.com',
  timeout: 60000,
  maxRetries: 5
})

// List available models
const inference = new Inference({
  baseURL: 'https://api.pcp.protocol/inference',
  apiKey: process.env.PCP_API_KEY
})

const models = await inference.listModels()
for (const model of models) {
  console.log(model.id, model.name, model.maxContext)
}
```

## Streaming Responses (Planned)

```typescript
// Coming in future version
const stream = await sdk.respondStream({
  message: 'Tell me a story',
  personalityId: 'creative-writer',
  temperature: 0.9
})

for await (const chunk of stream) {
  process.stdout.write(chunk)
}
```

---

# Best Practices

## 1. Cache Personality Files

```typescript
// BAD: Reload on every request
async function handleRequest(message: string) {
  const personality = await loadPersonalityFile() // Slow!
  return await sdk.respond({ message, personality })
}

// GOOD: Load once, reuse
let cachedPersonality: Personality | null = null

async function initialize() {
  const file = await sdk.load('brand-personality')
  cachedPersonality = file.personality
}

async function handleRequest(message: string) {
  return await sdk.respond({
    message,
    personality: cachedPersonality!
  })
}
```

## 2. Reuse SDK Instance

```typescript
// BAD: Create new client each time
async function chat(message: string) {
  const client = new PCPClient() // Slow!
  return await client.generate({ message, personality })
}

// GOOD: Single instance
const client = new PCPClient()

async function chat(message: string) {
  return await client.generate({ message, personality })
}
```

## 3. Set Appropriate Temperature

```typescript
// Customer service: Lower for consistency
const csResponse = await sdk.respond({
  message,
  personalityId: 'support-bot',
  temperature: 0.3  // More consistent, predictable
})

// Creative writing: Higher for creativity
const creativeResponse = await sdk.respond({
  message,
  personalityId: 'creative-writer',
  temperature: 0.9  // More creative, varied
})
```

## 4. Handle Errors Gracefully

```typescript
async function safeGenerate(message: string): Promise<string> {
  try {
    const response = await sdk.respond({
      message,
      personalityId: 'default'
    })
    return response.response
  } catch (error) {
    if (error instanceof PCPError) {
      if (error.retryable) {
        // Log and potentially retry
        console.warn('Retryable error:', error.message)
        // Could implement custom retry logic here
      }
    }
    // Return fallback response
    return 'I apologize, but I encountered an error. Please try again.'
  }
}
```

## 5. Validate Input

```typescript
async function generateWithValidation(
  message: string,
  personalityId: string
): Promise<GenerateResponse> {
  // Validate message
  if (!message || message.trim().length === 0) {
    throw new Error('Message cannot be empty')
  }

  if (message.length > 10000) {
    throw new Error('Message too long (max 10000 characters)')
  }

  // Validate personality exists
  const file = await sdk.load(personalityId)
  if (!file.personality) {
    throw new Error('Invalid personality file')
  }

  return await sdk.respond({
    message: message.trim(),
    personalityId
  })
}
```

## 6. Clean Up Resources

```typescript
// In long-running applications
class PCPService {
  private sdk: IdiomarkSDK

  async initialize() {
    this.sdk = new IdiomarkSDK({ apiKey: process.env.PCP_API_KEY })
    await this.sdk.initialize()
  }

  async shutdown() {
    // Always dispose when done
    await this.sdk.dispose()
  }
}
```

---

# Framework Integrations

## Next.js

### API Route

```typescript
// app/api/chat/route.ts
import { IdiomarkSDK } from '@idiomark/sdk'

const sdk = new IdiomarkSDK({ apiKey: process.env.PCP_API_KEY })

// Initialize on first request
let initialized = false

export async function POST(req: Request) {
  if (!initialized) {
    await sdk.initialize()
    initialized = true
  }

  const { message } = await req.json()

  const result = await sdk.respond({
    message,
    personalityId: 'brand-personality'
  })

  return Response.json({ response: result.response })
}
```

### With Singleton

```typescript
// lib/pcp-instance.ts
import { IdiomarkSDK } from '@idiomark/sdk'

declare global {
  var pcpSdk: IdiomarkSDK | undefined
}

export function getSDK(): IdiomarkSDK {
  if (!global.pcpSdk) {
    global.pcpSdk = new IdiomarkSDK({
      apiKey: process.env.PCP_API_KEY
    })
    // Note: Initialize in your app startup
  }
  return global.pcpSdk
}
```

## Express

```typescript
import express from 'express'
import { IdiomarkSDK } from '@idiomark/sdk'

const app = express()
app.use(express.json())

// Initialize SDK once
const sdk = new IdiomarkSDK({ apiKey: process.env.PCP_API_KEY })

app.post('/chat', async (req, res) => {
  try {
    const { message, personalityId } = req.body

    const result = await sdk.respond({
      message,
      personalityId: personalityId || 'default'
    })

    res.json({ response: result.response })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  await sdk.dispose()
  process.exit(0)
})

async function start() {
  await sdk.initialize()
  app.listen(3000)
}

start()
```

## Vite + Vue

```typescript
// src/lib/pcp.ts
import { IdiomarkSDK } from '@idiomark/sdk'

export const sdk = new IdiomarkSDK({
  apiKey: import.meta.env.VITE_PCP_API_KEY
})

export async function chat(message: string): Promise<string> {
  const response = await sdk.respond({
    message,
    personalityId: 'brand-personality'
  })
  return response.response
}
```

```vue
<!-- src/components/Chat.vue -->
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { sdk, chat } from '../lib/pcp'

const message = ref('')
const response = ref('')
const loading = ref(false)

onMounted(async () => {
  await sdk.initialize()
})

async function sendMessage() {
  loading.value = true
  try {
    response.value = await chat(message.value)
  } finally {
    loading.value = false
  }
}
</script>
```

## React

```typescript
// hooks/usePCP.ts
import { useState, useEffect, useCallback } from 'react'
import { IdiomarkSDK, GenerateResponse } from '@idiomark/sdk'

const sdk = new IdiomarkSDK({ apiKey: process.env.REACT_APP_PCP_API_KEY })

export function usePCP() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    sdk.initialize().then(() => setReady(true))
    return () => { sdk.dispose() }
  }, [])

  const respond = useCallback(async (
    message: string,
    personalityId: string
  ): Promise<GenerateResponse> => {
    if (!ready) throw new Error('SDK not ready')
    return await sdk.respond({ message, personalityId })
  }, [ready])

  return { ready, respond }
}
```

---

# Migration Guide

## From PCPClient to IdiomarkSDK

The new `IdiomarkSDK` class provides more features than the legacy `PCPClient`:

### Before (PCPClient)

```typescript
import { PCPClient } from '@idiomark/sdk'

const client = new PCPClient({
  apiKey: process.env.PCP_API_KEY,
  model: 'gpt-4'
})

const result = await client.generate({
  message: 'Hello',
  personality: personalityFile
})
```

### After (IdiomarkSDK)

```typescript
import { IdiomarkSDK } from '@idiomark/sdk'

const sdk = new IdiomarkSDK({
  apiKey: process.env.PCP_API_KEY
})

await sdk.initialize()

const result = await sdk.respond({
  message: 'Hello',
  personalityId: 'personality-123',
  // OR pass personality directly:
  // personality: personalityFile.personality
})
```

### Key Differences

| Feature | PCPClient | IdiomarkSDK |
|---------|-----------|--------|
| Initialization | Auto | Requires `initialize()` |
| Storage | No | Yes |
| Sync | No | Yes (WebSocket) |
| State Management | No | Yes |
| File Operations | No | load, save, delete, list |
| Callbacks | No | Yes |
| Cleanup | No | `dispose()` |

---

# Performance Tips

## Memory Management

```typescript
// Clear cache when needed
const storage = new Storage(config)
storage.clearCache()

// Check cache stats
const stats = storage.getCacheStats()
console.log(`Cache has ${stats.size} entries`)
```

## Connection Pooling

```typescript
// SDK handles connection pooling automatically
// Just reuse the same instance
const sdk = new IdiomarkSDK({ maxRetries: 5 })
await sdk.initialize()

// All operations use the same connections
await sdk.load('id1')
await sdk.load('id2')
await sdk.respond({ message: 'Hi', personalityId: 'id1' })
```

## Parallel Requests

```typescript
// Load multiple files in parallel
const [p1, p2, p3] = await Promise.all([
  sdk.load('personality-1'),
  sdk.load('personality-2'),
  sdk.load('personality-3')
])
```

## Debug Mode

```typescript
const sdk = new IdiomarkSDK({
  apiKey: process.env.PCP_API_KEY,
  debug: true  // Enable logging
})

// Logs will show:
// [PCP SDK] Loading file: personality-123
// [PCP Storage] Fetching file: personality-123
// [PCP Sync] WebSocket connected
```

---

# Examples

See the [examples](https://github.com/pcp-protocol/pcp-protocol/tree/main/examples) directory for full working examples.

## Complete Application Example

```typescript
import { IdiomarkSDK, PCPError, PCPErrorCode } from '@idiomark/sdk'

class ChatBot {
  private sdk: IdiomarkSDK
  private personalityId: string

  constructor(personalityId: string) {
    this.personalityId = personalityId
    this.sdk = new IdiomarkSDK({
      apiKey: process.env.PCP_API_KEY,
      enableSync: true,
      debug: process.env.NODE_ENV === 'development'
    })

    // Set up error handling
    this.sdk.onError = (error) => {
      console.error('SDK Error:', error)
    }

    // Handle file updates
    this.sdk.onFileChanged = (file) => {
      console.log('Personality updated:', file.id)
    }
  }

  async start() {
    await this.sdk.initialize()
    await this.sdk.startSync()
    this.sdk.subscribe(this.personalityId)
    console.log('ChatBot ready!')
  }

  async chat(message: string): Promise<string> {
    try {
      const response = await this.sdk.respond({
        message,
        personalityId: this.personalityId,
        temperature: 0.7,
        maxTokens: 500
      })

      return response.response
    } catch (error) {
      if (error instanceof PCPError) {
        if (error.code === PCPErrorCode.RATE_LIMITED) {
          return 'Please wait a moment and try again.'
        }
      }
      throw error
    }
  }

  async stop() {
    await this.sdk.dispose()
  }
}

// Usage
async function main() {
  const bot = new ChatBot('brand-personality')
  await bot.start()

  const response = await bot.chat('Hello!')
  console.log(response)

  await bot.stop()
}

main()
```
