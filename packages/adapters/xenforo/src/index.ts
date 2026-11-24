/**
 * XenForo Adapter for Idiomark
 *
 * Fetches posts from XenForo forums via web scraping
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface XenforoAuth {
  forumUrl: string
  username?: string
}

export interface XenforoAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export interface XenforoFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}

export class XenforoAdapterError extends Error {
  constructor(message: string, public code: string) {
    super(message)
    this.name = 'XenforoAdapterError'
  }
}

class XenforoRateLimiter {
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

export class XenforoAdapter implements PlatformAdapter {
  readonly name = 'xenforo'
  private auth: XenforoAuth
  private rateLimiter: XenforoRateLimiter

  constructor(auth: XenforoAuth) {
    this.auth = auth
    this.rateLimiter = new XenforoRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    return true // Public access
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    if (!this.auth.username) {
      throw new XenforoAdapterError('Username required', 'AUTH_FAILED')
    }

    await this.rateLimiter.acquire()

    // Find user ID first
    const memberUrl = `${this.auth.forumUrl}/members/?username=${this.auth.username}`
    const response = await fetch(memberUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Idiomark/1.0)' }
    })

    if (!response.ok) {
      throw new XenforoAdapterError(`Failed to fetch user: ${response.statusText}`, 'FETCH_FAILED')
    }

    const html = await response.text()
    const posts = this.parsePostsHtml(html)

    return posts.slice(0, (options as XenforoFetchOptions).limit || 50)
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  private parsePostsHtml(html: string): RawContent[] {
    const posts: RawContent[] = []
    // XenForo uses specific HTML structure
    const messageRegex = /class="message[^"]*"[\s\S]*?<blockquote class="messageText">([\s\S]*?)<\/blockquote>/gi
    const dateRegex = /data-time="(\d+)"/
    const dateRegex2 = /datetime="([^"]+)"/

    let match
    let index = 0
    while ((match = messageRegex.exec(html)) !== null && index < 50) {
      const content = match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

      // Try to find date near the message
      const context = html.slice(Math.max(0, match.index - 500), match.index + 200)
      const timestampMatch = context.match(dateRegex) || context.match(dateRegex2)
      const createdAt = timestampMatch
        ? new Date(timestampMatch[1].includes('-') ? timestampMatch[1] : parseInt(timestampMatch[1]) * 1000).toISOString()
        : new Date().toISOString()

      posts.push({
        id: `xenforo_${index}`,
        type: 'post',
        text: content,
        created_at: createdAt,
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

  async getStructuredOutput(options: XenforoFetchOptions = {}): Promise<XenforoAdapterOutput> {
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

export function createXenforoAdapter(options: XenforoAuth): XenforoAdapter {
  return new XenforoAdapter(options)
}
