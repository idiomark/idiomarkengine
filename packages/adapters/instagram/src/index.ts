/**
 * Instagram Adapter for Idiomark
 *
 * Fetches user data from Instagram including posts, stories, comments, and reels
 * using the Instagram Graph API for personality analysis via the Idiomark protocol.
 *
 * API Documentation: https://developers.facebook.com/docs/instagram-api/
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  InstagramAuth,
  InstagramUser,
  InstagramMedia,
  InstagramComment,
  InstagramStory,
  InstagramReel,
  InstagramHashtag,
  InstagramAPIResponse,
  InstagramMediaResponse,
  InstagramCommentResponse,
  InstagramAdapterOutput,
  InstagramFetchOptions,
  InstagramBusinessDiscovery,
  InstagramRateLimitInfo,
  InstagramChildMedia
} from './types'

/**
 * Instagram Adapter Class
 *
 * Implements the PlatformAdapter interface for Instagram.
 * Supports fetching posts, stories, comments, and reels content.
 */
export class InstagramAdapter implements PlatformAdapter {
  readonly name = 'instagram'

  // Instagram Graph API base URL
  private readonly baseURL = 'https://graph.instagram.com'

  // Facebook Graph API URL (for some endpoints)
  private readonly fbBaseURL = 'https://graph.facebook.com/v18.0'

  private auth: InstagramAuth

  // Rate limiting for Instagram: 200 requests per hour per user access token
  // Business Discovery has similar limits
  private rateLimiter: InstagramRateLimitInfo = {
    hourlyLimit: 200,
    callsRemaining: 200,
    resetTime: this.getNextHourReset()
  }

  // API version
  private readonly apiVersion = 'v18.0'

  // Cached user data
  private userData?: InstagramUser

  // Request tracking for rate limiting
  private requestCount = 0
  private requestStartTime = Date.now()

  constructor(auth: InstagramAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Instagram Graph API
   * Validates the access token and fetches basic user info
   */
  async authenticate(): Promise<boolean> {
    try {
      // Debug token to validate access
      const response = await this.makeRequest<{ id: string; username: string }>(
        `/me`,
        {
          fields: 'id,username'
        }
      )

      if (!response.ok || !response.data) {
        console.error('Instagram authentication failed:', response.error)
        return false
      }

      // Store user ID from auth or response
      this.auth.userId = response.data.id

      // Fetch full user profile
      await this.fetchUserProfile()

      return true
    } catch (error) {
      console.error('Instagram authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Instagram for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const igOptions = options as InstagramFetchOptions
    const {
      limit = 50,
      startDate,
      endDate,
      includeReplies = true,
      includeStories = true,
      includeReels = true,
      includeComments = true
    } = igOptions

    // Ensure we're authenticated
    if (!this.userData) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new Error('Instagram authentication failed')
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

      // 2. Fetch user's media (posts and reels)
      const media = await this.fetchPosts({ limit, startDate, endDate })
      allContent.push(...media.map(m => this.mediaToRawContent(m)))
      sources.push('posts')

      // Count reels separately
      const reels = media.filter(m => m.media_type === 'VIDEO')
      if (reels.length > 0) {
        sources.push('reels')
      }

      // 3. Fetch stories if requested
      if (includeStories) {
        const stories = await this.fetchStories({ limit, startDate, endDate })
        allContent.push(...stories.map(s => this.storyToRawContent(s)))
        sources.push('stories')
      }

      // 4. Fetch comments if requested
      if (includeComments) {
        const comments = await this.fetchComments({ limit: Math.floor(limit / 2), startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new Error(`Failed to fetch Instagram data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Instagram content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    const normalized = raw as unknown as NormalizedContent
    normalized.platform = this.name
    return normalized
  }

  /**
   * Fetch user's posts (media)
   * Instagram uses a single endpoint for all media types (IMAGE, VIDEO, CAROUSEL_ALBUM)
   */
  async fetchPosts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<InstagramMedia[]> {
    const { limit = 50 } = options
    const media: InstagramMedia[] = []

    try {
      // Fetch media with all relevant fields
      const fields = [
        'id',
        'ig_id',
        'caption',
        'media_type',
        'media_url',
        'permalink',
        'thumbnail_url',
        'timestamp',
        'username',
        'like_count',
        'comments_count',
        'children{media_type,media_url,thumbnail_url,timestamp}',
        'comments{text,timestamp,like_count,username,replies{text,timestamp,like_count,username}}',
        'hashtags{name}'
      ].join(',')

      const response = await this.makeRequest<InstagramMediaResponse>(
        `/me/media`,
        {
          fields,
          limit: limit.toString()
        }
      )

      if (response.ok && response.data?.data) {
        // Process children for carousel albums
        for (const item of response.data.data) {
          if (item.children && Array.isArray(item.children)) {
            // Ensure children are properly typed
            item.children = item.children as unknown as InstagramMedia[]
          }
          media.push(item)
        }
      }
    } catch (error) {
      console.error('Error fetching Instagram posts:', error)
    }

    return media.slice(0, limit)
  }

  /**
   * Fetch user's stories
   * Stories are ephemeral content that expires after 24 hours
   */
  async fetchStories(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<InstagramStory[]> {
    const { limit = 25 } = options
    const stories: InstagramStory[] = []

    try {
      // First get all containers (stories)
      const containersResponse = await this.makeRequest<{ data?: { id: string; status: string }[] }>(
        `/me/stories`,
        {
          fields: 'id,status'
        }
      )

      if (!containersResponse.ok || !containersResponse.data?.data) {
        return stories
      }

      // Fetch each story with full details
      const storyIds = containersResponse.data.data.map(s => s.id).slice(0, limit)

      for (const storyId of storyIds) {
        try {
          const storyResponse = await this.makeRequest<{ data: InstagramStory }>(
            `/${storyId}`,
            {
              fields: 'id,caption,media_type,media_url,thumbnail_url,timestamp,username,expiration_timestamp'
            }
          )

          if (storyResponse.ok && storyResponse.data) {
            const storyData = storyResponse.data as unknown as InstagramStory
            stories.push(storyData)
          }
        } catch (error) {
          console.error(`Error fetching Instagram story ${storyId}:`, error)
        }
      }
    } catch (error) {
      console.error('Error fetching Instagram stories:', error)
    }

    return stories.slice(0, limit)
  }

  /**
   * Fetch comments on media
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<InstagramComment[]> {
    const { limit = 50 } = options
    const comments: InstagramComment[] = []

    try {
      // First get user's media to have IDs to fetch comments from
      const media = await this.fetchPosts({ limit: 10 })

      for (const mediaItem of media) {
        if (comments.length >= limit) break

        try {
          const response = await this.makeRequest<InstagramCommentResponse>(
            `/${mediaItem.id}/comments`,
            {
              fields: 'id,text,timestamp,like_count,username,replies,hidden',
              limit: Math.min(10, limit - comments.length).toString()
            }
          )

          if (response.ok && response.data?.data) {
            // Recursively fetch replies
            for (const comment of response.data.data) {
              comments.push(comment)

              // Fetch replies for this comment if available
              if (comment.id) {
                try {
                  const repliesResponse = await this.makeRequest<InstagramCommentResponse>(
                    `/${comment.id}/replies`,
                    {
                      fields: 'id,text,timestamp,like_count,username,hidden',
                      limit: '5'
                    }
                  )

                  if (repliesResponse.ok && repliesResponse.data?.data) {
                    comment.replies = repliesResponse.data.data
                    comments.push(...repliesResponse.data.data)
                  }
                } catch (error) {
                  console.error(`Error fetching replies for comment ${comment.id}:`, error)
                }
              }
            }
          }
        } catch (error) {
          console.error(`Error fetching comments for media ${mediaItem.id}:`, error)
        }
      }
    } catch (error) {
      console.error('Error fetching Instagram comments:', error)
    }

    return comments.slice(0, limit)
  }

  /**
   * Fetch reels separately (filter video content)
   */
  async fetchReels(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<InstagramMedia[]> {
    const { limit = 25 } = options

    try {
      // Fetch all media and filter for reels (videos)
      const allMedia = await this.fetchPosts({ limit: limit * 2 })

      // Filter for video content (reels)
      return allMedia
        .filter(m => m.media_type === 'VIDEO')
        .slice(0, limit) as InstagramMedia[]
    } catch (error) {
      console.error('Error fetching Instagram reels:', error)
      return []
    }
  }

  /**
   * Fetch hashtags used in media
   */
  async fetchHashtags(limit = 50): Promise<InstagramHashtag[]> {
    const hashtags: InstagramHashtag[] = []

    try {
      const media = await this.fetchPosts({ limit: limit * 2 })

      for (const item of media) {
        if (item.hashtags && Array.isArray(item.hashtags)) {
          hashtags.push(...item.hashtags)
        }

        if (hashtags.length >= limit) break
      }
    } catch (error) {
      console.error('Error fetching Instagram hashtags:', error)
    }

    return hashtags.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(profile: InstagramUser): RawContent {
    const textParts = [
      profile.username,
      profile.name || '',
      profile.biography || '',
      profile.website_url || '',
      `Followers: ${profile.followers_count}`,
      `Following: ${profile.follows_count}`,
      `Posts: ${profile.media_count}`
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${profile.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: profile.id,
        username: profile.username,
        name: profile.name || profile.username
      },
      metadata: {
        profile: {
          account_type: profile.account_type,
          biography: profile.biography,
          website_url: profile.website_url,
          followers_count: profile.followers_count,
          follows_count: profile.follows_count,
          media_count: profile.media_count
        }
      }
    }
  }

  /**
   * Convert media to raw content
   */
  private mediaToRawContent(media: InstagramMedia): RawContent {
    let text = media.caption || ''

    // Add hashtags from the caption if not in the hashtags array
    if (media.caption && (!media.hashtags || media.hashtags.length === 0)) {
      const hashtags = media.caption.match(/#[\w]+/g) || []
      if (hashtags.length > 0) {
        text += '\n\nHashtags: ' + hashtags.join(', ')
      }
    }

    // Add media type info
    const mediaInfo = [`[${media.media_type}`]

    if (media.media_type === 'CAROUSEL_ALBUM' && media.children) {
      mediaInfo.push(` with ${media.children.length} items`)

      // Add info about children media types
      const imageCount = media.children.filter(c => c.media_type === 'IMAGE').length
      const videoCount = media.children.filter(c => c.media_type === 'VIDEO').length
      if (imageCount > 0 || videoCount > 0) {
        mediaInfo.push(` (${imageCount} images, ${videoCount} videos)`)
      }
    }

    mediaInfo.push(']')
    text += ' ' + mediaInfo.join('')

    // Add hashtags from metadata if available
    if (media.hashtags && media.hashtags.length > 0) {
      const hashtagNames = media.hashtags.map(h => `#${h.name}`)
      text += '\n\nHashtags: ' + hashtagNames.join(', ')
    }

    const hashtags = media.hashtags ? media.hashtags.map(h => h.name) : []

    return {
      id: `media_${media.id}`,
      type: 'post',
      text,
      created_at: media.timestamp,
      author: {
        id: this.auth.userId || media.username,
        username: media.username,
        name: media.username // Instagram users don't always have display names
      },
      metrics: {
        likes: media.like_count,
        replies: media.comments_count,
        shares: 0 // Instagram API doesn't provide share counts
      },
      metadata: {
        media: {
          media_type: media.media_type,
          permalink: media.permalink,
          media_url: media.media_url,
          thumbnail_url: media.thumbnail_url,
          children_count: media.children ? media.children.length : 0,
          hashtags: hashtags
        }
      }
    }
  }

  /**
   * Convert story to raw content
   */
  private storyToRawContent(story: InstagramStory): RawContent {
    let text = story.caption || '[Instagram Story]'

    // Add media type info
    text += ` [${story.media_type}]`

    // Add mentions if available
    if (story.mentions && story.mentions.length > 0) {
      const mentionNames = story.mentions.map(m => `@${m.username}`)
      text += '\n\nMentions: ' + mentionNames.join(', ')
    }

    // Add hashtags if available
    if (story.hashtags && story.hashtags.length > 0) {
      const hashtagNames = story.hashtags.map(h => `#${h.name}`)
      text += '\n\nHashtags: ' + hashtagNames.join(', ')
    }

    return {
      id: `story_${story.id}`,
      type: 'post',
      text,
      created_at: story.timestamp,
      author: {
        id: this.auth.userId || story.username,
        username: story.username,
        name: story.username
      },
      metrics: {
        likes: story.like_count || 0,
        replies: story.comments_count || 0
      },
      metadata: {
        story: {
          media_type: story.media_type,
          expiration_timestamp: story.expiration_timestamp,
          media_url: story.media_url,
          thumbnail_url: story.thumbnail_url
        }
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: InstagramComment): RawContent {
    let text = comment.text

    // Add reply count if there are replies
    if (comment.replies && comment.replies.length > 0) {
      text += `\n\n[${comment.replies.length} replies]`
    }

    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text,
      created_at: comment.timestamp,
      author: {
        id: comment.user?.id || 'unknown',
        username: comment.username || comment.user?.username || 'unknown',
        name: comment.username || comment.user?.username || 'Unknown'
      },
      metrics: {
        likes: comment.like_count,
        replies: comment.replies ? comment.replies.length : 0
      },
      metadata: {
        comment: {
          hidden: comment.hidden || false,
          parent_id: comment.parent?.id
        }
      }
    }
  }

  /**
   * Extract raw text content from Instagram data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<InstagramAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    const sources = Array.from(new Set(content.map(item => item.type)))

    // Count different types of content
    const mediaCount = content.filter(i => i.type === 'post').length
    const commentCount = content.filter(i => i.type === 'comment').length
    const storyCount = content.filter(i => i.metadata?.story).length
    const reelCount = content.filter(i => i.metadata?.media?.media_type === 'VIDEO').length

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources,
        mediaCount,
        commentCount,
        storyCount,
        reelCount
      }
    }
  }

  /**
   * Fetch user profile data
   */
  private async fetchUserProfile(): Promise<void> {
    try {
      const fields = [
        'id',
        'username',
        'account_type',
        'biography',
        'website_url',
        'profile_picture_url',
        'follows_count',
        'followers_count',
        'media_count',
        'name'
      ].join(',')

      const response = await this.makeRequest<InstagramUser>(
        `/me`,
        { fields }
      )

      if (response.ok && response.data) {
        this.userData = response.data
      }
    } catch (error) {
      console.error('Error fetching Instagram user profile:', error)
    }
  }

  /**
   * Get next hour reset time for rate limiting
   */
  private getNextHourReset(): number {
    const now = new Date()
    const nextHour = new Date(now)
    nextHour.setHours(now.getHours() + 1, 0, 0, 0)
    return nextHour.getTime()
  }

  /**
   * Make an authenticated request to Instagram Graph API
   */
  private async makeRequest<T>(
    endpoint: string,
    params?: Record<string, string>
  ): Promise<{ ok: boolean; data?: T; status: number; error?: string }> {
    await this.checkRateLimit()

    const url = new URL(`${this.baseURL}${endpoint}`)
    url.searchParams.append('access_token', this.auth.accessToken)

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value)
      })
    }

    const headers: Record<string, string> = {
      'User-Agent': 'idiomark-instagram-adapter/1.0'
    }

    try {
      const response = await fetch(url.toString(), { headers })

      // Update rate limit info from response headers
      this.updateRateLimitFromHeaders(response.headers)

      // Handle authentication errors
      if (response.status === 401) {
        const errorData = await response.json() as { error?: { message: string } }
        throw new Error(errorData.error?.message || 'Instagram authentication failed - token may be expired')
      }

      // Handle rate limiting
      if (response.status === 429) {
        await this.handleRateLimit()
        return this.makeRequest(endpoint, params)
      }

      if (!response.ok) {
        const errorData = await response.json() as { error?: { message: string; type: string } }
        return {
          ok: false,
          status: response.status,
          error: errorData.error?.message || 'Unknown error'
        }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Instagram API request error:', error)
      return { ok: false, status: 0, error: (error as Error).message }
    }
  }

  /**
   * Update rate limit info from response headers
   */
  private updateRateLimitFromHeaders(headers: Headers): void {
    const rateLimitRemaining = headers.get('x-ratelimit-remaining')
    const rateLimitReset = headers.get('x-ratelimit-reset')

    if (rateLimitRemaining !== null) {
      this.rateLimiter.callsRemaining = parseInt(rateLimitRemaining, 10)
    }

    if (rateLimitReset !== null) {
      this.rateLimiter.resetTime = parseInt(rateLimitReset, 10) * 1000
    }

    // Track request count
    this.requestCount++

    // Reset count if we're in a new hour
    const now = Date.now()
    if (now - this.requestStartTime > 3600000) {
      this.requestCount = 0
      this.requestStartTime = now
    }
  }

  /**
   * Check rate limits and handle wait
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now()

    // Reset if we've passed the reset time
    if (now > this.rateLimiter.resetTime) {
      this.rateLimiter.callsRemaining = this.rateLimiter.hourlyLimit
      this.rateLimiter.resetTime = this.getNextHourReset()
      this.requestCount = 0
      this.requestStartTime = now
    }

    // Wait if we're approaching the limit
    if (this.rateLimiter.callsRemaining <= 10) {
      const waitTime = Math.max(0, this.rateLimiter.resetTime - now + 1000)
      if (waitTime > 0) {
        console.log(`Instagram rate limit approaching. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
        // Reset after wait
        this.rateLimiter.callsRemaining = this.rateLimiter.hourlyLimit
        this.rateLimiter.resetTime = this.getNextHourReset()
      }
    }

    // Also check our local request count as a fallback
    if (this.requestCount >= this.rateLimiter.hourlyLimit - 10) {
      const timeSinceStart = now - this.requestStartTime
      if (timeSinceStart < 3600000) {
        const waitTime = 3600000 - timeSinceStart
        console.log(`Instagram hourly request limit approaching. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
        this.requestCount = 0
        this.requestStartTime = Date.now()
      }
    }
  }

  /**
   * Handle rate limit with exponential backoff
   */
  private async handleRateLimit(): Promise<void> {
    // Instagram rate limits reset every hour
    // Use exponential backoff with jitter
    const baseWait = 60000 // 1 minute minimum
    const maxWait = 300000 // 5 minutes maximum
    const jitter = Math.random() * 10000
    const waitTime = Math.min(maxWait, baseWait + jitter)

    console.log(`Instagram rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s before retry...`)
    await new Promise(resolve => setTimeout(resolve, waitTime))

    // Reset rate limit info
    this.rateLimiter.resetTime = this.getNextHourReset()
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const startTime = Date.now()

    try {
      const response = await this.makeRequest<{ id: string }>(
        `/me`,
        { fields: 'id' }
      )

      const latency = Date.now() - startTime

      if (response.ok) {
        return { healthy: true, latency }
      }

      return {
        healthy: false,
        latency,
        error: response.error || 'Health check failed'
      }
    } catch (error) {
      return {
        healthy: false,
        error: (error as Error).message
      }
    }
  }

  /**
   * Get adapter metrics
   */
  getMetrics(): {
    requests: number
    callsRemaining: number
    hourlyLimit: number
    resetTime: number
    resetTimeUntil: number
  } {
    const now = Date.now()
    const resetTimeUntil = Math.max(0, this.rateLimiter.resetTime - now)

    return {
      requests: this.requestCount,
      callsRemaining: this.rateLimiter.callsRemaining,
      hourlyLimit: this.rateLimiter.hourlyLimit,
      resetTime: this.rateLimiter.resetTime,
      resetTimeUntil
    }
  }

  /**
   * Reset adapter state
   */
  async reset(): Promise<void> {
    this.rateLimiter = {
      hourlyLimit: 200,
      callsRemaining: 200,
      resetTime: this.getNextHourReset()
    }
    this.requestCount = 0
    this.requestStartTime = Date.now()
  }

  /**
   * Dispose of adapter resources
   */
  async dispose(): Promise<void> {
    // Clear sensitive data
    this.userData = undefined
    await this.reset()
  }
}

export type {
  InstagramAuth,
  InstagramUser,
  InstagramMedia,
  InstagramComment,
  InstagramStory,
  InstagramReel,
  InstagramHashtag,
  InstagramAdapterOutput,
  InstagramFetchOptions,
  InstagramRateLimitInfo,
  InstagramBusinessDiscovery,
  InstagramChildMedia
}

// Re-export the Instagram adapter class as default
export default InstagramAdapter
