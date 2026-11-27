/**
 * Reddit Adapter for Idiomark
 *
 * Fetches user data, posts, comments, upvotes, and subreddit activity from Reddit
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  RedditUser,
  RedditPost,
  RedditComment,
  RedditSubreddit,
  RedditListing,
  RedditThing,
  RedditThingData,
  RedditResponse,
  RedditRateLimit,
  RedditError
} from './types'

import type {
  RedditUser,
  RedditPost,
  RedditComment,
  RedditSubreddit
} from './types'

export interface RedditAuth {
  accessToken: string
  username?: string
  refreshToken?: string
}

export interface RedditAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class RedditAdapter implements PlatformAdapter {
  readonly name = 'reddit'
  private auth: RedditAuth
  private baseURL = 'https://oauth.reddit.com'
  private webURL = 'https://www.reddit.com'

  // Rate limiting (Reddit: 60 requests per minute)
  private rateLimiter = {
    remaining: 60,
    reset: Date.now() + 60000,
    limit: 60
  }

  // Cached user data
  private userData?: RedditUser

  constructor(auth: RedditAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Reddit and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<RedditUser>('/api/v1/me')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.username = this.userData.name
      return true
    } catch (error) {
      console.error('Reddit authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Reddit for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated and have username
    if (!this.auth.username) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.username) {
        throw new Error('Reddit authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Fetch user's posts
      const posts = await this.fetchPosts({ limit, startDate, endDate })
      allContent.push(...posts.map(p => this.postToRawContent(p)))
      sources.push('posts')

      // 3. Fetch user's comments
      if (includeReplies) {
        const comments = await this.fetchComments({ limit, startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // 4. Fetch subreddit activity (subreddits user is active in)
      const subreddits = await this.fetchSubredditActivity({ limit })
      allContent.push(...subreddits.map(s => this.subredditToRawContent(s)))
      sources.push('subreddits')

      // 5. Fetch upvoted content (shows preferences)
      const upvoted = await this.fetchUpvoted({ limit: Math.floor(limit / 2) })
      allContent.push(...upvoted.map(u => this.postToRawContent(u)))
      sources.push('upvoted')

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Reddit data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Reddit content into the core pipeline's NormalizedContent
   * shape. This is the seam between platform fetching and the extraction
   * engine: `IdiomarkExtractor.extractFromContent()` consumes exactly this.
   */
  normalize(raw: RawContent): NormalizedContent {
    // Reddit comments are comments; posts, profiles and subreddit metadata
    // are authored posts.
    const type: NormalizedContent['type'] =
      raw.type === 'comment' ? 'comment' : 'post'

    return {
      id: raw.id,
      platform: this.name,
      type,
      text: raw.text,
      timestamp: raw.created_at,
      author: raw.author,
      metrics: raw.metrics,
      metadata: raw.metadata,
      raw
    }
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<RedditUser | null> {
    try {
      const response = await this.makeRequest<RedditUser>('/api/v1/me')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch posts made by user
   */
  async fetchPosts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<RedditPost[]> {
    const { limit = 100, startDate, endDate } = options
    const posts: RedditPost[] = []

    try {
      // Use the user submitted endpoint
      const params = new URLSearchParams({
        limit: limit.toString(),
        raw_json: '1',
        sort: 'new'
      })

      if (startDate) {
        params.set('where', 'links')
        params.set('show', 'all')
      }

      const response = await this.makeRequest<{ data: { children: Array<{ data: RedditPost }> } }>(
        `/user/${this.auth.username}/submitted?${params.toString()}`
      )

      if (response.ok && response.data) {
        const children = response.data.data?.children || []
        for (const child of children) {
          const post = child.data
          // Filter by date range if specified
          if (startDate && post.created_utc < startDate.getTime() / 1000) continue
          if (endDate && post.created_utc > endDate.getTime() / 1000) continue
          posts.push(post)
        }
      }
    } catch (error) {
      console.error('Error fetching Reddit posts:', error)
    }

    return posts.slice(0, limit)
  }

  /**
   * Fetch comments made by user
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<RedditComment[]> {
    const { limit = 100, startDate, endDate } = options
    const comments: RedditComment[] = []

    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        raw_json: '1',
        sort: 'new'
      })

      const response = await this.makeRequest<{ data: { children: Array<{ data: RedditComment }> } }>(
        `/user/${this.auth.username}/comments?${params.toString()}`
      )

      if (response.ok && response.data) {
        const children = response.data.data?.children || []
        for (const child of children) {
          const comment = child.data
          // Filter by date range if specified
          if (startDate && comment.created_utc < startDate.getTime() / 1000) continue
          if (endDate && comment.created_utc > endDate.getTime() / 1000) continue
          comments.push(comment)
        }
      }
    } catch (error) {
      console.error('Error fetching Reddit comments:', error)
    }

    return comments.slice(0, limit)
  }

  /**
   * Fetch subreddits where user is active
   */
  async fetchSubredditActivity(options: { limit?: number } = {}): Promise<RedditSubreddit[]> {
    const { limit = 20 } = options
    const subreddits: RedditSubreddit[] = []

    try {
      // Get user's subscribed subreddits
      const response = await this.makeRequest<{ data: { children: Array<{ data: RedditSubreddit }> } }>(
        `/subreddits/mine/subscriber?limit=${limit}&raw_json=1`
      )

      if (response.ok && response.data) {
        const children = response.data.data?.children || []
        for (const child of children) {
          subreddits.push(child.data)
        }
      }
    } catch (error) {
      console.error('Error fetching Reddit subreddits:', error)
    }

    return subreddits.slice(0, limit)
  }

  /**
   * Fetch content upvoted by user (shows interests)
   */
  async fetchUpvoted(options: { limit?: number } = {}): Promise<RedditPost[]> {
    const { limit = 50 } = options
    const upvoted: RedditPost[] = []

    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        raw_json: '1'
      })

      const response = await this.makeRequest<{ data: { children: Array<{ data: RedditPost }> } }>(
        `/user/${this.auth.username}/upvoted?${params.toString()}`
      )

      if (response.ok && response.data) {
        const children = response.data.data?.children || []
        for (const child of children) {
          upvoted.push(child.data)
        }
      }
    } catch (error) {
      console.error('Error fetching upvoted content:', error)
    }

    return upvoted.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: RedditUser): RawContent {
    const textParts = [
      user.name,
      `Link Karma: ${user.link_karma}`,
      `Comment Karma: ${user.comment_karma}`
    ].filter(Boolean).join('\n')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date(user.created_utc * 1000).toISOString(),
      author: {
        id: user.id,
        username: user.name,
        name: user.name
      },
      metadata: {
        profile: {
          link_karma: user.link_karma,
          comment_karma: user.comment_karma,
          total_karma: user.total_karma,
          has_verified_email: user.has_verified_email,
          is_gold: user.is_gold,
          is_mod: user.is_mod,
          coins: user.coins
        }
      }
    }
  }

  /**
   * Convert post to raw content
   */
  private postToRawContent(post: RedditPost): RawContent {
    const text = `${post.title}\n\n${post.selftext || post.url || ''}`

    return {
      id: `post_${post.id}`,
      type: 'post',
      text,
      created_at: new Date(post.created_utc * 1000).toISOString(),
      author: {
        id: post.author,
        username: post.author,
        name: post.author
      },
      metrics: {
        likes: post.ups,
        dislikes: post.downs,
        replies: post.num_comments,
        score: post.score
      },
      metadata: {
        subreddit: post.subreddit,
        permalink: `https://reddit.com${post.permalink}`,
        url: post.url,
        upvote_ratio: post.upvote_ratio,
        stickied: post.stickied,
        gilded: post.gilded,
        over_18: post.over_18,
        spoiler: post.spoiler
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: RedditComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.body,
      created_at: new Date(comment.created_utc * 1000).toISOString(),
      author: {
        id: comment.author,
        username: comment.author,
        name: comment.author
      },
      metrics: {
        likes: comment.ups,
        dislikes: comment.downs,
        score: comment.score
      },
      metadata: {
        subreddit: comment.subreddit,
        depth: comment.depth,
        is_submitter: comment.is_submitter,
        distinguished: comment.distinguished,
        edited: typeof comment.edited === 'number' ? new Date(comment.edited * 1000).toISOString() : null
      }
    }
  }

  /**
   * Convert subreddit to raw content
   */
  private subredditToRawContent(subreddit: RedditSubreddit): RawContent {
    return {
      id: `subreddit_${subreddit.id}`,
      type: 'subreddit',
      text: `${subreddit.title}\n\n${subreddit.description || subreddit.public_description || ''}`,
      created_at: new Date(subreddit.created_utc * 1000).toISOString(),
      author: {
        id: 'subreddit',
        username: subreddit.display_name,
        name: subreddit.title
      },
      metrics: {
        subscribers: subreddit.subscribers
      },
      metadata: {
        subreddit: subreddit.display_name,
        over18: subreddit.over18,
        user_is_subscriber: subreddit.user_is_subscriber
      }
    }
  }

  /**
   * Extract raw text content from Reddit data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<RedditAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    // Extract unique sources from content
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
      }
    }
  }

  /**
   * Make an authenticated request to Reddit API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessToken}`,
      'User-Agent': 'idiomark-reddit-adapter/1.0',
      'Accept': 'application/json'
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      // Update rate limit from headers
      const remaining = response.headers.get('x-ratelimit-remaining')
      const used = response.headers.get('x-ratelimit-used')
      const reset = response.headers.get('x-ratelimit-reset')

      if (remaining !== null) {
        this.rateLimiter.remaining = parseInt(remaining, 10)
      }
      if (reset !== null) {
        this.rateLimiter.reset = parseInt(reset, 10) * 1000
      }

      if (response.status === 401) {
        throw new Error('Reddit authentication failed - token may be expired')
      }

      if (response.status === 429) {
        await this.waitForRateLimitReset()
        return this.makeRequest(endpoint)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Reddit API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (this.rateLimiter.remaining <= 2) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const waitTime = Math.max(0, this.rateLimiter.reset - now + 1000)

    if (waitTime > 0) {
      console.log(`Reddit rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
