/**
 * Hacker News Adapter for Idiomark
 *
 * Fetches user data from Hacker News using the official Firebase API.
 * No authentication required - all data is public.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  HackerNewsAuth,
  HackerNewsUser,
  HackerNewsItem,
  HackerNewsAdapterOutput,
  HackerNewsFetchOptions
} from './types'

export type {
  HackerNewsAuth,
  HackerNewsUser,
  HackerNewsItem,
  HackerNewsAdapterOutput,
  HackerNewsFetchOptions
}

// ============================================
// Error Classes
// ============================================

export class HackerNewsAdapterError extends Error {
  constructor(
    message: string,
    public code: string
  ) {
    super(message)
    this.name = 'HackerNewsAdapterError'
  }
}

export class HackerNewsFetchError extends HackerNewsAdapterError {
  constructor(message: string) {
    super(message, 'FETCH_FAILED')
    this.name = 'HackerNewsFetchError'
  }
}

export class HackerNewsUserNotFoundError extends HackerNewsAdapterError {
  constructor(username: string) {
    super(`User '${username}' not found on Hacker News`, 'USER_NOT_FOUND')
    this.name = 'HackerNewsUserNotFoundError'
  }
}

// ============================================
// Rate Limiter
// ============================================

class HackerNewsRateLimiter {
  private requestCount: number = 0
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 100 // 100ms
  private readonly maxRequestsPerDay: number = 10000
  private readonly requestHistory: number[] = []

  async acquire(): Promise<void> {
    const now = Date.now()

    // Clean old requests (older than 24 hours)
    const dayAgo = now - 86400000
    this.requestHistory.splice(
      0,
      this.requestHistory.findIndex(t => t > dayAgo)
    )

    // Check rate limit
    if (this.requestHistory.length >= this.maxRequestsPerDay) {
      const oldestRequest = this.requestHistory[0]
      const waitTime = 86400000 - (now - oldestRequest) + 1000
      console.warn(`Hacker News rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }

    // Ensure minimum interval
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }

    this.lastRequestTime = Date.now()
    this.requestHistory.push(this.lastRequestTime)
    this.requestCount++
  }

  getStats() {
    return {
      requestCount: this.requestCount,
      remainingPerDay: Math.max(0, this.maxRequestsPerDay - this.requestHistory.length)
    }
  }

  reset(): void {
    this.requestCount = 0
    this.requestHistory.splice(0)
    this.lastRequestTime = Date.now()
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class HackerNewsAdapter implements PlatformAdapter {
  readonly name = 'hackernews'
  private auth: HackerNewsAuth
  private baseURL = 'https://hacker-news.firebaseio.com/v0'
  private rateLimiter: HackerNewsRateLimiter
  private currentUser?: HackerNewsUser

  constructor(auth: HackerNewsAuth = {}) {
    this.auth = auth
    this.rateLimiter = new HackerNewsRateLimiter()
  }

  /**
   * Authenticate (fetch user profile)
   */
  async authenticate(): Promise<boolean> {
    if (!this.auth.username) {
      return true // No username needed for general queries
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(`${this.baseURL}/user/${this.auth.username}.json`)

      if (!response.ok) {
        throw new HackerNewsFetchError(`Failed to fetch user: ${response.statusText}`)
      }

      const user: HackerNewsUser | null = await response.json()

      if (!user) {
        throw new HackerNewsUserNotFoundError(this.auth.username)
      }

      this.currentUser = user
      return true
    } catch (error) {
      if (error instanceof HackerNewsAdapterError) {
        throw error
      }
      throw new HackerNewsFetchError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from Hacker News
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const hnOptions = options as HackerNewsFetchOptions
    const {
      limit = 100,
      startDate,
      endDate,
      includeComments = true,
      includeSubmissions = true
    } = hnOptions

    if (this.auth.username) {
      await this.authenticate()
    }

    if (!this.currentUser) {
      throw new HackerNewsUserNotFoundError(this.auth.username || 'unknown')
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // Fetch submissions
      if (includeSubmissions) {
        const submissions = await this.fetchSubmissions({ limit, startDate, endDate })
        allContent.push(...submissions.map(s => this.itemToRawContent(s)))
        sources.push('submissions')
      }

      // Fetch comments
      if (includeComments) {
        const comments = await this.fetchComments({ limit, startDate, endDate })
        allContent.push(...comments.map(c => this.itemToRawContent(c)))
        sources.push('comments')
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new HackerNewsFetchError(`Failed to fetch Hacker News data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw content
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user's submissions
   */
  async fetchSubmissions(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<HackerNewsItem[]> {
    const { limit = 50 } = options

    if (!this.currentUser?.submitted) {
      return []
    }

    const submissionIds = this.currentUser.submitted
      .slice(-limit * 2) // Get more than needed in case of filtering
      .reverse()

    const items: HackerNewsItem[] = []

    for (const id of submissionIds) {
      await this.rateLimiter.acquire()

      try {
        const response = await fetch(`${this.baseURL}/item/${id}.json`)

        if (!response.ok) continue

        const item: HackerNewsItem | null = await response.json()

        if (!item || item.deleted || item.dead || item.type === 'comment') {
          continue
        }

        items.push(item)

        if (items.length >= limit) break
      } catch {
        continue
      }
    }

    return this.filterByDate(items, options.startDate, options.endDate)
  }

  /**
   * Fetch user's comments
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<HackerNewsItem[]> {
    const { limit = 50 } = options

    if (!this.currentUser?.submitted) {
      return []
    }

    const commentIds = this.currentUser.submitted
      .slice(-limit * 2)
      .reverse()

    const comments: HackerNewsItem[] = []

    for (const id of commentIds) {
      await this.rateLimiter.acquire()

      try {
        const response = await fetch(`${this.baseURL}/item/${id}.json`)

        if (!response.ok) continue

        const item: HackerNewsItem | null = await response.json()

        if (!item || item.deleted || item.dead || item.type !== 'comment') {
          continue
        }

        comments.push(item)

        if (comments.length >= limit) break
      } catch {
        continue
      }
    }

    return this.filterByDate(comments, options.startDate, options.endDate)
  }

  /**
   * Convert item to raw content
   */
  private itemToRawContent(item: HackerNewsItem): RawContent {
    const text = [
      item.title || '',
      item.text || '',
      item.url || ''
    ].join('\n\n')

    return {
      id: `hn_${item.id}`,
      type: item.type,
      text: this.stripHTML(text),
      created_at: new Date(item.time * 1000).toISOString(),
      author: {
        id: item.by,
        username: item.by,
        name: item.by
      },
      metadata: {
        score: item.score,
        descendants: item.descendants,
        url: item.url,
        parent: item.parent
      }
    }
  }

  /**
   * Get structured output
   */
  async getStructuredOutput(options: HackerNewsFetchOptions = {}): Promise<HackerNewsAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)
    const personalitySignals = this.extractPersonalitySignals(content)
    const sources = Array.from(new Set(content.map(item => item.type)))

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources
      },
      personalitySignals
    }
  }

  /**
   * Extract personality signals
   */
  private extractPersonalitySignals(content: RawContent[]): HackerNewsAdapterOutput['personalitySignals'] {
    const submissions = content.filter(c => c.type === 'story' || c.type === 'job' || c.type === 'poll')
    const comments = content.filter(c => c.type === 'comment')

    // Extract domains from URLs
    const domains = new Set<string>()
    submissions.forEach(s => {
      const url = (s.metadata as any)?.url
      if (url) {
        try {
          const domain = new URL(url).hostname.replace('www.', '')
          domains.add(domain)
        } catch {
          // Ignore invalid URLs
        }
      }
    })

    // Calculate average comment length
    const commentLengths = comments.map(c => c.text.split(/\s+/).length)
    const avgCommentLength = commentLengths.length > 0
      ? commentLengths.reduce((a, b) => a + b, 0) / commentLengths.length
      : 0

    // Calculate technical focus (presence of technical terms)
    const techTerms = /\b(?:api|algorithm|database|system|code|programming|software|development|server|cloud|ai|ml|data|security)\b/gi
    const techTermMatches = content.filter(c => techTerms.test(c.text)).length
    const technicalFocus = content.length > 0 ? techTermMatches / content.length : 0

    // Account age in years
    const accountAge = this.currentUser?.created
      ? (Date.now() - this.currentUser.created * 1000) / (365 * 24 * 60 * 60 * 1000)
      : 0

    return {
      interests: {
        topics: Array.from(domains).slice(0, 20),
        domains: Array.from(domains).slice(0, 10)
      },
      engagement: {
        karma: this.currentUser?.karma || 0,
        accountAge: Math.round(accountAge * 10) / 10,
        totalSubmissions: submissions.length
      },
      discussionStyle: {
        avgCommentLength: Math.round(avgCommentLength),
        technicalFocus: Math.round(technicalFocus * 100) / 100
      }
    }
  }

  /**
   * Strip HTML tags
   */
  private stripHTML(text: string): string {
    return text
      .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '$2 ($1)')
      .replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
  }

  /**
   * Filter items by date
   */
  private filterByDate(items: HackerNewsItem[], startDate?: Date, endDate?: Date): HackerNewsItem[] {
    if (!startDate && !endDate) {
      return items
    }

    return items.filter(item => {
      const itemDate = new Date(item.time * 1000)

      if (startDate && itemDate < startDate) {
        return false
      }

      if (endDate && itemDate > endDate) {
        return false
      }

      return true
    })
  }

  /**
   * Get rate limiter stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  /**
   * Reset rate limiter
   */
  resetRateLimiter(): void {
    this.rateLimiter.reset()
  }
}

// ============================================
// Convenience Functions
// ============================================

export function createHackerNewsAdapter(options?: HackerNewsAuth): HackerNewsAdapter {
  return new HackerNewsAdapter(options || {})
}

export async function fetchHackerNewsContent(
  username: string,
  options?: HackerNewsFetchOptions
): Promise<HackerNewsAdapterOutput> {
  const adapter = new HackerNewsAdapter({ username })
  return adapter.getStructuredOutput(options)
}
