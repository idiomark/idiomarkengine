/**
 * LinkedIn Adapter for Idiomark
 *
 * Fetches user profile, posts, comments, and connections from LinkedIn
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export interface LinkedInAuth {
  accessToken: string
  userId?: string
}

export interface LinkedInProfile {
  id: string
  firstName: string
  lastName: string
  headline: string
  location: string
  summary: string
  specialty: string
  positions: LinkedInPosition[]
  pictureUrl: string
  profilePictureUrl: string
  email: string
  connectedAccounts: string[]
  languages: string[]
  skills: string[]
  industry: string
  network: string
}

export interface LinkedInPosition {
  id: string
  title: string
  company: string
  location: LinkedInPosition | { id: string; name: string }
    description: string
  startDate: string
  endDate?: string
}

export interface LinkedInPost {
  id: string
  author: { id: string; firstName: string; lastName: string; headline: string }
  text: string
  publishedAt: string
  likes: number
  comments: number
  shares: number
  media: any[]
  hashtags: string[]
}

export interface LinkedInComment {
  id: string
  author: { id: string; firstName: string; lastName: string; headline: string }
  text: string
  createdAt: string
  likes: number
  replies: number
}

export interface LinkedInAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class LinkedInAdapter implements PlatformAdapter {
  readonly name = 'linkedin'
  private auth: LinkedInAuth
  private baseURL = 'https://api.linkedin.com/v2'

  // Rate limiting (LinkedIn: varies, typically 500-100 requests/day)
  private rateLimiter = {
    remaining: 500,
    reset: Date.now() + 86400000,
    limit: 500
  }

  // Cached user data
  private userData?: LinkedInProfile

  constructor(auth: LinkedInAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with LinkedIn and fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<{ id: string }>(
        `/emailAddress/${this.auth.userId || 'me'}?q=memberships&projection=(profile,profilePicture(`
      )

      if (!response.ok || !response.data) {
        return false
      }

      // Store basic profile info
      this.userData = response.data
      return true
    } catch (error) {
      console.error('LinkedIn authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from LinkedIn for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 50, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.userData) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new Error('LinkedIn authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile
      if (this.userData) {
        allContent.push(this.profileToRawContent(this.userData))
        sources.push('profile')
      }

      // 2. Fetch user's posts
      const posts = await this.fetchPosts({ limit, startDate, endDate })
      allContent.push(...posts.map(p => this.postToRawContent(p)))
      sources.push('posts')

      // 3. Fetch comments if requested
      if (includeReplies) {
        const comments = await this.fetchComments({ limit: Math.floor(limit / 2), startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch LinkedIn data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw LinkedIn content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user's posts
   */
  async fetchPosts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<LinkedInPost[]> {
    const { limit = 50 } = options
    const posts: LinkedInPost[] = []

    // LinkedIn UGC API - fetch posts from user's network
    try {
      const response = await this.makeRequest<{ elements: LinkedInPost[] }>(
        `/ugcPosts?q=owners&count=${limit}&projection=(article,articleState,author)`
      )

      if (response.ok && response.data?.elements) {
        for (const element of response.data.elements) {
          if (element.article) {
            posts.push(element.article)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching LinkedIn posts:', error)
    }

    return posts.slice(0, limit)
  }

  /**
   * Fetch comments on posts
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<LinkedInComment[]> {
    const { limit = 25 } = options
    const comments: LinkedInComment[] = []

    // Comments are part of the UGC API
    try {
      const response = await this.makeRequest<{ elements: LinkedInComment[] }>(
        `/socialActions?q=comments&count=${limit}`
      )

      if (response.ok && response.data?.elements) {
        comments.push(...response.data.elements.slice(0, limit))
      }
    } catch (error) {
      console.error('Error fetching LinkedIn comments:', error)
    }

    return comments.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(profile: LinkedInProfile): RawContent {
    const textParts = [
      `${profile.firstName} ${profile.lastName}`.trim(),
      profile.headline || '',
      profile.summary || '',
      profile.specialty || '',
      profile.industry || '',
      ...profile.skills.slice(0, 10),
      ...profile.positions.map(p => `${p.title} at ${p.company}`),
      profile.location || '',
      profile.connectedAccounts.join(', ')
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${profile.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: profile.id,
        username: `${profile.firstName}${profile.lastName}`.toLowerCase(),
        name: `${profile.firstName} ${profile.lastName}`.trim()
      },
      metadata: {
        profile: {
          headline: profile.headline,
          specialty: profile.specialty,
          industry: profile.industry,
          location: profile.location
        }
      }
    }
  }

  /**
   * Convert post to raw content
   */
  private postToRawContent(post: LinkedInPost): RawContent {
    const text = `${post.text || ''}${post.media?.length ? ' [${post.media.length} attachments]' : ''}`

    return {
      id: `post_${post.id}`,
      type: 'post',
      text,
      created_at: post.publishedAt,
      author: {
        id: post.author.id,
        username: `${post.author.firstName}${post.author.lastName}`.toLowerCase(),
        name: `${post.author.firstName} ${post.author.lastName}`.trim()
      },
      metrics: {
        likes: post.likes,
        replies: post.comments,
        shares: post.shares
      },
      metadata: {
        post: {
          hashtags: post.hashtags,
          media_count: post.media?.length || 0
        }
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: LinkedInComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.text,
      created_at: comment.createdAt,
      author: {
        id: comment.author.id,
        username: `${comment.author.firstName}${comment.author.lastName}`.toLowerCase(),
        name: `${comment.author.firstName} ${comment.author.lastName}`.trim()
      },
      metrics: {
        likes: comment.likes,
        replies: comment.replies
      }
    }
  }

  /**
   * Extract raw text content from LinkedIn data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<LinkedInAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 1000)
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
   * Make an authenticated request to LinkedIn API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessToken}`,
      'X-Restli-Api-Version': '202405',
      'User-Agent': 'idiomark-linkedin-adapter/1.0',
      'LinkedIn-Version': '1.0.0',
      'x-li-format': 'json'
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (response.status === 401) {
        throw new Error('LinkedIn authentication failed - token may be expired')
      }

      if (response.status === 429) {
        await this.handleRateLimit()
        return this.makeRequest(endpoint)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('LinkedIn API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check rate limits and handle wait
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now()
    if (this.rateLimiter.remaining <= 10) {
      const waitTime = Math.max(0, this.rateLimiter.reset - now + 1000)
      if (waitTime > 0) {
        console.log(`LinkedIn rate limit approaching. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }
  }

  /**
   * Handle rate limit with exponential backoff
   */
  private async handleRateLimit(): Promise<void> {
    const waitTime = Math.min(60000, Math.pow(2, Math.floor(Math.random() * 10)) * 1000)
    console.log(`LinkedIn rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s before retry...`)
    await new Promise(resolve => setTimeout(resolve, waitTime))
    this.rateLimiter.reset = Date.now() + 86400000
  }
}
