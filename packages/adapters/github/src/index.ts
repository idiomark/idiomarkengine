/**
 * GitHub Adapter for PCP
 *
 * Fetches issues, pull requests, and comments from GitHub
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@pcp/core'

export interface GitHubAuth {
  token: string
  username?: string
}

interface GitHubIssue {
  id: number
  number: number
  title: string
  body: string | null
  created_at: string
  updated_at: string
  user: {
    id: number
    login: string
    name: string | null
    type: string
  }
  state: 'open' | 'closed'
  pull_request?: {
    merged_at: string | null
  }
  comments: number
  reactions?: {
    '+1': number
    '-1': number
    laugh: number
    hooray: number
    confused: number
    heart: number
    rocket: number
    eyes: number
    total_count: number
  }
  labels?: Array<{
    name: string
  }>
}

interface GitHubComment {
  id: number
  body: string
  created_at: string
  user: {
    id: number
    login: string
    name: string | null
  }
  reactions?: {
    total_count: number
    '+1': number
    '-1': number
    laugh: number
    hooray: number
    confused: number
    heart: number
    rocket: number
    eyes: number
  }
}

export class GitHubAdapter implements PlatformAdapter {
  readonly name = 'github'
  private auth: GitHubAuth
  private baseURL = 'https://api.github.com'

  // Rate limiting: 5000 requests per hour for authenticated
  private rateLimiter = {
    requests: 0,
    remaining: 5000,
    resetTime: 0,
    lastCheck: 0
  }

  constructor(auth: GitHubAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/user`, {
        headers: {
          'Authorization': `token ${this.auth.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      })

      if (!response.ok) {
        return false
      }

      this.updateRateLimits(response.headers)

      const data = await response.json() as { login: string }
      this.auth.username = data.login
      return true
    } catch {
      return false
    }
  }

  async fetchData(options: FetchOptions): Promise<RawContent[]> {
    await this.checkRateLimit()

    const { limit = 100, startDate, endDate } = options

    if (!this.auth.username) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.username) {
        throw new Error('GitHub authentication failed')
      }
    }

    const issues: GitHubIssue[] = []
    let page = 1
    const perPage = 100

    try {
      while (issues.length < limit) {
        await this.checkRateLimit()

        // Build query with date filters
        let query = `author:${this.auth.username}`
        if (startDate) {
          query += ` created:>=${startDate.toISOString().split('T')[0]}`
        }
        if (endDate) {
          query += ` created:<=${endDate.toISOString().split('T')[0]}`
        }

        const params = new URLSearchParams({
          q: query,
          per_page: perPage.toString(),
          page: page.toString(),
          sort: 'created',
          order: 'desc'
        })

        const response = await fetch(
          `${this.baseURL}/search/issues?${params.toString()}`,
          {
            headers: {
              'Authorization': `token ${this.auth.token}`,
              'Accept': 'application/vnd.github.v3+json'
            }
          }
        )

        if (!response.ok) {
          if (response.status === 429) {
            await this.waitForRateLimitReset()
            continue
          }
          throw new Error(`GitHub API error: ${response.statusText}`)
        }

        this.updateRateLimits(response.headers)

        const data = await response.json() as { items: GitHubIssue[] }

        if (!data.items || data.items.length === 0) {
          break
        }

        issues.push(...data.items)

        if (data.items.length < perPage || issues.length >= limit) {
          break
        }

        page++
      }
    } catch (error) {
      throw new Error(`Failed to fetch issues: ${(error as Error).message}`)
    }

    // Fetch comments for issues if requested
    let comments: GitHubComment[] = []
    if (options.includeReplies && issues.length > 0) {
      for (const issue of issues.slice(0, Math.min(10, issues.length))) {
        const issueComments = await this.fetchComments(issue.number)
        comments.push(...issueComments)
      }
    }

    return [...issues, ...comments] as unknown as RawContent[]
  }

  normalize(raw: RawContent): NormalizedContent {
    const item = raw as unknown as GitHubIssue | GitHubComment
    const isComment = 'body' in item && !('title' in item)

    if (isComment) {
      const comment = item as GitHubComment
      return {
        id: comment.id.toString(),
        platform: this.name,
        type: 'comment',
        text: comment.body,
        timestamp: comment.created_at,
        author: {
          id: comment.user.id.toString(),
          username: comment.user.login,
          name: comment.user.name || comment.user.login
        },
        metrics: comment.reactions ? {
          likes: comment.reactions.total_count || comment.reactions['+1'] + comment.reactions.heart + comment.reactions.rocket
        } : undefined,
        raw: comment
      }
    }

    const issue = item as GitHubIssue
    const isPR = !!issue.pull_request

    return {
      id: issue.id.toString(),
      platform: this.name,
      type: isPR ? 'post' : 'post',
      text: `${issue.title}\n\n${issue.body || ''}`,
      timestamp: issue.created_at,
      author: {
        id: issue.user.id.toString(),
        username: issue.user.login,
        name: issue.user.name || issue.user.login
      },
      metrics: {
        likes: issue.reactions?.total_count || 0,
        replies: issue.comments
      },
      metadata: {
        is_pr: isPR,
        state: issue.state,
        merged: issue.pull_request?.merged_at || null,
        labels: issue.labels?.map(l => l.name) || [],
        number: issue.number
      },
      raw: issue
    }
  }

  private async fetchComments(issueNumber: number): Promise<GitHubComment[]> {
    await this.checkRateLimit()

    try {
      const response = await fetch(
        `${this.baseURL}/repos/${this.auth.username}/issues/${issueNumber}/comments?per_page=100`,
        {
          headers: {
            'Authorization': `token ${this.auth.token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      )

      if (!response.ok) {
        return []
      }

      this.updateRateLimits(response.headers)

      const comments = await response.json() as GitHubComment[]

      // Filter to only comments by the user
      return comments.filter(c => c.user.login === this.auth.username)
    } catch {
      return []
    }
  }

  private async checkRateLimit(): Promise<void> {
    const now = Date.now()

    if (now >= this.rateLimiter.resetTime) {
      // Reset window has passed, we can make requests
      return
    }

    if (this.rateLimiter.remaining <= 10) {
      await this.waitForRateLimitReset()
    }
  }

  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const waitTime = Math.max(0, this.rateLimiter.resetTime - now + 1000)

    if (waitTime > 0) {
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }

  private updateRateLimits(headers: Headers): void {
    const remaining = headers.get('x-ratelimit-remaining')
    const reset = headers.get('x-ratelimit-reset')

    if (remaining !== null) {
      this.rateLimiter.remaining = parseInt(remaining)
    }

    if (reset !== null) {
      this.rateLimiter.resetTime = parseInt(reset) * 1000
    }

    this.rateLimiter.requests++
    this.rateLimiter.lastCheck = Date.now()
  }
}
