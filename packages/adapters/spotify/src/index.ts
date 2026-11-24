/**
 * Spotify Adapter for Idiomark
 *
 * Fetches tracks, playlists, and artists from Spotify
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  SpotifyAuth,
  SpotifyUser,
  SpotifyTrack,
  SpotifyPlaylist,
  SpotifyArtist,
  SpotifyFetchOptions,
  SpotifyAdapterOutput
} from './types'

export type {
  SpotifyAuth,
  SpotifyUser,
  SpotifyTrack,
  SpotifyPlaylist,
  SpotifyArtist,
  SpotifyFetchOptions,
  SpotifyAdapterOutput
}

export class SpotifyAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'SpotifyAdapterError'
  }
}

export class SpotifyAdapter implements PlatformAdapter {
  readonly name = 'spotify'
  private auth: SpotifyAuth
  private baseURL = 'https://api.spotify.com/v1'
  private currentUser?: SpotifyUser

  constructor(auth: SpotifyAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<SpotifyUser>('/me')

      if (!response.ok || !response.data) {
        throw new SpotifyAdapterError('Invalid access token', 'AUTH_FAILED', 401)
      }

      this.currentUser = response.data
      this.auth.userId = response.data.id
      return true
    } catch (error) {
      if (error instanceof SpotifyAdapterError) {
        throw error
      }
      return false
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const spotifyOptions = options as SpotifyFetchOptions

    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new SpotifyAdapterError('Spotify authentication failed', 'AUTH_FAILED')
      }
    }

    const allContent: RawContent[] = []

    // Fetch top artists
    const artists = await this.fetchTopArtists(spotifyOptions)
    allContent.push(...artists.map(a => this.artistToRawContent(a)))

    // Fetch playlists if requested
    if (spotifyOptions.includePlaylists) {
      const playlists = await this.fetchPlaylists(spotifyOptions)
      allContent.push(...playlists.map(p => this.playlistToRawContent(p)))
    }

    // Fetch recently played tracks
    const tracks = await this.fetchRecentTracks(spotifyOptions)
    allContent.push(...tracks.map(t => this.trackToRawContent(t)))

    return allContent
  }

  private async fetchTopArtists(options: SpotifyFetchOptions = {}): Promise<SpotifyArtist[]> {
    const { limit = 50, timeRange = 'medium_term' } = options

    try {
      const response = await this.makeRequest<{ items: SpotifyArtist[] }>(
        `/me/top/artists?limit=${limit}&time_range=${timeRange}`
      )
      return response.data?.items || []
    } catch {
      return []
    }
  }

  private async fetchPlaylists(options: SpotifyFetchOptions = {}): Promise<SpotifyPlaylist[]> {
    const { limit = 50 } = options

    try {
      const response = await this.makeRequest<{ items: SpotifyPlaylist[] }>(
        `/me/playlists?limit=${limit}`
      )
      return response.data?.items || []
    } catch {
      return []
    }
  }

  private async fetchRecentTracks(options: SpotifyFetchOptions = {}): Promise<SpotifyTrack[]> {
    const { limit = 50 } = options

    try {
      const response = await this.makeRequest<{ items: Array<{ track: SpotifyTrack }> }>(
        `/me/player/recently-played?limit=${limit}`
      )
      return response.data?.items.map(i => i.track) || []
    } catch {
      return []
    }
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  private artistToRawContent(artist: SpotifyArtist): RawContent {
    return {
      id: artist.id,
      type: 'post',
      text: artist.name,
      created_at: new Date().toISOString(),
      author: {
        id: this.auth.userId || '',
        username: 'user',
        name: 'User'
      },
      metadata: {
        genres: artist.genres,
        popularity: artist.popularity,
        followers: artist.followers.total
      }
    }
  }

  private playlistToRawContent(playlist: SpotifyPlaylist): RawContent {
    return {
      id: playlist.id,
      type: 'post',
      text: `${playlist.name}\n\n${playlist.description || ''}`,
      created_at: new Date().toISOString(),
      author: {
        id: playlist.owner.id,
        username: playlist.owner.display_name,
        name: playlist.owner.display_name
      },
      metadata: {
        track_count: playlist.tracks.total,
        public: playlist.public,
        collaborative: playlist.collaborative
      }
    }
  }

  private trackToRawContent(track: SpotifyTrack): RawContent {
    const artists = track.artists.map(a => a.name).join(', ')
    const text = `${track.name} by ${artists}`

    return {
      id: track.id,
      type: 'post',
      text,
      created_at: track.album.release_date,
      author: {
        id: track.artists[0]?.id || '',
        username: artists,
        name: artists
      },
      metadata: {
        album: track.album.name,
        duration_ms: track.duration_ms,
        explicit: track.explicit,
        popularity: track.popularity
      }
    }
  }

  async getStructuredOutput(options: SpotifyFetchOptions = {}): Promise<SpotifyAdapterOutput> {
    const content = await this.fetchData(options)

    // Extract artists, playlists, tracks from mixed content
    const artists = content.filter((c, i) => {
      const item = content[i] as unknown as { metadata?: { genres?: string[] } }
      return item.metadata?.genres !== undefined
    }) as unknown as SpotifyArtist[]

    const playlists = content.filter(c => c.metadata?.track_count !== undefined)

    const tracks = content.filter(c => c.metadata?.duration_ms !== undefined)

    // Extract genres from artists
    const genres = new Map<string, number>()
    for (const artist of artists) {
      artist.genres?.forEach(g => {
        genres.set(g, (genres.get(g) || 0) + 1)
      })
    }

    const topGenres = Array.from(genres.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([g]) => g)

    const personalitySignals = {
      voice: {
        genres: topGenres,
        favoriteArtists: artists.slice(0, 10).map(a => a.name)
      },
      communication: {
        playlistCount: playlists.length,
        averagePlaylistSize: 0
      },
      interests: {
        genres: topGenres,
        artists: artists.slice(0, 20).map(a => a.name),
        moods: []
      },
      values: {
        musicalTastes: topGenres,
        discoveryRatio: 0
      },
      content: {
        averageTrackDuration: 0,
        explicitContentRatio: 0,
        topDecades: []
      }
    }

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
        sources: ['spotify'],
        trackCount: tracks.length,
        playlistCount: playlists.length,
        artistCount: artists.length
      },
      personalitySignals
    }
  }

  private async makeRequest<T>(endpoint: string): Promise<{ ok: boolean; data?: T; status: number }> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Authorization': `Bearer ${this.auth.accessToken}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (response.status === 401 || response.status === 403) {
        return { ok: false, status: response.status }
      }

      if (response.status === 429) {
        return { ok: false, status: 429 }
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Spotify API request error:', error)
      return { ok: false, status: 0 }
    }
  }
}

export function createSpotifyAdapter(
  accessToken: string,
  options?: { userId?: string }
): SpotifyAdapter {
  return new SpotifyAdapter({
    accessToken,
    userId: options?.userId
  })
}

export async function fetchUserSpotify(
  accessToken: string,
  options?: SpotifyFetchOptions & { userId?: string }
): Promise<SpotifyAdapterOutput> {
  const adapter = createSpotifyAdapter(accessToken, options)
  return adapter.getStructuredOutput(options)
}
