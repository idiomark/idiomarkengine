/**
 * TikTok Adapter for Idiomark
 *
 * Fetches videos, comments, likes, and profile info from TikTok using web scraping.
 * Extracts personality signals for Idiomark analysis.
 *
 * Note: TikTok does not provide a public API. This adapter uses web scraping
 * with proper headers and rate limiting to extract data from TikTok's web interface.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  TikTokAuth,
  TikTokUser,
  TikTokVideo,
  TikTokComment,
  TikTokMusic,
  TikTokHashtag,
  TikTokEffect,
  TikTokAdapterOutput,
  TikTokFetchOptions,
  TikTokPersonalitySignals,
  TikTokWebResponse
} from './types'

export type {
  TikTokAuth,
  TikTokUser,
  TikTokVideo,
  TikTokComment,
  TikTokMusic,
  TikTokHashtag,
  TikTokEffect,
  TikTokAdapterOutput,
  TikTokFetchOptions,
  TikTokPersonalitySignals
}

// ============================================
// Error Classes
// ============================================

export class TikTokAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public retryAfter?: number
  ) {
    super(message)
    this.name = 'TikTokAdapterError'
  }
}

export class TikTokRateLimitError extends TikTokAdapterError {
  constructor(retryAfter?: number) {
    super(
      'Rate limit exceeded. TikTok is aggressive with rate limiting. Please wait before making more requests.',
      'RATE_LIMIT_EXCEEDED',
      429,
      retryAfter
    )
    this.name = 'TikTokRateLimitError'
  }
}

export class TikTokAuthError extends TikTokAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'TikTokAuthError'
  }
}

export class TikTokFetchError extends TikTokAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'TikTokFetchError'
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
    // TikTok is aggressive with rate limits - use conservative settings
    // Approx 30 requests per minute to be safe
    this.config = { maxRequests: 30, windowDuration: 60 * 1000 }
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
      console.warn(`TikTok rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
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

export class TikTokAdapter implements PlatformAdapter {
  readonly name = 'tiktok'
  private auth: TikTokAuth
  private baseURL = 'https://www.tiktok.com'
  private apiURL = 'https://www.tiktok.com/api'
  private rateLimiter: RateLimiter
  private currentUser?: TikTokUser

  // Cached data
  private userProfile?: TikTokUser

  constructor(auth: TikTokAuth) {
    this.auth = auth
    this.rateLimiter = new RateLimiter()
  }

  /**
   * Authenticate with TikTok using session cookie
   */
  async authenticate(): Promise<boolean> {
    try {
      await this.rateLimiter.acquire()

      if (!this.auth.username) {
        throw new TikTokAuthError('Username is required for authentication')
      }

      // Fetch user profile to validate authentication
      const profile = await this.fetchUserProfile(this.auth.username)

      if (!profile) {
        throw new TikTokAuthError('Failed to fetch user profile')
      }

      this.currentUser = profile
      this.auth.userId = profile.id
      this.auth.username = profile.username

      return true
    } catch (error) {
      if (error instanceof TikTokAdapterError) {
        throw error
      }
      throw new TikTokAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from TikTok for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const tiktokOptions = options as TikTokFetchOptions

    if (!this.auth.username) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.username) {
        throw new TikTokAuthError('TikTok authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch user profile
    if (!this.userProfile) {
      this.userProfile = await this.fetchUserProfile(this.auth.username)
    }

    // Add profile info as content
    if (this.userProfile) {
      allContent.push(this.profileToRawContent(this.userProfile))
    }

    // Fetch videos
    const includeVideos = tiktokOptions.includeVideos !== false
    if (includeVideos) {
      const videos = await this.fetchVideos(tiktokOptions)
      allContent.push(...videos.map(v => this.videoToRawContent(v)))
    }

    // Fetch comments
    if (tiktokOptions.includeComments && videos) {
      const comments = await this.fetchComments(tiktokOptions)
      allContent.push(...comments.map(c => this.commentToRawContent(c)))
    }

    return allContent
  }

  /**
   * Normalize raw TikTok content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile by username
   */
  async fetchUserProfile(username: string): Promise<TikTokUser | undefined> {
    await this.rateLimiter.acquire()

    try {
      const url = `${this.baseURL}/@${username}`
      const response = await fetch(url, {
        headers: this.getHeaders(),
        redirect: 'manual'
      })

      if (response.status === 302 || response.status === 301) {
        // User might not exist or redirect
        return undefined
      }

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return undefined
      }

      // Parse HTML to extract user data
      const html = await response.text()
      return this.parseUserFromHtml(html, username)
    } catch (error) {
      if (error instanceof TikTokAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch user profile: ${(error as Error).message}`)
      return undefined
    }
  }

  /**
   * Fetch videos from user's profile
   */
  async fetchVideos(options: TikTokFetchOptions = {}): Promise<TikTokVideo[]> {
    const { limit = 30 } = options

    if (!this.auth.username) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const url = `${this.apiURL}//item_list`
      const params = new URLSearchParams({
        'user_id': this.auth.userId || '',
        'count': limit.toString(),
        'cursor': '0'
      })

      const response = await fetch(`${url}?${params.toString()}`, {
        headers: this.getHeaders()
      })

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TikTokWebResponse<TikTokVideo[]>

      if (data.statusCode === 0 && data.data) {
        return Array.isArray(data.data) ? data.data : []
      }

      // Fallback to scraping from profile page
      return await this.scrapeVideosFromProfile(limit)
    } catch (error) {
      if (error instanceof TikTokAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch videos: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Fetch comments from videos
   */
  async fetchComments(options: TikTokFetchOptions = {}): Promise<TikTokComment[]> {
    const { videoLimit = 5, commentLimit = 100 } = options

    // First get videos to fetch comments from
    const videos = await this.fetchVideos({ ...options, limit: videoLimit })
    const comments: TikTokComment[] = []

    for (const video of videos) {
      if (comments.length >= commentLimit) break

      await this.rateLimiter.acquire()

      try {
        const url = `${this.apiURL}/comment/list`
        const params = new URLSearchParams({
          'aweme_id': video.id,
          'count': Math.min(100, commentLimit - comments.length).toString(),
          'cursor': '0'
        })

        const response = await fetch(`${url}?${params.toString()}`, {
          headers: this.getHeaders()
        })

        if (!response.ok) {
          await this.handleErrorResponse(response)
          continue
        }

        const data = await response.json() as TikTokWebResponse<{
          comments: TikTokComment[]
          total: number
          has_more: boolean
        }>

        if (data.statusCode === 0 && data.data?.comments) {
          comments.push(...data.data.comments)
        }
      } catch (error) {
        console.warn(`Failed to fetch comments for video ${video.id}: ${(error as Error).message}`)
      }
    }

    return comments.slice(0, commentLimit)
  }

  /**
   * Fetch liked videos (requires authentication)
   */
  async fetchLikedVideos(options: TikTokFetchOptions = {}): Promise<TikTokVideo[]> {
    const { limit = 30 } = options

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const url = `${this.apiURL}/user/liked/videos`
      const params = new URLSearchParams({
        'user_id': this.auth.userId!,
        'count': limit.toString(),
        'cursor': '0'
      })

      const response = await fetch(`${url}?${params.toString()}`, {
        headers: this.getHeaders()
      })

      if (!response.ok) {
        await this.handleErrorResponse(response)
        return []
      }

      const data = await response.json() as TikTokWebResponse<TikTokVideo[]>

      if (data.statusCode === 0 && data.data) {
        return Array.isArray(data.data) ? data.data : []
      }

      return []
    } catch (error) {
      if (error instanceof TikTokAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch liked videos: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: TikTokFetchOptions = {}): Promise<TikTokAdapterOutput> {
    const content = await this.fetchData(options)

    const videoCount = content.filter(c => c.type === 'video').length
    const commentCount = content.filter(c => c.type === 'comment').length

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
        sources: ['tiktok'],
        videoCount,
        commentCount,
        likeCount: content.filter(c => c.type === 'video').reduce((sum, c) => sum + (c.metrics?.likes || 0), 0),
        shareCount: content.filter(c => c.type === 'video').reduce((sum, c) => sum + (c.metrics?.shares || 0), 0),
        musicCount: content.filter(c => c.type === 'video' && c.metadata?.music).length,
        hashtagCount: content.filter(c => c.type === 'video' && c.metadata?.hashtags).length
      },
      personalitySignals
    }
  }

  /**
   * Extract personality signals from fetched content
   */
  extractPersonalitySignals(content: RawContent[]): TikTokPersonalitySignals {
    // Simple emoji regex
    const emojiRegex = /(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/g
    const emojis = new Map<string, number>()
    const commonPhrases = new Map<string, number>()
    const slang = new Set<string>()
    const musicGenres = new Set<string>()
    const hashtags = new Map<string, number>()
    const effects = new Map<string, number>()
    const topics = new Set<string>()
    const challenges = new Set<string>()

    const videos = content.filter(c => c.type === 'video')
    const comments = content.filter(c => c.type === 'comment')

    // Analyze each content item
    for (const item of content) {
      const text = item.text

      // Extract emojis
      const foundEmojis = text.match(emojiRegex)
      foundEmojis?.forEach(emoji => {
        emojis.set(emoji, (emojis.get(emoji) || 0) + 1)
      })

      // Extract common phrases (2-3 word sequences)
      const words = text
        .toLowerCase()
        .replace(/[^\w\s#]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2)

      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        commonPhrases.set(phrase, (commonPhrases.get(phrase) || 0) + 1)
      }

      // Extract hashtags
      const hashtagRegex = /#(\w+)/g
      const foundHashtags = text.match(hashtagRegex)
      foundHashtags?.forEach(tag => {
        const cleanTag = tag.substring(1)
        hashtags.set(cleanTag, (hashtags.get(cleanTag) || 0) + 1)
        if (cleanTag.toLowerCase().includes('challenge')) {
          challenges.add(cleanTag)
        }
      })

      // Extract music info from videos
      if (item.type === 'video' && item.metadata?.music) {
        const music = item.metadata.music as TikTokMusic
        musicGenres.add(music.title)
      }

      // Extract effects info
      if (item.type === 'video' && item.metadata?.effects) {
        const videoEffects = item.metadata.effects as TikTokEffect[]
        videoEffects.forEach(effect => {
          effects.set(effect.name, (effects.get(effect.name) || 0) + 1)
        })
      }

      // Extract topics from hashtags and captions
      if (item.metadata?.hashtags) {
        const videoHashtags = item.metadata.hashtags as TikTokHashtag[]
        videoHashtags.forEach(tag => {
          topics.add(tag.name)
        })
      }

      // Detect slang patterns (common TikTok slang)
      const slangPatterns = [
        'fyp', 'foryou', 'foryoupage', 'viral', 'trending',
        'slay', 'no cap', 'bet', 'period', 'as', 'bestie',
        'main character', 'pov', 'aesthetic', 'vibe', 'energy'
      ]
      words.forEach(word => {
        if (slangPatterns.includes(word)) {
          slang.add(word)
        }
      })
    }

    // Sort emojis by frequency
    const topEmojis = Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([emoji, count]) => ({ emoji, count }))

    // Get top phrases
    const topPhrases = Array.from(commonPhrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)

    // Get top hashtags
    const topHashtags = Array.from(hashtags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([tag, frequency]) => ({ tag, frequency }))

    // Get top effects
    const topEffects = Array.from(effects.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([effect, usage]) => ({ effect, usage }))

    // Calculate posting frequency
    const postingFrequency = videos.length > 0
      ? Math.round(videos.length / 90) // posts per day over 90 days
      : 0

    // Determine caption style
    let captionStyle: 'humorous' | 'inspirational' | 'informative' | 'challenging' | 'trending' = 'informative'
    const captionText = videos.map(v => v.text).join(' ').toLowerCase()

    if (captionText.includes('funny') || captionText.includes('lol') || captionText.includes('jk')) {
      captionStyle = 'humorous'
    } else if (captionText.includes('motivat') || captionText.includes('inspir') || captionText.includes('believe')) {
      captionStyle = 'inspirational'
    } else if (captionText.includes('challenge') || captionText.includes('try this')) {
      captionStyle = 'challenging'
    } else if (captionText.includes('fyp') || captionText.includes('trending')) {
      captionStyle = 'trending'
    }

    // Determine interaction level
    const totalLikes = videos.reduce((sum, v) => sum + (v.metrics?.likes || 0), 0)
    const totalComments = comments.length
    let interactionLevel: 'low' | 'medium' | 'high' = 'low'

    if (totalLikes > 10000 || totalComments > 1000) {
      interactionLevel = 'high'
    } else if (totalLikes > 1000 || totalComments > 100) {
      interactionLevel = 'medium'
    }

    // Calculate behavior metrics
    const duetFrequency = videos.filter(v => v.metadata?.duetEnabled).length
    const stitchFrequency = videos.filter(v => v.metadata?.stitchEnabled).length

    // Calculate consistency score (based on posting regularity)
    const dates = videos.map(v => new Date(v.created_at).getTime()).sort((a, b) => a - b)
    let consistencyScore = 0.5

    if (dates.length > 1) {
      const intervals: number[] = []
      for (let i = 1; i < dates.length; i++) {
        intervals.push(dates[i] - dates[i - 1])
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
      const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length
      consistencyScore = Math.max(0, 1 - (variance / Math.pow(avgInterval, 2)) / 2)
    }

    return {
      voice: {
        emojis: topEmojis,
        commonPhrases: topPhrases,
        slang: Array.from(slang).slice(0, 10),
        captionStyle
      },
      communication: {
        postingFrequency,
        commentStyle: comments.length > 10 ? 'responsive' : comments.length > 0 ? 'engaging' : 'minimal',
        interactionLevel
      },
      interests: {
        musicGenres: Array.from(musicGenres),
        hashtags: topHashtags,
        effects: topEffects,
        topics: Array.from(topics)
      },
      values: {
        creativityScore: Math.min(1, effects.size / 10),
        authenticityScore: Math.min(1, slang.size / 5),
        communityEngagement: Math.min(1, comments.length / videos.length),
        collaborationLevel: Math.min(1, (duetFrequency + stitchFrequency) / videos.length) || 0,
        topics: Array.from(topics)
      },
      humor: {
        emojiUsage: topEmojis.slice(0, 10),
        trendParticipation: hashtags.size > 0 ? Math.min(1, challenges.size / hashtags.size) : 0,
        challengeParticipation: Array.from(challenges),
        jokePatterns: topPhrases.filter(p =>
          p.includes('funny') || p.includes('lol') || p.includes('jk')
        )
      },
      behavior: {
        postingSchedule: this.analyzePostingSchedule(videos),
        duetFrequency,
        stitchFrequency,
        responseTimeToComments: 0, // Would require comment timestamp analysis
        useOfEffects: effects.size,
        consistencyScore
      }
    }
  }

  /**
   * Analyze posting schedule from video timestamps
   */
  private analyzePostingSchedule(videos: RawContent[]): TikTokPersonalitySignals['behavior']['postingSchedule'] {
    const hours = videos.map(v => new Date(v.created_at).getHours())
    const days = videos.map(v => new Date(v.created_at).getDay())

    const hourCounts = new Array(24).fill(0)
    const dayCounts = new Array(7).fill(0)

    hours.forEach(h => hourCounts[h]++)
    days.forEach(d => dayCounts[d]++)

    const peakHours = hourCounts
      .map((count, hour) => ({ hour, count }))
      .filter(hc => hc.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map(hc => hc.hour)

    const peakDays = dayCounts
      .map((count, day) => ({ day, count }))
      .filter(dc => dc.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map(dc => dc.day)

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const mostActiveDay = dayCounts.indexOf(Math.max(...dayCounts))

    return {
      peakHours,
      peakDays,
      averagePostsPerDay: videos.length / 90,
      mostActiveDay: dayNames[mostActiveDay]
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
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Referer': 'https://www.tiktok.com/',
      'Origin': 'https://www.tiktok.com'
    }

    // Add session cookie if available
    if (this.auth.sessionCookie) {
      headers['Cookie'] = this.auth.sessionCookie
    }

    // Add CSRF token if available
    if (this.auth.csrfToken) {
      headers['X-CSRF-Token'] = this.auth.csrfToken
    }

    return headers
  }

  /**
   * Handle error responses from API
   */
  private async handleErrorResponse(response: Response): Promise<void> {
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After')
      const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : 60000
      throw new TikTokRateLimitError(waitTime > 0 ? waitTime : undefined)
    }

    if (response.status === 401 || response.status === 403) {
      throw new TikTokAuthError(`Authentication failed: ${response.statusText}`)
    }

    if (response.status === 404) {
      throw new TikTokFetchError('Resource not found', 404)
    }

    if (response.status >= 500) {
      throw new TikTokFetchError(`TikTok server error: ${response.statusText}`, response.status)
    }

    throw new TikTokFetchError(`TikTok API error: ${response.statusText}`, response.status)
  }

  /**
   * Parse user data from HTML response
   */
  private parseUserFromHtml(html: string, username: string): TikTokUser | undefined {
    try {
      // Look for __NEXT_DATA__ or similar data in HTML
      const dataMatch = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)

      if (!dataMatch) {
        return undefined
      }

      const data = JSON.parse(dataMatch[1])

      // Extract user info from the data structure
      const userInfo = data?.props?.pageProps?.userInfo || data?.props?.pageProps?.serverAppContext

      if (!userInfo) {
        return undefined
      }

      return {
        id: userInfo.user?.id || userInfo.userId || '',
        username: userInfo.user?.uniqueId || username,
        displayName: userInfo.user?.nickname || userInfo.user?.displayName || '',
        avatarUrl: userInfo.user?.avatarMedium || userInfo.user?.avatarThumb || '',
        bio: userInfo.user?.signature || userInfo.user?.bio || '',
        verified: userInfo.user?.verified || userInfo.user?.isVerified || false,
        followerCount: userInfo.stats?.followerCount || userInfo.user?.stats?.followerCount || 0,
        followingCount: userInfo.stats?.followingCount || userInfo.user?.stats?.followingCount || 0,
        likesCount: userInfo.stats?.heartCount || userInfo.user?.stats?.heart || 0,
        videoCount: userInfo.stats?.videoCount || userInfo.user?.stats?.videoCount || 0,
        isPrivate: userInfo.user?.privateAccount || userInfo.user?.isPrivate || false,
        isBusiness: userInfo.user?.isEnterprise || false,
        url: `${this.baseURL}/@${username}`,
        langauge: userInfo.user?.language,
        region: userInfo.user?.region
      }
    } catch (error) {
      console.warn(`Failed to parse user from HTML: ${(error as Error).message}`)
      return undefined
    }
  }

  /**
   * Scrape videos from profile page (fallback method)
   */
  private async scrapeVideosFromProfile(limit: number): Promise<TikTokVideo[]> {
    if (!this.auth.username) {
      return []
    }

    try {
      const url = `${this.baseURL}/@${this.auth.username}`
      const response = await fetch(url, {
        headers: this.getHeaders()
      })

      if (!response.ok) {
        return []
      }

      const html = await response.text()
      return this.parseVideosFromHtml(html, limit)
    } catch (error) {
      console.warn(`Failed to scrape videos: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Parse videos from HTML response
   */
  private parseVideosFromHtml(html: string, limit: number): TikTokVideo[] {
    try {
      const dataMatch = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/)

      if (!dataMatch) {
        return []
      }

      const data = JSON.parse(dataMatch[1])
      const items = data?.props?.pageProps?.items || []

      return items.slice(0, limit).map((item: any) => this.parseVideoItem(item))
    } catch (error) {
      console.warn(`Failed to parse videos from HTML: ${(error as Error).message}`)
      return []
    }
  }

  /**
   * Parse video item from TikTok data structure
   */
  private parseVideoItem(item: any): TikTokVideo {
    return {
      id: item.id || item.video?.id || '',
      desc: item.desc || item.description || '',
      createTime: new Date((item.createTime || item.create_time) * 1000).toISOString(),
      author: {
        id: item.author?.id || '',
        username: item.author?.uniqueId || '',
        displayName: item.author?.nickname || '',
        avatarUrl: item.author?.avatarThumb || '',
        bio: '',
        verified: item.author?.verified || false,
        followerCount: item.author?.stats?.followerCount || 0,
        followingCount: item.author?.stats?.followingCount || 0,
        likesCount: item.author?.stats?.heart || 0,
        videoCount: item.author?.stats?.videoCount || 0,
        isPrivate: false,
        isBusiness: false,
        url: ''
      },
      music: {
        id: item.music?.id || '',
        title: item.music?.title || '',
        authorName: item.music?.authorName || '',
        coverUrl: item.music?.coverMedium || '',
        playUrl: item.music?.playUrl || '',
        duration: item.music?.duration || 0,
        isOriginal: item.music?.original || false
      },
      stats: {
        playCount: item.stats?.playCount || item.stats?.play_count || 0,
        likeCount: item.stats?.diggCount || item.stats?.like_count || 0,
        commentCount: item.stats?.commentCount || item.stats?.comment_count || 0,
        shareCount: item.stats?.shareCount || item.stats?.share_count || 0,
        downloadCount: item.stats?.downloadCount || 0,
        collectedCount: item.stats?.collectCount || 0,
        loseCount: 0,
        loseCommentCount: 0
      },
      duration: item.video?.duration || 0,
      coverUrl: item.video?.cover || item.video?.originCover || '',
      shareUrl: item.playUrl || '',
      hashtags: (item.textExtra || item.hashtags || []).map((h: any) => ({
        id: h.hashtagId || h.id || '',
        name: h.hashtagName || h.name || '',
        title: h.hashtagTitle || h.title || '',
        coverUrl: h.hashtagCover || '',
        isCommerce: h.isCommerce || false
      })),
      mentions: [],
      effects: [],
      sounds: [],
      location: undefined,
      duetEnabled: item.duetSetting?.enabled || false,
      stitchEnabled: item.stitchSetting?.enabled || false,
      commentEnabled: item.commentSetting?.enabled !== false,
      isAd: item.isAd || item.ad || false,
      isPinned: item.isPinned || false
    }
  }

  /**
   * Convert profile to raw content
   */
  private profileToRawContent(profile: TikTokUser): RawContent {
    const textParts = [
      profile.displayName,
      profile.bio,
      `Followers: ${profile.followerCount}`,
      `Following: ${profile.followingCount}`,
      `Likes: ${profile.likesCount}`,
      `Videos: ${profile.videoCount}`,
      profile.verified ? '[Verified]' : '',
      profile.link ? `Link: ${profile.link}` : ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${profile.id}`,
      type: 'profile',
      text: textParts,
      created_at: profile.createdAt || new Date().toISOString(),
      author: {
        id: profile.id,
        username: profile.username,
        name: profile.displayName
      },
      metadata: {
        bio: profile.bio,
        verified: profile.verified,
        followerCount: profile.followerCount,
        followingCount: profile.followingCount,
        likesCount: profile.likesCount,
        videoCount: profile.videoCount,
        isPrivate: profile.isPrivate,
        isBusiness: profile.isBusiness
      }
    }
  }

  /**
   * Convert video to raw content
   */
  private videoToRawContent(video: TikTokVideo): RawContent {
    const textParts = [
      video.desc,
      `Music: ${video.music.title} by ${video.music.authorName}`,
      video.hashtags.map(h => `#${h.name}`).join(' '),
      `Views: ${video.stats.playCount}`,
      `Likes: ${video.stats.likeCount}`,
      `Comments: ${video.stats.commentCount}`,
      `Shares: ${video.stats.shareCount}`
    ].filter(Boolean).join('\n\n')

    return {
      id: `video_${video.id}`,
      type: 'video',
      text: textParts,
      created_at: video.createTime,
      author: {
        id: video.author.id,
        username: video.author.username,
        name: video.author.displayName
      },
      metrics: {
        likes: video.stats.likeCount,
        shares: video.stats.shareCount,
        replies: video.stats.commentCount
      },
      metadata: {
        music: video.music,
        hashtags: video.hashtags,
        effects: video.effects,
        sounds: video.sounds,
        duration: video.duration,
        duetEnabled: video.duetEnabled,
        stitchEnabled: video.stitchEnabled,
        isAd: video.isAd,
        isPinned: video.isPinned
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: TikTokComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.text,
      created_at: comment.createTime,
      author: {
        id: comment.user.id,
        username: comment.user.username,
        name: comment.user.displayName
      },
      metrics: {
        likes: comment.likes,
        shares: 0,
        replies: comment.replyCommentTotal || 0
      },
      metadata: {
        isPinned: comment.isPinned,
        isReply: comment.isReply,
        replyToCommentId: comment.replyToCommentId
      }
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a TikTok adapter instance
 */
export function createTikTokAdapter(
  sessionCookie: string,
  options?: {
    username?: string
    apiKey?: string
    csrfToken?: string
  }
): TikTokAdapter {
  return new TikTokAdapter({
    sessionCookie,
    username: options?.username,
    apiKey: options?.apiKey,
    csrfToken: options?.csrfToken
  })
}

/**
 * Quick fetch of user data
 */
export async function fetchUserData(
  username: string,
  options?: TikTokFetchOptions & {
    sessionCookie?: string
    apiKey?: string
    csrfToken?: string
  }
): Promise<TikTokAdapterOutput> {
  const adapter = createTikTokAdapter(
    options?.sessionCookie || '',
    {
      username,
      apiKey: options?.apiKey,
      csrfToken: options?.csrfToken
    }
  )
  return adapter.getStructuredOutput(options)
}
