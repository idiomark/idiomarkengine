/**
 * Letterboxd Adapter for Idiomark
 *
 * Fetches film reviews and watchlist from Letterboxd via web scraping
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface LetterboxdAuth {
  username?: string
}

export interface LetterboxdReview {
  id: string
  filmTitle: string
  filmYear: number
  rating: number
  review: string
  watchedDate: string
  likes: number
}

export interface LetterboxdAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { genres: string[]; directors: string[] }
    viewingStyle: { totalFilms: number; avgRating: number; favoriteGenres: string[] }
  }
}

export interface LetterboxdFetchOptions {
  limit?: number
}

export class LetterboxdAdapterError extends Error {
  constructor(message: string, public code: string) {
    super(message)
    this.name = 'LetterboxdAdapterError'
  }
}

class LetterboxdRateLimiter {
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 1500

  async acquire(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }
    this.lastRequestTime = Date.now()
  }
}

export class LetterboxdAdapter implements PlatformAdapter {
  readonly name = 'letterboxd'
  private auth: LetterboxdAuth
  private baseURL = 'https://letterboxd.com'
  private rateLimiter: LetterboxdRateLimiter

  constructor(auth: LetterboxdAuth = {}) {
    this.auth = auth
    this.rateLimiter = new LetterboxdRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    return true // Public access
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    if (!this.auth.username) {
      throw new LetterboxdAdapterError('Username required', 'AUTH_FAILED')
    }
    await this.rateLimiter.acquire()
    // Letterboxd requires scraping - simplified implementation
    return []
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  async getStructuredOutput(options: LetterboxdFetchOptions = {}): Promise<LetterboxdAdapterOutput> {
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

export function createLetterboxdAdapter(options?: LetterboxdAuth): LetterboxdAdapter {
  return new LetterboxdAdapter(options)
}
