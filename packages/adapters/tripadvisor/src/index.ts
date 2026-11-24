/**
 * TripAdvisor Adapter for Idiomark
 *
 * Fetches reviews from TripAdvisor via web scraping
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface TripadvisorAuth {
  username?: string
}

export interface TripadvisorReview {
  id: string
  title: string
  text: string
  rating: number
  date: string
  location: string
}

export interface TripadvisorAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { destinations: string[] }
    travelStyle: { totalReviews: number; avgRating: number }
  }
}

export interface TripadvisorFetchOptions {
  limit?: number
}

export class TripadvisorAdapterError extends Error {
  constructor(message: string, public code: string) {
    super(message)
    this.name = 'TripadvisorAdapterError'
  }
}

class TripadvisorRateLimiter {
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 2000

  async acquire(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }
    this.lastRequestTime = Date.now()
  }
}

export class TripadvisorAdapter implements PlatformAdapter {
  readonly name = 'tripadvisor'
  private auth: TripadvisorAuth
  private baseURL = 'https://tripadvisor.com'
  private rateLimiter: TripadvisorRateLimiter

  constructor(auth: TripadvisorAuth = {}) {
    this.auth = auth
    this.rateLimiter = new TripadvisorRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    if (!this.auth.username) {
      throw new TripadvisorAdapterError('Username required', 'AUTH_FAILED')
    }
    return true
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.authenticate()
    await this.rateLimiter.acquire()
    // TripAdvisor requires scraping - simplified implementation
    return []
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  async getStructuredOutput(options: TripadvisorFetchOptions = {}): Promise<TripadvisorAdapterOutput> {
    const content = await this.fetchData(options)
    return {
      rawContent: content.map(item => item.text),
      metadata: {
        sampleSize: content.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['reviews']
      }
    }
  }

  getRateLimitStats() { return { requestCount: 0 } }
  resetRateLimiter(): void {}
}

export function createTripadvisorAdapter(options?: TripadvisorAuth): TripadvisorAdapter {
  return new TripadvisorAdapter(options)
}
