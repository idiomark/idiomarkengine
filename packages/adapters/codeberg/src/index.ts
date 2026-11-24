/**
 * Codeberg Adapter for Idiomark
 *
 * Fetches commits, issues, PRs, and comments from Codeberg
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  CodebergAuth,
  CodebergUser,
  CodebergRepository,
  CodebergCommit,
  CodebergIssue,
  CodebergPullRequest,
  CodebergComment,
  CodebergFetchOptions,
  CodebergAdapterOutput
} from './types'

export type {
  CodebergAuth,
  CodebergUser,
  CodebergRepository,
  CodebergCommit,
  CodebergIssue,
  CodebergPullRequest,
  CodebergComment,
  CodebergFetchOptions,
  CodebergAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class CodebergAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'CodebergAdapterError'
  }
}

export class CodebergAuthError extends CodebergAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'CodebergAuthError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class CodebergAdapter implements PlatformAdapter {
  readonly name = 'codeberg'
  private auth: CodebergAuth
  private baseURL = 'https://codeberg.org/api/v1'
  private currentUser?: CodebergUser
  private userRepos: CodebergRepository[] = []

  constructor(auth: CodebergAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<CodebergUser>('/user')

      if (!response.ok || !response.data) {
        return false
      }

      this.currentUser = response.data
      this.auth.username = response.data.login
      return true
    } catch (error) {
      console.error('Codeberg authentication error:', error)
      return false
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const codebergOptions = options as CodebergFetchOptions
    const { limit = 100, includeComments = true } = codebergOptions

    if (!this.auth.username) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new CodebergAuthError('Codeberg authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // Fetch user profile
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // Fetch commits
      const commits = await this.fetchCommits({ limit })
      allContent.push(...commits.map(c => this.commitToRawContent(c)))
      sources.push('commits')

      // Fetch issues created by user
      const issues = await this.fetchIssues({ limit })
      allContent.push(...issues.map(i => this.issueToRawContent(i)))
      sources.push('issues')

      // Fetch pull requests
      const pullRequests = await this.fetchPullRequests({ limit })
      allContent.push(...pullRequests.map(pr => this.pullRequestToRawContent(pr)))
      sources.push('pull_requests')

      // Fetch comments if requested
      if (includeComments) {
        const comments = await this.fetchComments({ limit })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      return allContent
    } catch (error) {
      throw new CodebergAdapterError(
        `Failed to fetch Codeberg data: ${(error as Error).message}`,
        'FETCH_FAILED'
      )
    }
  }

  /**
   * Fetch user profile
   */
  async fetchUserProfile(): Promise<CodebergUser | null> {
    try {
      const response = await this.makeRequest<CodebergUser>(`/users/${this.auth.username}`)
      return response.data || null
    } catch {
      return null
    }
  }

  /**
   * Fetch user's repositories
   */
  private async fetchUserRepos(): Promise<CodebergRepository[]> {
    if (this.userRepos.length > 0) {
      return this.userRepos
    }

    try {
      const response = await this.makeRequest<CodebergRepository[]>(
        `/user/repos?limit=100&sort=updated`
      )

      if (response.ok && response.data) {
        this.userRepos = response.data
      }
    } catch {
      // Continue without repos
    }

    return this.userRepos
  }

  /**
   * Fetch commits from user's repositories
   */
  async fetchCommits(options: { limit?: number } = {}): Promise<CodebergCommit[]> {
    const { limit = 100 } = options
    const commits: CodebergCommit[] = []

    const repos = await this.fetchUserRepos()

    for (const repo of repos.slice(0, 20)) {
      if (commits.length >= limit) break

      try {
        const response = await this.makeRequest<CodebergCommit[]>(
          `/repos/${this.auth.username}/${repo.name}/commits?limit=${Math.min(50, limit - commits.length)}`
        )

        if (response.ok && response.data) {
          commits.push(...response.data)
        }
      } catch (error) {
        console.debug(`Could not fetch commits from ${repo.name}`)
      }
    }

    return commits.slice(0, limit)
  }

  /**
   * Fetch issues created by user
   */
  async fetchIssues(options: { limit?: number } = {}): Promise<CodebergIssue[]> {
    const { limit = 100 } = options

    try {
      const response = await this.makeRequest<CodebergIssue[]>(
        `/repos/issues/search?state=all&limit=${limit}&q=${encodeURIComponent(`type:${this.auth.username}`)}`
      )

      return response.data || []
    } catch {
      return []
    }
  }

  /**
   * Fetch pull requests created by user
   */
  async fetchPullRequests(options: { limit?: number } = {}): Promise<CodebergPullRequest[]> {
    const { limit = 100 } = options

    try {
      const response = await this.makeRequest<CodebergPullRequest[]>(
        `/repos/search?q=${encodeURIComponent(`type:pr author:${this.auth.username}`)}&limit=${limit}`
      )

      return response.data || []
    } catch {
      return []
    }
  }

  /**
   * Fetch comments made by user
   */
  async fetchComments(options: { limit?: number } = {}): Promise<CodebergComment[]> {
    const { limit = 100 } = options
    const comments: CodebergComment[] = []

    // Search for user's comments across repos
    try {
      const response = await this.makeRequest<CodebergComment[]>(
        `/user/issues?state=all&limit=${limit}&type=created`
      )

      if (response.ok && response.data) {
        comments.push(...response.data)
      }
    } catch {
      // Continue without comments
    }

    return comments.slice(0, limit)
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: CodebergUser): RawContent {
    const textParts = [
      user.full_name || user.login,
      user.description || '',
      user.website || '',
      user.location || ''
    ].filter(Boolean).join(' ')

    return {
      id: user.id.toString(),
      type: 'profile',
      text: textParts,
      created_at: user.created,
      author: {
        id: user.id.toString(),
        username: user.login,
        name: user.full_name || user.login
      },
      metadata: {
        location: user.location,
        website: user.website,
        public_repos: user.public_repos
      }
    }
  }

  /**
   * Convert commit to raw content
   */
  private commitToRawContent(commit: CodebergCommit): RawContent {
    return {
      id: commit.sha,
      type: 'commit',
      text: commit.message,
      created_at: commit.created,
      author: {
        id: commit.author.username || 'unknown',
        username: commit.author.username || commit.author.name,
        name: commit.author.name
      },
      metadata: {
        sha: commit.sha,
        url: commit.html_url
      }
    }
  }

  /**
   * Convert issue to raw content
   */
  private issueToRawContent(issue: CodebergIssue): RawContent {
    const text = `${issue.title}\n\n${issue.body || ''}`

    return {
      id: `issue_${issue.id}`,
      type: 'issue',
      text,
      created_at: issue.created,
      author: {
        id: issue.user.id.toString(),
        username: issue.user.login,
        name: issue.user.full_name || issue.user.login
      },
      metrics: {
        likes: issue.reactions.length,
        replies: issue.comments
      },
      metadata: {
        number: issue.number,
        state: issue.state,
        labels: issue.labels.map(l => l.name)
      }
    }
  }

  /**
   * Convert pull request to raw content
   */
  private pullRequestToRawContent(pr: CodebergPullRequest): RawContent {
    const text = `${pr.title}\n\n${pr.body || ''}`

    return {
      id: `pr_${pr.id}`,
      type: 'pull_request',
      text,
      created_at: pr.created,
      author: {
        id: pr.user.id.toString(),
        username: pr.user.login,
        name: pr.user.full_name || pr.user.login
      },
      metrics: {
        replies: pr.comments + pr.review_comments
      },
      metadata: {
        number: pr.number,
        state: pr.state,
        merged: pr.merged,
        merged_at: pr.merged_at
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: CodebergComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.body,
      created_at: comment.created,
      author: {
        id: comment.user.id.toString(),
        username: comment.user.login,
        name: comment.user.full_name || comment.user.login
      },
      metrics: {
        likes: comment.reactions.length
      }
    }
  }

  /**
   * Extract raw text for Idiomark analysis
   */
  async extractRawText(options: CodebergFetchOptions = {}): Promise<CodebergAdapterOutput> {
    const content = await this.fetchData(options)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    // Count by type
    const commitCount = content.filter(c => c.type === 'commit').length
    const prCount = content.filter(c => c.type === 'pull_request').length
    const issueCount = content.filter(c => c.type === 'issue').length
    const commentCount = content.filter(c => c.type === 'comment').length

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['codeberg'],
        commitCount,
        prCount,
        issueCount,
        commentCount
      }
    }
  }

  /**
   * Make authenticated request to Codeberg API
   */
  private async makeRequest<T>(endpoint: string): Promise<{ ok: boolean; data?: T; status: number }> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Authorization': `token ${this.auth.token}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (response.status === 401 || response.status === 403) {
        return { ok: false, status: response.status }
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Codeberg API request error:', error)
      return { ok: false, status: 0 }
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

export function createCodebergAdapter(
  token: string,
  options?: { username?: string }
): CodebergAdapter {
  return new CodebergAdapter({
    token,
    username: options?.username
  })
}

export async function fetchUserCodeberg(
  token: string,
  options?: CodebergFetchOptions & { username?: string }
): Promise<CodebergAdapterOutput> {
  const adapter = createCodebergAdapter(token, options)
  return adapter.extractRawText(options)
}
