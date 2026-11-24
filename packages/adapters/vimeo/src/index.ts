/**
 * Vimeo Adapter for Idiomark
 *
 * Fetches videos, comments, and likes from Vimeo
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  VimeoAuth,
  VimeoUser,
  VimeoVideo,
  VimeoComment,
  VimeoLike,
  VimeoAPIResponse,
  VimeoFetchOptions,
  VimeoAdapterOutput
} from './types'

export type {
  VimeoAuth,
  VimeoUser,
  VimeoVideo,
  VimeoComment,
  VimeoLike,
  VimeoFetchOptions,
  VimeoAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class VimeoAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'VimeoAdapterError'
  }
}

export class VimeoAuthError extends VimeoAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'VimeoAuthError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class VimeoAdapter implements PlatformAdapter {
  readonly name = 'vimeo'
  private auth: VimeoAuth
  private baseURL = 'https://api.vimeo.com'
  private currentUser?: VimeoUser

  constructor(auth: VimeoAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<{ uri: string; name: string }>('/me')

      if (!response.ok || !response.data) {
        throw new VimeoAuthError('Invalid access token')
      }

      const fullUser = await this.makeRequest<VimeoUser>(response.data.uri)
      if (fullUser.ok && fullUser.data) {
        this.currentUser = fullUser.data
        this.auth.userId = this.getUserIdFromUri(response.data.uri)
        return true
      }

      return false
    } catch (error) {
      if (error instanceof VimeoAdapterError) {
        throw error
      }
      throw new VimeoAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const vimeoOptions = options as VimeoFetchOptions
    const { includeComments = true, includeLikes = true } = vimeoOptions

    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new VimeoAuthError('Vimeo authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch videos
    const videos = await this.fetchVideos(vimeoOptions)
    allContent.push(...videos.map(v => this.videoToRawContent(v)))

    // Fetch comments if requested
    if (includeComments) {
      const comments = await this.fetchComments(videos.slice(0, 20))
      allContent.push(...comments.map(c => this.commentToRawContent(c)))
    }

    // Fetch likes if requested
    if (includeLikes) {
      const likes = await this.fetchLikes(vimeoOptions)
      allContent.push(...likes.map(l => this.videoToRawContent(l.video)))
    }

    return allContent
  }

  /**
   * Fetch videos from user's account
   */
  private async fetchVideos(options: VimeoFetchOptions = {}): Promise<VimeoVideo[]> {
    const { limit = 100 } = options
    const videos: VimeoVideo[] = []

    try {
      let nextPage = `/me/videos?per_page=${Math.min(50, limit)}&sort=manual&direction=desc`

      while (nextPage && videos.length < limit) {
        const response = await this.makeRequest<VimeoAPIResponse<VimeoVideo>>(nextPage)

        if (!response.ok || !response.data) {
          break
        }

        const responseData = response.data as VimeoAPIResponse<VimeoVideo>
        const dataArray = Array.isArray(responseData.data) ? responseData.data : [responseData.data]
        videos.push(...dataArray)

        nextPage = responseData.paging?.next || ''
      }
    } catch (error) {
      if (error instanceof VimeoAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch videos: ${(error as Error).message}`)
    }

    return videos
  }

  /**
   * Fetch comments on videos
   */
  private async fetchComments(videos: VimeoVideo[], maxComments = 100): Promise<VimeoComment[]> {
    const comments: VimeoComment[] = []

    for (const video of videos.slice(0, 20)) {
      if (comments.length >= maxComments) break

      try {
        const videoId = this.getUserIdFromUri(video.uri)
        const response = await this.makeRequest<VimeoAPIResponse<VimeoComment>>(
          `/videos/${videoId}/comments?per_page=${Math.min(50, maxComments - comments.length)}`
        )

        if (response.ok && response.data) {
          const responseData = response.data as VimeoAPIResponse<VimeoComment>
          const dataArray = Array.isArray(responseData.data) ? responseData.data : [responseData.data]
          comments.push(...dataArray)
        }
      } catch (error) {
        console.warn(`Error fetching comments for video: ${(error as Error).message}`)
      }
    }

    return comments
  }

  /**
   * Fetch videos liked by user
   */
  private async fetchLikes(options: VimeoFetchOptions = {}): Promise<VimeoLike[]> {
    const { limit = 50 } = options
    const likes: VimeoLike[] = []

    try {
      let nextPage = `/me/likes?per_page=${Math.min(50, limit)}`

      while (nextPage && likes.length < limit) {
        const response = await this.makeRequest<VimeoAPIResponse<VimeoLike>>(nextPage)

        if (!response.ok || !response.data) {
          break
        }

        const responseData = response.data as VimeoAPIResponse<VimeoLike>
        const dataArray = Array.isArray(responseData.data) ? responseData.data : [responseData.data]
        likes.push(...dataArray)

        nextPage = responseData.paging?.next || ''
      }
    } catch (error) {
      console.warn(`Failed to fetch likes: ${(error as Error).message}`)
    }

    return likes
  }

  /**
   * Fetch user profile
   */
  async fetchUser(): Promise<VimeoUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    await this.authenticate()
    return this.currentUser!
  }

  normalize(raw: RawContent): NormalizedContent {
    const video = raw as unknown as VimeoVideo

    // Extract tags and categories
    const hashtags = video.tags.map(t => t.name)
    const categories = video.categories.map(c => c.name)

    return {
      id: this.getUserIdFromUri(video.uri),
      platform: this.name,
      type: 'post',
      text: `${video.name}\n\n${video.description || ''}`,
      timestamp: video.created_time,
      author: {
        id: this.getUserIdFromUri(video.user.uri),
        username: video.user.name,
        name: video.user.name
      },
      metrics: {
        likes: video.stats.likes,
        replies: video.stats.comments
      },
      metadata: {
        video_id: this.getUserIdFromUri(video.uri),
        link: video.link,
        duration: video.duration,
        tags: hashtags,
        categories,
        privacy: video.privacy.view
      },
      raw: video
    }
  }

  /**
   * Extract personality signals from content
   */
  extractPersonalitySignals(content: RawContent[]) {
    const videos = content as unknown as VimeoVideo[]
    const comments = content.filter((c, i) =>
      (content[i] as unknown as VimeoComment).text !== undefined
    ) as unknown as VimeoComment[]

    // Voice analysis
    const hashtags = new Map<string, number>()

    // Communication patterns
    let totalLength = 0
    let totalDuration = 0

    // Interests
    const categories = new Set<string>()
    const topics = new Set<string>()

    // Privacy preferences
    const privacyPreferences: Record<string, number> = {}

    // Content ratings
    const contentRatings = new Set<string>()

    for (const video of videos) {
      // Extract hashtags
      video.tags.forEach(tag => {
        hashtags.set(tag.name, (hashtags.get(tag.name) || 0) + 1)
        topics.add(tag.name.toLowerCase())
      })

      // Extract categories
      video.categories.forEach(cat => {
        categories.add(cat.name)
      })

      // Track privacy preferences
      const privacy = video.privacy.view
      privacyPreferences[privacy] = (privacyPreferences[privacy] || 0) + 1

      // Track content ratings
      video.content_rating.forEach(rating => contentRatings.add(rating))

      // Track duration
      totalDuration += video.duration

      // Track description length
      totalLength += (video.description || '').length
    }

    const topHashtags = Array.from(hashtags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([tag]) => tag)

    return {
      voice: {
        hashtags: topHashtags,
        commonPhrases: this.extractCommonPhrases(videos)
      },
      communication: {
        averageDescriptionLength: videos.length > 0 ? totalLength / videos.length : 0,
        videoFrequency: videos.length,
        commentFrequency: comments.length
      },
      interests: {
        hashtags: topHashtags,
        tags: topHashtags,
        topics: Array.from(topics).slice(0, 20)
      },
      values: {
        likedTopics: [],
        sharedTopics: topHashtags
      },
      content: {
        averageDuration: videos.length > 0 ? totalDuration / videos.length : 0,
        totalDuration,
        contentRating: Array.from(contentRatings),
        privacyPreferences
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: VimeoFetchOptions = {}): Promise<VimeoAdapterOutput> {
    const content = await this.fetchData(options)

    const videos = content as unknown as VimeoVideo[]
    const comments = content.filter((c, i) =>
      (content[i] as unknown as VimeoComment).text !== undefined
    ) as unknown as VimeoComment[]

    const videoCount = videos.length
    const commentCount = comments.length
    const likeCount = 0
    const totalViews = videos.reduce((sum, v) => sum + v.stats.plays, 0)

    const personalitySignals = this.extractPersonalitySignals(content)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: videos.map(v => `${v.name}\n\n${v.description || ''}`),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['vimeo'],
        videoCount,
        commentCount,
        likeCount,
        totalViews
      },
      personalitySignals
    }
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  private videoToRawContent(video: VimeoVideo): RawContent {
    return {
      id: this.getUserIdFromUri(video.uri),
      type: 'post',
      text: `${video.name}\n\n${video.description || ''}`,
      created_at: video.created_time,
      author: {
        id: this.getUserIdFromUri(video.user.uri),
        username: video.user.name,
        name: video.user.name
      },
      metrics: {
        likes: video.stats.likes,
        replies: video.stats.comments
      },
      metadata: {
        link: video.link,
        duration: video.duration,
        tags: video.tags.map(t => t.name),
        privacy: video.privacy.view
      }
    }
  }

  private commentToRawContent(comment: VimeoComment): RawContent {
    return {
      id: this.getUserIdFromUri(comment.uri),
      type: 'comment',
      text: comment.text,
      created_at: comment.created_on,
      author: {
        id: this.getUserIdFromUri(comment.user.uri),
        username: comment.user.name,
        name: comment.user.name
      },
      metadata: {
        replies_count: comment.replies?.total || 0
      }
    }
  }

  private getUserIdFromUri(uri: string): string {
    return uri.split('/').filter(Boolean).pop() || ''
  }

  private extractCommonPhrases(videos: VimeoVideo[]): string[] {
    const phrases = new Map<string, number>()

    for (const video of videos) {
      const text = (video.description || '').toLowerCase()
      const words = text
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

  private async makeRequest<T>(endpoint: string): Promise<{ ok: boolean; data?: T; status: number }> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Authorization': `Bearer ${this.auth.accessToken}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (response.status === 401 || response.status === 403) {
        throw new VimeoAuthError(`Authentication failed: ${response.statusText}`)
      }

      if (response.status === 404) {
        return { ok: false, status: 404 }
      }

      if (response.status >= 500) {
        throw new VimeoAdapterError(`Server error: ${response.statusText}`, 'SERVER_ERROR', response.status)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      if (error instanceof VimeoAdapterError) {
        throw error
      }
      console.error('Vimeo API request error:', error)
      return { ok: false, status: 0 }
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

export function createVimeoAdapter(
  accessToken: string,
  options?: {
    userId?: string
  }
): VimeoAdapter {
  return new VimeoAdapter({
    accessToken,
    userId: options?.userId
  })
}

export async function fetchUserVimeo(
  accessToken: string,
  options?: VimeoFetchOptions & { userId?: string }
): Promise<VimeoAdapterOutput> {
  const adapter = createVimeoAdapter(accessToken, options)
  return adapter.getStructuredOutput(options)
}
