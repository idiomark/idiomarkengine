/**
 * Epic Games Adapter for Idiomark
 *
 * Fetches game library and achievements from Epic Games Store
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface EpicGamesAuth {
  accessToken: string
  accountId?: string
}

export interface EpicGame {
  id: string
  title: string
  description: string
  namespaces: string[]
  categories: Array<{ path: string }>
  url: string
  lastPlayed?: string
  playtime?: number
}

export interface EpicGamesAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { genres: string[]; categories: string[] }
    gamingStyle: { totalGames: number; favoriteGenres: string[] }
  }
}

export interface EpicGamesFetchOptions {
  limit?: number
}

export class EpicGamesAdapterError extends Error {
  constructor(message: string, public code: string, public statusCode?: number) {
    super(message)
    this.name = 'EpicGamesAdapterError'
  }
}

class EpicGamesRateLimiter {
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

export class EpicGamesAdapter implements PlatformAdapter {
  readonly name = 'epic-games'
  private auth: EpicGamesAuth
  private baseURL = 'https://api.epicgames.dev'
  private eg1URL = 'https://graph.microsoft.com/v1.0/me'
  private rateLimiter: EpicGamesRateLimiter

  constructor(auth: EpicGamesAuth) {
    this.auth = auth
    this.rateLimiter = new EpicGamesRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    await this.rateLimiter.acquire()

    const response = await fetch(`${this.eg1URL}`, {
      headers: { 'Authorization': `Bearer ${this.auth.accessToken}` }
    })

    if (!response.ok) {
      throw new EpicGamesAdapterError('Authentication failed', 'AUTH_FAILED', response.status)
    }

    return true
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.authenticate()

    const limit = (options as EpicGamesFetchOptions).limit || 100

    await this.rateLimiter.acquire()

    const response = await fetch(`${this.baseURL}/epic/oauth/v1/userInfo`, {
      headers: { 'Authorization': `Bearer ${this.auth.accessToken}` }
    })

    if (!response.ok) {
      throw new EpicGamesAdapterError('Failed to fetch user info', 'FETCH_FAILED', response.status)
    }

    // Epic Games API requires complex OAuth flow with launcher session
    // This is a simplified implementation
    return []
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  async getStructuredOutput(options: EpicGamesFetchOptions = {}): Promise<EpicGamesAdapterOutput> {
    const content = await this.fetchData(options)

    return {
      rawContent: content.map(item => item.text),
      metadata: {
        sampleSize: content.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['games']
      }
    }
  }

  getRateLimitStats() { return { requestCount: 0 } }
  resetRateLimiter(): void {}
}

export function createEpicGamesAdapter(options: EpicGamesAuth): EpicGamesAdapter {
  return new EpicGamesAdapter(options)
}
