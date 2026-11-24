/**
 * DEV.to Adapter for Idiomark
 *
 * Fetches user data from DEV.to using the public API.
 * DEV.to has a well-documented public API that doesn't require
 * authentication for public content, but provides enhanced features
 * with an API key.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  DevtoAuth,
  DevtoArticle,
  DevtoUser,
  DevtoComment,
  DevtoAdapterOutput,
  DevtoFetchOptions
} from './types'

export type {
  DevtoAuth,
  DevtoArticle,
  DevtoUser,
  DevtoComment,
  DevtoAdapterOutput,
  DevtoFetchOptions
}

// ============================================
// Error Classes
// ============================================

export class DevtoAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'DevtoAdapterError'
  }
}

export class DevtoAuthError extends DevtoAdapterError {
  constructor(message = 'DEV.to authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'DevtoAuthError'
  }
}

export class DevtoFetchError extends DevtoAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'DevtoFetchError'
  }
}

export class DevtoRateLimitError extends DevtoAdapterError {
  constructor() {
    super('Rate limit exceeded. Please wait before making more requests.', 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'DevtoRateLimitError'
  }
}

// ============================================
// Rate Limiter
// ============================================

class DevtoRateLimiter {
  private requestCount: number = 0
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 1000 // 1 second
  private readonly maxRequestsPerHour: number = 1000
  private readonly requestHistory: number[] = []

  async acquire(): Promise<void> {
    const now = Date.now()

    // Clean old requests (older than 1 hour)
    this.requestHistory.splice(
      0,
      this.requestHistory.findIndex(t => now - t < 3600000)
    )

    // Check rate limit
    if (this.requestHistory.length >= this.maxRequestsPerHour) {
      const oldestRequest = this.requestHistory[0]
      const waitTime = 3600000 - (now - oldestRequest) + 1000
      if (waitTime > 0) {
        console.warn(`DEV.to rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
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
      recentRequests: this.requestHistory.length,
      remainingPerHour: Math.max(0, this.maxRequestsPerHour - this.requestHistory.length)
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

export class DevtoAdapter implements PlatformAdapter {
  readonly name = 'devto'
  private auth: DevtoAuth
  private baseURL = 'https://dev.to/api'
  private rateLimiter: DevtoRateLimiter
  private currentUser?: DevtoUser

  constructor(auth: DevtoAuth) {
    this.auth = auth
    this.rateLimiter = new DevtoRateLimiter()
  }

  /**
   * Authenticate with DEV.to
   */
  async authenticate(): Promise<boolean> {
    await this.rateLimiter.acquire()

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      }

      if (this.auth.apiKey) {
        headers['api-key'] = this.auth.apiKey
      }

      // If username is provided, fetch user profile
      if (this.auth.username) {
        const response = await fetch(`${this.baseURL}/users/by_username?url=${this.auth.username}`, {
          headers
        })

        if (!response.ok) {
          throw new DevtoAuthError(`Failed to fetch user: ${response.statusText}`)
        }

        const data = await response.json()
        this.currentUser = data
      }

      return true
    } catch (error) {
      if (error instanceof DevtoAdapterError) {
        throw error
      }
      throw new DevtoAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from DEV.to
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const devtoOptions = options as DevtoFetchOptions
    const {
      limit = 50,
      startDate,
      endDate,
      includeComments = true,
      includeArticles = true
    } = devtoOptions

    if (this.auth.username || this.auth.apiKey) {
      await this.authenticate()
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // Fetch articles
      if (includeArticles) {
        const articles = await this.fetchArticles({ limit, startDate, endDate })
        allContent.push(...articles.map(a => this.articleToRawContent(a)))
        sources.push('articles')
      }

      // Fetch comments
      if (includeComments) {
        const comments = await this.fetchComments({ limit: Math.floor(limit / 2) })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new DevtoFetchError(`Failed to fetch DEV.to data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw DEV.to content
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user's articles
   */
  async fetchArticles(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<DevtoArticle[]> {
    const { limit = 30 } = options

    await this.rateLimiter.acquire()

    try {
      const username = this.auth.username
      if (!username) {
        throw new DevtoAuthError('Username required to fetch articles')
      }

      const params = new URLSearchParams({
        username: username,
        per_page: limit.toString(),
        top: '7' // Last 7 days
      })

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      }

      if (this.auth.apiKey) {
        headers['api-key'] = this.auth.apiKey
      }

      const response = await fetch(`${this.baseURL}/articles?${params}`, {
        headers
      })

      if (!response.ok) {
        throw new DevtoFetchError(`Failed to fetch articles: ${response.statusText}`, response.status)
      }

      const articles: DevtoArticle[] = await response.json()

      // Filter by date range
      const filteredArticles = this.filterByDate(articles, options.startDate, options.endDate)

      return filteredArticles
    } catch (error) {
      if (error instanceof DevtoAdapterError) {
        throw error
      }
      throw new DevtoFetchError(`Failed to fetch articles: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch user's comments
   */
  async fetchComments(options: { limit?: number } = {}): Promise<DevtoComment[]> {
    const { limit = 25 } = options

    await this.rateLimiter.acquire()

    try {
      const userId = this.currentUser?.id
      if (!userId) {
        throw new DevtoAuthError('User ID required to fetch comments. Authenticate first.')
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      }

      if (this.auth.apiKey) {
        headers['api-key'] = this.auth.apiKey
      }

      const response = await fetch(`${this.baseURL}/comments?a=${userId}&per_page=${limit}`, {
        headers
      })

      if (!response.ok) {
        return []
      }

      const comments: DevtoComment[] = await response.json()
      return comments
    } catch (error) {
      console.warn('Failed to fetch comments:', (error as Error).message)
      return []
    }
  }

  /**
   * Convert article to raw content
   */
  private articleToRawContent(article: DevtoArticle): RawContent {
    const text = [
      article.title,
      article.description,
      article.body_markdown || '',
      ...article.tag_list
    ].join('\n\n')

    return {
      id: `article_${article.id}`,
      type: 'article',
      text: this.stripMarkdown(text),
      created_at: article.published_at,
      author: {
        id: article.user.id.toString(),
        username: article.user.username,
        name: article.user.name
      },
      metadata: {
        url: article.url,
        tags: article.tag_list,
        readingTime: article.reading_time_minutes,
        reactions: article.positive_reactions_count,
        comments: article.comments_count
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: DevtoComment): RawContent {
    const text = comment.body_markdown || comment.body_html

    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: this.stripMarkdown(text),
      created_at: comment.created_at,
      author: {
        id: comment.user.id.toString(),
        username: comment.user.username,
        name: comment.user.name
      },
      metadata: {
        children: comment.children?.length || 0
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: DevtoFetchOptions = {}): Promise<DevtoAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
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
   * Extract personality signals from DEV.to content
   */
  private extractPersonalitySignals(content: RawContent[]): DevtoAdapterOutput['personalitySignals'] {
    const articles = content.filter(c => c.type === 'article')

    // Calculate averages
    const readingTimes = articles.map(a => (a.metadata as any)?.readingTime || 0).filter(r => r > 0)
    const avgReadingTime = readingTimes.length > 0
      ? readingTimes.reduce((a, b) => a + b, 0) / readingTimes.length
      : 0

    // Extract tags
    const tags = new Set<string>()
    articles.forEach(article => {
      const articleTags = (article.metadata as any)?.tags || []
      articleTags.forEach((tag: string) => tags.add(tag))
    })

    // Extract programming languages from tags
    const languagePatterns = /\b(?:javascript|typescript|python|java|rust|go|ruby|php|swift|kotlin|c\+\+|c#|css|html|sql|scala|elixir|haskell|dart|elm)\b/gi
    const languages = new Set<string>()
    tags.forEach(tag => {
      const matches = tag.match(languagePatterns)
      if (matches) {
        matches.forEach(m => languages.add(m.toLowerCase()))
      }
    })

    // Calculate engagement
    const totalReactions = articles.reduce((sum, a) => sum + ((a.metadata as any)?.reactions || 0), 0)
    const totalComments = articles.reduce((sum, a) => sum + ((a.metadata as any)?.comments || 0), 0)

    return {
      writingStyle: {
        avgWordCount: Math.round(avgReadingTime * 200), // ~200 words per minute
        avgReadingTime: Math.round(avgReadingTime * 10) / 10,
        topics: Array.from(tags).slice(0, 20),
        technicalDepth: this.calculateTechnicalDepth(Array.from(tags))
      },
      interests: {
        tags: Array.from(tags).slice(0, 20),
        languages: Array.from(languages)
      },
      engagement: {
        totalReactions,
        totalComments,
        avgCommentsPerPost: articles.length > 0 ? Math.round(totalComments / articles.length * 10) / 10 : 0
      }
    }
  }

  /**
   * Calculate technical depth from tags
   */
  private calculateTechnicalDepth(tags: string[]): string {
    const technicalTags = tags.filter(t =>
      /api|database|algorithm|architecture|system|design|security|performance|testing|devops|cloud|microservice|kubernetes|docker/i.test(t)
    )

    const ratio = technicalTags.length / Math.max(tags.length, 1)

    if (ratio > 0.5) return 'advanced'
    if (ratio > 0.3) return 'intermediate'
    return 'beginner'
  }

  /**
   * Strip markdown formatting
   */
  private stripMarkdown(text: string): string {
    return text
      .replace(/```[\s\S]*?```/g, '') // Code blocks
      .replace(/`[^`]+`/g, '') // Inline code
      .replace(/!\[.*?\]\(.*?\)/g, '') // Images
      .replace(/\[.*?\]\(.*?\)/g, '$1') // Links
      .replace(/#{1,6}\s/g, '') // Headers
      .replace(/\*\*?\*?/g, '') // Bold/italic
      .replace(/\s+/g, ' ')
      .trim()
  }

  /**
   * Filter articles by date range
   */
  private filterByDate(articles: DevtoArticle[], startDate?: Date, endDate?: Date): DevtoArticle[] {
    if (!startDate && !endDate) {
      return articles
    }

    return articles.filter(article => {
      const articleDate = new Date(article.published_at)

      if (startDate && articleDate < startDate) {
        return false
      }

      if (endDate && articleDate > endDate) {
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

export function createDevtoAdapter(options: DevtoAuth): DevtoAdapter {
  return new DevtoAdapter(options)
}

export async function fetchDevtoContent(
  apiKey: string,
  username: string,
  options?: DevtoFetchOptions
): Promise<DevtoAdapterOutput> {
  const adapter = new DevtoAdapter({ apiKey, username })
  return adapter.getStructuredOutput(options)
}
