/**
 * Twitch Helix API Types
 *
 * Complete type definitions for Twitch Helix API v2
 * Documentation: https://dev.twitch.tv/docs/api/reference
 */

// ============================================
// Authentication Types
// ============================================

export interface TwitchAuth {
  accessToken: string
  userId?: string
  username?: string
  clientId?: string
}

// ============================================
// User Types
// ============================================

export interface TwitchUser {
  id: string
  login: string
  display_name: string
  type: '' | 'admin' | 'staff' | 'global_mod'
  broadcaster_type: '' | 'partner' | 'affiliate'
  description: string
  profile_image_url: string
  offline_image_url: string
  view_count: number
  email?: string
  created_at: string
}

// ============================================
// Stream Types
// ============================================

export interface TwitchStream {
  id: string
  user_id: string
  user_login: string
  user_name: string
  game_id: string
  game_name: string
  title: string
  tags: string[]
  viewer_count: number
  started_at: string
  language: string
  thumbnail_url: string
  is_mature: boolean
}

// ============================================
// Channel Types
// ============================================

export interface TwitchChannel {
  broadcaster_id: string
  broadcaster_login: string
  broadcaster_name: string
  game_id: string
  game_name: string
  title: string
  language: string
  delay: number
  tags: string[]
  content_classification_labels: string[]
  is_branded_content: boolean
}

export interface TwitchChannelInformation {
  broadcaster_id: string
  broadcaster_language: string
  broadcaster_login: string
  broadcaster_name: string
  game_id: string
  game_name: string
  title: string
  delay: number
  tags: string[]
  content_classification_labels: string[]
  is_branded_content: boolean
}

// ============================================
// Chat Types
// ============================================

export interface TwitchChatMessage {
  message_id: string
  broadcaster_id: string
  broadcaster_name: string
  broadcaster_login: string
  sender_id: string
  sender_name: string
  sender_login: string
  channel_id: string
  message: {
    text: string
    fragments: TwitchChatFragment[]
  }
  badges: TwitchBadge[]
  color?: string
  timestamp: string
}

export interface TwitchChatFragment {
  type: 'text' | 'emote' | 'mention' | 'link'
  text: string
  cheermote?: TwitchCheermote
  emote?: TwitchEmote
  mention?: TwitchMention
}

export interface TwitchBadge {
  set_id: string
  id: string
  version: string
  info: string
}

export interface TwitchCheermote {
  prefix: string
  bits: number
  tier: number
}

export interface TwitchEmote {
  id: string
  emote_set_id: string
  owner_id: string
  format: string[]
}

export interface TwitchMention {
  user_id: string
  user_name: string
  user_login: string
}

// ============================================
// Video Types (VODs)
// ============================================

export interface TwitchVideo {
  id: string
  stream_id: string
  user_id: string
  user_login: string
  user_name: string
  title: string
  description: string
  created_at: string
  published_at: string
  url: string
  thumbnail_url: string
  viewable: 'public' | 'private'
  view_count: number
  language: string
  type: 'archive' | 'highlight' | 'upload'
  duration: string
  muted_segments?: Array<{
    duration: number
    offset: number
  }>
}

// ============================================
// Clip Types
// ============================================

export interface TwitchClip {
  id: string
  url: string
  embed_url: string
  broadcaster_id: string
  broadcaster_name: string
  creator_id: string
  creator_name: string
  video_id: string
  game_id: string
  language: string
  title: string
  view_count: number
  created_at: string
  thumbnail_url: string
  duration: number
  vod_offset: number
  is_featured: boolean
}

// ============================================
// Comment Types (for VODs)
// ============================================

export interface TwitchComment {
  id: string
  content_id: string
  content_type: string
  commenter: {
    display_name: string
    id: string
    name: string
    type: string
    bio: string
    created_at: string
    updated_at: string
  }
  message: {
    body: string
    user_badges: TwitchUserBadge[]
    user_color: string
  }
  created_at: string
  updated_at: string
}

export interface TwitchUserBadge {
  set_id: string
  id: string
  version: string
}

// ============================================
// API Response Types
// ============================================

export interface TwitchAPIResponse<T> {
  data?: T[]
  pagination?: TwitchPagination
  total?: number
  points?: TwitchRateLimitPoints
}

export interface TwitchPagination {
  cursor?: string
}

export interface TwitchRateLimitPoints {
  limit: number
  remaining: number
  reset: number
}

export interface TwitchAPIError {
  error: string
  status: number
  message: string
}

// ============================================
// Search Types
// ============================================

export interface TwitchSearchResult {
  id: string
  game_id?: string
  display_name: string
  language: string
  title?: string
  thumbnail_url?: string
  live?: boolean
  started_at?: string
  tags: string[]
  broadcaster_login: string
}

// ============================================
// Rate Limit Types
// ============================================

export interface TwitchRateLimitInfo {
  limit: number
  remaining: number
  reset: number
}

// ============================================
// Adapter-specific Types
// ============================================

export interface TwitchAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    streamCount: number
    videoCount: number
    clipCount: number
    chatMessageCount: number
  }
  personalitySignals?: {
    voice: {
      emotes: Array<{ emote: string; count: number }>
      commonPhrases: string[]
      slang: string[]
    }
    communication: {
      messageFrequency: number
      chatActivityLevel: 'low' | 'medium' | 'high'
    }
    interests: {
      games: string[]
      streamCategories: string[]
      mentionedUsers: string[]
    }
    values: {
      positivity: number
      communityEngagement: number
      contentTopics: string[]
    }
    humor: {
      emoteUsage: Array<{ emote: string; count: number }>
      jokePatterns: string[]
    }
  }
}

export interface TwitchFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includeChat?: boolean
  includeClips?: boolean
  includeVideos?: boolean
  includeStreams?: boolean
  channelIds?: string[]
}

// ============================================
// Channel Points Types
// ============================================

export interface TwitchChannelPointsReward {
  broadcaster_id: string
  broadcaster_name: string
  broadcaster_login: string
  id: string
  title: string
  prompt: string
  cost: number
  reward_image?: string
  background_color: string
  is_enabled: boolean
  is_user_input_required: boolean
  is_sub_only: boolean
  max_per_user?: number
  max_per_stream?: {
    is_enabled: boolean
    max_per_stream: number
  }
  global_cooldown?: {
    is_enabled: boolean
    global_cooldown_seconds: number
  }
  is_paused: boolean
  is_in_stock: boolean
  default_cost: number
  should_redemptions_skip_request_queue: boolean
  redemptions_redeemed_current_stream: number
  cooldown_expires_at?: string
}

// ============================================
// Poll Types
// ============================================

export interface TwitchPoll {
  id: string
  broadcaster_id: string
  broadcaster_name: string
  broadcaster_login: string
  title: string
  choices: Array<{
    id: string
    title: string
    votes: number
    channel_points_votes: number
    bits_votes: number
  }>
  bits_voting: {
    is_enabled: boolean
    amount_per_vote: number
  }
  channel_points_voting: {
    is_enabled: boolean
    amount_per_vote: number
  }
  status: 'ACTIVE' | 'COMPLETED' | 'TERMINATED' | 'ARCHIVED'
  duration: number
  started_at: string
  ended_at?: string
}
