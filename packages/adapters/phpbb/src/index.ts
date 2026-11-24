/**
 * phpBB Adapter for Idiomark
 *
 * Fetches posts from phpBB forums via scraping (no native API)
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface PhpbbAuth {
  forumUrl: string
  username?: string
}

export interface PhpbbAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export interface PhpbbFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}

export class PhpbbAdapterError extends Error {
  constructor(message: string, public code: string) {
    super(message)
    this.name = 'PhpbbAdapterError'
  }
}

class PhpbbRateLimiter {
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 2000

  async acquire(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }
    this.lastRequestTime = Date.now()
  }
}

export class PhpbbAdapter implements PlatformAdapter {
  readonly name = 'phpbb'
  private auth: PhpbbAuth
  private rateLimiter: PhpbbRateLimiter

  constructor(auth: PhpbbAuth) {
    this.auth = auth
    this.rateLimiter = new PhpbbRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    return true // Public access
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    if (!this.auth.username) {
      throw new PhpbbAdapterError('Username required', 'AUTH_FAILED')
    }

    await this.rateLimiter.acquire()

    // phpBB doesn't have a native API, so we scrape the user's posts page
    const profileUrl = `${this.auth.forumUrl}/search.php?keywords=&terms=all&author=${this.auth.username}&sc=1&sf=all&sr=posts&sk=t&sd=d&st=0&ch=300&t=0&submit=Search`

    const response = await fetch(profileUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Idiomark/1.0)' }
    })

    if (!response.ok) {
      throw new PhpbbAdapterError(`Failed to fetch posts: ${response.statusText}`, 'FETCH_FAILED')
    }

    const html = await response.text()
    const posts = this.parsePostsHtml(html)

    return posts.slice(0, (options as PhpbbFetchOptions).limit || 50)
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  private parsePostsHtml(html: string): RawContent[] {
    const posts: RawContent[] = []
    // This is a basic implementation - would need customization for each forum's theme
    const postRegex = /class="post[^"]*">[\s\S]*?<div class="content">([\s\S]*?)<\/div>/gi
    const dateRegex = /(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})/

    let match
    let index = 0
    while ((match = postRegex.exec(html)) !== null && index < 50) {
      const content = match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      const dateMatch = html.slice(match.index - 200, match.index).match(dateRegex)

      posts.push({
        id: `phpbb_${index}`,
        type: 'post',
        text: content,
        created_at: dateMatch ? new Date(dateMatch[1]).toISOString() : new Date().toISOString(),
        author: {
          id: this.auth.username || 'unknown',
          username: this.auth.username || 'unknown',
          name: this.auth.username || 'Unknown'
        },
        metadata: {}
      })
      index++
    }

    return posts
  }

  async getStructuredOutput(options: PhpbbFetchOptions = {}): Promise<PhpbbAdapterOutput> {
    const content = await this.fetchData(options)
    const rawContent = content.map(item => item.text).filter(Boolean)

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['posts']
      }
    }
  }

  getRateLimitStats() { return { requestCount: 0 } }
  resetRateLimiter(): void {}
}

export function createPhpbbAdapter(options: PhpbbAuth): PhpbbAdapter {
  return new PhpbbAdapter(options)
}
