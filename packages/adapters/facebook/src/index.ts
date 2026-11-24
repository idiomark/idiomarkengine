/**
 * Facebook Adapter for Idiomark
 *
 * Fetches content from Facebook via Graph API
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  FacebookAuth,
  FacebookPost,
  FacebookComment,
  FacebookAdapterOutput,
  FacebookFetchOptions
} from './types'

export type {
  FacebookAuth,
  FacebookPost,
  FacebookComment,
  FacebookAdapterOutput,
  FacebookFetchOptions
}

export class FacebookAdapterError extends Error {
  constructor(message: string, public code: string, public statusCode?: number) {
    super(message)
    this.name = 'FacebookAdapterError'
  }
}

export class FacebookAuthError extends FacebookAdapterError {
  constructor(message = 'Facebook authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'FacebookAuthError'
  }
}

class FacebookRateLimiter {
  private requestCount: number = 0
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 1000
  private readonly maxRequestsPerHour: number = 200
  private readonly requestHistory: number[] = []

  async acquire(): Promise<void> {
    const now = Date.now()
    this.requestHistory.splice(0, this.requestHistory.findIndex(t => now - t < 3600000))

    if (this.requestHistory.length >= this.maxRequestsPerHour) {
      const oldestRequest = this.requestHistory[0]
      const waitTime = 3600000 - (now - oldestRequest) + 1000
      if (waitTime > 0) await new Promise(resolve => setTimeout(resolve, waitTime))
    }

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
      recentRequests: this.requestHistory.filter(t => Date.now() - t < 3600000).length
    }
  }

  reset(): void {
    this.requestCount = 0
    this.requestHistory.splice(0)
    this.lastRequestTime = Date.now()
  }
}

export class FacebookAdapter implements PlatformAdapter {
  readonly name = 'facebook'
  private auth: FacebookAuth
  private baseURL = 'https://graph.facebook.com/v19.0'
  private rateLimiter: FacebookRateLimiter

  constructor(auth: FacebookAuth) {
    this.auth = auth
    this.rateLimiter = new FacebookRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    await this.rateLimiter.acquire()

    try {
      const userId = this.auth.userId || 'me'
      const response = await fetch(`${this.baseURL}/${userId}?fields=id,name&access_token=${this.auth.accessToken}`)

      if (!response.ok) {
        throw new FacebookAuthError(`Authentication failed: ${response.statusText}`)
      }

      return true
    } catch (error) {
      if (error instanceof FacebookAdapterError) throw error
      throw new FacebookAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const fbOptions = options as FacebookFetchOptions
    const { limit = 50, includeComments = true } = fbOptions

    await this.authenticate()

    const allContent: RawContent[] = []

    try {
      const posts = await this.fetchPosts({ limit })
      allContent.push(...posts.map(p => this.postToRawContent(p)))

      if (includeComments) {
        const comments = await this.fetchComments({ limit: Math.floor(limit / 2) })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new FacebookAdapterError(`Failed to fetch Facebook data: ${(error as Error).message}`, 'FETCH_FAILED')
    }
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  async fetchPosts(options: { limit?: number } = {}): Promise<FacebookPost[]> {
    const { limit = 50 } = options

    await this.rateLimiter.acquire()

    const userId = this.auth.userId || 'me'
    const response = await fetch(
      `${this.baseURL}/${userId}/posts?fields=id,message,created_time,permalink_url,type,shares,reactions&limit=${limit}&access_token=${this.auth.accessToken}`
    )

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    return data.data || []
  }

  async fetchComments(options: { limit?: number } = {}): Promise<FacebookComment[]> {
    const { limit = 50 } = options

    await this.rateLimiter.acquire()

    const userId = this.auth.userId || 'me'
    const response = await fetch(
      `${this.baseURL}/${userId}/comments?fields=id,message,created_time,from&limit=${limit}&access_token=${this.auth.accessToken}`
    )

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    return data.data || []
  }

  private postToRawContent(post: FacebookPost): RawContent {
    return {
      id: `fb_post_${post.id}`,
      type: 'post',
      text: post.message || '',
      created_at: post.created_time,
      author: {
        id: post.id.split('_')[0],
        username: '',
        name: ''
      },
      metadata: {
        url: post.permalink_url,
        type: post.type
      }
    }
  }

  private commentToRawContent(comment: FacebookComment): RawContent {
    return {
      id: `fb_comment_${comment.id}`,
      type: 'comment',
      text: comment.message,
      created_at: comment.created_time,
      author: {
        id: comment.from.id,
        username: comment.from.name,
        name: comment.from.name
      },
      metadata: {}
    }
  }

  async getStructuredOutput(options: FacebookFetchOptions = {}): Promise<FacebookAdapterOutput> {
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
        timeframe: { from: startDate.toISOString(), to: endDate.toISOString() },
        sources
      },
      personalitySignals
    }
  }

  private extractPersonalitySignals(content: RawContent[]): FacebookAdapterOutput['personalitySignals'] {
    const posts = content.filter(c => c.type === 'post')
    const comments = content.filter(c => c.type === 'comment')

    // Extract topics using simple keyword matching
    const topics = new Set<string>()
    const topicKeywords = [
      'technology', 'politics', 'sports', 'music', 'travel', 'food', 'family',
      'work', 'fitness', 'art', 'science', 'gaming', 'movies', 'books'
    ]

    content.forEach(item => {
      const text = item.text.toLowerCase()
      topicKeywords.forEach(topic => {
        if (text.includes(topic)) {
          topics.add(topic)
        }
      })
    })

    return {
      interests: {
        topics: Array.from(topics).slice(0, 20)
      },
      engagement: {
        totalPosts: posts.length,
        totalComments: comments.length
      }
    }
  }

  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  resetRateLimiter(): void {
    this.rateLimiter.reset()
  }
}

export function createFacebookAdapter(options: FacebookAuth): FacebookAdapter {
  return new FacebookAdapter(options)
}
