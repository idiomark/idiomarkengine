/**
 * Pinterest API v5 Types
 *
 * Complete type definitions for Pinterest API v5 responses
 * https://developers.pinterest.com/docs/api/v5/
 */

// ============================================
// Authentication Types
// ============================================

export interface PinterestAuth {
  accessToken: string
  userId?: string
  username?: string
}

// ============================================
// User Types
// ============================================

export interface PinterestUser {
  id: string
  username: string
  about?: string
  bio?: string
  profile_image?: string
  website_url?: string
  created_at?: string
  domain_url?: string
  image_large_url?: string
  image_medium_url?: string
  image_small_url?: string
  image_xlarge_url?: string
  is_partner?: boolean
  is_verified?: boolean
  is_verified_merchant?: boolean
  follower_count?: number
  following_count?: number
  board_count?: number
  pin_count?: number
  account_type?: 'OTHER' | 'BUSINESS' | 'CREATOR' | 'BRAND'
  has_other_website?: boolean
  has_user_board?: boolean
  is_website_verified?: boolean
}

// ============================================
// Pin Types
// ============================================

export interface PinterestPin {
  id: string
  created_at: string
  link?: string
  title?: string
  description?: string
  alt_text?: string
  dominant_color?: string
  board_id?: string
  board_section_id?: string
  board_owner?: PinterestBoardOwner
  media?: PinterestMedia
  parent_pin?: PinterestParentPin
  aggregated_pin_data?: PinterestAggregatedPinData
  media_source?: PinterestMediaSource
  embed?: PinterestEmbed
  metrics?: PinterestPinMetrics
  sexuality?: boolean
  last_pinned_to?: string
  is_quickable?: boolean
  shoppable_product_id?: string
  shopping_tags?: PinterestShoppingTag[]
  has_graduated_product?: boolean
  hide_from_visitors?: boolean
  note?: string
  organization_id?: string
  pin_collection?: unknown
  pin_id?: string
  type?: 'PIN' | 'BOARD' | 'SECTION' | 'PRODUCT'
  index?: number
  is_accessible?: boolean
  requested_by_partner?: boolean
  ad_site?: string
  native_pin_type?: 'NORMAL' | 'VIDEO' | 'PRODUCT' | 'CAROUSEL'
  videos?: PinterestVideoInfo
  closeup_attribution?: unknown
 Attribution?: unknown
  static_map?: unknown
  story_pin_data?: unknown
  carousel_data?: PinterestCarouselData
}

export interface PinterestBoardOwner {
  id: string
  username: string
}

export interface PinterestMedia {
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL'
  images: PinterestImages
  video?: PinterestVideoInfo
}

export interface PinterestImages {
  '150x150': PinterestImageVariant
  '236x236': PinterestImageVariant
  '474x': PinterestImageVariant
  '564x': PinterestImageVariant
  '600x': PinterestImageVariant
  '1200x': PinterestImageVariant
  original?: PinterestImageVariant
}

export interface PinterestImageVariant {
  url: string
  width: number
  height: number
}

export interface PinterestVideoInfo {
  video_list: PinterestVideoList
  duration?: number
}

export interface PinterestVideoList {
  V_100H265?: PinterestVideoVariant
  V_HDV720?: PinterestVideoVariant
  V_SDMIN?: PinterestVideoVariant
  V_720H264?: PinterestVideoVariant
}

export interface PinterestVideoVariant {
  url: string
  width: number
  height: number
  duration_millis?: number
  bitrate?: number
  coding_type?: string
}

export interface PinterestParentPin {
  id: string
  url: string
  title: string
  description: string
  board_id: string
  created_at: string
  media: PinterestMedia
}

export interface PinterestAggregatedPinData {
  aggregated_pin_id: string
  items: PinterestAggregatedPinItem[]
}

export interface PinterestAggregatedPinItem {
  id: string
  images: PinterestImages
  price: number
  currency: string
}

export interface PinterestMediaSource {
  source_type: 'pinterest' | 'vimeo' | 'youtube' | 'direct_upload' | 'native'
  media_type: 'image' | 'video' | 'product'
  url?: string
  cover_image_url?: string
  video_id?: string
}

export interface PinterestEmbed {
  html?: string
}

export interface PinterestPinMetrics {
  impressions?: number
  clicks?: number
  saves?: number
  pin_closeup?: number
  saves_detail?: {
    '99': number
    '30': number
    '14': number
    '7': number
    '1': number
  }
  comments?: number
  repin_count?: number
}

export interface PinterestShoppingTag {
  merchant_name?: string
  product_price?: number
  product_currency?: string
  product_availability?: string
  product_id?: string
  product_title?: string
}

export interface PinterestCarouselData {
  carousel_slots?: PinterestCarouselSlot[]
  index_most_recently_repin?: number
  total_carousel_slots?: number
}

export interface PinterestCarouselSlot {
  id: string
  images: PinterestImages
  title?: string
  description?: string
  link?: string
}

// ============================================
// Board Types
// ============================================

export interface PinterestBoard {
  id: string
  name: string
  description?: string
  created_at: string
  owner?: PinterestBoardOwner
  privacy: 'PUBLIC' | 'PROTECTED' | 'SECRET' | 'ARCHIVED'
  pin_count: number
  follower_count: number
  followed_by_me: boolean
  is_collaborative: boolean
  is_owner: boolean
  category?: string
  image_thumbnail_url?: string
  image_cover_url?: string
  image_cover_hd_url?: string
  return_url?: string
  layout?: 'default' | 'vertical' | 'horizontal'
  pin_ordering?: 'custom' | 'most_recent_first' | 'most_recent_last'
  category_tree?: string[]
  is_indexed?: boolean
  default_note_count?: number
  pin_template?: unknown
  has_custom_cover?: boolean
  is_verified?: boolean
  verified_identity_reason?: string
  verified_identity_timestamp_ms?: number
  verified_by_identity?: string
  is_shoppable?: boolean
  shopping_configuration?: unknown
  group_url?: string
  sections_enabled?: boolean
  section_count?: number
  has_collab_invite?: boolean
  collaboration_status?: 'NONE' | 'ACCEPTED' | 'INVITED' | 'REJECTED'
}

// ============================================
// Board Section Types
// ============================================

export interface PinterestBoardSection {
  id: string
  title: string
  pin_count: number
  created_at: string
}

// ============================================
// Comment Types
// ============================================

export interface PinterestComment {
  id: string
  text: string
  created_at: string
  reply_to_comment_id?: string
  pinned?: boolean
  likes?: number
  reply_count?: number
  parent_comment?: PinterestComment
  pin?: PinterestPinSummary
  user?: PinterestUserSummary
}

export interface PinterestPinSummary {
  id: string
  url: string
  images: PinterestImages
  title?: string
  description?: string
}

export interface PinterestUserSummary {
  id: string
  username: string
  profile_image?: string
}

// ============================================
// Like Types
// ============================================

export interface PinterestLike {
  id: string
  pin: PinterestPinSummary
  created_at: string
}

// ============================================
// API Response Types
// ============================================

export interface PinterestAPIResponse<T> {
  items?: T[]
  data?: T
  page?: {
    cursor?: string
    size?: number
  }
  bookmark?: string
}

export interface PinterestAPIError {
  code: number
  message: string
  detailed_message?: string
  endpoint?: string
  http_status?: number
  exception?: {
    class?: string
    message?: string
    stack_trace?: string[]
  }
}

// ============================================
// Rate Limit Types
// ============================================

export interface PinterestRateLimit {
  limit: number
  remaining: number
  reset: number
}

// ============================================
// Search Types
// ============================================

export interface PinterestSearchParams {
  query: string
  scope?: 'pins' | 'boards' | 'users'
  limit?: number
  cursor?: string
}

// ============================================
// Adapter-specific Types
// ============================================

export interface PinterestAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    pinCount: number
    boardCount: number
    commentCount: number
    likeCount: number
  }
  personalitySignals?: {
    voice: {
      commonPhrases: string[]
      avgDescriptionLength: number
      categories: string[]
    }
    interests: {
      boardNames: string[]
      pinDomains: string[]
      categories: string[]
    }
    aesthetic: {
      pinCount: number
      boardCount: number
      hasRichMedia: boolean
      favoriteColor?: string
    }
    communication: {
      commentCount: number
      avgCommentLength: number
      commentSentiment?: 'positive' | 'neutral' | 'negative'
    }
  }
}

export interface PinterestFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
  includeLikes?: boolean
  includeBoards?: boolean
  maxPins?: number
  maxBoards?: number
  maxComments?: number
  maxLikes?: number
}

// ============================================
// OAuth Types
// ============================================

export interface PinterestOAuthToken {
  access_token: string
  token_type: 'bearer'
  expires_in?: number
  refresh_token?: string
  scope: string
  data_type?: 'code_grant' | 'refresh_token'
}
