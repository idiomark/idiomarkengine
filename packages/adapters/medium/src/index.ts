/**
 * Medium Adapter for PCP
 *
 * Fetches user data from Medium using RSS feeds and web scraping.
 * Medium has limited public API access, so this adapter uses:
 * 1. RSS feeds for public posts (no authentication required)
 * 2. OAuth for self-authored content (authentication required)
 * 3. Polite scraping with rate limiting
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  MediumAuth,
  MediumPost,
  MediumUser,
  MediumPublication,
  MediumComment,
  MediumHighlight,
  MediumRSSFeed,
  MediumRSSItem,
  MediumSeries,
  MediumAdapterOutput,
  MediumFetchOptions
} from './types'

// Export types for external use
export type {
  MediumAuth,
  MediumPost,
  MediumUser,
  MediumPublication,
  MediumComment,
  MediumHighlight,
  MediumRSSFeed,
  MediumRSSItem,
  MediumSeries,
  MediumAdapterOutput,
  MediumFetchOptions
}

// ============================================
// Error Classes
// ============================================

export class MediumAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'MediumAdapterError'
  }
}

export class MediumAuthError extends MediumAdapterError {
  constructor(message = 'Medium authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'MediumAuthError'
  }
}

export class MediumFetchError extends MediumAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'MediumFetchError'
  }
}

export class MediumRateLimitError extends MediumAdapterError {
  constructor() {
    super('Rate limit exceeded. Please wait before making more requests.', 'RATE_LIMIT_EXCEEDED', 429)
    this.name = 'MediumRateLimitError'
  }
}

// ============================================
// Rate Limiter
// ============================================

class MediumRateLimiter {
  private requestCount: number = 0
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 1000 // 1 second between requests (polite scraping)
  private readonly maxRequestsPerMinute: number = 30 // Conservative limit for scraping
  private readonly requestHistory: number[] = []

  async acquire(): Promise<void> {
    const now = Date.now()

    // Clean old requests (older than 1 minute)
    this.requestHistory.splice(
      0,
      this.requestHistory.findIndex(t => now - t < 60000)
    )

    // Check if we've hit the rate limit
    if (this.requestHistory.length >= this.maxRequestsPerMinute) {
      const oldestRequest = this.requestHistory[0]
      const waitTime = 60000 - (now - oldestRequest) + 1000
      if (waitTime > 0) {
        console.warn(`Medium rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }

    // Ensure minimum interval between requests
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }

    this.lastRequestTime = Date.now()
    this.requestHistory.push(this.lastRequestTime)
    this.requestCount++
  }

  getStats() {
    return {
      requestCount: this.requestCount,
      recentRequests: this.requestHistory.length,
      remainingPerMinute: Math.max(0, this.maxRequestsPerMinute - this.requestHistory.length)
    }
  }

  reset(): void {
    this.requestCount = 0
    this.requestHistory.splice(0)
    this.lastRequestTime = Date.now()
  }
}

// ============================================
// RSS Parser
// ============================================

class RSSParser {
  /**
   * Parse RSS feed from XML string
   */
  static parse(xml: string): MediumRSSFeed {
    const items: MediumRSSItem[] = []

    // Extract title and description
    const titleMatch = xml.match(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/i)
    const descriptionMatch = xml.match(/<description>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/description>/i)
    const linkMatch = xml.match(/<link>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/link>/i)

    // Extract items
    const itemMatches = xml.match(/<item[^>]*>[\s\S]*?<\/item>/gi) || []

    for (const itemXml of itemMatches) {
      const title = itemXml.match(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/i)?.[1] || ''
      const link = itemXml.match(/<link>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/link>/i)?.[1] || ''
      const content = itemXml.match(/<content:encoded>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content:encoded>/i)?.[1] ||
                      itemXml.match(/<description>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/description>/i)?.[1] || ''
      const pubDate = itemXml.match(/<pubDate>(.*?)<\/pubDate>/i)?.[1] || ''
      const author = itemXml.match(/<dc:creator>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/dc:creator>/i)?.[1] ||
                     itemXml.match(/<author>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/author>/i)?.[1]
      const guid = itemXml.match(/<guid[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/guid>/i)?.[1] || link

      // Extract categories/tags
      const categoryMatches = itemXml.match(/<category[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/category>/gi) || []
      const categories = categoryMatches.map(cat =>
        cat.replace(/<category[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/category>/i, '$1')
      )

      // Strip HTML from description
      const plainDescription = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

      items.push({
        title: this.unescapeHTML(title),
        link: link,
        content: content,
        description: plainDescription,
        publishedDate: pubDate,
        author: author ? this.unescapeHTML(author) : undefined,
        guid: guid,
        categories: categories
      })
    }

    return {
      items,
      title: titleMatch ? this.unescapeHTML(titleMatch[1]) : undefined,
      description: descriptionMatch ? this.unescapeHTML(descriptionMatch[1]) : undefined,
      link: linkMatch ? linkMatch[1] : undefined
    }
  }

  /**
   * Unescape HTML entities
   */
  static unescapeHTML(text: string): string {
    const entities: Record<string, string> = {
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&quot;': '"',
      '&#39;': "'",
      '&apos;': "'"
    }

    return text.replace(/&[^;]+;/g, entity => entities[entity] || entity)
      .replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1')
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class MediumAdapter implements PlatformAdapter {
  readonly name = 'medium'
  private auth: MediumAuth
  private baseURL = 'https://medium.com'
  private apiURL = 'https://api.medium.com/v1'
  private rateLimiter: MediumRateLimiter
  private currentUser?: MediumUser

  constructor(auth: MediumAuth = {}) {
    this.auth = auth
    this.rateLimiter = new MediumRateLimiter()
  }

  /**
   * Authenticate with Medium (optional for RSS, required for API)
   */
  async authenticate(): Promise<boolean> {
    // If we have an access token, validate it
    if (this.auth.accessToken) {
      return await this.authenticateWithToken()
    }

    // For RSS feed access, we only need a username
    if (this.auth.username) {
      this.currentUser = {
        id: this.auth.username,
        username: this.auth.username,
        name: this.auth.username
      }
      return true
    }

    // No authentication provided - will work with public RSS feeds only
    console.warn('No authentication provided. Only public RSS feeds will be accessible.')
    return true
  }

  /**
   * Fetch all relevant data from Medium for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const mediumOptions = options as MediumFetchOptions
    const {
      limit = 50,
      startDate,
      endDate,
      includeReplies = true,
      includePublications = true,
      includeHighlights = false,
      includeSeries = false
    } = mediumOptions

    // Try to authenticate if credentials are provided
    if (this.auth.accessToken || this.auth.username) {
      await this.authenticate()
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // Fetch posts via RSS feed (primary method)
      const posts = await this.fetchPosts({ limit, startDate, endDate })
      allContent.push(...posts.map(p => this.postToRawContent(p)))
      sources.push('posts')

      // Fetch publications if requested
      if (includePublications) {
        const publications = await this.fetchPublications({ limit })
        allContent.push(...publications.map(p => this.publicationToRawContent(p)))
        sources.push('publications')
      }

      // Fetch comments if requested (requires authentication)
      if (includeReplies && this.auth.accessToken) {
        const comments = await this.fetchComments({ limit: Math.floor(limit / 2) })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // Fetch highlights if requested (requires authentication)
      if (includeHighlights && this.auth.accessToken) {
        const highlights = await this.fetchHighlights({ limit: Math.floor(limit / 4) })
        allContent.push(...highlights.map(h => this.highlightToRawContent(h)))
        sources.push('highlights')
      }

      // Fetch series if requested (requires authentication)
      if (includeSeries && this.auth.accessToken) {
        const series = await this.fetchSeries()
        allContent.push(...series.map(s => this.seriesToRawContent(s)))
        sources.push('series')
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new MediumFetchError(`Failed to fetch Medium data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Medium content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user's posts via RSS feed
   */
  async fetchPosts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<MediumPost[]> {
    const { limit = 50 } = options

    await this.rateLimiter.acquire()

    try {
      const username = this.auth.username || this.currentUser?.username
      if (!username) {
        throw new MediumAuthError('Username required to fetch posts. Provide username in auth.')
      }

      // Medium RSS feed URL format
      const rssUrl = `${this.baseURL}/feed/${username}`
      const response = await fetch(rssUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; PCP-Protocol-Medium-Adapter/1.0)',
          'Accept': 'application/rss+xml, application/xml, text/xml'
        }
      })

      if (!response.ok) {
        throw new MediumFetchError(`Failed to fetch RSS feed: ${response.statusText}`, response.status)
      }

      const rssText = await response.text()
      const feed = RSSParser.parse(rssText)

      // Convert RSS items to MediumPost format
      const posts: MediumPost[] = feed.items.slice(0, limit).map((item, index) => {
        const postId = this.extractPostId(item.link)
        const publishedAt = item.publishedDate ? new Date(item.publishedDate).toISOString() : new Date().toISOString()

        return {
          id: postId || `rss_${index}`,
          title: item.title,
          author: {
            id: username,
            name: item.author || username,
            username: username
          },
          url: item.link,
          publishStatus: 'public',
          publishedAt,
          content: {
            title: item.title,
            contentFormat: 'html',
            content: item.content
          },
          tags: item.categories || [],
          virtuals: {
            readingTime: this.estimateReadingTime(item.description || item.content),
            wordcount: this.estimateWordCount(item.description || item.content)
          }
        }
      })

      // Filter by date range if provided
      const filteredPosts = this.filterByDate(posts, options.startDate, options.endDate)

      return filteredPosts
    } catch (error) {
      if (error instanceof MediumAdapterError) {
        throw error
      }
      throw new MediumFetchError(`Failed to fetch posts: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch publications user contributes to
   */
  async fetchPublications(options: { limit?: number } = {}): Promise<MediumPublication[]> {
    const { limit = 10 } = options

    await this.rateLimiter.acquire()

    // Publications require API access, fall back to user profile scraping
    try {
      const username = this.auth.username || this.currentUser?.username
      if (!username) {
        return []
      }

      const profileUrl = `${this.baseURL}/@${username}`
      const response = await fetch(profileUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; PCP-Protocol-Medium-Adapter/1.0)'
        }
      })

      if (!response.ok) {
        return []
      }

      // We can't scrape easily due to JavaScript rendering
      // Return empty array - publications require authenticated API access
      return []
    } catch (error) {
      console.warn('Failed to fetch publications:', (error as Error).message)
      return []
    }
  }

  /**
   * Fetch comments on user's posts
   */
  async fetchComments(options: { limit?: number } = {}): Promise<MediumComment[]> {
    const { limit = 25 } = options

    if (!this.auth.accessToken) {
      console.warn('Comments require authentication with access token')
      return []
    }

    await this.rateLimiter.acquire()

    try {
      // Use Medium API to fetch comments
      const response = await fetch(`${this.apiURL}/users/@${this.auth.username}/comments`, {
        headers: {
          'Authorization': `Bearer ${this.auth.accessToken}`,
          'User-Agent': 'PCP-Protocol-Medium-Adapter/1.0'
        }
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new MediumAuthError('Invalid access token')
        }
        return []
      }

      const data = await response.json()
      const comments: MediumComment[] = data.data || []

      return comments.slice(0, limit)
    } catch (error) {
      if (error instanceof MediumAdapterError) {
        throw error
      }
      console.warn('Failed to fetch comments:', (error as Error).message)
      return []
    }
  }

  /**
   * Fetch highlights made by user
   */
  async fetchHighlights(options: { limit?: number } = {}): Promise<MediumHighlight[]> {
    const { limit = 25 } = options

    if (!this.auth.accessToken) {
      console.warn('Highlights require authentication with access token')
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(`${this.apiURL}/users/@${this.auth.username}/highlights`, {
        headers: {
          'Authorization': `Bearer ${this.auth.accessToken}`,
          'User-Agent': 'PCP-Protocol-Medium-Adapter/1.0'
        }
      })

      if (!response.ok) {
        return []
      }

      const data = await response.json()
      const highlights: MediumHighlight[] = data.data || []

      return highlights.slice(0, limit)
    } catch (error) {
      console.warn('Failed to fetch highlights:', (error as Error).message)
      return []
    }
  }

  /**
   * Fetch series created by user
   */
  async fetchSeries(): Promise<MediumSeries[]> {
    if (!this.auth.accessToken) {
      console.warn('Series require authentication with access token')
      return []
    }

    await this.rateLimiter.acquire()

    try {
      const response = await fetch(`${this.apiURL}/users/@${this.auth.username}/series`, {
        headers: {
          'Authorization': `Bearer ${this.auth.accessToken}`,
          'User-Agent': 'PCP-Protocol-Medium-Adapter/1.0'
        }
      })

      if (!response.ok) {
        return []
      }

      const data = await response.json()
      const series: MediumSeries[] = data.data || []

      return series
    } catch (error) {
      console.warn('Failed to fetch series:', (error as Error).message)
      return []
    }
  }

  /**
   * Convert post to raw content format
   */
  private postToRawContent(post: MediumPost): RawContent {
    const text = [
      post.title,
      post.content?.content || '',
      ...(post.tags || [])
    ].join('\n\n')

    return {
      id: `post_${post.id}`,
      type: 'post',
      text: this.stripHTML(text),
      created_at: post.publishedAt,
      author: {
        id: post.author.id,
        username: post.author.username,
        name: post.author.name
      },
      metadata: {
        url: post.url,
        tags: post.tags,
        readingTime: post.virtuals?.readingTime,
        wordcount: post.virtuals?.wordcount
      }
    }
  }

  /**
   * Convert publication to raw content format
   */
  private publicationToRawContent(publication: MediumPublication): RawContent {
    return {
      id: `publication_${publication.id}`,
      type: 'publication',
      text: `${publication.name}\n\n${publication.description || ''}`,
      created_at: new Date().toISOString(),
      author: {
        id: publication.id,
        username: publication.name.replace(/\s+/g, '-').toLowerCase(),
        name: publication.name
      },
      metadata: {
        url: publication.url,
        followers: publication.followers,
        tags: publication.tags
      }
    }
  }

  /**
   * Convert comment to raw content format
   */
  private commentToRawContent(comment: MediumComment): RawContent {
    const paragraphs = comment.content.bodyModel.paragraphs
    const text = paragraphs.map(p => p.text).join('\n')

    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text,
      created_at: comment.createdAt,
      author: {
        id: comment.author.id,
        username: comment.author.username,
        name: comment.author.name
      },
      metadata: {
        postId: comment.postId,
        childCount: comment.childCount
      }
    }
  }

  /**
   * Convert highlight to raw content format
   */
  private highlightToRawContent(highlight: MediumHighlight): RawContent {
    return {
      id: `highlight_${highlight.id}`,
      type: 'highlight',
      text: highlight.highlight.quote,
      created_at: highlight.createdAt,
      author: {
        id: highlight.author.id,
        username: highlight.author.username,
        name: highlight.author.name
      },
      metadata: {
        postId: highlight.postId,
        percent: highlight.highlight.percent,
        position: highlight.highlight.position
      }
    }
  }

  /**
   * Convert series to raw content format
   */
  private seriesToRawContent(series: MediumSeries): RawContent {
    return {
      id: `series_${series.id}`,
      type: 'series',
      text: `${series.name}\n\n${series.description || ''}`,
      created_at: new Date().toISOString(),
      author: {
        id: series.creatorId,
        username: series.slug,
        name: series.name
      },
      metadata: {
        slug: series.slug,
        postCount: series.postCount,
        imageUrl: series.imageUrl
      }
    }
  }

  /**
   * Extract structured output for PCP analysis
   */
  async getStructuredOutput(options: MediumFetchOptions = {}): Promise<MediumAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    // Extract personality signals
    const personalitySignals = this.extractPersonalitySignals(content)

    const sources = Array.from(new Set(content.map(item => item.type)))

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources
      },
      personalitySignals
    }
  }

  /**
   * Extract personality signals from Medium content
   */
  private extractPersonalitySignals(content: RawContent[]): MediumAdapterOutput['personalitySignals'] {
    const posts = content.filter(c => c.type === 'post')

    // Calculate average metrics
    const wordCounts = posts.map(p => (p.metadata as any)?.wordcount || 0).filter(w => w > 0)
    const readingTimes = posts.map(p => (p.metadata as any)?.readingTime || 0).filter(r => r > 0)

    const avgWordCount = wordCounts.length > 0
      ? wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length
      : 0

    const avgReadingTime = readingTimes.length > 0
      ? readingTimes.reduce((a, b) => a + b, 0) / readingTimes.length
      : 0

    // Extract topics from tags
    const tags = new Set<string>()
    posts.forEach(post => {
      const postTags = (post.metadata as any)?.tags || []
      postTags.forEach((tag: string) => tags.add(tag))
    })

    // Extract publications
    const publications = new Set<string>()
    content
      .filter(c => c.type === 'publication')
      .forEach(pub => {
        publications.add(pub.author.name)
      })

    return {
      writingStyle: {
        avgWordCount: Math.round(avgWordCount),
        avgReadingTime: Math.round(avgReadingTime * 10) / 10,
        topics: Array.from(tags).slice(0, 20)
      },
      interests: {
        tags: Array.from(tags).slice(0, 20),
        publications: Array.from(publications)
      },
      engagement: {
        totalClaps: 0, // Would require API access to get actual clap counts
        totalComments: content.filter(c => c.type === 'comment').length
      }
    }
  }

  /**
   * Get rate limiter stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  /**
   * Reset rate limiter
   */
  resetRateLimiter(): void {
    this.rateLimiter.reset()
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  /**
   * Authenticate using OAuth token
   */
  private async authenticateWithToken(): Promise<boolean> {
    await this.rateLimiter.acquire()

    try {
      const response = await fetch(`${this.apiURL}/me`, {
        headers: {
          'Authorization': `Bearer ${this.auth.accessToken}`,
          'User-Agent': 'PCP-Protocol-Medium-Adapter/1.0'
        }
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new MediumAuthError('Invalid access token')
        }
        throw new MediumAuthError(`Authentication failed: ${response.statusText}`)
      }

      const data = await response.json()
      this.currentUser = {
        id: data.data.id,
        username: data.data.username,
        name: data.data.name,
        bio: data.data.bio,
        imageId: data.data.imageId,
        twitterScreenName: data.data.twitterScreenName,
        facebookPageId: data.data.facebookPageId,
        createdAt: data.data.createdAt
      }

      return true
    } catch (error) {
      if (error instanceof MediumAdapterError) {
        throw error
      }
      throw new MediumAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Extract post ID from Medium URL
   */
  private extractPostId(url: string): string | null {
    const match = url.match(/\/([a-f0-9]{24,})/)
    return match ? match[1] : null
  }

  /**
   * Estimate reading time from content (minutes)
   */
  private estimateReadingTime(content: string): number {
    const wordCount = this.estimateWordCount(content)
    return Math.ceil(wordCount / 200) // Average reading speed: 200 words/minute
  }

  /**
   * Estimate word count from content
   */
  private estimateWordCount(content: string): number {
    const plainText = this.stripHTML(content)
    return plainText.split(/\s+/).filter(w => w.length > 0).length
  }

  /**
   * Strip HTML tags from text
   */
  private stripHTML(html: string): string {
    return html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
  }

  /**
   * Filter posts by date range
   */
  private filterByDate(posts: MediumPost[], startDate?: Date, endDate?: Date): MediumPost[] {
    if (!startDate && !endDate) {
      return posts
    }

    return posts.filter(post => {
      const postDate = new Date(post.publishedAt)

      if (startDate && postDate < startDate) {
        return false
      }

      if (endDate && postDate > endDate) {
        return false
      }

      return true
    })
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Medium adapter instance
 */
export function createMediumAdapter(
  options: {
    accessToken?: string
    username?: string
    integrationId?: string
  } = {}
): MediumAdapter {
  return new MediumAdapter({
    accessToken: options.accessToken,
    username: options.username,
    integrationId: options.integrationId
  })
}

/**
 * Quick fetch of user posts from Medium RSS feed
 */
export async function fetchUserPosts(
  username: string,
  options?: MediumFetchOptions
): Promise<MediumAdapterOutput> {
  const adapter = createMediumAdapter({ username })
  return adapter.getStructuredOutput(options)
}

/**
 * Quick fetch of user posts with authentication
 */
export async function fetchAuthenticatedPosts(
  accessToken: string,
  options?: MediumFetchOptions
): Promise<MediumAdapterOutput> {
  const adapter = createMediumAdapter({ accessToken })
  return adapter.getStructuredOutput(options)
}
