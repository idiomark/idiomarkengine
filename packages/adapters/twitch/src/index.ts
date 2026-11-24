/**
 * Twitch Adapter for Idiomark
 *
 * Fetches streams, videos, clips, and chat messages from Twitch Helix API
 * Extracts personality signals for Idiomark analysis
 *
 * Documentation: https://dev.twitch.tv/docs/api/reference
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  TwitchAuth,
  TwitchUser,
  TwitchStream,
  TwitchVideo,
  TwitchClip,
  TwitchComment,
  TwitchChatMessage,
  TwitchChannelInformation,
  TwitchAPIResponse,
  TwitchPagination,
  TwitchAdapterOutput,
  TwitchFetchOptions,
  TwitchPoll,
  TwitchChannelPointsReward
} from './types'

export type {
  TwitchAuth,
  TwitchUser,
  TwitchStream,
  TwitchVideo,
  TwitchClip,
  TwitchComment,
  TwitchChatMessage,
  TwitchChannelInformation,
  TwitchAPIResponse,
  TwitchPagination,
  TwitchAdapterOutput,
  TwitchFetchOptions,
  TwitchPoll,
  TwitchChannelPointsReward
}

// ============================================
// Error Classes
// ============================================

export class TwitchAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public retryAfter?: number
  ) {
    super(message)
    this.name = 'TwitchAdapterError'
  }
}

export class TwitchRateLimitError extends TwitchAdapterError {
  constructor(retryAfter?: number) {
    super(
      'Rate limit exceeded. Please wait before making more requests.',
      'RATE_LIMIT_EXCEEDED',
      429,
      retryAfter
    )
    this.name = 'TwitchRateLimitError'
  }
}

export class TwitchAuthError extends TwitchAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'TwitchAuthError'
  }
}

export class TwitchFetchError extends TwitchAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'TwitchFetchError'
  }
}

// ============================================
// Rate Limiter
// ============================================

interface RateLimiterConfig {
  maxRequests: number
  windowDuration: number
}

class RateLimiter {
  private requests: number = 0
  private windowStart: number = Date.now()
  private config: RateLimiterConfig

  constructor() {
    // Twitch: 800 points per minute
    this.config = { maxRequests: 800, windowDuration: 60 * 1000 }
  }

  async acquire(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.windowStart

    // Reset window if time has passed
    if (windowElapsed > this.config.windowDuration) {
      this.requests = 0
      this.windowStart = now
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

export class TwitchAdapter implements PlatformAdapter {
  readonly name = 'twitch'
  private auth: TwitchAuth
  private baseURL = 'https://api.twitch.tv/helix'
  private rateLimiter: RateLimiter
  private currentUser?: TwitchUser

  // Cached data
  private channelInfo?: TwitchChannelInformation

  constructor(auth: TwitchAuth) {
    this.auth = auth
    this.rateLimiter = new RateLimiter()
  }

  /**
   * Authenticate with Twitch and fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      await this.rateLimiter.acquire()

      const response = await fetch(`${this.baseURL}/users`, {
        headers: this.getHeaders()
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new TwitchAuthError('Invalid access token')
        }
        if (response.status === 429) {
          throw new TwitchRateLimitError()
        }
        throw new TwitchAuthError(`Authentication failed: ${response.statusText}`)
      }

      const data = await response.json() as TwitchAPIResponse<TwitchUser>

      if (!data.data || data.data.length === 0) {
        throw new TwitchAuthError('No user data returned')
      }

      this.currentUser = data.data[0]
      this.auth.userId = this.currentUser.id
      this.auth.username = this.currentUser.login
      return true
    } catch (error) {
      if (error instanceof TwitchAdapterError) {
        throw error
      }
      throw new TwitchAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from Twitch for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const twitchOptions = options as TwitchFetchOptions

    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new TwitchAuthError('Twitch authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch channel information
    if (!this.channelInfo) {
      this.channelInfo = await this.fetchChannelInfo()
    }

    // Add channel info as content
    if (this.channelInfo) {
      allContent.push(this.channelToRawContent(this.channelInfo))
    }

    // Fetch current or recent streams
    const includeStreams = twitchOptions.includeStreams !== false
    if (includeStreams) {
      const streams = await this.fetchStreams(twitchOptions)
      allContent.push(...streams.map(s => this.streamToRawContent(s)))
    }

    // Fetch videos (VODs)
    const includeVideos = twitchOptions.includeVideos !== false
    if (includeVideos) {
      const videos = await this.fetchVideos(twitchOptions)
      allContent.push(...videos.map(v => this.videoToRawContent(v)))
    }

    // Fetch clips
    if (twitchOptions.includeClips) {
      const clips = await this.fetchClips(twitchOptions)
      allContent.push(...clips.map(c => this.clipToRawContent(c)))
    }

    // Fetch chat comments from videos
    if (twitchOptions.includeChat) {
      const comments = await this.fetchChatComments(twitchOptions)
      allContent.push(...comments.map(c => this.commentToRawContent(c)))
    }

    return allContent
  }

  /**
   * Normalize raw Twitch content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch current or recent stream information
   */
  async fetchStreams(options: TwitchFetchOptions = {}): Promise<TwitchStream[]> {
    const { limit = 10 } = options

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        'user_id': this.auth.userId!,
        'first': Math.min(limit, 100).toString()
      })

      const response = await fetch(
        `${this.baseURL}/streams?${params.toString()}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TwitchAPIResponse<TwitchStream>
      return data.data || []
    } catch (error) {
      if (error instanceof TwitchAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch streams: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch videos (VODs) from the channel
   */
  async fetchVideos(options: TwitchFetchOptions = {}): Promise<TwitchVideo[]> {
    const { limit = 20, startDate, endDate } = options

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        'user_id': this.auth.userId!,
        'first': Math.min(limit, 100).toString(),
        'type': 'archive'
      })

      if (startDate) {
        params.append('started_at', startDate.toISOString())
      }
      if (endDate) {
        params.append('ended_at', endDate.toISOString())
      }

      const response = await fetch(
        `${this.baseURL}/videos?${params.toString()}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TwitchAPIResponse<TwitchVideo>
      return data.data || []
    } catch (error) {
      if (error instanceof TwitchAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch videos: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch clips from the channel
   */
  async fetchClips(options: TwitchFetchOptions = {}): Promise<TwitchClip[]> {
    const { limit = 20, startDate, endDate } = options

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        'broadcaster_id': this.auth.userId!,
        'first': Math.min(limit, 100).toString()
      })

      if (startDate) {
        params.append('started_at', startDate.toISOString())
      }
      if (endDate) {
        params.append('ended_at', endDate.toISOString())
      }

      const response = await fetch(
        `${this.baseURL}/clips?${params.toString()}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TwitchAPIResponse<TwitchClip>
      return data.data || []
    } catch (error) {
      if (error instanceof TwitchAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch clips: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch chat messages from video comments
   */
  async fetchChatComments(options: TwitchFetchOptions = {}): Promise<TwitchComment[]> {
    const { limit = 100 } = options

    // First get videos to fetch comments from
    const videos = await this.fetchVideos({ ...options, limit: 5 })
    const comments: TwitchComment[] = []

    for (const video of videos) {
      if (comments.length >= limit) break

      await this.rateLimiter.acquire()

      try {
        const params = new URLSearchParams({
          'video_id': video.id,
          'first': Math.min(100, limit - comments.length).toString()
        })

        const response = await fetch(
          `${this.baseURL}/videos/comments?${params.toString()}`,
          { headers: this.getHeaders() }
        )

        if (!response.ok) {
          // Comments endpoint might not be available, skip
          continue
        }

        const data = await response.json() as TwitchAPIResponse<TwitchComment>

        if (data.data) {
          comments.push(...data.data)
        }

        // Handle pagination
        while (data.pagination?.cursor && comments.length < limit) {
          await this.rateLimiter.acquire()

          params.set('after', data.pagination.cursor)
          const nextPageResponse = await fetch(
            `${this.baseURL}/videos/comments?${params.toString()}`,
            { headers: this.getHeaders() }
          )

          if (!nextPageResponse.ok) break

          const nextPageData = await nextPageResponse.json() as TwitchAPIResponse<TwitchComment>
          if (nextPageData.data) {
            comments.push(...nextPageData.data)
          }

          if (!nextPageData.pagination?.cursor) break
        }
      } catch (error) {
        console.warn(`Failed to fetch comments for video ${video.id}: ${(error as Error).message}`)
      }
    }

    return comments.slice(0, limit)
  }

  /**
   * Fetch messages from a channel's chat (requires IRC connection or EventSub)
   * This is a simplified version that returns mock data structure
   */
  async fetchMessages(options: TwitchFetchOptions = {}): Promise<TwitchChatMessage[]> {
    const { limit = 100 } = options

    // Note: Real-time chat messages require IRC connection or EventSub webhook
    // For now, we'll use the comments API which provides similar data
    const comments = await this.fetchChatComments(options)

    // Transform comments to chat message format
    return comments.map(c => ({
      message_id: c.id,
      broadcaster_id: this.auth.userId || '',
      broadcaster_name: this.auth.username || '',
      broadcaster_login: this.auth.username || '',
      sender_id: c.commenter.id,
      sender_name: c.commenter.display_name,
      sender_login: c.commenter.name,
      channel_id: this.auth.userId || '',
      message: {
        text: c.message.body,
        fragments: [{ type: 'text', text: c.message.body }]
      },
      badges: c.message.user_badges.map(b => ({
        set_id: b.set_id,
        id: b.id,
        version: b.version,
        info: ''
      })),
      color: c.message.user_color,
      timestamp: c.created_at
    }))
  }

  /**
   * Fetch channel information
   */
  async fetchChannelInfo(): Promise<TwitchChannelInformation | undefined> {
    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        'broadcaster_id': this.auth.userId!
      })

      const response = await fetch(
        `${this.baseURL}/channels?${params.toString()}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return undefined
      }

      const data = await response.json() as TwitchAPIResponse<TwitchChannelInformation>
      return data.data?.[0]
    } catch (error) {
      if (error instanceof TwitchAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch channel info: ${(error as Error).message}`)
      return undefined
    }
  }

  /**
   * Fetch polls from the channel
   */
  async fetchPolls(options: TwitchFetchOptions = {}): Promise<TwitchPoll[]> {
    const { limit = 20 } = options

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        'broadcaster_id': this.auth.userId!,
        'first': Math.min(limit, 100).toString()
      })

      const response = await fetch(
        `${this.baseURL}/polls?${params.toString()}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TwitchAPIResponse<TwitchPoll>
      return data.data || []
    } catch (error) {
      if (error instanceof TwitchAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch polls: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch channel points rewards
   */
  async fetchChannelPointsRewards(options: TwitchFetchOptions = {}): Promise<TwitchChannelPointsReward[]> {
    const { limit = 20 } = options

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        'broadcaster_id': this.auth.userId!,
        'first': Math.min(limit, 100).toString()
      })

      const response = await fetch(
        `${this.baseURL}/channel_points/custom_rewards?${params.toString()}`,
        { headers: this.getHeaders() }
      )

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TwitchAPIResponse<TwitchChannelPointsReward>
      return data.data || []
    } catch (error) {
      if (error instanceof TwitchAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch channel points rewards: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: TwitchFetchOptions = {}): Promise<TwitchAdapterOutput> {
    const content = await this.fetchData(options)

    const streamCount = content.filter(c => c.type === 'stream').length
    const videoCount = content.filter(c => c.type === 'video').length
    const clipCount = content.filter(c => c.type === 'clip').length
    const chatMessageCount = content.filter(c => c.type === 'comment' || c.type === 'chat').length

    const personalitySignals = this.extractPersonalitySignals(content)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: content.map(c => c.text),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['twitch'],
        streamCount,
        videoCount,
        clipCount,
        chatMessageCount
      },
      personalitySignals
    }
  }

  /**
   * Extract personality signals from fetched content
   */
  extractPersonalitySignals(content: RawContent[]): TwitchAdapterOutput['personalitySignals'] {
    // Simple emoji regex for ES5 compatibility
    const emojiRegex = /(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/g
    const emotes = new Map<string, number>()
    const commonPhrases = new Map<string, number>()
    const slang = new Set<string>()
    const games = new Set<string>()
    const mentionedUsers = new Set<string>()
    const contentTopics = new Set<string>()

    // Analyze each content item
    for (const item of content) {
      const text = item.text

      // Extract emojis
      const foundEmojis = text.match(emojiRegex)
      foundEmojis?.forEach(emoji => {
        emotes.set(emoji, (emotes.get(emoji) || 0) + 1)
      })

      // Extract Twitch emotes (common format)
      const twitchEmoteRegex = /\b[A-Z][A-Z0-9_]+\b/g
      const foundTwitchEmotes = text.match(twitchEmoteRegex)
      foundTwitchEmotes?.forEach(emote => {
        if (emote.length >= 3 && emote.length <= 20) {
          emotes.set(emote, (emotes.get(emote) || 0) + 1)
        }
      })

      // Extract common phrases (2-3 word sequences)
      const words = text
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2)

      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        commonPhrases.set(phrase, (commonPhrases.get(phrase) || 0) + 1)
      }

      // Extract mentions
      const mentionRegex = /@(\w+)/g
      const mentions = text.match(mentionRegex)
      mentions?.forEach(m => {
        const username = m.substring(1)
        mentionedUsers.add(username)
      })

      // Extract content-specific metadata
      if (item.metadata?.game_name) {
        games.add(item.metadata.game_name)
      }

      if (item.metadata?.category) {
        contentTopics.add(item.metadata.category)
      }

      if (item.metadata?.tags) {
        item.metadata.tags.forEach((tag: string) => contentTopics.add(tag))
      }
    }

    // Sort emotes by frequency
    const topEmotes = Array.from(emotes.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([emote, count]) => ({ emote, count }))

    // Get top phrases
    const topPhrases = Array.from(commonPhrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)

    // Calculate message frequency for chat activity
    const chatItems = content.filter(c => c.type === 'comment' || c.type === 'chat')
    const messageFrequency = chatItems.length

    let chatActivityLevel: 'low' | 'medium' | 'high' = 'low'
    if (messageFrequency > 500) {
      chatActivityLevel = 'high'
    } else if (messageFrequency > 100) {
      chatActivityLevel = 'medium'
    }

    return {
      voice: {
        emotes: topEmotes,
        commonPhrases: topPhrases,
        slang: Array.from(slang).slice(0, 10)
      },
      communication: {
        messageFrequency,
        chatActivityLevel
      },
      interests: {
        games: Array.from(games),
        streamCategories: Array.from(contentTopics),
        mentionedUsers: Array.from(mentionedUsers).slice(0, 20)
      },
      values: {
        positivity: 0.5, // Would require sentiment analysis
        communityEngagement: Math.min(1, mentionedUsers.size / 50),
        contentTopics: Array.from(contentTopics)
      },
      humor: {
        emoteUsage: topEmotes.slice(0, 10),
        jokePatterns: []
      }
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

  /**
   * Get standard headers for API requests
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessToken}`,
      'Client-Id': this.auth.clientId || 'kimne78kx3ncx6brgo4mv6wki5h1ko',
      'User-Agent': 'idiomark-twitch-adapter/1.0'
    }

    return headers
  }

  /**
   * Handle error responses from API
   */
  private async handleErrorResponse(response: Response): Promise<void> {
    if (response.status === 429) {
      const retryAfter = response.headers.get('Ratelimit-Reset')
      const waitTime = retryAfter ? parseInt(retryAfter) * 1000 - Date.now() : 60000
      throw new TwitchRateLimitError(waitTime > 0 ? waitTime : undefined)
    }

    if (response.status === 401 || response.status === 403) {
      throw new TwitchAuthError(`Authentication failed: ${response.statusText}`)
    }

    if (response.status === 404) {
      throw new TwitchFetchError('Resource not found', 404)
    }

    if (response.status >= 500) {
      throw new TwitchFetchError(`Twitch server error: ${response.statusText}`, response.status)
    }

    throw new TwitchFetchError(`Twitch API error: ${response.statusText}`, response.status)
  }

  /**
   * Convert channel info to raw content
   */
  private channelToRawContent(channel: TwitchChannelInformation): RawContent {
    const textParts = [
      channel.broadcaster_name,
      channel.title,
      channel.broadcaster_language,
      channel.game_name,
      ...channel.tags,
      channel.content_classification_labels.join(', ')
    ].filter(Boolean).join('\n\n')

    return {
      id: `channel_${channel.broadcaster_id}`,
      type: 'channel',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: channel.broadcaster_id,
        username: channel.broadcaster_login,
        name: channel.broadcaster_name
      },
      metadata: {
        game_name: channel.game_name,
        language: channel.broadcaster_language,
        tags: channel.tags,
        category: channel.game_name
      }
    }
  }

  /**
   * Convert stream to raw content
   */
  private streamToRawContent(stream: TwitchStream): RawContent {
    const textParts = [
      stream.title,
      stream.game_name,
      stream.language,
      ...stream.tags,
      stream.is_mature ? '[Mature Content]' : ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `stream_${stream.id}`,
      type: 'stream',
      text: textParts,
      created_at: stream.started_at,
      author: {
        id: stream.user_id,
        username: stream.user_login,
        name: stream.user_name
      },
      metrics: {
        likes: stream.viewer_count,
        shares: 0,
        replies: 0
      },
      metadata: {
        game_name: stream.game_name,
        language: stream.language,
        viewer_count: stream.viewer_count,
        is_mature: stream.is_mature,
        tags: stream.tags,
        category: stream.game_name
      }
    }
  }

  /**
   * Convert video to raw content
   */
  private videoToRawContent(video: TwitchVideo): RawContent {
    const textParts = [
      video.title,
      video.description || '',
      video.language,
      video.type
    ].filter(Boolean).join('\n\n')

    return {
      id: `video_${video.id}`,
      type: 'video',
      text: textParts,
      created_at: video.created_at,
      author: {
        id: video.user_id,
        username: video.user_login,
        name: video.user_name
      },
      metrics: {
        likes: video.view_count,
        shares: 0,
        replies: 0
      },
      metadata: {
        language: video.language,
        duration: video.duration,
        view_count: video.view_count,
        type: video.type
      }
    }
  }

  /**
   * Convert clip to raw content
   */
  private clipToRawContent(clip: TwitchClip): RawContent {
    return {
      id: `clip_${clip.id}`,
      type: 'clip',
      text: clip.title,
      created_at: clip.created_at,
      author: {
        id: clip.creator_id,
        username: clip.creator_name,
        name: clip.creator_name
      },
      metrics: {
        likes: clip.view_count,
        shares: 0,
        replies: 0
      },
      metadata: {
        broadcaster_id: clip.broadcaster_id,
        broadcaster_name: clip.broadcaster_name,
        video_id: clip.video_id,
        duration: clip.duration,
        is_featured: clip.is_featured
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: TwitchComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.message.body,
      created_at: comment.created_at,
      author: {
        id: comment.commenter.id,
        username: comment.commenter.name,
        name: comment.commenter.display_name
      },
      metadata: {
        user_badges: comment.message.user_badges,
        user_color: comment.message.user_color
      }
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Twitch adapter instance
 */
export function createTwitchAdapter(
  accessToken: string,
  options?: {
    userId?: string
    username?: string
    clientId?: string
  }
): TwitchAdapter {
  return new TwitchAdapter({
    accessToken,
    userId: options?.userId,
    username: options?.username,
    clientId: options?.clientId
  })
}

/**
 * Quick fetch of channel data
 */
export async function fetchChannelData(
  accessToken: string,
  options?: TwitchFetchOptions & {
    userId?: string
    username?: string
    clientId?: string
  }
): Promise<TwitchAdapterOutput> {
  const adapter = createTwitchAdapter(accessToken, options)
  return adapter.getStructuredOutput(options)
}
