/**
 * Instagram Graph API Types
 *
 * Complete type definitions for Instagram Graph API
 * https://developers.facebook.com/docs/instagram-api/
 */

// ============================================
// Authentication Types
// ============================================

export interface InstagramAuth {
  accessToken: string
  userId?: string
}

// ============================================
// User Types
// ============================================

export interface InstagramUser {
  id: string
  username: string
  account_type?: 'MEDIA' | 'BUSINESS' | 'CREATOR'
  biography?: string
  website_url?: string
  profile_picture_url?: string
  follows_count: number
  followers_count: number
  media_count: number
  ig_id?: string
  name?: string
  mentioned_comment?: InstagramMention
  mentioned_media?: InstagramMention
}

export interface InstagramMention {
  id: string
  username: string
  profile_picture_url?: string
}

// ============================================
// Media Types
// ============================================

export interface InstagramMedia {
  id: string
  ig_id?: string
  caption?: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  media_url: string
  permalink: string
  thumbnail_url?: string
  timestamp: string
  username: string
  like_count: number
  comments_count: number
  is_comment_enabled: boolean
  children?: InstagramMedia[]
  video_title?: string
  video_url?: string
  comments?: InstagramComment[]
  insights?: InstagramInsight[]
  hashtags?: InstagramHashtag[]
  tagged_user?: InstagramUser
}

// ============================================
// Comment Types
// ============================================

export interface InstagramComment {
  id: string
  text: string
  timestamp: string
  like_count: number
  media?: InstagramMedia
  parent?: InstagramComment
  replies?: InstagramComment[]
  username?: string
  hidden?: boolean
  user?: InstagramUser
}

// ============================================
// Story Types
// ============================================

export interface InstagramStory {
  id: string
  ig_id?: string
  caption?: string
  media_type: 'IMAGE' | 'VIDEO'
  media_url: string
  timestamp: string
  username: string
  like_count?: number
  comments_count?: number
  is_comment_enabled?: boolean
  expiration_timestamp?: string
  thumbnail_url?: string
  video_url?: string
  stickers?: InstagramStorySticker[]
  mentions?: InstagramMention[]
  hashtags?: InstagramHashtag[]
}

export interface InstagramStorySticker {
  id: string
  type: string
  x_coordinates: number
  y_coordinates:  number
  width: number
  height: number
  custom_username?: string
  display_name?: string
  profile_picture_url?: string
}

// ============================================
// Reel Types
// ============================================

export interface InstagramReel {
  id: string
  ig_id?: string
  caption?: string
  media_type: 'VIDEO'
  media_url: string
  permalink: string
  thumbnail_url?: string
  timestamp: string
  username: string
  like_count: number
  comments_count: number
  is_comment_enabled: boolean
  video_title?: string
  video_url?: string
  duration?: number
  views?: number
  plays?: number
  reach?: number
  shares?: number
  comments?: InstagramComment[]
  hashtags?: InstagramHashtag[]
}

// ============================================
// Hashtag Types
// ============================================

export interface InstagramHashtag {
  id: string
  name: string
}

export interface InstagramHashtagResponse {
  data?: InstagramHashtag[]
  paging?: InstagramPaging
}

// ============================================
// Insight Types
// ============================================

export interface InstagramInsight {
  name: string
  period: string
  values: Array<{
    value: number | string
  }]
  description?: string
  title?: string
}

// ============================================
// Container Types
// ============================================

export interface InstagramMediaContainer {
  id: string
  status: 'IN_PROGRESS' | 'FINISHED' | 'ERROR'
  status_code?: string
}

export interface InstagramMediaPublishingLimit {
  config: {
    quota_total: number
    quota_duration: number
  }
  quota_usage: number
}

// ============================================
// Pagination Types
// ============================================

export interface InstagramPaging {
  cursors?: {
    before: string
    after: string
  }
  next?: string
  previous?: string
}

// ============================================
// API Response Types
// ============================================

export interface InstagramAPIResponse<T = InstagramMedia> {
  data?: T | T[]
  paging?: InstagramPaging
  error?: InstagramError
  summary?: {
    total_count?: number
    total_like_count?: number
    total_comment_count?: number
  }
}

export interface InstagramUserResponse extends InstagramAPIResponse<InstagramUser> {
  data?: InstagramUser
}

export interface InstagramMediaResponse extends InstagramAPIResponse<InstagramMedia> {
  data?: InstagramMedia[]
}

export interface InstagramCommentResponse extends InstagramAPIResponse<InstagramComment> {
  data?: InstagramComment[]
}

// ============================================
// Discovery Types
// ============================================

export interface InstagramDiscoverResponse {
  data?: InstagramMedia[]
  paging?: InstagramPaging
  summary?: {
    total_count: number
  }
}

// ============================================
// Error Types
// ============================================

export interface InstagramError {
  message: string
  type: string
  code: number
  error_subcode?: number
  error_user_title?: string
  error_user_msg?: string
  fbtrace_id?: string
}

// ============================================
// Rate Limit Types
// ============================================

export interface InstagramRateLimit {
  limit: number
  remaining: number
  reset: number
}

// Instagram specific rate limit info
// Business Discovery: 200 requests per hour per user
// Graph API: Generally 200 calls per hour per user access token
export interface InstagramRateLimitInfo {
  hourlyLimit: number
  callsRemaining: number
  resetTime: number
}

// ============================================
// Adapter-specific Types
// ============================================

export interface InstagramAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    mediaCount: number
    commentCount: number
    storyCount: number
    reelCount: number
  }
  personalitySignals?: {
    visual: {
      imageCount: number
      videoCount: number
      carouselCount: number
      avgMediaPerPost: number
    }
    engagement: {
      avgLikes: number
      avgComments: number
      mostEngagingTopics: string[]
    }
    hashtags: {
      mostUsed: string[]
      frequency: number
    }
    timing: {
      postingFrequency: number
      mostActiveDays: string[]
    }
  }
}

export interface InstagramFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includeStories?: boolean
  includeReels?: boolean
  includeComments?: boolean
  businessAccountId?: string
}

// ============================================
// Business Discovery Types
// ============================================

export interface InstagramBusinessDiscovery {
  business_discovery: {
    username: string
    biography: string
    followers_count: number
    follows_count: number
    id: string
    media_count: number
    media?: {
      data: InstagramMedia[]
      paging?: InstagramPaging
    }
    name: string
    profile_picture_url: string
    website_url: string
  }
}

// ============================================
// Mention Types
// ============================================

export interface InstagramMentionResponse {
  data?: InstagramMention[]
  paging?: InstagramPaging
  summary?: {
    total_count: number
  }
}

// ============================================
// Child Media Types (for Carousel Albums)
// ============================================

export interface InstagramChildMedia {
  id: string
  ig_id?: string
  media_type: 'IMAGE' | 'VIDEO'
  media_url: string
  permalink: string
  thumbnail_url?: string
  timestamp: string
  username: string
}
