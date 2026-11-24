/**
 * Bitbucket Adapter for Idiomark
 *
 * Fetches commits, pull requests, issues, and comments from Bitbucket
 * Extracts personality signals for Idiomark analysis
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

import type {
  BitbucketAuth,
  BitbucketUser,
  BitbucketRepository,
  BitbucketCommit,
  BitbucketPullRequest,
  BitbucketIssue,
  BitbucketComment,
  BitbucketPage,
  BitbucketFetchOptions,
  BitbucketAdapterOutput
} from './types'

export type {
  BitbucketAuth,
  BitbucketUser,
  BitbucketRepository,
  BitbucketCommit,
  BitbucketPullRequest,
  BitbucketIssue,
  BitbucketComment,
  BitbucketFetchOptions,
  BitbucketAdapterOutput
}

// ============================================
// Error Classes
// ============================================

export class BitbucketAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message)
    this.name = 'BitbucketAdapterError'
  }
}

export class BitbucketAuthError extends BitbucketAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'BitbucketAuthError'
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class BitbucketAdapter implements PlatformAdapter {
  readonly name = 'bitbucket'
  private auth: BitbucketAuth
  private baseURL = 'https://api.bitbucket.org/2.0'
  private currentUser?: BitbucketUser
  private userRepos: BitbucketRepository[] = []

  constructor(auth: BitbucketAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<BitbucketUser>('/user')

      if (!response.ok || !response.data) {
        return false
      }

      this.currentUser = response.data
      return true
    } catch (error) {
      console.error('Bitbucket authentication error:', error)
      return false
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const bitbucketOptions = options as BitbucketFetchOptions
    const { limit = 100, includeComments = true } = bitbucketOptions

    if (!this.currentUser) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new BitbucketAuthError('Bitbucket authentication failed')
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

      // Fetch pull requests
      const pullRequests = await this.fetchPullRequests({ limit })
      allContent.push(...pullRequests.map(pr => this.pullRequestToRawContent(pr)))
      sources.push('pull_requests')

      // Fetch issues
      const issues = await this.fetchIssues({ limit })
      allContent.push(...issues.map(i => this.issueToRawContent(i)))
      sources.push('issues')

      // Fetch comments if requested
      if (includeComments) {
        const comments = await this.fetchComments({ limit })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      return allContent
    } catch (error) {
      throw new BitbucketAdapterError(`Failed to fetch Bitbucket data: ${(error as Error).message}`, 'FETCH_FAILED')
    }
  }

  /**
   * Fetch user profile
   */
  async fetchUserProfile(): Promise<BitbucketUser | null> {
    try {
      const response = await this.makeRequest<BitbucketUser>('/user')
      return response.data || null
    } catch {
      return null
    }
  }

  /**
   * Fetch user's repositories
   */
  private async fetchUserRepos(): Promise<BitbucketRepository[]> {
    if (this.userRepos.length > 0) {
      return this.userRepos
    }

    try {
      const workspace = this.auth.workspace || this.auth.username
      const response = await this.makeRequest<BitbucketPage<BitbucketRepository>>(
        `/repositories/${workspace}?role=member`
      )

      if (response.ok && response.data?.values) {
        this.userRepos = response.data.values
      }
    } catch {
      // Continue without repos
    }

    return this.userRepos
  }

  /**
   * Fetch commits from user's repositories
   */
  async fetchCommits(options: { limit?: number } = {}): Promise<BitbucketCommit[]> {
    const { limit = 100 } = options
    const commits: BitbucketCommit[] = []
    const repos = await this.fetchUserRepos()

    for (const repo of repos.slice(0, 20)) {
      if (commits.length >= limit) break

      try {
        const response = await this.makeRequest<BitbucketPage<BitbucketCommit>>(
          `/repositories/${this.auth.workspace || repo.owner.username}/${repo.slug}/commits?pagelen=50`
        )

        if (response.ok && response.data?.values) {
          // Filter commits by the user
          const userCommits = response.data.values.filter(
            c => c.author.user?.username === this.auth.username ||
                 c.author.raw.includes(this.auth.username)
          )
          commits.push(...userCommits.slice(0, limit - commits.length))
        }
      } catch (error) {
        console.debug(`Could not fetch commits from ${repo.slug}`)
      }
    }

    return commits.slice(0, limit)
  }

  /**
   * Fetch pull requests created by user
   */
  async fetchPullRequests(options: { limit?: number } = {}): Promise<BitbucketPullRequest[]> {
    const { limit = 100 } = options
    const workspace = this.auth.workspace || this.auth.username

    try {
      const response = await this.makeRequest<BitbucketPage<BitbucketPullRequest>>(
        `/pullrequests?q=author.username="${this.auth.username}"&pagelen=${limit}`
      )

      return response.data?.values || []
    } catch {
      return []
    }
  }

  /**
   * Fetch issues created by user
   */
  async fetchIssues(options: { limit?: number } = {}): Promise<BitbucketIssue[]> {
    const { limit = 100 } = options
    const workspace = this.auth.workspace || this.auth.username

    try {
      const response = await this.makeRequest<BitbucketPage<BitbucketIssue>>(
        `/repositories/${workspace}/*/issues?q=reporter.username="${this.auth.username}"&pagelen=${limit}`
      )

      return response.data?.values || []
    } catch {
      return []
    }
  }

  /**
   * Fetch comments made by user
   */
  async fetchComments(options: { limit?: number } = {}): Promise<BitbucketComment[]> {
    const { limit = 100 } = options
    const comments: BitbucketComment[] = []

    // Fetch comments from pull requests
    try {
      const response = await this.makeRequest<BitbucketPage<BitbucketComment>>(
        `/pullrequests?q=author.username="${this.auth.username}"&pagelen=${limit}`
      )

      if (response.ok && response.data?.values) {
        comments.push(...response.data.values)
      }
    } catch {
      // Continue without PR comments
    }

    // Fetch comments from issues
    if (comments.length < limit) {
      try {
        const response = await this.makeRequest<BitbucketPage<BitbucketComment>>(
          `/repositories/*/*/issues?q=author.username="${this.auth.username}"&pagelen=${limit - comments.length}`
        )

        if (response.ok && response.data?.values) {
          comments.push(...response.data.values)
        }
      } catch {
        // Continue without issue comments
      }
    }

    return comments.slice(0, limit)
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: BitbucketUser): RawContent {
    const textParts = [
      user.display_name,
      user.nickname,
      user.location || '',
      user.website || ''
    ].filter(Boolean).join(' ')

    return {
      id: user.uuid,
      type: 'profile',
      text: textParts,
      created_at: user.created_on,
      author: {
        id: user.uuid,
        username: user.username,
        name: user.display_name
      },
      metadata: {
        location: user.location,
        website: user.website
      }
    }
  }

  /**
   * Convert commit to raw content
   */
  private commitToRawContent(commit: BitbucketCommit): RawContent {
    return {
      id: commit.hash,
      type: 'commit',
      text: commit.message,
      created_at: commit.date,
      author: {
        id: commit.author.user?.uuid || 'unknown',
        username: commit.author.user?.username || commit.author.raw,
        name: commit.author.raw
      },
      metadata: {
        hash: commit.hash,
        url: commit.links.html.href
      }
    }
  }

  /**
   * Convert pull request to raw content
   */
  private pullRequestToRawContent(pr: BitbucketPullRequest): RawContent {
    const text = `${pr.title}\n\n${pr.description || ''}`

    return {
      id: `pr_${pr.id}`,
      type: 'pull_request',
      text,
      created_at: pr.created_on,
      author: {
        id: pr.author.uuid,
        username: pr.author.username,
        name: pr.author.display_name
      },
      metrics: {
        replies: pr.comment_count
      },
      metadata: {
        id: pr.id,
        state: pr.state,
        reviewers: pr.reviewers.length
      }
    }
  }

  /**
   * Convert issue to raw content
   */
  private issueToRawContent(issue: BitbucketIssue): RawContent {
    const text = `${issue.title}\n\n${issue.content?.raw || ''}`

    return {
      id: `issue_${issue.id}`,
      type: 'issue',
      text,
      created_at: issue.created_on,
      author: {
        id: issue.reporter.uuid,
        username: issue.reporter.username,
        name: issue.reporter.display_name
      },
      metrics: {
        likes: issue.votes
      },
      metadata: {
        id: issue.id,
        state: issue.state,
        kind: issue.kind,
        priority: issue.priority
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: BitbucketComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.content.raw,
      created_at: comment.created_on,
      author: {
        id: comment.user.uuid,
        username: comment.user.username,
        name: comment.user.display_name
      },
      metadata: {
        type: comment.type,
        deleted: comment.deleted
      }
    }
  }

  /**
   * Extract raw text for Idiomark analysis
   */
  async extractRawText(options: BitbucketFetchOptions = {}): Promise<BitbucketAdapterOutput> {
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
        sources: ['bitbucket'],
        commitCount,
        prCount,
        issueCount,
        commentCount
      }
    }
  }

  /**
   * Make authenticated request to Bitbucket API
   */
  private async makeRequest<T>(endpoint: string): Promise<{ ok: boolean; data?: T; status: number }> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Authorization': `Basic ${btoa(`${this.auth.username}:${this.auth.appPassword}`)}`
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
      console.error('Bitbucket API request error:', error)
      return { ok: false, status: 0 }
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

export function createBitbucketAdapter(
  username: string,
  appPassword: string,
  options?: {
    workspace?: string
  }
): BitbucketAdapter {
  return new BitbucketAdapter({
    username,
    appPassword,
    workspace: options?.workspace
  })
}

export async function fetchUserBitbucket(
  username: string,
  appPassword: string,
  options?: BitbucketFetchOptions & { workspace?: string }
): Promise<BitbucketAdapterOutput> {
  const adapter = createBitbucketAdapter(username, appPassword, options)
  return adapter.extractRawText(options)
}
