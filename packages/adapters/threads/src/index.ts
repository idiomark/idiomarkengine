/**
 * Threads Adapter for Idiomark
 *
 * Fetches posts, replies, quotes, and media from Threads.net
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  ThreadsAuth,
  ThreadsUser,
  ThreadsPost,
  ThreadsReply,
  ThreadsMedia,
  ThreadsAPIResponse,
  ThreadsFetchOptions,
  ThreadsAdapterOutput
} from './types'

export type {
  ThreadsAuth,
  ThreadsUser,
  ThreadsPost,
  ThreadsReply,
  ThreadsMedia,
  ThreadsAPIResponse,
  ThreadsFetchOptions,
  ThreadsAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class ThreadsAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'ThreadsAdapterError'
  }
}

export class ThreadsRateLimitError extends ThreadsAdapterError {
  constructor(retryAfter?: number) {
    super(
      'Rate limit exceeded. Please wait before making more requests.',
      'RATE_LIMIT_EXCEEDED',
      429
    )
    this.name = 'ThreadsRateLimitError'
  }
}

export class ThreadsAuthError extends ThreadsAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'ThreadsAuthError'
  }
}

// ============================================
// Rate Limiter
// ============================================

class RateLimiter {
  private requests: number = 0
  private windowStart: number = Date.now()
  private readonly maxRequests: number
  private readonly windowDuration: number

  constructor(maxRequests = 200, windowDuration = 60 * 60 * 1000) {
    this.maxRequests = maxRequests
    this.windowDuration = windowDuration
  }

  async acquire(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.windowStart

    if (windowElapsed > this.windowDuration) {
      this.requests = 0
      this.windowStart = now
    }

    if (this.requests >= this.maxRequests) {
      const waitTime = this.windowDuration - windowElapsed
      console.warn(`Rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.requests = 0
      this.windowStart = Date.now()
    }

    this.requests++
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class ThreadsAdapter implements PlatformAdapter {
  readonly name = 'threads'
  private auth: ThreadsAuth
  private baseURL = 'https://graph.threads.net/v1.0'
  private rateLimiter: RateLimiter
  private currentUser?: ThreadsUser

  constructor(auth: ThreadsAuth) {
    this.auth = auth
    this.rateLimiter = new RateLimiter()
  }

  async authenticate(): Promise<boolean> {
    try {
      await this.rateLimiter.acquire()

      const response = await fetch(
        `${this.baseURL}/me?fields=id,username,threads_profile_picture_url,threads_biography,follower_count,following_count,is_verified,account_type,account_creation_time`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        if (response.status === 401) {
          throw new ThreadsAuthError('Invalid access token')
        }
        throw new ThreadsAuthError(`Authentication failed: ${response.statusText}`)
      }

      const data = await response.json() as ThreadsAPIResponse<ThreadsUser>

      if (data.error || !data.data) {
        throw new ThreadsAuthError('Failed to fetch user profile')
      }

      this.currentUser = data.data as ThreadsUser
      this.auth.userId = this.currentUser.id
      this.auth.username = this.currentUser.username
      return true
    } catch (error) {
      if (error instanceof ThreadsAdapterError) {
        throw error
      }
      throw new ThreadsAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const threadsOptions = options as ThreadsFetchOptions

    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new ThreadsAuthError('Threads authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch user's posts
    const posts = await this.fetchPosts(threadsOptions)
    allContent.push(...posts.map(p => this.postToRawContent(p)))

    // Fetch replies if requested
    if (threadsOptions.includeReplies) {
      const replies = await this.fetchReplies(posts, threadsOptions.limit || 50)
      allContent.push(...replies.map(r => this.replyToRawContent(r)))
    }

    // Fetch quote posts if requested
    if (threadsOptions.includeQuotes) {
      const quotes = await this.fetchQuotes(posts)
      allContent.push(...quotes.map(q => this.postToRawContent(q)))
    }

    return allContent
  }

  /**
   * Fetch posts from user's profile
   */
  private async fetchPosts(options: ThreadsFetchOptions = {}): Promise<ThreadsPost[]> {
    const { limit = 100 } = options

    await this.rateLimiter.acquire()

    const posts: ThreadsPost[] = []

    try {
      // First get user's media container IDs
      const containersResponse = await fetch(
        `${this.baseURL}/${this.auth.userId}/threads?fields=id,text,media_type,media_url,thumbnail_url,permalink,timestamp,quote_post_id,reply_post_id,root_post_id,has_more_comments,quantity_of_likes,quantity_of_comments,quantity_of_quoted_posts&limit=${Math.min(limit, 25)}`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!containersResponse.ok) {
        await this.handleErrorResponse(containersResponse)
        return []
      }

      const data = await containersResponse.json() as ThreadsAPIResponse<ThreadsPost>

      if (data.data) {
        const dataArray = Array.isArray(data.data) ? data.data : [data.data]
        posts.push(...dataArray)
      }

      // Pagination
      let nextUrl = data.paging?.next
      while (nextUrl && posts.length < limit) {
        await this.rateLimiter.acquire()

        const pageResponse = await fetch(nextUrl, {
          headers: {
            'Authorization': `Bearer ${this.auth.accessToken}`,
            'Content-Type': 'application/json'
          }
        })

        if (!pageResponse.ok) break

        const pageData = await pageResponse.json() as ThreadsAPIResponse<ThreadsPost>
        if (pageData.data) {
          const dataArray = Array.isArray(pageData.data) ? pageData.data : [pageData.data]
          posts.push(...dataArray)
        }

        nextUrl = pageData.paging?.next
      }
    } catch (error) {
      if (error instanceof ThreadsAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch posts: ${(error as Error).message}`)
    }

    return posts
  }

  /**
   * Fetch replies to posts
   */
  private async fetchReplies(posts: ThreadsPost[], maxReplies = 100): Promise<ThreadsReply[]> {
    const replies: ThreadsReply[] = []

    for (const post of posts.slice(0, 20)) {
      if (replies.length >= maxReplies) break

      await this.rateLimiter.acquire()

      try {
        // Threads API doesn't directly support fetching replies, we need to search
        // This is a placeholder - actual implementation depends on API availability
        const response = await fetch(
          `${this.baseURL}/${post.id}/replies?fields=id,text,timestamp,media_type,media_url,has_more_comments,quantity_of_likes,quantity_of_comments,quoted_post_id&limit=${Math.min(10, maxReplies - replies.length)}`,
          {
            headers: {
              'Authorization': `Bearer ${this.auth.accessToken}`,
              'Content-Type': 'application/json'
            }
          }
        )

        if (!response.ok) {
          console.warn(`Failed to fetch replies for post ${post.id}: ${response.statusText}`)
          continue
        }

        const data = await response.json() as ThreadsAPIResponse<ThreadsReply>

        if (data.data) {
          const dataArray = Array.isArray(data.data) ? data.data : [data.data]
          replies.push(...dataArray)
        }
      } catch (error) {
        console.warn(`Error fetching replies for post ${post.id}: ${(error as Error).message}`)
      }
    }

    return replies
  }

  /**
   * Fetch posts quoted by user
   */
  private async fetchQuotes(posts: ThreadsPost[]): Promise<ThreadsPost[]> {
    const quotes: ThreadsPost[] = []

    for (const post of posts) {
      if (post.quote_post_id) {
        await this.rateLimiter.acquire()

        try {
          const response = await fetch(
            `${this.baseURL}/${post.quote_post_id}?fields=id,text,media_type,media_url,thumbnail_url,permalink,timestamp,author,quantity_of_likes,quantity_of_comments`,
            {
              headers: {
                'Authorization': `Bearer ${this.auth.accessToken}`,
                'Content-Type': 'application/json'
              }
            }
          )

          if (response.ok) {
            const data = await response.json() as ThreadsAPIResponse<ThreadsPost>
            if (data.data) {
              quotes.push(data.data)
            }
          }
        } catch (error) {
          console.warn(`Error fetching quote ${post.quote_post_id}: ${(error as Error).message}`)
        }
      }
    }

    return quotes
  }

  /**
   * Fetch user profile
   */
  async fetchUser(): Promise<ThreadsUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    if (!this.auth.userId) {
      await this.authenticate()
    }

    return this.currentUser!
  }

  normalize(raw: RawContent): NormalizedContent {
    const post = raw as unknown as ThreadsPost

    // Extract hashtags and mentions
    const hashtags = this.extractHashtags(post.text)
    const mentions = this.extractMentions(post.text)

    let type: 'post' | 'comment' | 'reply' = 'post'
    if (post.reply_post_id) {
      type = 'reply'
    } else if (post.quote_post_id) {
      type = 'comment'
    }

    return {
      id: post.id,
      platform: this.name,
      type,
      text: post.text,
      timestamp: post.timestamp,
      author: {
        id: post.author.id,
        username: post.author.username,
        name: post.author.username
      },
      metrics: {
        likes: post.quantity_of_likes,
        shares: post.quantity_of_quoted_posts,
        replies: post.quantity_of_comments
      },
      metadata: {
        media_type: post.media_type,
        media_url: post.media_url,
        permalink: post.permalink,
        hashtags,
        mentions,
        is_reply: !!post.reply_post_id,
        is_quote: !!post.quote_post_id
      },
      raw: post
    }
  }

  /**
   * Extract personality signals from content
   */
  extractPersonalitySignals(content: RawContent[]) {
    const posts = content as unknown as ThreadsPost[]

    // Voice analysis
    const hashtags = new Map<string, number>()
    const emojiRegex = /\p{Emoji}/gu
    const emojis = new Map<string, number>()

    // Communication patterns
    let threadCount = 0
    let replyCount = 0
    let totalLength = 0

    // Media tracking
    let imageCount = 0
    let videoCount = 0
    let carouselCount = 0

    // Interests
    const mentions = new Set<string>()
    const topics = new Set<string>()

    for (const post of posts) {
      // Extract hashtags
      const postHashtags = this.extractHashtags(post.text)
      postHashtags.forEach(tag => {
        hashtags.set(tag, (hashtags.get(tag) || 0) + 1)
      })

      // Extract emojis
      const foundEmojis = post.text.match(emojiRegex)
      foundEmojis?.forEach(emoji => {
        emojis.set(emoji, (emojis.get(emoji) || 0) + 1)
      })

      // Extract mentions
      const postMentions = this.extractMentions(post.text)
      postMentions.forEach(m => mentions.add(m))

      // Track media types
      if (post.media_type === 'IMAGE') imageCount++
      else if (post.media_type === 'VIDEO') videoCount++
      else if (post.media_type === 'CAROUSEL') carouselCount++

      // Track replies
      if (post.reply_post_id) {
        replyCount++
        // Check for thread (self-reply)
        if (post.root_post_id) {
          threadCount++
        }
      }

      totalLength += post.text.length

      // Extract topics from hashtags
      postHashtags.forEach(tag => {
        topics.add(tag.toLowerCase().replace(/[^a-z0-9]/g, ''))
      })
    }

    // Sort hashtags and emojis by frequency
    const topHashtags = Array.from(hashtags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([tag]) => tag)

    const topEmojis = Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emoji, count]) => ({ emoji, count }))

    return {
      voice: {
        hashtags: topHashtags,
        emojiUsage: topEmojis,
        commonPhrases: this.extractCommonPhrases(posts)
      },
      communication: {
        threadCount,
        replyCount,
        selfReplyCount: threadCount,
        averagePostLength: posts.length > 0 ? totalLength / posts.length : 0
      },
      interests: {
        hashtags: topHashtags,
        mentions: Array.from(mentions).slice(0, 20),
        topics: Array.from(topics).slice(0, 20)
      },
      values: {
        likedTopics: [],
        sharedTopics: topHashtags
      },
      media: {
        imageCount,
        videoCount,
        carouselCount
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: ThreadsFetchOptions = {}): Promise<ThreadsAdapterOutput> {
    const content = await this.fetchData(options)

    const posts = content as unknown as ThreadsPost[]
    const postCount = posts.filter(p => !p.reply_post_id).length
    const replyCount = posts.filter(p => p.reply_post_id).length
    const quoteCount = posts.filter(p => p.quote_post_id).length
    const mediaCount = posts.filter(p => p.media_type !== 'TEXT').length

    const personalitySignals = this.extractPersonalitySignals(content)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: posts.map(p => p.text),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['threads'],
        postCount,
        replyCount,
        quoteCount,
        mediaCount
      },
      personalitySignals
    }
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  private postToRawContent(post: ThreadsPost): RawContent {
    return {
      id: post.id,
      type: post.reply_post_id ? 'reply' : 'post',
      text: post.text,
      created_at: post.timestamp,
      author: {
        id: post.author.id,
        username: post.author.username,
        name: post.author.username
      },
      metrics: {
        likes: post.quantity_of_likes,
        replies: post.quantity_of_comments,
        shares: post.quantity_of_quoted_posts
      },
      metadata: {
        media_type: post.media_type,
        media_url: post.media_url,
        permalink: post.permalink,
        is_quote: !!post.quote_post_id,
        is_reply: !!post.reply_post_id
      }
    }
  }

  private replyToRawContent(reply: ThreadsReply): RawContent {
    return {
      id: reply.id,
      type: 'reply',
      text: reply.text,
      created_at: reply.timestamp,
      author: {
        id: reply.author.id,
        username: reply.author.username,
        name: reply.author.username
      },
      metrics: {
        likes: reply.quantity_of_likes,
        replies: reply.quantity_of_comments
      },
      metadata: {
        media_type: reply.media_type,
        media_url: reply.media_url
      }
    }
  }

  private extractHashtags(text: string): string[] {
    const hashtagRegex = /#(\w+)/g
    const hashtags: string[] = []
    let match
    while ((match = hashtagRegex.exec(text)) !== null) {
      hashtags.push(match[1])
    }
    return hashtags
  }

  private extractMentions(text: string): string[] {
    const mentionRegex = /@(\w+)/g
    const mentions: string[] = []
    let match
    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1])
    }
    return mentions
  }

  private extractCommonPhrases(posts: ThreadsPost[]): string[] {
    const phrases = new Map<string, number>()

    for (const post of posts) {
      const words = post.text
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2)

      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }

      for (let i = 0; i < words.length - 2; i++) {
        const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }
    }

    return Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)
  }

  private async handleErrorResponse(response: Response): Promise<void> {
    if (response.status === 429) {
      throw new ThreadsRateLimitError()
    }

    if (response.status === 401 || response.status === 403) {
      throw new ThreadsAuthError(`Authentication failed: ${response.statusText}`)
    }

    if (response.status === 404) {
      throw new ThreadsAdapterError('Resource not found', 'NOT_FOUND', 404)
    }

    if (response.status >= 500) {
      throw new ThreadsAdapterError(`Server error: ${response.statusText}`, 'SERVER_ERROR', response.status)
    }

    throw new ThreadsAdapterError(`API error: ${response.statusText}`, 'API_ERROR', response.status)
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

export function createThreadsAdapter(
  accessToken: string,
  options?: {
    userId?: string
    username?: string
  }
): ThreadsAdapter {
  return new ThreadsAdapter({
    accessToken,
    userId: options?.userId,
    username: options?.username
  })
}

export async function fetchUserThreads(
  accessToken: string,
  options?: ThreadsFetchOptions & { userId?: string; username?: string }
): Promise<ThreadsAdapterOutput> {
  const adapter = createThreadsAdapter(accessToken, options)
  return adapter.getStructuredOutput(options)
}
