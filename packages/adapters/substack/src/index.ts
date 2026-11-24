/**
 * Substack Adapter for Idiomark
 *
 * Fetches content from Substack newsletters via RSS feeds
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface SubstackAuth {
  username?: string
  publicationUrl?: string
}

export interface SubstackAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    writingStyle: { avgWordCount: number; topics: string[] }
    interests: { categories: string[] }
  }
}

export interface SubstackFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}

export class SubstackAdapterError extends Error {
  constructor(message: string, public code: string) {
    super(message)
    this.name = 'SubstackAdapterError'
  }
}

class SubstackRateLimiter {
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 1000

  async acquire(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }
    this.lastRequestTime = Date.now()
  }
}

export class SubstackAdapter implements PlatformAdapter {
  readonly name = 'substack'
  private auth: SubstackAuth
  private rateLimiter: SubstackRateLimiter

  constructor(auth: SubstackAuth = {}) {
    this.auth = auth
    this.rateLimiter = new SubstackRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    return true // RSS feeds don't require auth
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.rateLimiter.acquire()

    const rssUrl = this.auth.publicationUrl
      ? `${this.auth.publicationUrl}/feed`
      : `https://${this.auth.username}.substack.com/feed`

    const response = await fetch(rssUrl, {
      headers: { 'Accept': 'application/rss+xml' }
    })

    if (!response.ok) {
      throw new SubstackAdapterError(`Failed to fetch RSS feed: ${response.statusText}`, 'FETCH_FAILED')
    }

    const rssText = await response.text()
    const items = this.parseRSS(rssText)

    return items.slice(0, (options as SubstackFetchOptions).limit || 50).map(item => ({
      id: `substack_${item.guid}`,
      type: 'post',
      text: `${item.title}\n\n${item.content}`,
      created_at: item.date,
      author: { id: 'author', username: this.auth.username || 'author', name: 'Author' },
      metadata: { url: item.link }
    }))
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  private parseRSS(xml: string): Array<{ title: string; content: string; date: string; link: string; guid: string }> {
    const items: Array<{ title: string; content: string; date: string; link: string; guid: string }> = []
    const itemMatches = xml.match(/<item[^>]*>[\s\S]*?<\/item>/gi) || []

    for (const itemXml of itemMatches) {
      const title = itemXml.match(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/i)?.[1] || ''
      const content = itemXml.match(/<content:encoded>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content:encoded>/i)?.[1] ||
                      itemXml.match(/<description>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/description>/i)?.[1] || ''
      const link = itemXml.match(/<link>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/link>/i)?.[1] || ''
      const date = itemXml.match(/<pubDate>(.*?)<\/pubDate>/i)?.[1] || new Date().toISOString()
      const guid = itemXml.match(/<guid[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/guid>/i)?.[1] || link

      items.push({
        title: this.unescapeHTML(title),
        content: this.unescapeHTML(content).replace(/<[^>]+>/g, ' '),
        date,
        link,
        guid
      })
    }

    return items
  }

  private unescapeHTML(text: string): string {
    return text
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1')
  }

  async getStructuredOutput(options: SubstackFetchOptions = {}): Promise<SubstackAdapterOutput> {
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

export function createSubstackAdapter(options?: SubstackAuth): SubstackAdapter {
  return new SubstackAdapter(options)
}
