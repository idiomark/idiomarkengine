/**
 * WordPress Adapter for Idiomark
 *
 * Fetches content from WordPress sites via REST API
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  WordPressAuth,
  WordPressPost,
  WordPressComment,
  WordPressUser,
  WordPressAdapterOutput,
  WordPressFetchOptions
} from './types'

export type {
  WordPressAuth,
  WordPressPost,
  WordPressComment,
  WordPressUser,
  WordPressAdapterOutput,
  WordPressFetchOptions
}

export class WordPressAdapterError extends Error {
  constructor(message: string, public code: string, public statusCode?: number) {
    super(message)
    this.name = 'WordPressAdapterError'
  }
}

export class WordPressAuthError extends WordPressAdapterError {
  constructor(message = 'WordPress authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'WordPressAuthError'
  }
}

export class WordPressFetchError extends WordPressAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'WordPressFetchError'
  }
}

class WordPressRateLimiter {
  private requestCount: number = 0
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 500
  private readonly maxRequestsPerMinute: number = 100
  private readonly requestHistory: number[] = []

  async acquire(): Promise<void> {
    const now = Date.now()
    this.requestHistory.splice(0, this.requestHistory.findIndex(t => now - t < 60000))

    if (this.requestHistory.length >= this.maxRequestsPerMinute) {
      const oldestRequest = this.requestHistory[0]
      const waitTime = 60000 - (now - oldestRequest) + 1000
      if (waitTime > 0) {
        console.warn(`WordPress rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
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
      remainingPerMinute: Math.max(0, this.maxRequestsPerMinute - this.requestHistory.length)
    }
  }

  reset(): void {
    this.requestCount = 0
    this.requestHistory.splice(0)
    this.lastRequestTime = Date.now()
  }
}

export class WordPressAdapter implements PlatformAdapter {
  readonly name = 'wordpress'
  private auth: WordPressAuth
  private baseURL: string
  private rateLimiter: WordPressRateLimiter
  private currentUser?: WordPressUser

  constructor(auth: WordPressAuth) {
    this.auth = auth
    this.baseURL = auth.siteUrl.replace(/\/$/, '') + '/wp-json/wp/v2'
    this.rateLimiter = new WordPressRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    if (this.auth.username && this.auth.appPassword) {
      await this.rateLimiter.acquire()

      const credentials = btoa(`${this.auth.username}:${this.auth.appPassword}`)

      try {
        const response = await fetch(`${this.baseURL}/users/me`, {
          headers: {
            'Authorization': `Basic ${credentials}`
          }
        })

        if (!response.ok) {
          throw new WordPressAuthError(`Authentication failed: ${response.statusText}`)
        }

        this.currentUser = await response.json()
        return true
      } catch (error) {
        if (error instanceof WordPressAdapterError) throw error
        throw new WordPressAuthError(`Authentication error: ${(error as Error).message}`)
      }
    }

    return true // Public access
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const wpOptions = options as WordPressFetchOptions
    const { limit = 50, startDate, endDate, includeComments = true, includePages = false } = wpOptions

    await this.authenticate()

    const allContent: RawContent[] = []

    try {
      const posts = await this.fetchPosts({ limit, startDate, endDate })
      allContent.push(...posts.map(p => this.postToRawContent(p)))

      if (includePages) {
        const pages = await this.fetchPages({ limit })
        allContent.push(...pages.map(p => this.postToRawContent(p)))
      }

      if (includeComments) {
        const comments = await this.fetchComments({ limit: Math.floor(limit / 2) })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new WordPressFetchError(`Failed to fetch WordPress data: ${(error as Error).message}`)
    }
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  private getAuthHeaders(): Record<string, string> {
    if (this.auth.username && this.auth.appPassword) {
      const credentials = btoa(`${this.auth.username}:${this.auth.appPassword}`)
      return { 'Authorization': `Basic ${credentials}` }
    }
    return {}
  }

  async fetchPosts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<WordPressPost[]> {
    const { limit = 50 } = options

    await this.rateLimiter.acquire()

    const params = new URLSearchParams({
      per_page: limit.toString(),
      _fields: 'id,date,title,content,excerpt,link,author,tags,categories,status'
    })

    if (options.startDate) {
      params.set('after', options.startDate.toISOString())
    }
    if (options.endDate) {
      params.set('before', options.endDate.toISOString())
    }

    const response = await fetch(`${this.baseURL}/posts?${params}`, {
      headers: this.getAuthHeaders()
    })

    if (!response.ok) {
      throw new WordPressFetchError(`Failed to fetch posts: ${response.statusText}`, response.status)
    }

    return await response.json()
  }

  async fetchPages(options: { limit?: number } = {}): Promise<WordPressPost[]> {
    const { limit = 20 } = options

    await this.rateLimiter.acquire()

    const params = new URLSearchParams({
      per_page: limit.toString()
    })

    const response = await fetch(`${this.baseURL}/pages?${params}`, {
      headers: this.getAuthHeaders()
    })

    if (!response.ok) {
      return []
    }

    return await response.json()
  }

  async fetchComments(options: { limit?: number } = {}): Promise<WordPressComment[]> {
    const { limit = 50 } = options

    await this.rateLimiter.acquire()

    const params = new URLSearchParams({
      per_page: limit.toString()
    })

    const response = await fetch(`${this.baseURL}/comments?${params}`, {
      headers: this.getAuthHeaders()
    })

    if (!response.ok) {
      return []
    }

    return await response.json()
  }

  private postToRawContent(post: WordPressPost): RawContent {
    const text = [post.title.rendered, post.content.rendered].join('\n\n')

    return {
      id: `post_${post.id}`,
      type: post.type,
      text: this.stripHTML(text),
      created_at: post.date,
      author: {
        id: post.author.toString(),
        username: '',
        name: ''
      },
      metadata: {
        url: post.link,
        slug: post.slug,
        status: post.status
      }
    }
  }

  private commentToRawContent(comment: WordPressComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: this.stripHTML(comment.content.rendered),
      created_at: comment.date,
      author: {
        id: comment.author.toString(),
        username: comment.author_name,
        name: comment.author_name
      },
      metadata: {
        url: comment.link,
        postId: comment.post,
        parent: comment.parent
      }
    }
  }

  async getStructuredOutput(options: WordPressFetchOptions = {}): Promise<WordPressAdapterOutput> {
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

  private extractPersonalitySignals(content: RawContent[]): WordPressAdapterOutput['personalitySignals'] {
    const posts = content.filter(c => c.type === 'post')

    const avgWordCount = posts.length > 0
      ? posts.reduce((sum, p) => sum + p.text.split(/\s+/).length, 0) / posts.length
      : 0

    const tags = new Set<string>()
    const categories = new Set<string>()

    posts.forEach(post => {
      const postTags = (post.metadata as any)?.tags || []
      const postCategories = (post.metadata as any)?.categories || []
      postTags.forEach((t: any) => tags.add(typeof t === 'object' ? t.name : t))
      postCategories.forEach((c: any) => categories.add(typeof c === 'object' ? c.name : c))
    })

    return {
      writingStyle: {
        avgWordCount: Math.round(avgWordCount),
        topics: Array.from(tags).slice(0, 20)
      },
      interests: {
        categories: Array.from(categories).slice(0, 10),
        tags: Array.from(tags).slice(0, 20)
      }
    }
  }

  private stripHTML(text: string): string {
    return text
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
  }

  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  resetRateLimiter(): void {
    this.rateLimiter.reset()
  }
}

export function createWordPressAdapter(options: WordPressAuth): WordPressAdapter {
  return new WordPressAdapter(options)
}
