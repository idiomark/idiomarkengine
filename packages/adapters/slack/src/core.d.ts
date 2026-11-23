/**
 * Type declaration for @idiomark/core
 * This is a local declaration to work around build issues
 */

export interface PlatformAdapter {
  readonly name: string
  authenticate(): Promise<boolean>
  fetchData(options: FetchOptions): Promise<RawContent[]>
  fetchContent?(options: FetchOptions): Promise<RawContent[]>
  normalize(raw: RawContent): NormalizedContent
  extract?(options: FetchOptions): Promise<NormalizedContent[]>
  healthCheck?(): Promise<{ healthy: boolean; latency?: number; error?: string }>
  reset?(): Promise<void>
  dispose?(): Promise<void>
  getMetrics?(): { requests: number; cacheHits: number; cacheMisses: number; retries: number; errors: number; avgLatency: number }
}

export interface NormalizedContent {
  id: string
  platform: string
  type: 'post' | 'comment' | 'reply' | 'message' | 'reaction'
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
    reactions?: number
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
  metrics?: {
    likes?: number
    shares?: number
    replies?: number
    reactions?: number
  }
  metadata?: Record<string, any>
  [key: string]: any
}

export interface AdapterConfig {
  name: string
  rateLimiter?: {
    maxRequests: number
    windowDuration: number
    perEndpoint?: boolean
  }
  cache?: {
    enabled: boolean
    ttl: number
    maxSize?: number
    persistent?: boolean
    persistentPath?: string
  }
  retry?: {
    maxRetries: number
    baseDelay: number
    maxDelay: number
  }
}
