/**
 * Tumblr Adapter Types
 *
 * Type definitions for Tumblr API v2
 */

export interface TumblrAuth {
  apiKey: string
  accessToken?: string
  accessTokenSecret?: string
  blogIdentifier?: string
}

export interface TumblrUser {
  name: string
  url: string
  title: string
  description: string
  posts: number
  followers: number
  is_admin: boolean
  is_nsfw: boolean
  ask: boolean
  ask_page_title: string
  avatar: Array<{
    width: number
    height: number
    url: string
  }>
  header_image: string
  theme: {
    header_full_width: number
    header_full_height: number
    header_focus_width: number
    header_focus_height: number
    avatar_shape: 'circle' | 'square'
    background_color: string
    title_color: string
    link_color: string
  }
}

export interface TumblrPost {
  id: string
  blog_name: string
  post_url: string
  slug: string
  type: 'text' | 'photo' | 'quote' | 'link' | 'chat' | 'audio' | 'video' | 'answer'
  timestamp: number
  date: string
  format: 'html' | 'markdown'
  reblog_key: string
  tags: string[]
  source_url?: string
  source_title?: string
  liked: boolean
  state: 'published' | 'queue' | 'draft' | 'private'
  note_count: number
  caption?: string
  text?: string
  title?: string
  body?: string
  trail?: Array<{
    blog: {
      name: string
      url: string
    }
    post: {
      id: string
    }
  }>
  photos?: Array<{
    caption: string
    alt_sizes: Array<{
      url: string
      width: number
      height: number
    }>
    original_size: {
      url: string
      width: number
      height: number
    }
  }>
  video?: {
    type: string
    url: string
    width: number
    height: number
    duration: number
  }
  audio?: {
    type: string
    url: string
    duration: number
  }
  answer: string
  asking_name: string
  asking_url: string
  question: string
}

export interface TumblrNote {
  timestamp: string
  type: 'reblog' | 'like' | 'reply' | 'answer'
  blog_name: string
  blog_url: string
  post_url?: string
  reply_text?: string
  added_text?: string
}

export interface TumblrBlogInfo {
  response: {
    user: TumblrUser
  }
}

export interface TumblrPostsResponse {
  response: {
    posts: TumblrPost[]
    total_posts: number
  }
}

export interface TumblrNotesResponse {
  response: {
    notes: TumblrNote[]
    total_notes: number
  }
}

export interface TumblrFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReblogs?: boolean
  includeNotes?: boolean
  postType?: string
}

export interface TumblrAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    postCount: number
    reblogCount: number
    noteCount: number
    postTypes: Record<string, number>
  }
  personalitySignals?: {
    voice: {
      hashtags: string[]
      emojiUsage: Array<{ emoji: string; count: number }>
      commonPhrases: string[]
    }
    communication: {
      postFrequency: number
      reblogRatio: number
      averagePostLength: number
      questionAnswerCount: number
    }
    interests: {
      hashtags: string[]
      tags: string[]
      topics: string[]
    }
    values: {
      likedTopics: string[]
      rebloggedTopics: string[]
    }
    content: {
      textPosts: number
      photoPosts: number
      videoPosts: number
      audioPosts: number
      quotePosts: number
      linkPosts: number
    }
  }
}
