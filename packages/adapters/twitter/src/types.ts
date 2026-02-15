/**
 * Twitter API v2 Types
 *
 * Complete type definitions for Twitter API v2 responses
 */

// ============================================
// Authentication Types
// ============================================

export interface TwitterAuth {
  bearerToken: string
  userId?: string
  username?: string
}

// ============================================
// User Types
// ============================================

export interface TwitterUser {
  id: string
  username: string
  name: string
  verified?: boolean
  verified_type?: 'blue' | 'business' | 'government'
  protected?: boolean
  withheld?: boolean
  created_at?: string
  description?: string
  location?: string
  url?: string
  entities?: {
    url?: {
      urls: Array<{
        start: number
        end: number
        url: string
        expanded_url: string
        display_url: string
      }>
    }
    description?: {
      urls: Array<{
        start: number
        end: number
        url: string
        expanded_url: string
        display_url: string
      }>
    }
  }
  public_metrics?: {
    followers_count: number
    following_count: number
    tweet_count: number
    listed_count: number
    like_count: number
  }
  pinned_tweet_id?: string
  profile_image_url?: string
}

// ============================================
// Tweet Types
// ============================================

export interface TwitterTweet {
  id: string
  text: string
  created_at: string
  author_id: string
  source?: string
  possibly_sensitive?: boolean
  public_metrics?: {
    like_count: number
    retweet_count: number
    reply_count: number
    quote_count: number
    impression_count?: number
  }
  in_reply_to_user_id?: string
  referenced_tweets?: Array<{
    type: 'retweeted' | 'quoted' | 'replied_to'
    id: string
  }>
  entities?: {
    hashtags?: Array<{
      start: number
      end: number
      tag: string
    }>
    mentions?: Array<{
      start: number
      end: number
      username: string
      id: string
    }>
    urls?: Array<{
      start: number
      end: number
      url: string
      expanded_url: string
      display_url: string
      images?: Array<{
        url: string
        width: number
        height: number
      }>
    }>
    annotations?: Array<{
      start: number
      end: number
      probability: number
      type: string
      normalized_text: string
    }>
    cashtags?: Array<{
      start: number
      end: number
      tag: string
    }>
  }
  lang?: string
  reply_settings?: 'mentionedUsers' | 'following' | 'everyone'
  withheld?: {
    country_codes?: string[]
    scope?: 'tweet' | 'user'
  }
  attachment?: {
    media_keys?: string[]
    poll_ids?: string[]
  }
  geo?: {
    coordinates?: {
      type: string
      coordinates: [number, number]
    }
    place_id: string
  }
}

// ============================================
// Like Types
// ============================================

export interface TwitterLike {
  id: string
  text: string
  created_at: string
  author_id: string
  public_metrics?: {
    like_count: number
    retweet_count: number
    reply_count: number
    quote_count: number
  }
  entities?: TwitterTweet['entities']
  lang?: string
}

// ============================================
// API Response Types
// ============================================

export interface TwitterAPIResponse<T = TwitterTweet> {
  data?: T | T[]
  includes?: {
    users?: TwitterUser[]
    tweets?: TwitterTweet[]
    media?: TwitterMedia[]
    polls?: TwitterPoll[]
    places?: TwitterPlace[]
  }
  meta?: {
    next_token?: string
    previous_token?: string
    result_count: number
    oldest_id?: string
    newest_id?: string
    summary?: string
  }
  errors?: Array<{
    message: string
    code?: number
    parameters?: Record<string, string>
  }>
}

export interface TwitterUserResponse {
  data?: TwitterUser
  includes?: {
    users?: TwitterUser[]
    tweets?: TwitterTweet[]
    media?: TwitterMedia[]
    polls?: TwitterPoll[]
    places?: TwitterPlace[]
  }
  meta?: {
    result_count: number
  }
  errors?: Array<{
    message: string
    code?: number
    parameters?: Record<string, string>
  }>
}

// ============================================
// Media Types
// ============================================

export interface TwitterMedia {
  media_key: string
  type: 'photo' | 'video' | 'animated_gif'
  url?: string
  preview_image_url?: string
  duration_ms?: number
  height?: number
  width?: number
  alt_text?: string
  variants?: Array<{
    bitrate?: number
    content_type: string
    url: string
  }>
  public_metrics?: {
    view_count?: number
  }
}

// ============================================
// Poll Types
// ============================================

export interface TwitterPoll {
  id: string
  options: Array<{
    position: number
    label: string
    votes: number
  }>
  end_datetime?: string
  voting_status: string
  duration_minutes?: number
}

// ============================================
// Place Types
// ============================================

export interface TwitterPlace {
  id: string
  full_name: string
  name: string
  country?: string
  country_code?: string
  geo?: {
    type: string
    bbox: [number, number, number, number]
    properties: Record<string, any>
  }
}

// ============================================
// Search Types
// ============================================

export interface TwitterSearchResponse extends TwitterAPIResponse {
  meta?: {
    next_token?: string
    previous_token?: string
    result_count: number
    oldest_id?: string
    newest_id?: string
  }
}

// ============================================
// Rate Limit Types
// ============================================

export interface TwitterRateLimit {
  limit: number
  remaining: number
  reset: number
}

export interface TwitterRateLimitErrorData {
  title: string
  detail: string
  type: string
  status: number
}

// ============================================
// Adapter-specific Types
// ============================================

export interface TwitterAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    tweetCount: number
    replyCount: number
    retweetCount: number
    likeCount: number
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
    }
    interests: {
      hashtags: string[]
      mentions: string[]
      domains: string[]
    }
    values: {
      likedTopics: string[]
      retweetedTopics: string[]
    }
    humor: {
      sarcasmIndicators: string[]
      jokePatterns: string[]
    }
  }
}

export interface TwitterFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includeRetweets?: boolean
  includeLikes?: boolean
  maxRepliesPerTweet?: number
  maxLikes?: number
}
