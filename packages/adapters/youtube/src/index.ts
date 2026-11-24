/**
 * YouTube Adapter for Idiomark
 *
 * Fetches user data, videos, comments, descriptions, playlists, and channel info from YouTube
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export interface YouTubeAuth {
  apiKey: string
  channelId?: string
}

export interface YouTubeChannel {
  kind: string
  etag: string
  id: string
  snippet: {
    title: string
    description: string
    customUrl: string
    publishedAt: string
    thumbnails: any
    defaultLanguage: string
    localized: any
  }
  contentDetails: {
    relatedPlaylists: {
      likes: string
      favorites: string
      uploads: string
    }
  }
  statistics: {
    viewCount: string
    subscriberCount: string
    hiddenSubscriberCount: boolean
    videoCount: string
  }
}

export interface YouTubeVideo {
  kind: string
  etag: string
  id: string
  snippet: {
    publishedAt: string
    channelId: string
    title: string
    description: string
    thumbnails: any
    channelTitle: string
    tags: string[]
    categoryId: string
    liveBroadcastContent: any
    localized: any
  }
  contentDetails: {
    duration: string
    dimension: string
    definition: string
    caption: string
    licensedContent: boolean
    regionRestriction: any
    contentRating: any
  }
  statistics: {
    viewCount: string
    likeCount: string
    favoriteCount: string
    commentCount: string
  }
}

export interface YouTubeComment {
  kind: string
  etag: string
  id: string
  snippet: {
    channelId: string
    videoId: string
    textDisplay: string
    textOriginal: string
    authorDisplayName: string
    authorProfileImageUrl: string
    authorChannelUrl: string
    authorChannelId: string
    canRate: boolean
    viewerRating: string
    likeCount: number
    publishedAt: string
    updatedAt: string
  }
}

export interface YouTubeAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class YouTubeAdapter implements PlatformAdapter {
  readonly name = 'youtube'
  private auth: YouTubeAuth
  private baseURL = 'https://www.googleapis.com/youtube/v3'

  // Rate limiting (YouTube: 10,000 quota units per day)
  private quotaUsed = 0
  private dailyQuota = 10000

  // Cached user data
  private channelData?: YouTubeChannel

  constructor(auth: YouTubeAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with YouTube and optionally fetch channel info
   */
  async authenticate(): Promise<boolean> {
    try {
      // YouTube API key authentication - no user endpoint
      // Channel ID must be provided or looked up
      if (this.auth.channelId) {
        const response = await this.makeRequest<{ items: YouTubeChannel[] }>(
          `/channels?part=snippet,contentDetails,statistics&id=${this.auth.channelId}`
        )

        if (response.ok && response.data?.items?.[0]) {
          this.channelData = response.data.items[0]
          return true
        }
      }

      return true // API key is valid
    } catch (error) {
      console.error('YouTube authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from YouTube for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    if (!this.auth.channelId) {
      throw new Error('YouTube channelId is required for data fetching')
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch channel info
      const channel = await this.fetchChannelInfo()
      if (channel) {
        allContent.push(this.channelToRawContent(channel))
        sources.push('channel')
      }

      // 2. Fetch videos
      const videos = await this.fetchVideos({ limit, startDate, endDate })
      allContent.push(...videos.map(v => this.videoToRawContent(v)))
      sources.push('videos')

      // 3. Fetch comments if requested
      if (includeReplies) {
        const comments = await this.fetchComments({ limit, startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch YouTube data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw YouTube content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch channel data
   */
  async fetchChannelInfo(): Promise<YouTubeChannel | null> {
    try {
      const response = await this.makeRequest<{ items: YouTubeChannel[] }>(
        `/channels?part=snippet,contentDetails,statistics&id=${this.auth.channelId}`
      )

      if (response.ok && response.data?.items?.[0]) {
        return response.data.items[0]
      }

      return null
    } catch {
      return null
    }
  }

  /**
   * Fetch videos from channel
   */
  async fetchVideos(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<YouTubeVideo[]> {
    const { limit = 100, startDate, endDate } = options
    const videos: YouTubeVideo[] = []

    try {
      // Get uploads playlist ID
      const channel = await this.fetchChannelInfo()
      if (!channel?.contentDetails?.relatedPlaylists?.uploads) {
        return videos
      }

      const uploadsPlaylistId = channel.contentDetails.relatedPlaylists.uploads

      // Get videos from playlist
      const response = await this.makeRequest<{ items: YouTubeVideo[], nextPageToken?: string }>(
        `/playlistItems?part=snippet,contentDetails,statistics&playlistId=${uploadsPlaylistId}&maxResults=${limit}`
      )

      if (response.ok && response.data?.items) {
        for (const video of response.data.items) {
          // Filter by date range if specified
          if (startDate && video.snippet.publishedAt < startDate.toISOString()) continue
          if (endDate && video.snippet.publishedAt > endDate.toISOString()) continue
          videos.push(video)
        }
      }
    } catch (error) {
      console.error('Error fetching YouTube videos:', error)
    }

    return videos.slice(0, limit)
  }

  /**
   * Fetch comments from user's videos
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<YouTubeComment[]> {
    const { limit = 100 } = options
    const comments: YouTubeComment[] = []

    try {
      // First get videos to fetch comments from
      const videos = await this.fetchVideos({ limit: 20 })

      for (const video of videos.slice(0, 10)) {
        if (comments.length >= limit) break

        try {
          const response = await this.makeRequest<{ items: YouTubeComment[] }>(
            `/commentThreads?part=snippet&videoId=${video.id}&maxResults=${Math.min(20, limit - comments.length)}`
          )

          if (response.ok && response.data?.items) {
            for (const item of response.data.items) {
              const comment = item.snippet.topLevelComment?.snippet || item.snippet
              if (comment) {
                comments.push(comment as YouTubeComment)
              }
            }
          }
        } catch {
          // Skip videos with no comments
        }
      }
    } catch (error) {
      console.error('Error fetching YouTube comments:', error)
    }

    return comments.slice(0, limit)
  }

  /**
   * Convert channel to raw content
   */
  private channelToRawContent(channel: YouTubeChannel): RawContent {
    const textParts = [
      channel.snippet.title,
      channel.snippet.description || '',
      `${channel.statistics.subscriberCount} subscribers`
    ].filter(Boolean).join('\n\n')

    return {
      id: `channel_${channel.id}`,
      type: 'channel',
      text: textParts,
      created_at: channel.snippet.publishedAt,
      author: {
        id: channel.id,
        username: channel.snippet.title,
        name: channel.snippet.title
      },
      metrics: {
        subscribers: parseInt(channel.statistics.subscriberCount),
        views: parseInt(channel.statistics.viewCount),
        videos: parseInt(channel.statistics.videoCount)
      },
      metadata: {
        channel: {
          custom_url: channel.snippet.customUrl,
          country: channel.snippet.country
        }
      }
    }
  }

  /**
   * Convert video to raw content
   */
  private videoToRawContent(video: YouTubeVideo): RawContent {
    const textParts = [
      video.snippet.title,
      video.snippet.description || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `video_${video.id}`,
      type: 'video',
      text: textParts,
      created_at: video.snippet.publishedAt,
      author: {
        id: video.snippet.channelId,
        username: video.snippet.channelTitle,
        name: video.snippet.channelTitle
      },
      metrics: {
        likes: parseInt(video.statistics.likeCount),
        views: parseInt(video.statistics.viewCount),
        comments: parseInt(video.statistics.commentCount)
      },
      metadata: {
        video: {
          duration: video.contentDetails.duration,
          definition: video.contentDetails.definition,
          tags: video.snippet.tags,
          category_id: video.snippet.categoryId
        }
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: YouTubeComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.snippet.textOriginal,
      created_at: comment.snippet.publishedAt,
      author: {
        id: comment.snippet.authorChannelId,
        username: comment.snippet.authorDisplayName,
        name: comment.snippet.authorDisplayName
      },
      metrics: {
        likes: comment.snippet.likeCount
      },
      metadata: {
        video_id: comment.snippet.videoId,
        updated_at: comment.snippet.updatedAt
      }
    }
  }

  /**
   * Extract raw text content from YouTube data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<YouTubeAdapterOutput> {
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
   * Make an authenticated request to YouTube API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkQuota()

    const url = new URL(`${this.baseURL}${endpoint}`)
    url.searchParams.set('key', this.auth.apiKey)

    try {
      const response = await fetch(url.toString())

      if (response.status === 403) {
        throw new Error('YouTube API quota exceeded or API key invalid')
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      // Estimate quota usage (most calls cost ~100 units)
      this.quotaUsed += 100

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('YouTube API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching quota limits
   */
  private async checkQuota(): Promise<void> {
    if (this.quotaUsed >= this.dailyQuota * 0.9) {
      throw new Error('YouTube daily quota nearly exceeded. Please try again tomorrow.')
    }
  }
}
