/**
 * WordPress Adapter Types
 */

export interface WordPressAuth {
  siteUrl: string
  username?: string
  appPassword?: string
}

export interface WordPressPost {
  id: number
  date: string
  date_gmt: string
  guid: { rendered: string }
  modified: string
  modified_gmt: string
  slug: string
  status: string
  type: string
  link: string
  title: { rendered: string }
  content: { rendered: string }
  excerpt: { rendered: string }
  author: number
  featured_media: number
  comment_status: string
  ping_status: string
  sticky: boolean
  template: string
  format: string
  categories: number[]
  tags: number[]
}

export interface WordPressComment {
  id: number
  post: number
  parent: number
  author: number
  author_name: string
  author_url: string
  date: string
  date_gmt: string
  content: { rendered: string }
  link: string
  status: string
}

export interface WordPressUser {
  id: number
  name: string
  url: string
  description: string
  link: string
  slug: string
  avatar_urls: { [key: string]: string }
}

export interface WordPressAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    writingStyle: { avgWordCount: number; topics: string[] }
    interests: { categories: string[]; tags: string[] }
  }
}

export interface WordPressFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
  includePages?: boolean
}
