/**
 * Hacker News Adapter Types
 *
 * Type definitions for Hacker News API data structures
 * Based on the official Firebase API: https://github.com/HackerNews/API
 */

// ============================================
// Authentication Types
// ============================================

export interface HackerNewsAuth {
  username?: string
}

// ============================================
// User Types
// ============================================

export interface HackerNewsUser {
  id: string
  created: number // Unix timestamp
  karma: number
  about: string | null
  submitted: number[] // Item IDs
  delay: number // Delay in minutes
}

// ============================================
// Item Types
// ============================================

export type HackerNewsItemType = 'job' | 'story' | 'comment' | 'poll' | 'pollopt'

export interface HackerNewsItem {
  id: number
  deleted?: boolean
  type: HackerNewsItemType
  by: string
  time: number // Unix timestamp
  text: string | null
  dead?: boolean
  parent: number | null
  poll: number | null
  kids: number[] // Child comment IDs
  url: string | null
  score: number
  title: string
  parts: number[] // For polls
  descendants: number // Number of descendants
}

// ============================================
// Adapter-Specific Types
// ============================================

export interface HackerNewsAdapterOutput {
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
    interests: {
      topics: string[]
      domains: string[]
    }
    engagement: {
      karma: number
      accountAge: number // in years
      totalSubmissions: number
    }
    discussionStyle: {
      avgCommentLength: number
      technicalFocus: number // 0-1 score
    }
  }
}

export interface HackerNewsFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
  includeSubmissions?: boolean
  includeUpvoted?: boolean
}
