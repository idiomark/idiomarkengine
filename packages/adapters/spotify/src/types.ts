/**
 * Spotify Adapter Types
 *
 * Type definitions for Spotify Web API
 */

export interface SpotifyAuth {
  accessToken: string
  userId?: string
}

export interface SpotifyUser {
  id: string
  display_name: string
  email?: string
  country?: string
  product: 'premium' | 'free'
  images: Array<{
    url: string
    height: number
    width: number
  }>
  followers: {
    total: number
  }
  external_urls: {
    spotify: string
  }
}

export interface SpotifyTrack {
  id: string
  name: string
  duration_ms: number
  explicit: boolean
  popularity: number
  album: {
    id: string
    name: string
    release_date: string
    images: Array<{
      url: string
      height: number
      width: number
    }>
  }
  artists: Array<{
    id: string
    name: string
    genres?: string[]
  }>
  external_urls: {
    spotify: string
  }
}

export interface SpotifyPlaylist {
  id: string
  name: string
  description?: string
  public: boolean
  collaborative: boolean
  owner: {
    id: string
    display_name: string
  }
  tracks: {
    total: number
    items: Array<{
      added_at: string
      track: SpotifyTrack
    }>
  }
  external_urls: {
    spotify: string
  }
}

export interface SpotifyArtist {
  id: string
  name: string
  genres: string[]
  popularity: number
  followers: {
    total: number
  }
  images: Array<{
    url: string
    height: number
    width: number
  }>
  external_urls: {
    spotify: string
  }
}

export interface SpotifyAlbum {
  id: string
  name: string
  release_date: string
  total_tracks: number
  artists: Array<{
    id: string
    name: string
  }>
  images: Array<{
    url: string
    height: number
    width: number
  }>
  external_urls: {
    spotify: string
  }
}

export interface SpotifyFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includePlaylists?: boolean
  includeTopArtists?: boolean
  timeRange?: 'short_term' | 'medium_term' | 'long_term'
}

export interface SpotifyAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    trackCount: number
    playlistCount: number
    artistCount: number
  }
  personalitySignals?: {
    voice: {
      genres: string[]
      favoriteArtists: string[]
    }
    communication: {
      playlistCount: number
      averagePlaylistSize: number
    }
    interests: {
      genres: string[]
      artists: string[]
      moods: string[]
    }
    values: {
      musicalTastes: string[]
      discoveryRatio: number
    }
    content: {
      averageTrackDuration: number
      explicitContentRatio: number
      topDecades: string[]
    }
  }
}
