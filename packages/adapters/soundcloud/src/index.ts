/**
 * SoundCloud Adapter for Idiomark
 *
 * Fetches tracks, comments, and likes from SoundCloud
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  SoundCloudAuth,
  SoundCloudUser,
  SoundCloudTrack,
  SoundCloudComment,
  SoundCloudLike,
  SoundCloudFetchOptions,
  SoundCloudAdapterOutput
} from './types'

export type {
  SoundCloudAuth,
  SoundCloudUser,
  SoundCloudTrack,
  SoundCloudComment,
  SoundCloudLike,
  SoundCloudFetchOptions,
  SoundCloudAdapterOutput
}

export class SoundCloudAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'SoundCloudAdapterError'
  }
}

export class SoundCloudAdapter implements PlatformAdapter {
  readonly name = 'soundcloud'
  private auth: SoundCloudAuth
  private baseURL = 'https://api.soundcloud.com'
  private currentUser?: SoundCloudUser

  constructor(auth: SoundCloudAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    if (!this.auth.oauthToken) {
      return false
    }

    try {
      const response = await this.makeRequest<SoundCloudUser>('/me')
      if (response.ok && response.data) {
        this.currentUser = response.data
        this.auth.userId = response.data.id.toString()
        return true
      }
      return false
    } catch (error) {
      console.error('SoundCloud authentication error:', error)
      return false
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const scOptions = options as SoundCloudFetchOptions

    if (!this.auth.userId) {
      await this.authenticate()
    }

    const allContent: RawContent[] = []

    // Fetch tracks
    const tracks = await this.fetchTracks(scOptions)
    allContent.push(...tracks.map(t => this.trackToRawContent(t)))

    // Fetch comments if requested
    if (scOptions.includeComments) {
      const comments = await this.fetchComments(tracks.slice(0, 20))
      allContent.push(...comments.map(c => this.commentToRawContent(c)))
    }

    // Fetch likes if requested
    if (scOptions.includeLikes) {
      const likes = await this.fetchLikes(scOptions)
      allContent.push(...likes.map(l => this.trackToRawContent(l.track)))
    }

    return allContent
  }

  private async fetchTracks(options: SoundCloudFetchOptions = {}): Promise<SoundCloudTrack[]> {
    const { limit = 100 } = options

    if (!this.auth.userId) {
      return []
    }

    try {
      const response = await this.makeRequest<SoundCloudTrack[]>(
        `/users/${this.auth.userId}/tracks?limit=${limit}&order=created_at`
      )
      return response.data || []
    } catch {
      return []
    }
  }

  private async fetchComments(tracks: SoundCloudTrack[]): Promise<SoundCloudComment[]> {
    const comments: SoundCloudComment[] = []

    for (const track of tracks.slice(0, 20)) {
      try {
        const response = await this.makeRequest<SoundCloudComment[]>(
          `/tracks/${track.id}/comments?limit=50`
        )
        if (response.data) {
          comments.push(...response.data)
        }
      } catch {
        // Skip track on error
      }
    }

    return comments
  }

  private async fetchLikes(options: SoundCloudFetchOptions = {}): Promise<SoundCloudLike[]> {
    const { limit = 50 } = options

    if (!this.auth.userId) {
      return []
    }

    try {
      const response = await this.makeRequest<SoundCloudLike[]>(
        `/users/${this.auth.userId}/favorites?limit=${limit}`
      )
      return response.data || []
    } catch {
      return []
    }
  }

  normalize(raw: RawContent): NormalizedContent {
    const track = raw as unknown as SoundCloudTrack

    return {
      id: track.id.toString(),
      platform: this.name,
      type: 'post',
      text: `${track.title}\n\n${track.description || ''}`,
      timestamp: track.created_at,
      author: {
        id: track.user.id.toString(),
        username: track.user.username,
        name: track.user.full_name || track.user.username
      },
      metrics: {
        likes: track.favoritings_count,
        replies: track.comment_count
      },
      metadata: {
        genre: track.genre,
        duration: track.duration,
        bpm: track.bpm
      },
      raw: track
    }
  }

  private trackToRawContent(track: SoundCloudTrack): RawContent {
    return {
      id: track.id.toString(),
      type: 'post',
      text: `${track.title}\n\n${track.description || ''}`,
      created_at: track.created_at,
      author: {
        id: track.user.id.toString(),
        username: track.user.username,
        name: track.user.full_name || track.user.username
      },
      metrics: {
        likes: track.favoritings_count,
        replies: track.comment_count
      },
      metadata: {
        genre: track.genre,
        duration: track.duration,
        license: track.license
      }
    }
  }

  private commentToRawContent(comment: SoundCloudComment): RawContent {
    return {
      id: comment.id.toString(),
      type: 'comment',
      text: comment.body,
      created_at: comment.created_at,
      author: {
        id: comment.user.id.toString(),
        username: comment.user.username,
        name: comment.user.full_name || comment.user.username
      },
      metadata: {
        track_id: comment.track_id,
        timestamp: comment.timestamp
      }
    }
  }

  async getStructuredOutput(options: SoundCloudFetchOptions = {}): Promise<SoundCloudAdapterOutput> {
    const content = await this.fetchData(options)

    const tracks = content as unknown as SoundCloudTrack[]
    const comments = content.filter((c, i) =>
      (content[i] as unknown as SoundCloudComment).body !== undefined
    ) as unknown as SoundCloudComment[]

    const genres = new Map<string, number>()
    for (const track of tracks) {
      if (track.genre) {
        genres.set(track.genre, (genres.get(track.genre) || 0) + 1)
      }
    }

    const personalitySignals = {
      voice: {
        genres: Array.from(genres.keys()).slice(0, 10),
        commonPhrases: []
      },
      communication: {
        averageDescriptionLength: tracks.reduce((sum, t) => sum + (t.description?.length || 0), 0) / tracks.length,
        trackFrequency: tracks.length
      },
      interests: {
        genres: Array.from(genres.keys()).slice(0, 10),
        topics: []
      },
      values: {
        likedGenres: [],
        sharedGenres: Array.from(genres.keys()).slice(0, 10)
      },
      content: {
        averageDuration: tracks.reduce((sum, t) => sum + t.duration, 0) / tracks.length,
        totalDuration: tracks.reduce((sum, t) => sum + t.duration, 0),
        licenseTypes: {}
      }
    }

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: tracks.map(t => `${t.title}\n\n${t.description || ''}`),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['soundcloud'],
        trackCount: tracks.length,
        commentCount: comments.length,
        likeCount: 0
      },
      personalitySignals
    }
  }

  private async makeRequest<T>(endpoint: string): Promise<{ ok: boolean; data?: T; status: number }> {
    const headers: Record<string, string> = {
      'Accept': 'application/json'
    }

    if (this.auth.oauthToken) {
      headers['Authorization'] = `OAuth ${this.auth.oauthToken}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('SoundCloud API request error:', error)
      return { ok: false, status: 0 }
    }
  }
}

export function createSoundCloudAdapter(
  clientId: string,
  options?: { oauthToken?: string; userId?: string }
): SoundCloudAdapter {
  return new SoundCloudAdapter({
    clientId,
    oauthToken: options?.oauthToken,
    userId: options?.userId
  })
}

export async function fetchUserSoundCloud(
  clientId: string,
  options?: SoundCloudFetchOptions & { oauthToken?: string; userId?: string }
): Promise<SoundCloudAdapterOutput> {
  const adapter = createSoundCloudAdapter(clientId, options)
  return adapter.getStructuredOutput(options)
}
