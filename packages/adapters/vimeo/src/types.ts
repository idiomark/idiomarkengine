/**
 * Vimeo Adapter Types
 *
 * Type definitions for Vimeo API
 */

export interface VimeoAuth {
  accessToken: string
  userId?: string
}

export interface VimeoUser {
  uri: string
  name: string
  link: string
  location?: string
  bio?: string
  created_time: string
  pictures: {
    base_link: string
  }
  metadata: {
    connections: {
      videos: string
      likes: string
      appears_in: string
    }
  }
  account: string
  locale: string
}

export interface VimeoVideo {
  uri: string
  name: string
  description?: string
  link: string
  duration: number
  width: number
  height: number
  created_time: string
  modified_time: string
  release_time?: string
  content_rating: string[]
  pictures: {
    uri: string
    active: boolean
    sizes: Array<{
      width: number
      height: number
      link: string
    }>
  }
  tags: Array<{
    name: string
    canonical: string
    uri: string
  }>
  categories: Array<{
    name: string
    uri: string
  }>
  stats: {
    plays: number
    likes: number
    comments: number
  }
  user: VimeoUser
  embed: {
    html: string
  }
  privacy: {
    view: 'anybody' | 'nobody' | 'password' | 'unlisted'
    embed: 'public' | 'private'
    download: boolean
    add: boolean
    comments: 'anybody' | 'nobody'
  }
  license?: string
}

export interface VimeoComment {
  uri: string
  text: string
  created_on: string
  replies?: {
    uri: string
    total: number
  }
  user: {
    uri: string
    name: string
    link: string
    pictures?: {
      uri: string
    }
  }
  metadata: {
    connections: {
      replies: string
    }
  }
}

export interface VimeoLike {
  uri: string
  video: VimeoVideo
  created_time: string
}

export interface VimeoTag {
  name: string
  canonical: string
  uri: string
  metadata?: {
    connections: {
      videos: string
    }
  }
}

export interface VimeoCategory {
  name: string
  uri: string
  icon: string
  top?: number
}

export interface VimeoAPIResponse<T> {
  data: T | T[]
  paging?: {
    next: string | null
    previous: string | null
    first: string | null
    last: string | null
  }
  total: number
  page: number
  per_page: number
}

export interface VimeoFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
  includeLikes?: boolean
}

export interface VimeoAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    videoCount: number
    commentCount: number
    likeCount: number
    totalViews: number
  }
  personalitySignals?: {
    voice: {
      hashtags: string[]
      commonPhrases: string[]
    }
    communication: {
      averageDescriptionLength: number
      videoFrequency: number
      commentFrequency: number
    }
    interests: {
      tags: string[]
      categories: string[]
      topics: string[]
    }
    values: {
      likedTopics: string[]
      sharedTopics: string[]
    }
    content: {
      averageDuration: number
      totalDuration: number
      contentRating: string[]
      privacyPreferences: Record<string, number>
    }
  }
}
