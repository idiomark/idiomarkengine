/**
 * Twitter/X Adapter for Idiomark
 *
 * Fetches tweets, replies, retweets, and likes from Twitter API v2
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  TwitterAuth,
  TwitterTweet,
  TwitterUser,
  TwitterLike,
  TwitterAPIResponse,
  TwitterAdapterOutput,
  TwitterFetchOptions
} from './types'

export type {
  TwitterAuth,
  TwitterTweet,
  TwitterUser,
  TwitterLike,
  TwitterAPIResponse,
  TwitterAdapterOutput,
  TwitterFetchOptions
} from './types'

// ============================================
// Error Classes
// ============================================

export class TwitterAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public retryAfter?: number
  ) {
    super(message)
    this.name = 'TwitterAdapterError'
  }
}

export class TwitterRateLimitError extends TwitterAdapterError {
  constructor(retryAfter?: number) {
    super(
      'Rate limit exceeded. Please wait before making more requests.',
      'RATE_LIMIT_EXCEEDED',
      429,
      retryAfter
    )
    this.name = 'TwitterRateLimitError'
  }
}

export class TwitterAuthError extends TwitterAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'TwitterAuthError'
  }
}

export class TwitterFetchError extends TwitterAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'TwitterFetchError'
  }
}

// ============================================
// Rate Limiter
// ============================================

interface RateLimiterConfig {
  maxRequests: number
  windowDuration: number
  tier: 'free' | 'basic' | 'pro' | 'enterprise'
}

const TIER_LIMITS: Record<string, RateLimiterConfig> = {
  free: { maxRequests: 15, windowDuration: 15 * 60 * 1000, tier: 'free' },      // 15 requests/15min
  basic: { maxRequests: 100, windowDuration: 24 * 60 * 60 * 1000, tier: 'basic' }, // 100 requests/day
  pro: { maxRequests: 300, windowDuration: 3 * 60 * 60 * 1000, tier: 'pro' },     // 300 requests/3hr
  enterprise: { maxRequests: 1000, windowDuration: 60 * 60 * 1000, tier: 'enterprise' } // 1000 requests/hr
}

class RateLimiter {
  private requests: number = 0
  private windowStart: number = Date.now()
  private config: RateLimiterConfig
  private lastResetTime: number = Date.now()

  constructor(tier: 'free' | 'basic' | 'pro' | 'enterprise' = 'free') {
    this.config = TIER_LIMITS[tier]
  }

  async acquire(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.windowStart

    // Reset window if time has passed
    if (windowElapsed > this.config.windowDuration) {
      this.requests = 0
      this.windowStart = now
      this.lastResetTime = now
    }

    // Check if we've hit the limit
    if (this.requests >= this.config.maxRequests) {
      const waitTime = this.config.windowDuration - windowElapsed
      console.warn(`Rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.requests = 0
      this.windowStart = Date.now()
    }

    this.requests++
  }

  getRemainingRequests(): number {
    return Math.max(0, this.config.maxRequests - this.requests)
  }

  getResetTime(): Date {
    return new Date(this.windowStart + this.config.windowDuration)
  }

  getStats() {
    return {
      tier: this.config.tier,
      requestsMade: this.requests,
      maxRequests: this.config.maxRequests,
      remaining: this.getRemainingRequests(),
      resetsAt: this.getResetTime()
    }
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class TwitterAdapter implements PlatformAdapter {
  readonly name = 'twitter'
  private auth: TwitterAuth
  private baseURL = 'https://api.twitter.com/2'
  private rateLimiter: RateLimiter
  private currentUser?: TwitterUser

  constructor(auth: TwitterAuth, tier: 'free' | 'basic' | 'pro' | 'enterprise' = 'free') {
    this.auth = auth
    this.rateLimiter = new RateLimiter(tier)
  }

  async authenticate(): Promise<boolean> {
    try {
      await this.rateLimiter.acquire()

      const response = await fetch(`${this.baseURL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${this.auth.bearerToken}`
        }
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new TwitterAuthError('Invalid bearer token')
        }
        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After')
          throw new TwitterRateLimitError(retryAfter ? parseInt(retryAfter) * 1000 : undefined)
        }
        throw new TwitterAuthError(`Authentication failed: ${response.statusText}`)
      }

      const data = await response.json() as { data: TwitterUser }
      this.currentUser = data.data
      this.auth.userId = data.data.id
      this.auth.username = data.data.username
      return true
    } catch (error) {
      if (error instanceof TwitterAdapterError) {
        throw error
      }
      throw new TwitterAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  async fetchData(options: FetchOptions): Promise<RawContent[]> {
    const twitterOptions = options as TwitterFetchOptions

    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new TwitterAuthError('Twitter authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch user's tweets
    const tweets = await this.fetchTweets(twitterOptions)
    allContent.push(...tweets as unknown as RawContent[])

    // Fetch replies if requested
    if (twitterOptions.includeReplies) {
      const replies = await this.fetchReplies(tweets)
      allContent.push(...replies as unknown as RawContent[])
    }

    // Fetch retweets if requested
    if (twitterOptions.includeRetweets) {
      const retweets = await this.fetchRetweets(twitterOptions)
      allContent.push(...retweets as unknown as RawContent[])
    }

    // Fetch likes if requested
    if (twitterOptions.includeLikes) {
      const likes = await this.fetchLikes(twitterOptions)
      allContent.push(...likes as unknown as RawContent[])
    }

    return allContent
  }

  /**
   * Fetch tweets from the user's timeline
   */
  private async fetchTweets(options: TwitterFetchOptions = {}): Promise<TwitterTweet[]> {
    const {
      limit = 100,
      startDate,
      endDate,
      includeReplies = true
    } = options

    await this.rateLimiter.acquire()

    const tweets: TwitterTweet[] = []
    let nextToken: string | undefined
    const maxResults = Math.min(limit, 100)

    let params = new URLSearchParams({
      'max_results': maxResults.toString(),
      'tweet.fields': 'created_at,public_metrics,referenced_tweets,entities,lang,in_reply_to_user_id,author_id,source,possibly_sensitive',
      'expansions': 'author_id,referenced_tweets.id',
      'user.fields': 'username,name,verified,verified_type,public_metrics,description'
    })

    // Filter by date if provided
    if (startDate) {
      params.append('start_time', startDate.toISOString())
    }
    if (endDate) {
      params.append('end_time', endDate.toISOString())
    }

    // Exclude retweets if not requested
    if (!options.includeRetweets) {
      params.append('exclude', 'retweets')
    }

    try {
      while (tweets.length < limit) {
        await this.rateLimiter.acquire()

        const response = await fetch(
          `${this.baseURL}/users/${this.auth.userId}/tweets?${params.toString()}`,
          {
            headers: {
              'Authorization': `Bearer ${this.auth.bearerToken}`
            }
          }
        )

        if (!response.ok) {
          await this.handleErrorResponse(response)
          continue
        }

        const data = await response.json() as TwitterAPIResponse

        if (data.errors && data.errors.length > 0) {
          throw new TwitterFetchError(`Twitter API error: ${data.errors[0].message}`, response.status)
        }

        if (data.data) {
          const dataArray = Array.isArray(data.data) ? data.data : [data.data]
          tweets.push(...dataArray)
        }

        nextToken = data.meta?.next_token

        if (!nextToken || tweets.length >= limit) {
          break
        }

        params = new URLSearchParams(params.toString())
        params.set('pagination_token', nextToken)
      }
    } catch (error) {
      if (error instanceof TwitterAdapterError) {
        throw error
      }
      throw new TwitterFetchError(`Failed to fetch tweets: ${(error as Error).message}`)
    }

    return tweets
  }

  /**
   * Fetch replies to the user's tweets
   */
  private async fetchReplies(tweets: TwitterTweet[], maxRepliesPerTweet = 10): Promise<TwitterTweet[]> {
    const replies: TwitterTweet[] = []

    for (const tweet of tweets.slice(0, 20)) {
      await this.rateLimiter.acquire()

      try {
        const response = await fetch(
          `${this.baseURL}/tweets/search/recent?query=conversation_id:${tweet.id} -is:retweet&max_results=${maxRepliesPerTweet}&tweet.fields=created_at,public_metrics,entities,lang,in_reply_to_user_id,author_id,referenced_tweets&expansions=author_id&user.fields=username,name,public_metrics`,
          {
            headers: {
              'Authorization': `Bearer ${this.auth.bearerToken}`
            }
          }
        )

        if (!response.ok) {
          // Log error but continue with other tweets
          console.warn(`Failed to fetch replies for tweet ${tweet.id}: ${response.statusText}`)
          continue
        }

        const data = await response.json() as TwitterAPIResponse

        if (data.data) {
          const dataArray = Array.isArray(data.data) ? data.data : [data.data]
          replies.push(...dataArray)
        }
      } catch (error) {
        console.warn(`Error fetching replies for tweet ${tweet.id}: ${(error as Error).message}`)
      }
    }

    return replies
  }

  /**
   * Fetch tweets the user has retweeted
   */
  private async fetchRetweets(options: TwitterFetchOptions = {}): Promise<TwitterTweet[]> {
    const { limit = 50 } = options

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/${this.auth.userId}/retweeted_tweets?max_results=${limit}&tweet.fields=created_at,public_metrics,entities,lang,author_id,referenced_tweets&expansions=author_id&user.fields=username,name,public_metrics`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.bearerToken}`
          }
        }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TwitterAPIResponse
      if (!data.data) return []
      return Array.isArray(data.data) ? data.data : [data.data]
    } catch (error) {
      if (error instanceof TwitterAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch retweets: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch tweets the user has liked
   */
  private async fetchLikes(options: TwitterFetchOptions = {}): Promise<TwitterLike[]> {
    const { maxLikes = 100 } = options

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/${this.auth.userId}/liked_tweets?max_results=${maxLikes}&tweet.fields=created_at,public_metrics,entities,lang,author_id&expansions=author_id&user.fields=username,name,public_metrics`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.bearerToken}`
          }
        }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TwitterAPIResponse<TwitterLike>
      if (!data.data) return []
      return Array.isArray(data.data) ? data.data : [data.data]
    } catch (error) {
      if (error instanceof TwitterAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch likes: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch user profile information
   */
  async fetchUser(): Promise<TwitterUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(
        `${this.baseURL}/users/${this.auth.userId}?user.fields=username,name,verified,verified_type,protected,description,location,url,entities,public_metrics,pinned_tweet_id,profile_image_url,created_at,withheld`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.bearerToken}`
          }
        }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        throw new TwitterFetchError('Failed to fetch user', response.status)
      }

      const data = await response.json() as { data: TwitterUser }
      this.currentUser = data.data
      return this.currentUser
    } catch (error) {
      if (error instanceof TwitterAdapterError) {
        throw error
      }
      throw new TwitterFetchError(`Failed to fetch user: ${(error as Error).message}`)
    }
  }

  normalize(raw: RawContent): NormalizedContent {
    const tweet = raw as unknown as TwitterTweet

    // Extract hashtags, mentions, URLs from entities
    const hashtags = tweet.entities?.hashtags?.map(h => h.tag) || []
    const mentions = tweet.entities?.mentions?.map(m => m.username) || []
    const urls = tweet.entities?.urls?.map(u => u.expanded_url) || []

    // Determine if it's a reply, quote, or original tweet
    let type: 'post' | 'comment' | 'reply' = 'post'
    if (tweet.in_reply_to_user_id) {
      type = 'reply'
    } else if (tweet.referenced_tweets?.some(t => t.type === 'quoted')) {
      type = 'comment'
    }

    return {
      id: tweet.id,
      platform: this.name,
      type,
      text: tweet.text,
      timestamp: tweet.created_at,
      author: {
        id: tweet.author_id,
        username: '', // Will be filled in from includes.users
        name: ''
      },
      metrics: tweet.public_metrics ? {
        likes: tweet.public_metrics.like_count,
        shares: tweet.public_metrics.retweet_count + tweet.public_metrics.quote_count,
        replies: tweet.public_metrics.reply_count
      } : undefined,
      metadata: {
        language: tweet.lang,
        hashtags,
        mentions,
        urls,
        is_reply: !!tweet.in_reply_to_user_id,
        is_quote: tweet.referenced_tweets?.some(t => t.type === 'quoted') || false,
        is_retweet: tweet.referenced_tweets?.some(t => t.type === 'retweeted') || false,
        possibly_sensitive: tweet.possibly_sensitive,
        source: tweet.source
      },
      raw: tweet
    }
  }

  /**
   * Extract personality signals from fetched content
   */
  extractPersonalitySignals(content: RawContent[]): TwitterAdapterOutput['personalitySignals'] {
    const tweets = content as unknown as TwitterTweet[]

    // Voice analysis
    const hashtags = new Map<string, number>()
    const emojiRegex = /\p{Emoji}/gu
    const emojis = new Map<string, number>()

    // Communication patterns
    let threadCount = 0
    let replyCount = 0
    let selfReplyCount = 0

    // Interests and values
    const mentions = new Set<string>()
    const domains = new Set<string>()

    // Humor patterns
    const sarcasmIndicators = ['jk', 'just kidding', 'sarcasm', '/s', '😏', '🙃', '😂']

    const allHashtags: string[] = []
    const likedTopics: string[] = []
    const retweetedTopics: string[] = []

    // Analyze each tweet
    for (const tweet of tweets) {
      // Extract hashtags
      tweet.entities?.hashtags?.forEach(tag => {
        hashtags.set(tag.tag, (hashtags.get(tag.tag) || 0) + 1)
        allHashtags.push(tag.tag)
      })

      // Extract emojis
      const foundEmojis = tweet.text.match(emojiRegex)
      foundEmojis?.forEach(emoji => {
        emojis.set(emoji, (emojis.get(emoji) || 0) + 1)
      })

      // Extract mentions
      tweet.entities?.mentions?.forEach(mention => {
        mentions.add(mention.username)
      })

      // Check for reply
      if (tweet.in_reply_to_user_id) {
        replyCount++
        // Check if self-reply (thread)
        if (tweet.in_reply_to_user_id === tweet.author_id) {
          selfReplyCount++
          threadCount++
        }
      }

      // Check for retweet
      if (tweet.referenced_tweets?.some(t => t.type === 'retweeted')) {
        // Extract topics from retweeted content
        tweet.entities?.hashtags?.forEach(tag => {
          retweetedTopics.push(tag.tag)
        })
      }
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

    // Extract domains from URLs
    const urlDomains = new Set<string>()
    for (const tweet of tweets) {
      tweet.entities?.urls?.forEach(url => {
        try {
          const urlObj = new URL(url.expanded_url)
          domains.add(urlObj.hostname)
        } catch {
          // Invalid URL, skip
        }
      })
    }

    // Detect sarcasm patterns
    const foundSarcasm: string[] = []
    for (const tweet of tweets) {
      const lowerText = tweet.text.toLowerCase()
      for (const indicator of sarcasmIndicators) {
        if (lowerText.includes(indicator.toLowerCase())) {
          foundSarcasm.push(indicator)
          break
        }
      }
    }

    return {
      voice: {
        hashtags: topHashtags,
        emojiUsage: topEmojis,
        commonPhrases: this.extractCommonPhrases(tweets)
      },
      communication: {
        threadCount,
        replyCount,
        selfReplyCount
      },
      interests: {
        hashtags: topHashtags,
        mentions: Array.from(mentions).slice(0, 20),
        domains: Array.from(domains)
      },
      values: {
        likedTopics,
        retweetedTopics: Array.from(new Set(retweetedTopics)).slice(0, 20)
      },
      humor: {
        sarcasmIndicators: Array.from(new Set(foundSarcasm)),
        jokePatterns: this.detectJokePatterns(tweets)
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: TwitterFetchOptions = {}): Promise<TwitterAdapterOutput> {
    const content = await this.fetchData(options)

    const tweetCount = content.filter(c =>
      !(c as unknown as TwitterTweet).referenced_tweets?.some(t => t.type === 'retweeted') &&
      !(c as unknown as TwitterTweet).in_reply_to_user_id
    ).length

    const replyCount = content.filter(c =>
      (c as unknown as TwitterTweet).in_reply_to_user_id
    ).length

    const retweetCount = content.filter(c =>
      (c as unknown as TwitterTweet).referenced_tweets?.some(t => t.type === 'retweeted')
    ).length

    const likeCount = 0 // Likes are fetched separately, track if needed

    const personalitySignals = this.extractPersonalitySignals(content)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: content.map(c => (c as unknown as TwitterTweet).text),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['twitter'],
        tweetCount,
        replyCount,
        retweetCount,
        likeCount
      },
      personalitySignals
    }
  }

  /**
   * Get rate limiter stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  private async handleErrorResponse(response: Response): Promise<void> {
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After')
      throw new TwitterRateLimitError(retryAfter ? parseInt(retryAfter) * 1000 : undefined)
    }

    if (response.status === 401 || response.status === 403) {
      throw new TwitterAuthError(`Authentication failed: ${response.statusText}`)
    }

    if (response.status === 404) {
      throw new TwitterFetchError('Resource not found', 404)
    }

    if (response.status >= 500) {
      throw new TwitterFetchError(`Twitter server error: ${response.statusText}`, response.status)
    }

    throw new TwitterFetchError(`Twitter API error: ${response.statusText}`, response.status)
  }

  private extractCommonPhrases(tweets: TwitterTweet[]): string[] {
    const phrases = new Map<string, number>()

    // Simple n-gram extraction (2-3 word phrases)
    for (const tweet of tweets) {
      const words = tweet.text
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2)

      // 2-grams
      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }

      // 3-grams
      for (let i = 0; i < words.length - 2; i++) {
        const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }
    }

    // Return top phrases that appear at least twice
    return Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)
  }

  private detectJokePatterns(tweets: TwitterTweet[]): string[] {
    const patterns: string[] = []

    // Common joke patterns
    const jokePatterns = [
      /knock knock/i,
      /why did.*\?/i,
      /what do.*\?/i,
      /how many.*does it take/i,
      /yo mama/i,
      /^\.\.\..*$/i
    ]

    for (const tweet of tweets) {
      for (const pattern of jokePatterns) {
        if (pattern.test(tweet.text)) {
          patterns.push(tweet.text.substring(0, 50))
          break
        }
      }
    }

    return patterns.slice(0, 5)
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Twitter adapter instance
 */
export function createTwitterAdapter(
  bearerToken: string,
  options?: {
    userId?: string
    username?: string
    tier?: 'free' | 'basic' | 'pro' | 'enterprise'
  }
): TwitterAdapter {
  return new TwitterAdapter(
    {
      bearerToken,
      userId: options?.userId,
      username: options?.username
    },
    options?.tier || 'free'
  )
}

/**
 * Quick fetch of user tweets
 */
export async function fetchUserTweets(
  bearerToken: string,
  options?: TwitterFetchOptions & { tier?: 'free' | 'basic' | 'pro' | 'enterprise' }
): Promise<TwitterAdapterOutput> {
  const adapter = createTwitterAdapter(bearerToken, options)
  return adapter.getStructuredOutput(options)
}
