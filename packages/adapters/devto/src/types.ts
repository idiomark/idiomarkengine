/**
 * DEV.to Adapter Types
 *
 * Type definitions for DEV.to platform data structures
 */

// ============================================
// Authentication Types
// ============================================

export interface DevtoAuth {
  apiKey: string
  username?: string
}

// ============================================
// User/Author Types
// ============================================

export interface DevtoUser {
  id: number
  username: string
  name: string
  summary: string | null
  website_url: string | null
  location: string | null
  joined_at: string
  profile_image: string
  twitter_username: string | null
  github_username: string | null
}

// ============================================
// Article/Post Types
// ============================================

export interface DevtoArticle {
  id: number
  title: string
  description: string
  cover_image: string | null
  readable_publish_date: string
  social_image: string | null
  tag_list: string[]
  tags: string
  slug: string
  path: string
  url: string
  canonical_url: string
  comments_count: number
  positive_reactions_count: number
  public_reactions_count: number
  collection_id: number | null
  published_timestamp: string
  published_at: string
  user: DevtoUser
  body_html: string
  body_markdown: string
  reading_time_minutes: number
  organization_id: number | null
}

// ============================================
// Comment Types
// ============================================

export interface DevtoComment {
  id: number
  type_of: string
  created_at: string
  updated_at: string
  body_html: string
  body_markdown: string
  user: DevtoUser
  children: DevtoComment[]
}

// ============================================
// Tag Types
// ============================================

export interface DevtoTag {
  id: number
  name: string
  bg_color_hex: string
  text_color_hex: string
}

// ============================================
// Adapter-Specific Types
// ============================================

export interface DevtoAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
  }
  personalitySignals?: {
    writingStyle: {
      avgWordCount: number
      avgReadingTime: number
      topics: string[]
      technicalDepth: string
    }
    interests: {
      tags: string[]
      languages: string[]
    }
    engagement: {
      totalReactions: number
      totalComments: number
      avgCommentsPerPost: number
    }
  }
}

export interface DevtoFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
  includeArticles?: boolean
}
