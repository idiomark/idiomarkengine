/**
 * Notion Adapter for Idiomark
 *
 * Fetches pages, databases, blocks, and content from Notion
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  NotionUser,
  NotionDatabase,
  NotionPage,
  NotionBlock,
  NotionPageContent,
  NotionSearchResults,
  NotionError
} from './types'

import type {
  NotionUser,
  NotionDatabase,
  NotionPage,
  NotionBlock,
  NotionSearchResults
} from './types'

export interface NotionAuth {
  accessToken: string
  userId?: string
}

export interface NotionAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class NotionAdapter implements PlatformAdapter {
  readonly name = 'notion'
  private auth: NotionAuth
  private baseURL = 'https://api.notion.com/v1'

  // Rate limiting (Notion: 3 requests per second)
  private rateLimiter = {
    remaining: 3,
    reset: Date.now() + 1000,
    limit: 3
  }

  // Cached user data
  private userData?: NotionUser

  constructor(auth: NotionAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Notion and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<NotionUser>('/users/me')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.userId = this.userData.id
      return true
    } catch (error) {
      console.error('Notion authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Notion for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new Error('Notion authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Search for pages (includes journaling, notes)
      const searchResults = await this.searchPages({ limit, startDate, endDate })
      allContent.push(...searchResults.map(s => this.searchResultToRawContent(s)))
      sources.push('pages')

      // 3. Fetch databases (for structured content)
      const databases = await this.fetchDatabases({ limit })
      allContent.push(...databases.map(d => this.databaseToRawContent(d)))
      sources.push('databases')

      // 4. Fetch page content for detailed analysis
      const pageContents = await this.fetchPageContents({ limit, startDate, endDate })
      allContent.push(...pageContents.map(p => this.pageContentToRawContent(p)))
      sources.push('page_content')

      // 5. Fetch database items if requested
      if (includeReplies && databases.length > 0) {
        const databaseItems = await this.fetchDatabaseItems({ limit, startDate, endDate, databases })
        allContent.push(...databaseItems.map(i => this.pageToRawContent(i)))
        sources.push('database_items')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Notion data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Notion content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<NotionUser | null> {
    try {
      const response = await this.makeRequest<NotionUser>('/users/me')

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Search for pages and content
   */
  async searchPages(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<NotionPage[]> {
    const { limit = 100, startDate, endDate } = options
    const pages: NotionPage[] = []

    try {
      let hasMore = true
      let nextCursor: string | null = null

      while (hasMore && pages.length < limit) {
        const params = new URLSearchParams({
          filter: JSON.stringify({
            value: 'page',
            property: 'object'
            })
        })

        if (nextCursor) {
          params.set('start_cursor', nextCursor)
        }

        const response = await this.makeRequest<NotionSearchResults>(
          `/search?${params.toString()}`
        )

        if (response.ok && response.data) {
          for (const result of response.data.results) {
            if (result.object === 'page') {
              const page = result as NotionPage
              // Filter by date range if specified
              if (startDate && new Date(page.created_time) < startDate) continue
              if (endDate && new Date(page.created_time) > endDate) continue

              pages.push(page)

              if (pages.length >= limit) break
            }
          }

          hasMore = response.data.has_more
          nextCursor = response.data.next_cursor
        } else {
          hasMore = false
        }
      }
    } catch (error) {
      console.error('Error searching Notion pages:', error)
    }

    return pages.slice(0, limit)
  }

  /**
   * Fetch databases
   */
  async fetchDatabases(options: { limit?: number } = {}): Promise<NotionDatabase[]> {
    const { limit = 50 } = options
    const databases: NotionDatabase[] = []

    try {
      let hasMore = true
      let nextCursor: string | null = null

      while (hasMore && databases.length < limit) {
        const params = new URLSearchParams()

        if (nextCursor) {
          params.set('start_cursor', nextCursor)
        }

        const response = await this.makeRequest<{
          object: 'list'
          results: NotionDatabase[]
          next_cursor: string | null
          has_more: boolean
        }>(
          `/search?${params.toString()}`
        )

        if (response.ok && response.data) {
          for (const result of response.data.results) {
            if (result.object === 'database') {
              databases.push(result)
              if (databases.length >= limit) break
            }
          }

          hasMore = response.data.has_more
          nextCursor = response.data.next_cursor
        } else {
          hasMore = false
        }
      }
    } catch (error) {
      console.error('Error fetching Notion databases:', error)
    }

    return databases.slice(0, limit)
  }

  /**
   * Fetch page content with blocks
   */
  async fetchPageContents(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<NotionPageContent[]> {
    const { limit = 100, startDate, endDate } = options
    const pageContents: NotionPageContent[] = []

    try {
      // First get pages
      const pages = await this.searchPages({ limit, startDate, endDate })

      for (const page of pages.slice(0, Math.min(50, limit))) {
        try {
          const blocks = await this.fetchPageBlocks(page.id)
          pageContents.push({ page, blocks })

          if (pageContents.length >= limit) break
        } catch {
          // Skip pages we can't access
        }
      }
    } catch (error) {
      console.error('Error fetching Notion page contents:', error)
    }

    return pageContents.slice(0, limit)
  }

  /**
   * Fetch blocks for a page
   */
  async fetchPageBlocks(pageId: string): Promise<NotionBlock[]> {
    const blocks: NotionBlock[] = []

    try {
      let hasMore = true
      let nextCursor: string | null = null

      while (hasMore) {
        const params = new URLSearchParams()

        if (nextCursor) {
          params.set('start_cursor', nextCursor)
        }

        const response = await this.makeRequest<{
          object: 'list'
          results: NotionBlock[]
          next_cursor: string | null
          has_more: boolean
        }>(
          `/blocks/${pageId}/children?${params.toString()}`
        )

        if (response.ok && response.data) {
          blocks.push(...response.data.results)
          hasMore = response.data.has_more
          nextCursor = response.data.next_cursor
        } else {
          hasMore = false
        }
      }
    } catch (error) {
      console.error('Error fetching Notion blocks:', error)
    }

    return blocks
  }

  /**
   * Fetch database items (pages in databases)
   */
  async fetchDatabaseItems(options: {
    limit?: number
    startDate?: Date
    endDate?: Date
    databases: NotionDatabase[]
  } = {}): Promise<NotionPage[]> {
    const { limit = 100, startDate, endDate, databases = [] } = options
    const items: NotionPage[] = []

    for (const database of databases.slice(0, 10)) {
      if (items.length >= limit) break

      try {
        let hasMore = true
        let nextCursor: string | null = null

        while (hasMore && items.length < limit) {
          const params = new URLSearchParams()

          if (nextCursor) {
            params.set('start_cursor', nextCursor)
          }

          const response = await this.makeRequest<{
            object: 'list'
            results: NotionPage[]
            next_cursor: string | null
            has_more: boolean
          }>(
            `/databases/${database.id}/query?${params.toString()}`,
            'POST'
          )

          if (response.ok && response.data) {
            for (const item of response.data.results) {
              // Filter by date range if specified
              if (startDate && new Date(item.created_time) < startDate) continue
              if (endDate && new Date(item.created_time) > endDate) continue

              items.push(item)

              if (items.length >= limit) break
            }

            hasMore = response.data.has_more
            nextCursor = response.data.next_cursor
          } else {
            hasMore = false
          }
        }
      } catch {
        // Skip databases we can't access
      }
    }

    return items.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: NotionUser): RawContent {
    const textParts = [
      user.name || 'Notion User',
      user.type === 'bot' ? 'Bot Account' : 'User Account',
      user.person?.email || ''
    ].filter(Boolean).join('\n')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: user.id,
        username: user.name || 'notion_user',
        name: user.name || 'User'
      },
      metadata: {
        profile: {
          name: user.name,
          type: user.type,
          email: user.person?.email
        }
      }
    }
  }

  /**
   * Convert search result to raw content
   */
  private searchResultToRawContent(page: NotionPage): RawContent {
    const title = this.extractTitle(page)
    return {
      id: page.id,
      type: 'page',
      text: title,
      created_at: page.created_time,
      author: {
        id: this.auth.userId!,
        username: this.userData?.name || 'notion_user',
        name: this.userData?.name || 'User'
      },
      metadata: {
        url: page.url,
        last_edited: page.last_edited_time,
        archived: page.archived
      }
    }
  }

  /**
   * Convert database to raw content
   */
  private databaseToRawContent(database: NotionDatabase): RawContent {
    const title = this.extractDatabaseTitle(database)
    const description = this.extractDatabaseDescription(database)

    const text = [title, description].filter(Boolean).join('\n\n')

    return {
      id: database.id,
      type: 'database',
      text,
      created_at: database.created_time,
      author: {
        id: this.auth.userId!,
        username: this.userData?.name || 'notion_user',
        name: this.userData?.name || 'User'
      },
      metadata: {
        title: title,
        property_count: Object.keys(database.properties).length
      }
    }
  }

  /**
   * Convert page content to raw content
   */
  private pageContentToRawContent(pageContent: NotionPageContent): RawContent {
    const { page, blocks } = pageContent
    const text = this.extractTextFromBlocks(blocks)

    return {
      id: page.id,
      type: 'page_content',
      text,
      created_at: page.created_time,
      author: {
        id: this.auth.userId!,
        username: this.userData?.name || 'notion_user',
        name: this.userData?.name || 'User'
      },
      metadata: {
        url: page.url,
        block_count: blocks.length,
        last_edited: page.last_edited_time
      }
    }
  }

  /**
   * Convert page to raw content
   */
  private pageToRawContent(page: NotionPage): RawContent {
    const title = this.extractTitle(page)
    const properties = this.extractPropertiesText(page)

    const text = [title, properties].filter(Boolean).join('\n\n')

    return {
      id: page.id,
      type: 'page',
      text,
      created_at: page.created_time,
      author: {
        id: this.auth.userId!,
        username: this.userData?.name || 'notion_user',
        name: this.userData?.name || 'User'
      },
      metadata: {
        url: page.url,
        last_edited: page.last_edited_time
      }
    }
  }

  /**
   * Extract title from page
   */
  private extractTitle(page: NotionPage): string {
    const titleProp = page.properties['Name'] || page.properties['title'] || page.properties['Title']

    if (titleProp?.type === 'title' && titleProp.title) {
      return titleProp.title.map((t: any) => t.text?.content || '').join('')
    }

    return 'Untitled'
  }

  /**
   * Extract database title
   */
  private extractDatabaseTitle(database: NotionDatabase): string {
    if (database.title && database.title.length > 0) {
      return database.title.map((t: any) => t.text?.content || '').join('')
    }
    return 'Untitled Database'
  }

  /**
   * Extract database description
   */
  private extractDatabaseDescription(database: NotionDatabase): string {
    if (database.description && database.description.length > 0) {
      return database.description.map((d: any) => d.text?.content || '').join('')
    }
    return ''
  }

  /**
   * Extract properties as text
   */
  private extractPropertiesText(page: NotionPage): string {
    const parts: string[] = []

    for (const [key, value] of Object.entries(page.properties)) {
      if (value.type === 'select' && value.select) {
        parts.push(`${key}: ${value.select.name}`)
      } else if (value.type === 'multi_select' && value.multi_select) {
        parts.push(`${key}: ${value.multi_select.map((s: any) => s.name).join(', ')}`)
      } else if (value.type === 'date' && value.date) {
        parts.push(`${key}: ${value.date.start}`)
      } else if (value.type === 'checkbox') {
        parts.push(`${key}: ${value.checked ? '✓' : '✗'}`)
      } else if (value.type === 'number' && value.number !== null) {
        parts.push(`${key}: ${value.number}`)
      }
    }

    return parts.join('\n')
  }

  /**
   * Extract text content from blocks
   */
  private extractTextFromBlocks(blocks: NotionBlock[]): string {
    const parts: string[] = []

    for (const block of blocks) {
      if (block.paragraph?.rich_text) {
        const text = block.paragraph.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(text)
      }

      if (block.heading_1?.rich_text) {
        const text = '# ' + block.heading_1.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(text)
      }

      if (block.heading_2?.rich_text) {
        const text = '## ' + block.heading_2.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(text)
      }

      if (block.heading_3?.rich_text) {
        const text = '### ' + block.heading_3.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(text)
      }

      if (block.bulleted_list_item?.rich_text) {
        const text = '• ' + block.bulleted_list_item.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(text)
      }

      if (block.numbered_list_item?.rich_text) {
        const text = '1. ' + block.numbered_list_item.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(text)
      }

      if (block.to_do) {
        const text = block.to_do.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        const checkbox = block.to_do.checked ? '[x]' : '[ ]'
        if (text) parts.push(`${checkbox} ${text}`)
      }

      if (block.quote?.rich_text) {
        const text = '> ' + block.quote.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(text)
      }

      if (block.callout?.rich_text) {
        const text = block.callout.rich_text
          .map((t: any) => t.text?.content || '')
          .join('')
        if (text) parts.push(`> ${text}`)
      }

      if (block.code?.rich_text) {
        const text = '```' + block.code.rich_text
          .map((t: any) => t.text?.content || '')
          .join('') + '```'
        if (text) parts.push(text)
      }
    }

    return parts.join('\n\n')
  }

  /**
   * Extract raw text content from Notion data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<NotionAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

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
      }
    }
  }

  /**
   * Make an authenticated request to Notion API
   */
  private async makeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET'
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.auth.accessToken}`,
      'Accept': 'application/json',
      'Notion-Version': '2022-06-28'
    }

    const options: RequestInit = {
      method,
      headers
    }

    if (method === 'POST') {
      headers['Content-Type'] = 'application/json'
      options.body = '{}'
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, options)

      if (response.status === 401) {
        throw new Error('Notion authentication failed - token may be expired')
      }

      if (response.status === 429) {
        await this.waitForRateLimitReset()
        return this.makeRequest(endpoint, method)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Notion API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(): Promise<void> {
    if (this.rateLimiter.remaining <= 1) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const waitTime = Math.max(0, this.rateLimiter.reset - now + 100)

    if (waitTime > 0) {
      console.log(`Notion rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }
}
