/**
 * Threads Adapter Types
 *
 * Type definitions for Threads.net API
 */

export interface ThreadsAuth {
  accessToken: string
  userId?: string
  username?: string
}

export interface ThreadsUser {
  id: string
  username: string
  threads_profile_picture_url?: string
  threads_biography?: string
  follower_count: number
  following_count: number
  is_verified: boolean
  account_type: 'public' | 'private'
  account_creation_time?: string
}

export interface ThreadsPost {
  id: string
  text: string
  media_type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'CAROUSEL'
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
  author: ThreadsUser
  quote_post_id?: string
  reply_post_id?: string
  root_post_id?: string
  has_more_comments: boolean
  quantity_of_likes: number
  quantity_of_comments: number
  quantity_of_quoted_posts: number
  quote_post?: ThreadsPost
}

export interface ThreadsMedia {
  id: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL'
  media_url: string
  thumbnail_url?: string
  thumbnail_urls?: string[]
  width?: number
  height?: number
  duration?: number
}

export interface ThreadsReply {
  id: string
  text: string
  timestamp: string
  author: ThreadsUser
  media_type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'CAROUSEL'
  media_url?: string
  has_more_comments: boolean
  quantity_of_likes: number
  quantity_of_comments: number
  quoted_post_id?: string
}

export interface ThreadsAPIResponse<T> {
  data?: T | T[]
  paging?: {
    next?: string
    previous?: string
    cursors?: {
      before?: string
      after?: string
    }
  }
  error?: {
    message: string
    type: string
    code: number
  }
  errors?: Array<{
    message: string
    type: string
    code: number
  }>
}

export interface ThreadsInsights {
  views: number
  likes: number
  comments: number
  shares: number
  quote_posts: number
  demographic_distribution?: {
    age_ranges: Array<{ range: string; percentage: number }>
    genders: Array<{ gender: string; percentage: number }>
    countries: Array<{ country: string; percentage: number }>
  }
}

export interface ThreadsFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includeQuotes?: boolean
  includeMedia?: boolean
}

export interface ThreadsAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    postCount: number
    replyCount: number
    quoteCount: number
    mediaCount: number
  }
  personalitySignals?: {
    voice: {
      hashtags: string[]
      emojiUsage: Array<{ emoji: string; count: number }>
      commonPhrases: string[]
    }
    communication: {
      threadCount: number
      replyCount: number
      selfReplyCount: number
      averagePostLength: number
    }
    interests: {
      hashtags: string[]
      mentions: string[]
      topics: string[]
    }
    values: {
      likedTopics: string[]
      sharedTopics: string[]
    }
    media: {
      imageCount: number
      videoCount: number
      carouselCount: number
    }
  }
}
