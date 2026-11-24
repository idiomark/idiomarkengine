/**
 * Tumblr Adapter for Idiomark
 *
 * Fetches posts, reblogs, likes, and notes from Tumblr
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  TumblrAuth,
  TumblrUser,
  TumblrPost,
  TumblrNote,
  TumblrPostsResponse,
  TumblrNotesResponse,
  TumblrFetchOptions,
  TumblrAdapterOutput
} from './types'

export type {
  TumblrAuth,
  TumblrUser,
  TumblrPost,
  TumblrNote,
  TumblrFetchOptions,
  TumblrAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class TumblrAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'TumblrAdapterError'
  }
}

export class TumblrAuthError extends TumblrAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'TumblrAuthError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class TumblrAdapter implements PlatformAdapter {
  readonly name = 'tumblr'
  private auth: TumblrAuth
  private baseURL = 'https://api.tumblr.com/v2'
  private currentUser?: TumblrUser

  constructor(auth: TumblrAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    try {
      const blogIdentifier = this.auth.blogIdentifier || await this.getDefaultBlog()

      if (!blogIdentifier) {
        throw new TumblrAuthError('No blog identifier provided')
      }

      const response = await fetch(
        `${this.baseURL}/blog/${blogIdentifier}/info?api_key=${this.auth.apiKey}`,
        {
          headers: {
            'Accept': 'application/json'
          }
        }
      )

      if (!response.ok) {
        throw new TumblrAuthError(`Authentication failed: ${response.statusText}`)
      }

      const data = await response.json() as TumblrBlogInfo

      if (!data.response?.user) {
        throw new TumblrAuthError('Failed to fetch user info')
      }

      this.currentUser = data.response.user
      this.auth.blogIdentifier = blogIdentifier
      return true
    } catch (error) {
      if (error instanceof TumblrAdapterError) {
        throw error
      }
      throw new TumblrAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const tumblrOptions = options as TumblrFetchOptions

    if (!this.currentUser) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new TumblrAuthError('Tumblr authentication failed')
      }
    }

    const allContent: RawContent[] = []

    // Fetch posts
    const posts = await this.fetchPosts(tumblrOptions)
    allContent.push(...posts.map(p => this.postToRawContent(p)))

    // Fetch notes if requested
    if (tumblrOptions.includeNotes) {
      const notes = await this.fetchNotes(posts.slice(0, 20))
      allContent.push(...notes.map(n => this.noteToRawContent(n)))
    }

    return allContent
  }

  /**
   * Fetch posts from user's blog
   */
  private async fetchPosts(options: TumblrFetchOptions = {}): Promise<TumblrPost[]> {
    const { limit = 100, postType } = options

    const blogIdentifier = this.auth.blogIdentifier || await this.getDefaultBlog()
    if (!blogIdentifier) {
      throw new TumblrAdapterError('No blog identifier', 'NO_BLOG')
    }

    const posts: TumblrPost[] = []
    let offset = 0

    try {
      while (posts.length < limit) {
        const params = new URLSearchParams({
          api_key: this.auth.apiKey,
          limit: Math.min(20, limit - posts.length).toString(),
          offset: offset.toString(),
          npf: 'true',
          reblog_info: 'true'
        })

        if (postType) {
          params.set('type', postType)
        }

        const response = await fetch(
          `${this.baseURL}/blog/${blogIdentifier}/posts?${params.toString()}`,
          { headers: { 'Accept': 'application/json' } }
        )

        if (!response.ok) {
          await this.handleErrorResponse(response)
          break
        }

        const data = await response.json() as TumblrPostsResponse

        if (data.response?.posts) {
          posts.push(...data.response.posts)

          // Check if we've fetched all posts
          if (data.response.posts.length === 0 || posts.length >= data.response.total_posts) {
            break
          }
        } else {
          break
        }

        offset += 20
      }
    } catch (error) {
      if (error instanceof TumblrAdapterError) {
        throw error
      }
      console.warn(`Failed to fetch posts: ${(error as Error).message}`)
    }

    return posts
  }

  /**
   * Fetch notes (likes, reblogs, replies) for posts
   */
  private async fetchNotes(posts: TumblrPost[]): Promise<TumblrNote[]> {
    const allNotes: TumblrNote[] = []

    for (const post of posts.slice(0, 20)) {
      try {
        const blogIdentifier = this.auth.blogIdentifier || await this.getDefaultBlog()
        if (!blogIdentifier) continue

        const response = await fetch(
          `${this.baseURL}/blog/${blogIdentifier}/notes/${post.id}?api_key=${this.auth.apiKey}`,
          { headers: { 'Accept': 'application/json' } }
        )

        if (!response.ok) {
          console.warn(`Failed to fetch notes for post ${post.id}`)
          continue
        }

        const data = await response.json() as TumblrNotesResponse

        if (data.response?.notes) {
          allNotes.push(...data.response.notes)
        }
      } catch (error) {
        console.warn(`Error fetching notes for post ${post.id}: ${(error as Error).message}`)
      }
    }

    return allNotes
  }

  /**
   * Get the user's default blog identifier
   */
  private async getDefaultBlog(): Promise<string | undefined> {
    try {
      const response = await fetch(
        `${this.baseURL}/user/info?api_key=${this.auth.apiKey}`,
        {
          headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${this.auth.accessToken}`
          }
        }
      )

      if (response.ok) {
        const data = await response.json()
        if (data.response?.user?.blogs && data.response.user.blogs.length > 0) {
          return data.response.user.blogs[0].name
        }
      }
    } catch {
      // Return undefined on error
    }
    return undefined
  }

  /**
   * Fetch user profile
   */
  async fetchUser(): Promise<TumblrUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    const authenticated = await this.authenticate()
    if (!authenticated) {
      throw new TumblrAuthError('Failed to authenticate')
    }

    return this.currentUser!
  }

  normalize(raw: RawContent): NormalizedContent {
    const post = raw as unknown as TumblrPost

    // Extract tags
    const hashtags = post.tags.filter(t => t.startsWith('#'))
    const regularTags = post.tags.filter(t => !t.startsWith('#'))

    let type: 'post' | 'comment' | 'reply' = 'post'
    if (post.type === 'answer') {
      type = 'reply'
    } else if (post.trail && post.trail.length > 0) {
      type = 'comment'
    }

    return {
      id: post.id,
      platform: this.name,
      type,
      text: post.caption || post.body || post.text || post.title || '',
      timestamp: new Date(post.timestamp * 1000).toISOString(),
      author: {
        id: post.blog_name,
        username: post.blog_name,
        name: post.blog_name
      },
      metrics: {
        likes: post.liked ? 1 : 0,
        replies: post.note_count
      },
      metadata: {
        post_type: post.type,
        tags: post.tags,
        format: post.format,
        state: post.state,
        source_url: post.source_url,
        is_reblog: post.trail && post.trail.length > 0
      },
      raw: post
    }
  }

  /**
   * Extract personality signals from content
   */
  extractPersonalitySignals(content: RawContent[]) {
    const posts = content as unknown as TumblrPost[]

    // Voice analysis
    const hashtags = new Map<string, number>()
    const emojiRegex = /\p{Emoji}/gu
    const emojis = new Map<string, number>()

    // Communication patterns
    let reblogCount = 0
    let totalLength = 0
    let questionAnswerCount = 0

    // Content types
    const postTypes = {
      text: 0,
      photo: 0,
      video: 0,
      audio: 0,
      quote: 0,
      link: 0,
      chat: 0,
      answer: 0
    }

    // Interests
    const topics = new Set<string>()

    for (const post of posts) {
      // Extract hashtags/tags
      post.tags.forEach(tag => {
        const cleanTag = tag.toLowerCase().replace(/[^a-z0-9]/g, '')
        hashtags.set(tag, (hashtags.get(tag) || 0) + 1)
        topics.add(cleanTag)
      })

      // Extract emojis
      const text = post.caption || post.body || post.text || ''
      const foundEmojis = text.match(emojiRegex)
      foundEmojis?.forEach(emoji => {
        emojis.set(emoji, (emojis.get(emoji) || 0) + 1)
      })

      // Track post types
      if (postTypes[post.type] !== undefined) {
        postTypes[post.type]++
      }

      // Track reblogs
      if (post.trail && post.trail.length > 0) {
        reblogCount++
      }

      // Track Q&A
      if (post.type === 'answer') {
        questionAnswerCount++
      }

      totalLength += text.length
    }

    // Sort hashtags and emojis
    const topHashtags = Array.from(hashtags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([tag]) => tag)

    const topEmojis = Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emoji, count]) => ({ emoji, count }))

    return {
      voice: {
        hashtags: topHashtags,
        emojiUsage: topEmojis,
        commonPhrases: this.extractCommonPhrases(posts)
      },
      communication: {
        postFrequency: posts.length,
        reblogRatio: posts.length > 0 ? reblogCount / posts.length : 0,
        averagePostLength: posts.length > 0 ? totalLength / posts.length : 0,
        questionAnswerCount
      },
      interests: {
        hashtags: topHashtags,
        tags: Array.from(hashtags.keys()).slice(0, 20),
        topics: Array.from(topics).slice(0, 20)
      },
      values: {
        likedTopics: [],
        rebloggedTopics: topHashtags
      },
      content: postTypes
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: TumblrFetchOptions = {}): Promise<TumblrAdapterOutput> {
    const content = await this.fetchData(options)

    const posts = content as unknown as TumblrPost[]
    const reblogCount = posts.filter(p => p.trail && p.trail.length > 0).length
    const noteCount = posts.reduce((sum, p) => sum + p.note_count, 0)

    const postTypes: Record<string, number> = {}
    posts.forEach(p => {
      postTypes[p.type] = (postTypes[p.type] || 0) + 1
    })

    const personalitySignals = this.extractPersonalitySignals(content)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: posts.map(p => p.caption || p.body || p.text || p.title || ''),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['tumblr'],
        postCount: posts.length,
        reblogCount,
        noteCount,
        postTypes
      },
      personalitySignals
    }
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  private postToRawContent(post: TumblrPost): RawContent {
    const text = post.caption || post.body || post.text || post.title || post.question || ''

    return {
      id: post.id,
      type: 'post',
      text,
      created_at: new Date(post.timestamp * 1000).toISOString(),
      author: {
        id: post.blog_name,
        username: post.blog_name,
        name: post.blog_name
      },
      metrics: {
        likes: post.liked ? 1 : 0,
        replies: post.note_count
      },
      metadata: {
        post_type: post.type,
        tags: post.tags,
        url: post.post_url,
        is_reblog: post.trail && post.trail.length > 0
      }
    }
  }

  private noteToRawContent(note: TumblrNote): RawContent {
    const text = note.reply_text || note.added_text || `(${note.type})`

    return {
      id: `note_${note.timestamp}_${note.blog_name}`,
      type: 'comment',
      text,
      created_at: note.timestamp,
      author: {
        id: note.blog_name,
        username: note.blog_name,
        name: note.blog_name
      },
      metadata: {
        note_type: note.type,
        blog_url: note.blog_url
      }
    }
  }

  private extractCommonPhrases(posts: TumblrPost[]): string[] {
    const phrases = new Map<string, number>()

    for (const post of posts) {
      const text = (post.caption || post.body || post.text || '').toLowerCase()
      const words = text
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 2)

      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }

      for (let i = 0; i < words.length - 2; i++) {
        const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }
    }

    return Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)
  }

  private async handleErrorResponse(response: Response): Promise<void> {
    if (response.status === 401 || response.status === 403) {
      throw new TumblrAuthError(`Authentication failed: ${response.statusText}`)
    }

    if (response.status === 404) {
      throw new TumblrAdapterError('Resource not found', 'NOT_FOUND', 404)
    }

    if (response.status === 429) {
      throw new TumblrAdapterError('Rate limit exceeded', 'RATE_LIMIT_EXCEEDED', 429)
    }

    if (response.status >= 500) {
      throw new TumblrAdapterError(`Server error: ${response.statusText}`, 'SERVER_ERROR', response.status)
    }

    throw new TumblrAdapterError(`API error: ${response.statusText}`, 'API_ERROR', response.status)
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

export function createTumblrAdapter(
  apiKey: string,
  options?: {
    accessToken?: string
    accessTokenSecret?: string
    blogIdentifier?: string
  }
): TumblrAdapter {
  return new TumblrAdapter({
    apiKey,
    accessToken: options?.accessToken,
    accessTokenSecret: options?.accessTokenSecret,
    blogIdentifier: options?.blogIdentifier
  })
}

export async function fetchUserTumblr(
  apiKey: string,
  options?: TumblrFetchOptions & {
    accessToken?: string
    accessTokenSecret?: string
    blogIdentifier?: string
  }
): Promise<TumblrAdapterOutput> {
  const adapter = createTumblrAdapter(apiKey, options)
  return adapter.getStructuredOutput(options)
}
