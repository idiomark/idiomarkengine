/**
 * Mastodon Adapter for Idiomark
 *
 * Fetches user data, toots, replies, boosts, and favorites from Mastodon
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export interface MastodonAuth {
  accessToken: string
  instance?: string
  username?: string
}

export interface MastodonAccount {
  id: string
  username: string
  display_name: string
  note: string
  url: string
  avatar: string
  header: string
  followers_count: number
  following_count: number
  statuses_count: number
  created_at: string
  fields: Array<{ name: string; value: string }>
  source?: {
    privacy: string
    sensitive: boolean
    language: string
    note: string
  }
}

export interface MastodonStatus {
  id: string
  uri: string
  created_at: string
  content: string
  spoiler_text: string
    visibility: string
  sensitive: boolean
  language: string
  muted: boolean
  bookmarked: boolean
  pinned: boolean
  reblog_count: number
  favourites_count: number
  replies_count: number
  account: MastodonAccount
  media_attachments: any[]
  mentions: any[]
  tags: Array<{ name: string; url: string }>
  reblog?: MastodonStatus
  application?: { name: string; website: string }
}

export interface MastodonAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class MastodonAdapter implements PlatformAdapter {
  readonly name = 'mastodon'
  private auth: MastodonAuth
  private instance = 'mastodon.social'

  // Rate limiting (Mastodon: varies by instance, typically 300 req/5min)
  private rateLimiter = {
    remaining: 300,
    reset: Date.now() + 300000,
    limit: 300
  }

  // Cached user data
  private userData?: MastodonAccount

  constructor(auth: MastodonAuth) {
    this.auth = auth
    if (auth.instance) {
      this.instance = auth.instance
    }
  }

  /**
   * Authenticate with Mastodon and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<MastodonAccount>('/api/v1/accounts/verify_credentials')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.username = this.userData.username
      return true
    } catch (error) {
      console.error('Mastodon authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Mastodon for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.auth.username) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.username) {
        throw new Error('Mastodon authentication failed')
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

      // 2. Fetch user's toots
      const toots = await this.fetchToots({ limit, startDate, endDate })
      allContent.push(...toots.map(t => this.tootToRawContent(t)))
      sources.push('toots')

      // 3. Fetch favorites/boosts if requested
      if (includeReplies) {
        const favorites = await this.fetchFavorites({ limit: Math.floor(limit / 2) })
        allContent.push(...favorites.map(f => this.tootToRawContent(f)))
        sources.push('favorites')

        const boosts = await this.fetchBoosted({ limit: Math.floor(limit / 2) })
        allContent.push(...boosts.map(b => this.tootToRawContent(b)))
        sources.push('boosts')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Mastodon data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Mastodon content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<MastodonAccount | null> {
    try {
      const response = await this.makeRequest<MastodonAccount>('/api/v1/accounts/verify_credentials')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch toots posted by user
   */
  async fetchToots(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<MastodonStatus[]> {
    const { limit = 100, startDate, endDate } = options
    const toots: MastodonStatus[] = []

    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        exclude_replies: 'false' // Include replies
      })

      const response = await this.makeRequest<MastodonStatus[]>(
        `/api/v1/accounts/${this.auth.username}/statuses?${params.toString()}`
      )

      if (response.ok && response.data) {
        for (const toot of response.data) {
          // Filter by date range if specified
          if (startDate && new Date(toot.created_at) < startDate) continue
          if (endDate && new Date(toot.created_at) > endDate) continue
          toots.push(toot)
        }
      }
    } catch (error) {
      console.error('Error fetching Mastodon toots:', error)
    }

    return toots.slice(0, limit)
  }

  /**
   * Fetch toots favorited by user
   */
  async fetchFavorites(options: { limit?: number } = {}): Promise<MastodonStatus[]> {
    const { limit = 50 } = options
    const favorites: MastodonStatus[] = []

    try {
      const response = await this.makeRequest<MastodonStatus[]>(
        `/api/v1/favourites?limit=${limit}`
      )

      if (response.ok && response.data) {
        favorites.push(...response.data)
      }
    } catch (error) {
      console.error('Error fetching Mastodon favorites:', error)
    }

    return favorites.slice(0, limit)
  }

  /**
   * Fetch toots boosted by user
   */
  async fetchBoosted(options: { limit?: number } = {}): Promise<MastodonStatus[]> {
    const { limit = 50 } = options
    const boosted: MastodonStatus[] = []

    try {
      const response = await this.makeRequest<MastodonStatus[]>(
        `/api/v1/accounts/${this.auth.username}/statuses?limit=${limit}&exclude_reblogs=false`
      )

      if (response.ok && response.data) {
        // Filter for boosts only
        for (const toot of response.data) {
          if (toot.reblog) {
            boosted.push(toot.reblog)
          }
          if (boosted.length >= limit) break
        }
      }
    } catch (error) {
      console.error('Error fetching Mastodon boosts:', error)
    }

    return boosted.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: MastodonAccount): RawContent {
    const textParts = [
      user.display_name || user.username,
      user.note || '',
      user.source?.note || '',
      ...user.fields.map(f => `${f.name}: ${f.value}`)
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: user.created_at,
      author: {
        id: user.id,
        username: user.username,
        name: user.display_name || user.username
      },
      metrics: {
        followers: user.followers_count,
        following: user.following_count
      },
      metadata: {
        profile: {
          statuses_count: user.statuses_count,
          fields: user.fields,
          language: user.source?.language
        }
      }
    }
  }

  /**
   * Convert toot to raw content
   */
  private tootToRawContent(toot: MastodonStatus): RawContent {
    return {
      id: `toot_${toot.id}`,
      type: 'toot',
      text: toot.content,
      created_at: toot.created_at,
      author: {
        id: toot.account.id,
        username: toot.account.username,
        name: toot.account.display_name || toot.account.username
      },
      metrics: {
        likes: toot.favourites_count,
        replies: toot.replies_count,
        shares: toot.reblog_count
      },
      metadata: {
        toot: {
          url: toot.url,
          uri: toot.uri,
          visibility: toot.visibility,
          sensitive: toot.sensitive,
          language: toot.language,
          tags: toot.tags.map(t => t.name),
          spoiler_text: toot.spoiler_text,
          application: toot.application?.name
        }
      }
    }
  }

  /**
   * Extract raw text content from Mastodon data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<MastodonAdapterOutput> {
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
   * Make an authenticated request to Mastodon API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessToken}`,
      'User-Agent': 'idiomark-mastodon-adapter/1.0',
      'Accept': 'application/json'
    }

    try {
      const response = await fetch(`https://${this.instance}${endpoint}`, { headers })

      // Update rate limit from headers
      const remaining = response.headers.get('x-ratelimit-remaining')
      const reset = response.headers.get('x-ratelimit-reset')

      if (remaining !== null) {
        this.rateLimiter.remaining = parseInt(remaining, 10)
      }
      if (reset !== null) {
        this.rateLimiter.reset = parseInt(reset, 10) * 1000
      }

      if (response.status === 401) {
        throw new Error('Mastodon authentication failed - token may be expired')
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
      console.error('Mastodon API request error:', error)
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
      console.log(`Mastodon rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
