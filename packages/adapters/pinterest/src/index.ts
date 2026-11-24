/**
 * Pinterest Adapter for Idiomark
 *
 * Fetches user data, pins, boards, comments, and likes from Pinterest API v5
 * for personality analysis via the Idiomark protocol.
 *
 * Pinterest API Documentation: https://developers.pinterest.com/docs/api/v5/
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  PinterestAuth,
  PinterestUser,
  PinterestPin,
  PinterestBoard,
  PinterestBoardSection,
  PinterestComment,
  PinterestLike,
  PinterestAPIResponse,
  PinterestPinMetrics,
  PinterestAdapterOutput,
  PinterestFetchOptions,
  PinterestAPIError
} from './types'

// Re-export types for external use
export type {
  PinterestAuth,
  PinterestUser,
  PinterestPin,
  PinterestBoard,
  PinterestBoardSection,
  PinterestComment,
  PinterestLike,
  PinterestAPIResponse,
  PinterestPinMetrics,
  PinterestAdapterOutput,
  PinterestFetchOptions,
  PinterestAPIError
}

// ============================================
// Error Classes
// ============================================

export class PinterestAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'PinterestAdapterError'
  }
}

export class PinterestRateLimitError extends PinterestAdapterError {
  constructor() {
    super(
      'Rate limit exceeded. Pinterest allows 1000 calls per hour for v5 API.',
      'RATE_LIMIT_EXCEEDED',
      429
    )
    this.name = 'PinterestRateLimitError'
  }
}

export class PinterestAuthError extends PinterestAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'PinterestAuthError'
  }
}

export class PinterestFetchError extends PinterestAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'PinterestFetchError'
  }
}

// ============================================
// Rate Limiter
// ============================================

interface PinterestRateLimiterConfig {
  maxRequests: number
  windowDuration: number
}

class PinterestRateLimiter {
  private requests: number = 0
  private windowStart: number = Date.now()
  private config: PinterestRateLimiterConfig

  constructor() {
    // Pinterest v5 API: 1000 requests per hour
    this.config = {
      maxRequests: 1000,
      windowDuration: 60 * 60 * 1000 // 1 hour
    }
  }

  async acquire(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.windowStart

    // Reset window if time has passed
    if (windowElapsed > this.config.windowDuration) {
      this.requests = 0
      this.windowStart = now
    }

    // Check if we've hit the limit
    if (this.requests >= this.config.maxRequests) {
      const waitTime = this.config.windowDuration - windowElapsed
      console.warn(`Pinterest rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.requests = 0
      this.windowStart = Date.now()
    }

    this.requests++
  }

  getRemainingRequests(): number {
    return Math.max(0, this.config.maxRequests - this.requests)
  }

  getResetTime(): Date {
    return new Date(this.windowStart + this.config.windowDuration)
  }

  getStats() {
    return {
      requestsMade: this.requests,
      maxRequests: this.config.maxRequests,
      remaining: this.getRemainingRequests(),
      resetsAt: this.getResetTime()
    }
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class PinterestAdapter implements PlatformAdapter {
  readonly name = 'pinterest'
  private auth: PinterestAuth
  private baseURL = 'https://api.pinterest.com/v5'
  private rateLimiter: PinterestRateLimiter
  private currentUser?: PinterestUser

  constructor(auth: PinterestAuth) {
    this.auth = auth
    this.rateLimiter = new PinterestRateLimiter()
  }

  /**
   * Authenticate with Pinterest and fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      await this.rateLimiter.acquire()

      const response = await this.makeRequest<PinterestUser>(
        '/user_account'
      )

      if (!response.ok || !response.data) {
        return false
      }

      this.currentUser = response.data
      this.auth.userId = response.data.id
      this.auth.username = response.data.username
      return true
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      throw new PinterestAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from Pinterest for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const pinterestOptions = options as PinterestFetchOptions

    // Ensure we're authenticated
    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new PinterestAuthError('Pinterest authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile
      if (this.currentUser) {
        allContent.push(this.profileToRawContent(this.currentUser))
        sources.push('profile')
      }

      // 2. Fetch user's pins
      const pins = await this.fetchPins(pinterestOptions)
      allContent.push(...pins.map(p => this.pinToRawContent(p)))
      sources.push('pins')

      // 3. Fetch user's boards (shows interests and organization patterns)
      if (pinterestOptions.includeBoards !== false) {
        const boards = await this.fetchBoards(pinterestOptions)
        allContent.push(...boards.map(b => this.boardToRawContent(b)))
        sources.push('boards')
      }

      // 4. Fetch comments if requested
      if (pinterestOptions.includeComments) {
        const comments = await this.fetchComments(pinterestOptions)
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // 5. Fetch likes if requested (shows preferences)
      if (pinterestOptions.includeLikes) {
        const likes = await this.fetchLikes(pinterestOptions)
        allContent.push(...likes.map(l => this.likeToRawContent(l)))
        sources.push('likes')
      }

      return allContent
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      throw new PinterestFetchError(`Failed to fetch Pinterest data: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch pins from the user's profile
   */
  async fetchPins(options: PinterestFetchOptions = {}): Promise<PinterestPin[]> {
    const {
      limit = 100,
      startDate,
      endDate
    } = options

    await this.rateLimiter.acquire()

    const pins: PinterestPin[] = []
    let bookmark: string | undefined
    const pageSize = 100

    try {
      let hasMore = true
      while (hasMore && pins.length < limit) {
        await this.rateLimiter.acquire()

        const params = new URLSearchParams({
          page_size: Math.min(pageSize, limit - pins.length).toString()
        })

        if (bookmark) {
          params.set('bookmark', bookmark)
        }

        const response = await this.makeRequest<PinterestAPIResponse<PinterestPin>>(
          `/pins?${params.toString()}`
        )

        if (!response.ok || !response.data?.items) {
          break
        }

        const items = response.data.items

        for (const pin of items) {
          // Filter by date if specified
          if (startDate) {
            const pinDate = new Date(pin.created_at)
            if (pinDate < startDate) continue
          }
          if (endDate) {
            const pinDate = new Date(pin.created_at)
            if (pinDate > endDate) continue
          }
          pins.push(pin)

          if (pins.length >= limit) {
            break
          }
        }

        bookmark = response.data.bookmark
        hasMore = !!bookmark && pins.length < limit
      }
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      throw new PinterestFetchError(`Failed to fetch pins: ${(error as Error).message}`)
    }

    return pins
  }

  /**
   * Fetch boards from the user's profile
   */
  async fetchBoards(options: PinterestFetchOptions = {}): Promise<PinterestBoard[]> {
    const {
      limit = 50
    } = options

    await this.rateLimiter.acquire()

    const boards: PinterestBoard[] = []
    let bookmark: string | undefined
    const pageSize = 50

    try {
      let hasMore = true
      while (hasMore && boards.length < limit) {
        await this.rateLimiter.acquire()

        const params = new URLSearchParams({
          page_size: Math.min(pageSize, limit - boards.length).toString()
        })

        if (bookmark) {
          params.set('bookmark', bookmark)
        }

        const response = await this.makeRequest<PinterestAPIResponse<PinterestBoard>>(
          `/boards?${params.toString()}`
        )

        if (!response.ok || !response.data?.items) {
          break
        }

        const items = response.data.items
        boards.push(...items.slice(0, limit - boards.length))

        bookmark = response.data.bookmark
        hasMore = !!bookmark && boards.length < limit
      }
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      throw new PinterestFetchError(`Failed to fetch boards: ${(error as Error).message}`)
    }

    return boards
  }

  /**
   * Fetch board sections (sub-collections within boards)
   */
  async fetchBoardSections(boardId: string, options: PinterestFetchOptions = {}): Promise<PinterestBoardSection[]> {
    const {
      limit = 50
    } = options

    await this.rateLimiter.acquire()

    try {
      const params = new URLSearchParams({
        page_size: limit.toString()
      })

      const response = await this.makeRequest<PinterestAPIResponse<PinterestBoardSection>>(
        `/boards/${boardId}/sections?${params.toString()}`
      )

      if (!response.ok || !response.data?.items) {
        return []
      }

      return response.data.items.slice(0, limit)
    } catch (error) {
      console.warn(`Failed to fetch board sections for ${boardId}:`, error)
      return []
    }
  }

  /**
   * Fetch pins from a specific board
   */
  async fetchBoardPins(boardId: string, options: PinterestFetchOptions = {}): Promise<PinterestPin[]> {
    const {
      limit = 100
    } = options

    await this.rateLimiter.acquire()

    const pins: PinterestPin[] = []
    let bookmark: string | undefined
    const pageSize = 100

    try {
      let hasMore = true
      while (hasMore && pins.length < limit) {
        await this.rateLimiter.acquire()

        const params = new URLSearchParams({
          page_size: Math.min(pageSize, limit - pins.length).toString()
        })

        if (bookmark) {
          params.set('bookmark', bookmark)
        }

        const response = await this.makeRequest<PinterestAPIResponse<PinterestPin>>(
          `/boards/${boardId}/pins?${params.toString()}`
        )

        if (!response.ok || !response.data?.items) {
          break
        }

        const items = response.data.items
        pins.push(...items.slice(0, limit - pins.length))

        bookmark = response.data.bookmark
        hasMore = !!bookmark && pins.length < limit
      }
    } catch (error) {
      console.warn(`Failed to fetch pins for board ${boardId}:`, error)
    }

    return pins
  }

  /**
   * Fetch comments on user's pins
   */
  async fetchComments(options: PinterestFetchOptions = {}): Promise<PinterestComment[]> {
    const {
      limit = 50,
      startDate,
      endDate
    } = options

    await this.rateLimiter.acquire()

    const comments: PinterestComment[] = []

    try {
      // First get pins, then fetch comments for each pin
      const pins = await this.fetchPins({ limit: Math.min(20, limit) })

      for (const pin of pins.slice(0, 10)) {
        await this.rateLimiter.acquire()

        try {
          const response = await this.makeRequest<PinterestAPIResponse<PinterestComment>>(
            `/pins/${pin.id}/comments?page_size=${Math.min(25, limit - comments.length)}`
          )

          if (!response.ok || !response.data?.items) {
            continue
          }

          const items = response.data.items

          for (const comment of items) {
            // Filter by date if specified
            if (startDate) {
              const commentDate = new Date(comment.created_at)
              if (commentDate < startDate) continue
            }
            if (endDate) {
              const commentDate = new Date(comment.created_at)
              if (commentDate > endDate) continue
            }
            comments.push(comment)

            if (comments.length >= limit) {
              break
            }
          }

          if (comments.length >= limit) {
            break
          }
        } catch (error) {
          console.warn(`Failed to fetch comments for pin ${pin.id}:`, error)
        }
      }
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      console.warn('Failed to fetch comments:', error)
    }

    return comments
  }

  /**
   * Fetch pins liked by the user
   */
  async fetchLikes(options: PinterestFetchOptions = {}): Promise<PinterestLike[]> {
    const {
      limit = 50,
      startDate,
      endDate
    } = options

    await this.rateLimiter.acquire()

    const likes: PinterestLike[] = []

    try {
      // Note: Pinterest v5 API doesn't have a direct "likes" endpoint
      // We can approximate by fetching recently saved pins
      const response = await this.makeRequest<PinterestAPIResponse<PinterestPin>>(
        `/pins?page_size=${limit}`
      )

      if (!response.ok || !response.data?.items) {
        return []
      }

      const items = response.data.items

      for (const pin of items) {
        // Filter by date if specified
        if (startDate) {
          const pinDate = new Date(pin.created_at)
          if (pinDate < startDate) continue
        }
        if (endDate) {
          const pinDate = new Date(pin.created_at)
          if (pinDate > endDate) continue
        }

        // Convert pin to like format
        likes.push({
          id: pin.id,
          pin: {
            id: pin.id,
            url: pin.link || '',
            images: pin.media?.images || {} as any,
            title: pin.title || '',
            description: pin.description || ''
          },
          created_at: pin.created_at
        })
      }
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      console.warn('Failed to fetch likes:', error)
    }

    return likes.slice(0, limit)
  }

  /**
   * Fetch user profile information
   */
  async fetchUser(): Promise<PinterestUser> {
    if (this.currentUser) {
      return this.currentUser
    }

    if (!this.auth.userId) {
      await this.authenticate()
    }

    await this.rateLimiter.acquire()

    try {
      const response = await this.makeRequest<PinterestUser>('/user_account')

      if (!response.ok || !response.data) {
        throw new PinterestFetchError('Failed to fetch user profile')
      }

      this.currentUser = response.data
      return this.currentUser
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      throw new PinterestFetchError(`Failed to fetch user: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Pinterest content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: PinterestFetchOptions = {}): Promise<PinterestAdapterOutput> {
    const content = await this.fetchData(options)

    const pinCount = content.filter(c => c.type === 'pin').length
    const boardCount = content.filter(c => c.type === 'board').length
    const commentCount = content.filter(c => c.type === 'comment').length
    const likeCount = content.filter(c => c.type === 'like').length

    const personalitySignals = this.extractPersonalitySignals(content)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    return {
      rawContent: content.map(c => c.text),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['pinterest'],
        pinCount,
        boardCount,
        commentCount,
        likeCount
      },
      personalitySignals
    }
  }

  /**
   * Get rate limiter stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  // ============================================
  // Private Helper Methods
  // ============================================

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: PinterestUser): RawContent {
    const textParts = [
      user.username,
      user.bio || user.about || '',
      user.website_url || '',
      `Account type: ${user.account_type || 'OTHER'}`,
      `Follower count: ${user.follower_count || 0}`,
      `Following count: ${user.following_count || 0}`,
      `Board count: ${user.board_count || 0}`,
      `Pin count: ${user.pin_count || 0}`,
      user.is_verified ? 'Verified account' : '',
      user.is_verified_merchant ? 'Verified merchant' : ''
    ].filter(Boolean).join('\n')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: user.id,
        username: user.username,
        name: user.username
      },
      metadata: {
        profile: {
          bio: user.bio,
          about: user.about,
          account_type: user.account_type,
          follower_count: user.follower_count,
          following_count: user.following_count,
          board_count: user.board_count,
          pin_count: user.pin_count,
          is_verified: user.is_verified,
          is_verified_merchant: user.is_verified_merchant,
          is_partner: user.is_partner
        }
      }
    }
  }

  /**
   * Convert pin to raw content
   */
  private pinToRawContent(pin: PinterestPin): RawContent {
    const text = [
      pin.title || '',
      pin.description || '',
      pin.note || '',
      pin.alt_text || '',
      pin.link || ''
    ].filter(Boolean).join('\n')

    return {
      id: `pin_${pin.id}`,
      type: 'pin',
      text,
      created_at: pin.created_at,
      author: {
        id: pin.board_owner?.id || this.auth.userId || 'unknown',
        username: pin.board_owner?.username || this.auth.username || 'unknown',
        name: pin.board_owner?.username || this.auth.username || 'unknown'
      },
      metrics: {
        saves: pin.media?.images?.original ? pin.metrics?.saves || 0 : undefined,
        repin_count: pin.metrics?.repin_count,
        comments: pin.metrics?.comments
      },
      metadata: {
        board_id: pin.board_id,
        link: pin.link,
        media_type: pin.media?.media_type,
        dominant_color: pin.dominant_color,
        native_pin_type: pin.native_pin_type,
        has_video: !!pin.videos,
        is_shoppable: !!pin.shopping_tags && pin.shopping_tags.length > 0
      }
    }
  }

  /**
   * Convert board to raw content
   */
  private boardToRawContent(board: PinterestBoard): RawContent {
    const text = [
      board.name,
      board.description || '',
      `Pin count: ${board.pin_count}`,
      `Follower count: ${board.follower_count}`,
      `Category: ${board.category || 'uncategorized'}`,
      board.category_tree?.join(' > ') || ''
    ].filter(Boolean).join('\n')

    return {
      id: `board_${board.id}`,
      type: 'board',
      text,
      created_at: board.created_at,
      author: {
        id: board.owner?.id || this.auth.userId || 'unknown',
        username: board.owner?.username || this.auth.username || 'unknown',
        name: board.owner?.username || this.auth.username || 'unknown'
      },
      metrics: {
        pin_count: board.pin_count,
        follower_count: board.follower_count
      },
      metadata: {
        privacy: board.privacy,
        is_collaborative: board.is_collaborative,
        is_owner: board.is_owner,
        category: board.category,
        category_tree: board.category_tree,
        is_indexed: board.is_indexed,
        is_shoppable: board.is_shoppable
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: PinterestComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.text,
      created_at: comment.created_at,
      author: {
        id: comment.user?.id || 'unknown',
        username: comment.user?.username || 'unknown',
        name: comment.user?.username || 'unknown'
      },
      metrics: {
        likes: comment.likes,
        replies: comment.reply_count
      },
      metadata: {
        reply_to_comment_id: comment.reply_to_comment_id,
        pinned: comment.pinned,
        pin_id: comment.pin?.id
      }
    }
  }

  /**
   * Convert like to raw content
   */
  private likeToRawContent(like: PinterestLike): RawContent {
    return {
      id: `like_${like.id}`,
      type: 'like',
      text: like.pin.title || like.pin.description || '',
      created_at: like.created_at,
      author: {
        id: this.auth.userId || 'unknown',
        username: this.auth.username || 'unknown',
        name: this.auth.username || 'unknown'
      },
      metadata: {
        pin_id: like.pin.id,
        pin_url: like.pin.url,
        pin_description: like.pin.description
      }
    }
  }

  /**
   * Extract personality signals from fetched content
   */
  private extractPersonalitySignals(content: RawContent[]): PinterestAdapterOutput['personalitySignals'] {
    const pins = content.filter(c => c.type === 'pin')
    const boards = content.filter(c => c.type === 'board')
    const comments = content.filter(c => c.type === 'comment')

    // Voice analysis
    const commonPhrases = new Map<string, number>()
    const categories = new Set<string>()

    // Interests analysis
    const boardNames = boards.map(b => b.text.split('\n')[0]).filter(Boolean)
    const pinDomains = new Set<string>()

    // Aesthetic analysis
    let hasRichMedia = false
    const favoriteColors = new Map<string, number>()

    // Communication analysis
    let totalCommentLength = 0

    // Analyze each pin
    for (const pin of pins) {
      const pinText = pin.text.toLowerCase()

      // Extract categories from metadata
      if (pin.metadata?.dominant_color) {
        favoriteColors.set(
          pin.metadata.dominant_color,
          (favoriteColors.get(pin.metadata.dominant_color) || 0) + 1
        )
      }

      if (pin.metadata?.has_video) {
        hasRichMedia = true
      }

      // Extract domains from links
      const linkMatch = pin.text.match(/https?:\/\/([^\/]+)/)
      if (linkMatch) {
        pinDomains.add(linkMatch[1])
      }

      // Common phrases (simple extraction)
      const words = pinText.split(/\s+/).filter((w: string) => w.length > 3)
      for (let i = 0; i < words.length - 2; i++) {
        const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`
        commonPhrases.set(phrase, (commonPhrases.get(phrase) || 0) + 1)
      }
    }

    // Analyze comments
    for (const comment of comments) {
      totalCommentLength += comment.text.length
    }

    // Get categories from boards
    for (const board of boards) {
      if (board.metadata?.category) {
        categories.add(board.metadata.category)
      }
      if (board.metadata?.category_tree) {
        board.metadata.category_tree.forEach((cat: string) => categories.add(cat))
      }
    }

    // Calculate average description length
    const avgDescriptionLength = pins.length > 0
      ? pins.reduce((sum, p) => sum + p.text.length, 0) / pins.length
      : 0

    // Get most common color
    let favoriteColor: string | undefined
    if (favoriteColors.size > 0) {
      const topColor = Array.from(favoriteColors.entries())
        .sort((a, b) => b[1] - a[1])[0]
      favoriteColor = topColor[0]
    }

    // Get top phrases
    const topPhrases = Array.from(commonPhrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)

    // Simple comment sentiment detection
    let commentSentiment: 'positive' | 'neutral' | 'negative' = 'neutral'
    const positiveWords = ['love', 'great', 'amazing', 'beautiful', 'awesome', 'perfect', 'thank', 'good']
    const negativeWords = ['hate', 'bad', 'ugly', 'terrible', 'worst', 'awful']

    if (comments.length > 0) {
      let positiveCount = 0
      let negativeCount = 0

      for (const comment of comments) {
        const lowerText = comment.text.toLowerCase()
        if (positiveWords.some(word => lowerText.includes(word))) positiveCount++
        if (negativeWords.some(word => lowerText.includes(word))) negativeCount++
      }

      if (positiveCount > negativeCount) commentSentiment = 'positive'
      else if (negativeCount > positiveCount) commentSentiment = 'negative'
    }

    return {
      voice: {
        commonPhrases: topPhrases,
        avgDescriptionLength,
        categories: Array.from(categories)
      },
      interests: {
        boardNames,
        pinDomains: Array.from(pinDomains),
        categories: Array.from(categories)
      },
      aesthetic: {
        pinCount: pins.length,
        boardCount: boards.length,
        hasRichMedia,
        favoriteColor
      },
      communication: {
        commentCount: comments.length,
        avgCommentLength: comments.length > 0 ? totalCommentLength / comments.length : 0,
        commentSentiment
      }
    }
  }

  /**
   * Make an authenticated request to Pinterest API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.rateLimiter.acquire()

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessToken}`,
      'Accept': 'application/json',
      'User-Agent': 'idiomark-pinterest-adapter/1.0'
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (response.status === 401) {
        throw new PinterestAuthError('Pinterest authentication failed - token may be expired')
      }

      if (response.status === 429) {
        await this.waitForRateLimitReset()
        return this.makeRequest(endpoint)
      }

      if (!response.ok) {
        // Try to parse error response
        try {
          const errorData = await response.json() as PinterestAPIError
          throw new PinterestFetchError(
            errorData.message || `Pinterest API error: ${response.statusText}`,
            response.status
          )
        } catch {
          throw new PinterestFetchError(`Pinterest API error: ${response.statusText}`, response.status)
        }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      if (error instanceof PinterestAdapterError) {
        throw error
      }
      console.error('Pinterest API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const stats = this.rateLimiter.getStats()
    const now = Date.now()
    const waitTime = Math.max(0, stats.resetsAt.getTime() - now + 1000)

    if (waitTime > 0) {
      console.log(`Pinterest rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Pinterest adapter instance
 */
export function createPinterestAdapter(
  accessToken: string,
  options?: {
    userId?: string
    username?: string
  }
): PinterestAdapter {
  return new PinterestAdapter({
    accessToken,
    userId: options?.userId,
    username: options?.username
  })
}

/**
 * Quick fetch of user Pinterest data
 */
export async function fetchUserPinterestData(
  accessToken: string,
  options?: PinterestFetchOptions & { userId?: string; username?: string }
): Promise<PinterestAdapterOutput> {
  const adapter = createPinterestAdapter(accessToken, options)
  return adapter.getStructuredOutput(options)
}
