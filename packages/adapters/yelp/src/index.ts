/**
 * Yelp Adapter for Idiomark
 *
 * Fetches reviews from Yelp via API
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface YelpAuth {
  apiKey: string
  userId?: string
}

export interface YelpReview {
  id: string
  rating: number
  text: string
  timeCreated: string
  business: {
    id: string
    name: string
    categories: Array<{ alias: string; title: string }>
  }
}

export interface YelpAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { categories: string[] }
    reviewStyle: { totalReviews: number; avgRating: number }
  }
}

export interface YelpFetchOptions {
  limit?: number
}

export class YelpAdapterError extends Error {
  constructor(message: string, public code: string, public statusCode?: number) {
    super(message)
    this.name = 'YelpAdapterError'
  }
}

class YelpRateLimiter {
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 500

  async acquire(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }
    this.lastRequestTime = Date.now()
  }
}

export class YelpAdapter implements PlatformAdapter {
  readonly name = 'yelp'
  private auth: YelpAuth
  private baseURL = 'https://api.yelp.com/v3'
  private rateLimiter: YelpRateLimiter

  constructor(auth: YelpAuth) {
    this.auth = auth
    this.rateLimiter = new YelpRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    await this.rateLimiter.acquire()
    const response = await fetch(`${this.baseURL}/autocomplete`, {
      headers: { 'Authorization': `Bearer ${this.auth.apiKey}` }
    })
    return response.ok
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.authenticate()

    if (!this.auth.userId) {
      throw new YelpAdapterError('userId required to fetch reviews', 'AUTH_FAILED')
    }

    await this.rateLimiter.acquire()

    const response = await fetch(`${this.baseURL}/users/${this.auth.userId}/reviews`, {
      headers: { 'Authorization': `Bearer ${this.auth.apiKey}` }
    })

    if (!response.ok) {
      throw new YelpAdapterError('Failed to fetch reviews', 'FETCH_FAILED', response.status)
    }

    const data = await response.json()
    const reviews = data.reviews || []

    return reviews.slice(0, (options as YelpFetchOptions).limit || 50).map((r: YelpReview) => ({
      id: `yelp_${r.id}`,
      type: 'review',
      text: `${r.business?.name || 'Business'}\n\n${r.text}`,
      created_at: new Date(r.timeCreated).toISOString(),
      author: {
        id: this.auth.userId,
        username: this.auth.userId,
        name: this.auth.userId
      },
      metadata: {
        rating: r.rating,
        businessName: r.business?.name,
        categories: r.business?.categories?.map((c: any) => c.title) || []
      }
    }))
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  async getStructuredOutput(options: YelpFetchOptions = {}): Promise<YelpAdapterOutput> {
    const content = await this.fetchData(options)

    const totalReviews = content.length
    const ratings = content.map(c => (c.metadata as any)?.rating).filter(r => r)
    const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0

    const categories = new Set<string>()
    content.forEach(c => {
      const cats = (c.metadata as any)?.categories || []
      cats.forEach((cat: string) => categories.add(cat))
    })

    return {
      rawContent: content.map(item => item.text),
      metadata: {
        sampleSize: content.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['reviews']
      },
      personalitySignals: {
        interests: { categories: Array.from(categories).slice(0, 20) },
        reviewStyle: { totalReviews, avgRating: Math.round(avgRating * 10) / 10 }
      }
    }
  }

  getRateLimitStats() { return { requestCount: 0 } }
  resetRateLimiter(): void {}
}

export function createYelpAdapter(options: YelpAuth): YelpAdapter {
  return new YelpAdapter(options)
}
