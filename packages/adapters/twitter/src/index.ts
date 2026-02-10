/**
 * Twitter/X Adapter for PCP
 *
 * Fetches tweets and replies from Twitter API v2
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@pcp/core'

export interface TwitterAuth {
  bearerToken: string
  userId?: string
  username?: string
}

interface TwitterTweet {
  id: string
  text: string
  created_at: string
  author_id: string
  public_metrics?: {
    like_count: number
    retweet_count: number
    reply_count: number
    quote_count: number
  }
  in_reply_to_user_id?: string
  referenced_tweets?: Array<{
    type: string
    id: string
  }>
  entities?: {
    hashtags?: Array<{ tag: string }>
    mentions?: Array<{ username: string }>
    urls?: Array<{ expanded_url: string }>
  }
  lang?: string
}

interface TwitterUser {
  id: string
  username: string
  name: string
  verified?: boolean
  public_metrics?: {
    followers_count: number
    following_count: number
    tweet_count: number
  }
}

interface TwitterAPIResponse {
  data?: TwitterTweet[]
  includes?: {
    users?: TwitterUser[]
  }
  meta?: {
    next_token?: string
    result_count: number
  }
  errors?: Array<{ message: string }>
}

export class TwitterAdapter implements PlatformAdapter {
  readonly name = 'twitter'
  private auth: TwitterAuth
  private baseURL = 'https://api.twitter.com/2'

  // Rate limiting: 300 requests per 3 hours for user lookup
  private rateLimiter = {
    requests: 0,
    maxRequests: 300,
    windowStart: Date.now(),
    windowDuration: 3 * 60 * 60 * 1000 // 3 hours
  }

  constructor(auth: TwitterAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${this.auth.bearerToken}`
        }
      })

      if (!response.ok) {
        return false
      }

      const data = await response.json() as { data: TwitterUser }
      this.auth.userId = data.data.id
      this.auth.username = data.data.username
      return true
    } catch {
      return false
    }
  }

  async fetchData(options: FetchOptions): Promise<RawContent[]> {
    await this.checkRateLimit()

    const { limit = 100, startDate, endDate } = options

    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new Error('Twitter authentication failed')
      }
    }

    const tweets: TwitterTweet[] = []
    let nextToken: string | undefined
    let params = new URLSearchParams({
      'max_results': Math.min(limit, 100).toString(),
      'tweet.fields': 'created_at,public_metrics,referenced_tweets,entities,lang,in_reply_to_user_id,author_id',
      'expansions': 'author_id',
      'user.fields': 'username,name,verified,public_metrics'
    })

    // Filter by date if provided
    if (startDate) {
      params.append('start_time', startDate.toISOString())
    }
    if (endDate) {
      params.append('end_time', endDate.toISOString())
    }

    // Exclude retweets
    params.append('exclude', 'retweets,replies')

    try {
      while (tweets.length < limit) {
        const response = await fetch(
          `${this.baseURL}/users/${this.auth.userId}/tweets?${params.toString()}`,
          {
            headers: {
              'Authorization': `Bearer ${this.auth.bearerToken}`
            }
          }
        )

        if (!response.ok) {
          if (response.status === 429) {
            const retryAfter = response.headers.get('Retry-After')
            const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : 60000
            await new Promise(resolve => setTimeout(resolve, waitTime))
            continue
          }
          throw new Error(`Twitter API error: ${response.statusText}`)
        }

        const data = await response.json() as TwitterAPIResponse

        if (data.errors && data.errors.length > 0) {
          throw new Error(`Twitter API error: ${data.errors[0].message}`)
        }

        if (data.data) {
          tweets.push(...data.data)
        }

        nextToken = data.meta?.next_token

        if (!nextToken || tweets.length >= limit) {
          break
        }

        params = new URLSearchParams(params.toString())
        params.set('pagination_token', nextToken)
      }
    } catch (error) {
      throw new Error(`Failed to fetch tweets: ${(error as Error).message}`)
    }

    // Fetch replies if requested
    let replies: TwitterTweet[] = []
    if (options.includeReplies && tweets.length > 0) {
      for (const tweet of tweets.slice(0, 10)) {
        const tweetReplies = await this.fetchReplies(tweet.id)
        replies.push(...tweetReplies)
      }
    }

    return [...tweets, ...replies] as unknown as RawContent[]
  }

  normalize(raw: RawContent): NormalizedContent {
    const tweet = raw as unknown as TwitterTweet

    // Extract hashtags, mentions, URLs from entities
    const hashtags = tweet.entities?.hashtags?.map(h => h.tag) || []
    const mentions = tweet.entities?.mentions?.map(m => m.username) || []
    const urls = tweet.entities?.urls?.map(u => u.expanded_url) || []

    return {
      id: tweet.id,
      platform: this.name,
      type: tweet.in_reply_to_user_id ? 'reply' : 'post',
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
        is_quote: tweet.referenced_tweets?.some(t => t.type === 'quoted') || false
      },
      raw: tweet
    }
  }

  private async fetchReplies(tweetId: string): Promise<TwitterTweet[]> {
    await this.checkRateLimit()

    try {
      const response = await fetch(
        `${this.baseURL}/tweets/search/recent?query=conversation_id:${tweetId}&max_results=100&tweet.fields=created_at,public_metrics,entities,lang,in_reply_to_user_id,author_id`,
        {
          headers: {
            'Authorization': `Bearer ${this.auth.bearerToken}`
          }
        }
      )

      if (!response.ok) {
        return []
      }

      const data = await response.json() as TwitterAPIResponse
      return data.data || []
    } catch {
      return []
    }
  }

  private async checkRateLimit(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.rateLimiter.windowStart

    if (windowElapsed > this.rateLimiter.windowDuration) {
      this.rateLimiter.requests = 0
      this.rateLimiter.windowStart = now
    }

    if (this.rateLimiter.requests >= this.rateLimiter.maxRequests) {
      const waitTime = this.rateLimiter.windowDuration - windowElapsed
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.rateLimiter.requests = 0
      this.rateLimiter.windowStart = Date.now()
    }

    this.rateLimiter.requests++
  }
}
