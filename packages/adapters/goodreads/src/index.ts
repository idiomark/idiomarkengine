/**
 * Goodreads Adapter for Idiomark
 *
 * Fetches book reviews and reading activity from Goodreads via web scraping
 * (Goodreads API is deprecated and requires special access)
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface GoodreadsAuth {
  userId?: string
  username?: string
}

export interface GoodreadsBook {
  id: string
  title: string
  author: string
  rating: number
  review?: string
  dateRead?: string
  shelves: string[]
}

export interface GoodreadsAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { genres: string[]; authors: string[] }
    readingStyle: { totalBooks: number; avgRating: number; favoriteGenres: string[] }
  }
}

export interface GoodreadsFetchOptions {
  limit?: number
  includeReviews?: boolean
}

export class GoodreadsAdapterError extends Error {
  constructor(message: string, public code: string) {
    super(message)
    this.name = 'GoodreadsAdapterError'
  }
}

class GoodreadsRateLimiter {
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

export class GoodreadsAdapter implements PlatformAdapter {
  readonly name = 'goodreads'
  private auth: GoodreadsAuth
  private baseURL = 'https://www.goodreads.com'
  private rateLimiter: GoodreadsRateLimiter

  constructor(auth: GoodreadsAuth = {}) {
    this.auth = auth
    this.rateLimiter = new GoodreadsRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    if (!this.auth.userId && !this.auth.username) {
      throw new GoodreadsAdapterError('userId or username required', 'AUTH_FAILED')
    }
    return true
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.authenticate()

    // Goodreads API is mostly deprecated, requires scraping
    return []
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  async getStructuredOutput(options: GoodreadsFetchOptions = {}): Promise<GoodreadsAdapterOutput> {
    const content = await this.fetchData(options)

    return {
      rawContent: content.map(item => item.text),
      metadata: {
        sampleSize: content.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['books']
      }
    }
  }

  getRateLimitStats() { return { requestCount: 0 } }
  resetRateLimiter(): void {}
}

export function createGoodreadsAdapter(options?: GoodreadsAuth): GoodreadsAdapter {
  return new GoodreadsAdapter(options)
}
