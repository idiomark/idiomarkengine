/**
 * SoundCloud Adapter Types
 *
 * Type definitions for SoundCloud API
 */

export interface SoundCloudAuth {
  clientId: string
  oauthToken?: string
  userId?: string
}

export interface SoundCloudUser {
  id: number
  username: string
  full_name?: string
  description?: string
  avatar_url: string
  country?: string
  city?: string
  created_at: string
  followers_count: number
  followings_count: number
  track_count: number
  likes_count: number
  playlist_count: number
}

export interface SoundCloudTrack {
  id: number
  title: string
  description?: string
  duration: number
  genre?: string
  release_date?: string
  created_at: string
  playback_count: number
  download_count: number
  favoritings_count: number
  comment_count: number
  stream_url: string
  artwork_url?: string
  user: SoundCloudUser
  license: string
  bpm?: number
  key_signature?: string
}

export interface SoundCloudComment {
  id: number
  body: string
  created_at: string
  timestamp: number
  user: SoundCloudUser
  track_id: number
}

export interface SoundCloudPlaylist {
  id: number
  title: string
  description?: string
  created_at: string
  duration: number
  track_count: number
  user: SoundCloudUser
}

export interface SoundCloudLike {
  id: number
  created_at: string
  track: SoundCloudTrack
}

export interface SoundCloudFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
  includeLikes?: boolean
}

export interface SoundCloudAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    trackCount: number
    commentCount: number
    likeCount: number
  }
  personalitySignals?: {
    voice: {
      genres: string[]
      commonPhrases: string[]
    }
    communication: {
      averageDescriptionLength: number
      trackFrequency: number
    }
    interests: {
      genres: string[]
      topics: string[]
    }
    values: {
      likedGenres: string[]
      sharedGenres: string[]
    }
    content: {
      averageDuration: number
      totalDuration: number
      licenseTypes: Record<string, number>
    }
  }
}
