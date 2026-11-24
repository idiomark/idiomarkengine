/**
 * Bluesky Adapter for Idiomark
 *
 * Fetches user data, posts, likes, and follows from Bluesky using AT Protocol
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export interface BlueskyAuth {
  accessJwt: string
  refreshJwt?: string
  did?: string
  handle?: string
}

export interface BlueskyProfile {
  did: string
  handle: string
  displayName?: string
  description?: string
  avatar?: string
  banner?: string
  followersCount: number
  followsCount: number
  postsCount: number
  indexedAt: string
  createdAt: string
}

export interface BlueskyPost {
  uri: string
  cid: string
  author: BlueskyProfile
  record: {
    text: string
    createdAt: string
    embed?: {
      $type: string
      [key: string]: unknown
    }
    reply?: {
      parent: { uri: string; cid: string }
      root: { uri: string; cid: string }
    }
    facets?: Array<{
      features: Array<{ $type: string; [key: string]: unknown }>
    }>
  }
  replyCount: number
  repostCount: number
  likeCount: number
  embeds: any[]
  labels: any[]
}

export interface BlueskyLike {
  uri: string
  cid: string
  createdAt: string
  actor: BlueskyProfile
}

export interface BlueskyFeed {
  cursor: string
  feed: BlueskyPost[]
}

export interface BlueskyAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class BlueskyAdapter implements PlatformAdapter {
  readonly name = 'bluesky'
  private auth: BlueskyAuth
  private baseURL = 'https://api.bsky.app/xrpc'

  // Rate limiting (Bluesky: varies, typically handled via app passwords)
  private rateLimiter = {
    remaining: 1000,
    reset: Date.now() + 3600000,
    limit: 1000
  }

  // Cached user data
  private userData?: BlueskyProfile

  constructor(auth: BlueskyAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Bluesky and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<BlueskyProfile>('com.atproto.repo.getRecord', {
        collection: 'app.bsky.actor.profile.self',
        repo: this.auth.did || ''
      })

      if (response.ok && response.data) {
        this.userData = response.data
        return true
      }

      // If profile fetch fails, try to get current session
      const sessionResponse = await this.makeRequest<{ did: string; handle: string }>('com.atproto.server.getSession', {})

      if (sessionResponse.ok && sessionResponse.data) {
        this.auth.did = sessionResponse.data.did
        this.auth.handle = sessionResponse.data.handle
        return true
      }

      return false
    } catch (error) {
      console.error('Bluesky authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Bluesky for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    if (!this.auth.did) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.did) {
        throw new Error('Bluesky authentication failed')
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

      // 2. Fetch user's posts (skeets)
      const posts = await this.fetchPosts({ limit, startDate, endDate })
      allContent.push(...posts.map(p => this.postToRawContent(p)))
      sources.push('posts')

      // 3. Fetch likes if requested
      if (includeReplies) {
        const likes = await this.fetchLikes({ limit: Math.floor(limit / 2) })
        allContent.push(...likes.map(l => this.likeToRawContent(l)))
        sources.push('likes')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Bluesky data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Bluesky content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<BlueskyProfile | null> {
    try {
      if (this.auth.handle) {
        const response = await this.makeRequest<BlueskyProfile>('app.bsky.actor.getProfile', {
          actor: this.auth.handle
        })

        if (response.ok && response.data) {
          return response.data
        }
      }

      return null
    } catch {
      return null
    }
  }

  /**
   * Fetch posts (skeets) by user
   */
  async fetchPosts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<BlueskyPost[]> {
    const { limit = 100, startDate, endDate } = options
    const posts: BlueskyPost[] = []

    try {
      const response = await this.makeRequest<BlueskyFeed>('app.bsky.feed.getAuthorFeed', {
        actor: this.auth.did || '',
        limit: limit.toString(),
        filter: 'posts_no_replies'
      })

      if (response.ok && response.data) {
        const feedPosts = response.data.feed || []

        for (const post of feedPosts) {
          // Filter by date range if specified
          if (startDate && post.record.createdAt && new Date(post.record.createdAt) < startDate) continue
          if (endDate && post.record.createdAt && new Date(post.record.createdAt) > endDate) continue
          posts.push(post)
        }
      }
    } catch (error) {
      console.error('Error fetching Bluesky posts:', error)
    }

    return posts.slice(0, limit)
  }

  /**
   * Fetch posts liked by user
   */
  async fetchLikes(options: { limit?: number } = {}): Promise<BlueskyLike[]> {
    const { limit = 50 } = options
    const likes: BlueskyLike[] = []

    try {
      const response = await this.makeRequest<{ uri: string; cursor?: string }>('app.bsky.feed.getActorLikes', {
        actor: this.auth.did || '',
        limit: limit.toString()
      })

      if (response.ok && response.data) {
        // For each liked URI, fetch the post
        // This is simplified - in production you'd need to resolve each URI
        likes.push({
          uri: response.data.uri,
          cid: '',
          createdAt: new Date().toISOString(),
          actor: this.userData || { did: '', handle: '' }
        })
      }
    } catch (error) {
      console.error('Error fetching Bluesky likes:', error)
    }

    return likes.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(profile: BlueskyProfile): RawContent {
    const textParts = [
      profile.displayName || profile.handle,
      profile.description || '',
      `${profile.followersCount} followers`,
      `${profile.followsCount} following`
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${profile.did}`,
      type: 'profile',
      text: textParts,
      created_at: profile.createdAt,
      author: {
        id: profile.did,
        username: profile.handle,
        name: profile.displayName || profile.handle
      },
      metrics: {
        followers: profile.followersCount,
        following: profile.followsCount
      },
      metadata: {
        profile: {
          handle: profile.handle,
          posts_count: profile.postsCount,
          indexed_at: profile.indexedAt
        }
      }
    }
  }

  /**
   * Convert post to raw content
   */
  private postToRawContent(post: BlueskyPost): RawContent {
    return {
      id: `post_${post.cid}`,
      type: 'post',
      text: post.record.text || '',
      created_at: post.record.createdAt,
      author: {
        id: post.author.did,
        username: post.author.handle,
        name: post.author.displayName || post.author.handle
      },
      metrics: {
        likes: post.likeCount,
        replies: post.replyCount,
        shares: post.repostCount
      },
      metadata: {
        post: {
          uri: post.uri,
          cid: post.cid,
          reply_to: post.record.reply?.parent?.uri,
          language: post.record?.langs?.[0]
        }
      }
    }
  }

  /**
   * Convert like to raw content
   */
  private likeToRawContent(like: BlueskyLike): RawContent {
    return {
      id: `like_${like.cid}`,
      type: 'like',
      text: '', // Likes don't have text content, just the URI
      created_at: like.createdAt,
      author: {
        id: like.actor.did,
        username: like.actor.handle,
        name: like.actor.displayName || like.actor.handle
      },
      metadata: {
        like: {
          uri: like.uri,
          liked_at: like.createdAt
        }
      }
    }
  }

  /**
   * Extract raw text content from Bluesky data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<BlueskyAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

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
   * Make an authenticated request to Bluesky API (XRPC)
   */
  private async makeRequest<T>(
    method: string,
    params: Record<string, string | number> = {}
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessJwt}`,
      'Content-Type': 'application/json',
      'User-Agent': 'idiomark-bluesky-adapter/1.0'
    }

    try {
      const url = new URL(`${this.baseURL}/${method}`)
      const body = JSON.stringify(params)

      const response = await fetch(url.toString(), {
        method: 'POST',
        headers,
        body: Object.keys(params).length > 0 ? body : undefined
      })

      if (response.status === 401) {
        throw new Error('Bluesky authentication failed - token may be expired')
      }

      if (response.status === 429) {
        await this.waitForRateLimitReset()
        return this.makeRequest(method, params)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Bluesky API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (this.rateLimiter.remaining <= 10) {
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
      console.log(`Bluesky rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
