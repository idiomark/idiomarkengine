/**
 * PCP Protocol Types
 */

export interface PCPFile {
  pcp: string
  id: string
  created: string
  updated: string
  metadata: PCPMetadata
  personality: Personality
  signature?: string
}

export interface PCPMetadata {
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

export interface Personality {
  voice: Voice
  patterns: Patterns
  domains: Domain[]
  values: Value[]
  knowledge: Knowledge
}

export interface Voice {
  tone: {
    primary: string
    secondary?: string
    confidence: number
  }
  formality: number        // 0.0 - 1.0
  humor: number            // 0.0 - 1.0
  sarcasm: number          // 0.0 - 1.0
  enthusiasm: number       // 0.0 - 1.0
  directness: number       // 0.0 - 1.0
}

export interface Patterns {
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
}

export interface Domain {
  name: string
  confidence: number
  evidence?: string[]
}

export interface Value {
  name: string
  sentiment: 'positive' | 'negative' | 'neutral'
  confidence: number
}

export interface Knowledge {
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

export interface PCPResult {
  file: PCPFile
  metadata: {
    sampleSize: number
    timeframe: string
    sources: string[]
  }
  confidence: number
  save(path: string): Promise<void>
}

export interface ExtractionOptions {
  sources: string[]
  sampleSize: number
  verbose: boolean
  auth?: Record<string, any> // Platform-specific auth (e.g., { github: { token }, twitter: { bearerToken } })
  startDate?: Date
  endDate?: Date
}

export interface ValidationResult {
  valid: boolean
  version: string
  id: string
  created: string
  sources: string[]
  errors: ValidationError[]
}

export interface ValidationError {
  field?: string
  message: string
  code: string
}

// Adapter-related types
export interface PlatformAdapter {
  readonly name: string
  authenticate(): Promise<boolean>
  fetchData(options: FetchOptions): Promise<RawContent[]>
  fetchContent?(options: FetchOptions): Promise<RawContent[]> // For BaseAdapter implementations
  normalize(raw: RawContent): NormalizedContent
  // Optional methods from BaseAdapter
  extract?(options: FetchOptions): Promise<NormalizedContent[]>
  healthCheck?(): Promise<{ healthy: boolean; latency?: number; error?: string }>
  reset?(): Promise<void>
  dispose?(): Promise<void>
  getMetrics?(): { requests: number; cacheHits: number; cacheMisses: number; retries: number; errors: number; avgLatency: number }
}

export interface NormalizedContent {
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

export interface FetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includeReactions?: boolean
}

// Re-export from base adapter
export type { AdapterConfig } from './adapters/base'

export interface RawContent {
  id: string
  type: string
  text: string
  created_at: string
  author: {
    id: string
    username: string
    name: string
  }
  [key: string]: any
}

// File system types for PCP file storage
export interface PCPFileStorage {
  read(path: string): Promise<PCPFile>
  write(path: string, file: PCPFile): Promise<void>
  list(directory: string): Promise<string[]>
  delete(path: string): Promise<void>
}
