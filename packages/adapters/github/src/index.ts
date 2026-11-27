/**
 * GitHub Adapter for Idiomark
 *
 * Fetches user data, commits, issues, PRs, discussions, and comments from GitHub
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  GitHubUser,
  GitHubRepository,
  GitHubCommit,
  GitHubUserSimple,
  GitHubIssue,
  GitHubLabel,
  GitHubComment,
  GitHubReactions,
  GitHubPullRequest,
  GitHubDiscussion,
  GitHubDiscussionComment,
  GitHubDiscussionReply,
  GitHubSearchResponse,
  GitHubRateLimit,
  GitHubError
} from './types'

export type {
  DeveloperExtractionOptions,
  DeveloperExtractionResult
} from './developer-extractor'

// Value import must carry the explicit .ts extension: the adapter structural
// suite loads src/index.ts directly with Node type-stripping, which requires
// full specifiers.
export { DeveloperExtractor } from './developer-extractor.ts'

import type {
  GitHubUser,
  GitHubRepository,
  GitHubCommit,
  GitHubIssue,
  GitHubComment,
  GitHubPullRequest,
  GitHubDiscussion,
  GitHubLabel,
  GitHubDiscussionComment,
  GitHubDiscussionReply,
  GitHubSearchResponse
} from './types'

export interface GitHubAuth {
  token: string
  username?: string
}

export interface GitHubAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class GitHubAdapter implements PlatformAdapter {
  readonly name = 'github'
  private auth: GitHubAuth
  private baseURL = 'https://api.github.com'

  // Rate limiting state
  private rateLimiter = {
    core: { remaining: 60, reset: 0, limit: 60 }, // Unauthenticated: 60/hr, Authenticated: 5000/hr
    search: { remaining: 10, reset: 0, limit: 10 } // Unauthenticated: 10/min, Authenticated: 30/min
  }

  // Cached user data
  private userData?: GitHubUser
  private userRepos: GitHubRepository[] = []

  constructor(auth: GitHubAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with GitHub and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<GitHubUser>('/user')

      if (!response.ok) {
        return false
      }

      this.userData = response.data
      this.auth.username = this.userData!.login
      return true
    } catch (error) {
      console.error('GitHub authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from GitHub for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated and have username
    if (!this.auth.username) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.username) {
        throw new Error('GitHub authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile (bio, etc.)
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Fetch commits
      const commits = await this.fetchCommits({ limit, startDate, endDate })
      allContent.push(...commits.map(c => this.commitToRawContent(c)))
      sources.push('commits')

      // 3. Fetch issues created by user
      const issues = await this.fetchIssues({ limit, startDate, endDate })
      allContent.push(...issues.map(i => this.issueToRawContent(i)))
      sources.push('issues')

      // 4. Fetch pull requests
      const pullRequests = await this.fetchPullRequests({ limit, startDate, endDate })
      allContent.push(...pullRequests.map(pr => this.pullRequestToRawContent(pr)))
      sources.push('pull_requests')

      // 5. Fetch comments if requested
      if (includeReplies) {
        const comments = await this.fetchComments({ limit, startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // 6. Try to fetch discussions (if available/repo has discussions)
      try {
        const discussions = await this.fetchDiscussions({ limit, startDate, endDate })
        allContent.push(...discussions.map(d => this.discussionToRawContent(d)))
        sources.push('discussions')
      } catch {
        // Discussions might not be enabled, that's okay
        console.debug('GitHub Discussions not available or not enabled')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch GitHub data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw GitHub content into the core pipeline's NormalizedContent
   * shape. This is the seam between platform fetching and the extraction
   * engine: `IdiomarkExtractor.extractFromContent()` consumes exactly this.
   */
  normalize(raw: RawContent): NormalizedContent {
    // GitHub item kinds (profile, commit, issue, pull_request, discussion) are
    // authored posts; issue/PR comments map to 'comment'.
    const type: NormalizedContent['type'] =
      raw.type === 'comment' ? 'comment' : 'post'

    return {
      id: raw.id,
      platform: this.name,
      type,
      text: raw.text,
      timestamp: raw.created_at,
      author: raw.author,
      metrics: raw.metrics,
      metadata: raw.metadata,
      raw
    }
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<GitHubUser | null> {
    try {
      const response = await this.makeRequest<GitHubUser>(`/users/${this.auth.username}`)

      if (!response.ok || !response.data) {
        return null
      }

      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch user's repositories for context
   */
  private async fetchUserRepos(): Promise<GitHubRepository[]> {
    if (this.userRepos.length > 0) {
      return this.userRepos
    }

    try {
      const response = await this.makeRequest<GitHubRepository[]>(
        `/users/${this.auth.username}/repos?per_page=100&sort=updated&type=owner`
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
  async fetchCommits(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitHubCommit[]> {
    const { limit = 100, startDate, endDate } = options
    const commits: GitHubCommit[] = []

    // Get user's repositories first
    const repos = await this.fetchUserRepos()

    for (const repo of repos.slice(0, 20)) { // Limit to 20 most recent repos
      if (commits.length >= limit) break

      try {
        // Build query for commits
        const queryParams = new URLSearchParams({
          per_page: Math.min(100, limit - commits.length).toString(),
          author: this.auth.username!,
          since: startDate ? startDate.toISOString() : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
        })

        if (endDate) {
          queryParams.set('until', endDate.toISOString())
        }

        const response = await this.makeRequest<GitHubCommit[]>(
          `/repos/${repo.full_name}/commits?${queryParams.toString()}`
        )

        if (response.ok && response.data) {
          // Filter out commits by other authors that might appear
          const userCommits = response.data.filter(
            c => c.author?.login?.toLowerCase() === this.auth.username?.toLowerCase() ||
                 c.commit.author.email?.includes(this.auth.username || '')
          )
          commits.push(...userCommits)
        }
      } catch (error) {
        // Skip repos we can't access
        console.debug(`Could not fetch commits from ${repo.full_name}`)
      }
    }

    return commits.slice(0, limit)
  }

  /**
   * Fetch issues created by user
   */
  async fetchIssues(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitHubIssue[]> {
    const { limit = 100, startDate, endDate } = options

    // Build search query
    let query = `author:${this.auth.username!}+type:issue`

    if (startDate) {
      query += `+created:>=${startDate.toISOString().split('T')[0]}`
    }
    if (endDate) {
      query += `+created:<=${endDate.toISOString().split('T')[0]}`
    }

    try {
      const response = await this.makeRequest<GitHubSearchResponse<GitHubIssue>>(
        `/search/issues?q=${query}&per_page=${limit}&sort=created&order=desc`,
        true // Use search endpoint
      )

      return response.data?.items || []
    } catch {
      return []
    }
  }

  /**
   * Fetch pull requests created by user
   */
  async fetchPullRequests(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitHubPullRequest[]> {
    const { limit = 100, startDate, endDate } = options

    // Build search query
    let query = `author:${this.auth.username!}+type:pr`

    if (startDate) {
      query += `+created:>=${startDate.toISOString().split('T')[0]}`
    }
    if (endDate) {
      query += `+created:<=${endDate.toISOString().split('T')[0]}`
    }

    try {
      const response = await this.makeRequest<GitHubSearchResponse<GitHubPullRequest>>(
        `/search/issues?q=${query}&per_page=${limit}&sort=created&order=desc`,
        true // Use search endpoint
      )

      return response.data?.items || []
    } catch {
      return []
    }
  }

  /**
   * Fetch comments made by user on issues and PRs
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitHubComment[]> {
    const { limit = 100 } = options

    // Use the search API to find comments
    // GitHub's search API can search issue comments
    const comments: GitHubComment[] = []

    try {
      // Search for issues the user has commented on
      let query = `commenter:${this.auth.username!}`

      // Search for issues with comments from user
      const response = await this.makeRequest<GitHubSearchResponse<GitHubIssue>>(
        `/search/issues?q=${query}&per_page=${limit}&sort=updated&order=desc`,
        true
      )

      if (response.ok && response.data?.items) {
        // For each issue, fetch comments to find the user's comments
        for (const issue of response.data.items.slice(0, Math.min(50, response.data.items.length))) {
          if (comments.length >= limit) break

          try {
            const commentsResponse = await this.makeRequest<GitHubComment[]>(
              `/repos/${issue.repository_url.split('/').slice(-2).join('/')}/issues/${issue.number}/comments?per_page=100`
            )

            if (commentsResponse.ok && commentsResponse.data) {
              const userComments = commentsResponse.data.filter(
                c => c.user.login.toLowerCase() === this.auth.username?.toLowerCase()
              )
              comments.push(...userComments)
            }
          } catch {
            // Skip issues we can't access
          }
        }
      }
    } catch {
      // Continue without comments
    }

    return comments.slice(0, limit)
  }

  /**
   * Fetch discussions from user's repositories (if available)
   */
  async fetchDiscussions(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitHubDiscussion[]> {
    const { limit = 50 } = options

    // Get user's repos
    const repos = await this.fetchUserRepos()
    const discussions: GitHubDiscussion[] = []

    // Discussions are only available on repos that have them enabled
    // We need to check each repo
    for (const repo of repos.slice(0, 10)) {
      if (discussions.length >= limit) break

      try {
        // Try to fetch discussions - this will fail if not enabled
        const response = await this.makeRequest<{ discussions: GitHubDiscussion[] }>(
          `/repos/${repo.full_name}/discussions?per_page=${Math.min(100, limit - discussions.length)}&order=desc`
        )

        if (response.ok && response.data) {
          // Filter discussions started by user
          const userDiscussions = response.data.discussions.filter(
            d => d.author.login.toLowerCase() === this.auth.username?.toLowerCase()
          )
          discussions.push(...userDiscussions)
        }
      } catch {
        // Discussions not enabled or not accessible
        continue
      }
    }

    return discussions.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: GitHubUser): RawContent {
    const textParts = [
      user.name || user.login,
      user.bio || '',
      user.location || '',
      user.company || '',
      user.blog || '',
      user.email || ''
    ].filter(Boolean).join(' ')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: user.created_at,
      author: {
        id: user.id.toString(),
        username: user.login,
        name: user.name || user.login
      },
      metadata: {
        profile: {
          bio: user.bio,
          location: user.location,
          company: user.company,
          public_repos: user.public_repos,
          followers: user.followers,
          following: user.following
        }
      }
    }
  }

  /**
   * Convert commit to raw content
   */
  private commitToRawContent(commit: GitHubCommit): RawContent {
    return {
      id: commit.sha,
      type: 'commit',
      text: commit.commit.message,
      created_at: commit.commit.author.date,
      author: {
        id: commit.author?.id.toString() || 'unknown',
        username: commit.author?.login || commit.commit.author.name,
        name: commit.commit.author.name
      },
      metadata: {
        sha: commit.sha,
        url: commit.html_url,
        comment_count: commit.commit.comment_count
      }
    }
  }

  /**
   * Convert issue to raw content
   */
  private issueToRawContent(issue: GitHubIssue): RawContent {
    const text = `${issue.title}\n\n${issue.body || ''}`

    return {
      id: `issue_${issue.id}`,
      type: 'issue',
      text,
      created_at: issue.created_at,
      author: {
        id: issue.user.id.toString(),
        username: issue.user.login,
        name: issue.user.login
      },
      metrics: {
        likes: issue.reactions.total_count,
        replies: issue.comments
      },
      metadata: {
        number: issue.number,
        state: issue.state,
        labels: issue.labels.map((l: GitHubLabel) => l.name)
      }
    }
  }

  /**
   * Convert pull request to raw content
   */
  private pullRequestToRawContent(pr: GitHubPullRequest): RawContent {
    const text = `${pr.title}\n\n${pr.body || ''}`

    return {
      id: `pr_${pr.id}`,
      type: 'pull_request',
      text,
      created_at: pr.created_at,
      author: {
        id: pr.user.id.toString(),
        username: pr.user.login,
        name: pr.user.login
      },
      metrics: {
        likes: pr.reactions.total_count,
        replies: pr.comments + pr.review_comments
      },
      metadata: {
        number: pr.number,
        state: pr.state,
        merged: pr.merged,
        merged_at: pr.merged_at,
        additions: pr.additions,
        deletions: pr.deletions,
        changed_files: pr.changed_files
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: GitHubComment): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.body,
      created_at: comment.created_at,
      author: {
        id: comment.user.id.toString(),
        username: comment.user.login,
        name: comment.user.login
      },
      metrics: {
        likes: comment.reactions.total_count
      }
    }
  }

  /**
   * Convert discussion to raw content
   */
  private discussionToRawContent(discussion: GitHubDiscussion): RawContent {
    // Include main post and all comments/replies
    const parts = [
      discussion.title,
      discussion.body,
      ...discussion.comments.flatMap((c: GitHubDiscussionComment) => [c.body, ...c.replies.map((r: GitHubDiscussionReply) => r.body)])
    ]

    return {
      id: `discussion_${discussion.id}`,
      type: 'discussion',
      text: parts.filter(Boolean).join('\n\n'),
      created_at: discussion.created_at,
      author: {
        id: discussion.author.id.toString(),
        username: discussion.author.login,
        name: discussion.author.login
      },
      metrics: {
        likes: discussion.upvote_count
      },
      metadata: {
        category: discussion.category.name,
        answer_chosen: discussion.answer_chosen_at !== null
      }
    }
  }

  /**
   * Extract raw text content from GitHub data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<GitHubAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    // Extract unique sources from content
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
   * Make an authenticated request to GitHub API
   */
  private async makeRequest<T>(
    endpoint: string,
    isSearch = false
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit(isSearch)

    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'idiomark-github-adapter'
    }

    if (this.auth.token) {
      headers['Authorization'] = `token ${this.auth.token}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })
      this.updateRateLimits(response.headers, isSearch)

      if (response.status === 404) {
        return { ok: false, status: 404 }
      }

      if (response.status === 403) {
        // Rate limit exceeded or private profile
        if (response.headers.get('x-ratelimit-remaining') === '0') {
          await this.waitForRateLimitReset(isSearch)
          return this.makeRequest(endpoint, isSearch)
        }
        return { ok: false, status: 403 }
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('GitHub API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   */
  private async checkRateLimit(isSearch = false): Promise<void> {
    const limit = isSearch ? this.rateLimiter.search : this.rateLimiter.core

    if (limit.remaining <= 2) {
      await this.waitForRateLimitReset(isSearch)
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(isSearch = false): Promise<void> {
    const limit = isSearch ? this.rateLimiter.search : this.rateLimiter.core
    const now = Date.now()
    const waitTime = Math.max(0, limit.reset - now + 1000)

    if (waitTime > 0) {
      console.log(`Rate limit exceeded. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
  }

  /**
   * Update rate limit tracking from response headers
   */
  private updateRateLimits(headers: Headers, isSearch = false): void {
    const limit = isSearch ? this.rateLimiter.search : this.rateLimiter.core

    const remaining = headers.get('x-ratelimit-remaining')
    const reset = headers.get('x-ratelimit-reset')

    if (remaining !== null) {
      limit.remaining = parseInt(remaining, 10)
    }

    if (reset !== null) {
      limit.reset = parseInt(reset, 10) * 1000
    }
  }
}
