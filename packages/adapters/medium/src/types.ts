/**
 * Medium Adapter Types
 *
 * Type definitions for Medium platform data structures
 * Since Medium has limited public API, we use RSS feeds and web scraping
 */

// ============================================
// Authentication Types
// ============================================

export interface MediumAuth {
  // Medium OAuth access token (for self-authored content)
  accessToken?: string
  // Username/identifier for RSS feed access
  username?: string
  // Optional: Integration ID for Medium's API
  integrationId?: string
}

// ============================================
// User/Author Types
// ============================================

export interface MediumUser {
  id: string
  username: string
  name: string
  bio?: string
  imageId?: string
  twitterScreenName?: string
  facebookPageId?: string
  createdAt?: string
}

// ============================================
// Post/Article Types
// ============================================

export interface MediumPost {
  id: string
  title: string
  author: MediumAuthor
  url: string
  publishStatus: 'public' | 'draft' | 'unlisted'
  publishedAt: string
  modifiedAt?: string
  content?: {
    title: string
    contentFormat: 'html' | 'markdown'
    content: string
    subtitle?: string
  }
  tags?: string[]
  virtuals?: {
    previewImage?: {
      imageId: string
    }
    readingTime: number
    wordcount: number
  }
  license?: string
  canonicalUrl?: string
}

export interface MediumAuthor {
  id: string
  name: string
  username: string
  bio?: string
  imageId?: string
}

// ============================================
// Publication Types
// ============================================

export interface MediumPublication {
  id: string
  name: string
  description: string
  url: string
  imageUrl?: string
  followers?: number
  tags?: string[]
}

export interface MediumPublicationPost {
  id: string
  title: string
  url: string
  author: MediumAuthor
  publicationId: string
  publishedAt: string
  virtuals?: {
    readingTime: number
    wordcount: number
  }
}

// ============================================
// Comment/Response Types
// ============================================

export interface MediumComment {
  id: string
  postId: string
  content: {
    bodyModel: {
      paragraphs: Array<{
        text: string
        type: string
        markups?: Array<{
          type: string
          start: number
          end: number
          href?: string
        }>
      }>
    }
  }
  author: {
    id: string
    name: string
    username: string
    imageId?: string
  }
  createdAt: string
  childCount: number
  inResponseToPostId?: string
}

// ============================================
// Highlight Types
// ============================================

export interface MediumHighlight {
  id: string
  postId: string
  author: {
    id: string
    name: string
    username: string
  }
  highlight: {
    quote: string
    percent: number
    position: number
  }
  createdAt: string
}

// ============================================
// RSS Feed Types
// ============================================

export interface MediumRSSItem {
  title: string
  link: string
  content: string
  publishedDate: string
  author?: string
  categories?: string[]
  guid: string
  description?: string
}

export interface MediumRSSFeed {
  items: MediumRSSItem[]
  title?: string
  description?: string
  link?: string
}

// ============================================
// Clap/Engagement Types
// ============================================

export interface MediumClap {
  id: string
  postId: string
  userId: string
  clapCount: number
  createdAt: string
}

// ============================================
// Series/Collection Types
// ============================================

export interface MediumSeries {
  id: string
  name: string
  description: string
  slug: string
  imageUrl?: string
  creatorId: string
  postCount: number
  metadata: {
    collectionId: string
  }
}

// ============================================
// API Response Types
// ============================================

export interface MediumAPIResponse<T> {
  data?: T
  errors?: Array<{
    message: string
    code?: number
    type?: string
  }>
}

export interface MediumPostResponse extends MediumAPIResponse<{
  id: string
  title: string
  authorId: string
  url: string
  publishStatus: string
  publishedAt: number
  content: {
    title: string
    contentFormat: string
    content: string
  }
  tags: string[]
}> {}

// ============================================
// Adapter-Specific Types
// ============================================

export interface MediumAdapterOutput {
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
    }
    interests: {
      tags: string[]
      publications: string[]
    }
    engagement: {
      totalClaps: number
      totalComments: number
    }
  }
}

export interface MediumFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includePublications?: boolean
  includeHighlights?: boolean
  includeSeries?: boolean
}
