/**
 * Discourse Adapter for Idiomark
 *
 * Fetches posts and comments from Discourse forums via API
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface DiscourseAuth {
  apiUrl: string
  apiKey?: string
  username?: string
}

export interface DiscoursePost {
  id: number
  username: string
  cooked: string
  created_at: string
  topic_id: number
  post_number: number
}

export interface DiscourseUser {
  id: number
  username: string
  name: string
  bio_raw?: string
}

export interface DiscourseAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { topics: string[] }
    engagement: { totalPosts: number }
  }
}

export interface DiscourseFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}

export class DiscourseAdapterError extends Error {
  constructor(message: string, public code: string, public statusCode?: number) {
    super(message)
    this.name = 'DiscourseAdapterError'
  }
}

class DiscourseRateLimiter {
  private lastRequestTime: number = Date.now()
  private readonly minRequestInterval: number = 500

  async acquire(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < this.minRequestInterval) {
      await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest))
    }
    this.lastRequestTime = Date.now()
  }
}

export class DiscourseAdapter implements PlatformAdapter {
  readonly name = 'discourse'
  private auth: DiscourseAuth
  private rateLimiter: DiscourseRateLimiter
  private currentUser?: DiscourseUser

  constructor(auth: DiscourseAuth) {
    this.auth = auth
    this.rateLimiter = new DiscourseRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    if (!this.auth.username) return true

    await this.rateLimiter.acquire()

    const headers = this.getHeaders()
    const response = await fetch(`${this.auth.apiUrl}/users/${this.auth.username}.json`, { headers })

    if (!response.ok) {
      throw new DiscourseAdapterError(`Failed to fetch user: ${response.statusText}`, 'AUTH_FAILED', response.status)
    }

    const data = await response.json()
    this.currentUser = data.user
    return true
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.authenticate()

    if (!this.auth.username) {
      throw new DiscourseAdapterError('Username required', 'AUTH_FAILED')
    }

    const limit = (options as DiscourseFetchOptions).limit || 50

    await this.rateLimiter.acquire()

    const headers = this.getHeaders()
    const response = await fetch(
      `${this.auth.apiUrl}/user_actions.json?username=${this.auth.username}&filter=create_post`,
      { headers }
    )

    if (!response.ok) {
      throw new DiscourseAdapterError(`Failed to fetch posts: ${response.statusText}`, 'FETCH_FAILED', response.status)
    }

    const data = await response.json()
    const posts = data.user_actions || []

    return posts.slice(0, limit).map((action: any) => ({
      id: `discourse_${action.id}`,
      type: 'post',
      text: this.stripHTML(action.description || ''),
      created_at: action.created_at,
      author: {
        id: this.currentUser?.id.toString() || action.user_id.toString(),
        username: action.username,
        name: action.username
      },
      metadata: {
        topicId: action.topic_id,
        postId: action.post_id,
        url: `${this.auth.apiUrl}/t/${action.topic_slug}/${action.topic_id}`
      }
    }))
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/json'
    }

    if (this.auth.apiKey) {
      headers['Api-Key'] = this.auth.apiKey
      headers['Api-Username'] = this.auth.username || 'system'
    }

    return headers
  }

  private stripHTML(text: string): string {
    return text
      .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '$2 ($1)')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
  }

  async getStructuredOutput(options: DiscourseFetchOptions = {}): Promise<DiscourseAdapterOutput> {
    const content = await this.fetchData(options)
    const rawContent = content.map(item => item.text).filter(Boolean)

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['posts']
      },
      personalitySignals: {
        interests: { topics: [] },
        engagement: { totalPosts: content.length }
      }
    }
  }

  getRateLimitStats() { return { requestCount: 0 } }
  resetRateLimiter(): void {}
}

export function createDiscourseAdapter(options: DiscourseAuth): DiscourseAdapter {
  return new DiscourseAdapter(options)
}
