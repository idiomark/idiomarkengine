/**
 * GitLab Adapter for Idiomark
 *
 * Fetches user data, commits, issues, merge requests, comments, and snippets from GitLab
 * for personality analysis via the Idiomark protocol.
 *
 * GitLab API Documentation: https://docs.gitlab.com/ee/api/
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  GitLabUser,
  GitLabProject,
  GitLabCommit,
  GitLabUserSimple,
  GitLabIssue,
  GitLabNote,
  GitLabMergeRequest,
  GitLabDiscussion,
  GitLabSnippet,
  GitLabLicense,
  GitLabPipeline,
  GitLabMilestone,
  GitLabAwardEmoji,
  GitLabPaginationHeaders,
  GitLabError,
  GitLabSearchResult
} from './types'

import type {
  GitLabUser,
  GitLabProject,
  GitLabCommit,
  GitLabIssue,
  GitLabNote,
  GitLabMergeRequest,
  GitLabSnippet,
  GitLabUserSimple,
  GitLabPaginationHeaders
} from './types'

export interface GitLabAuth {
  token: string
  username?: string
  instanceUrl?: string // For self-hosted GitLab instances
}

export interface GitLabAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class GitLabAdapter implements PlatformAdapter {
  readonly name = 'gitlab'
  private auth: GitLabAuth
  private baseURL: string

  // Rate limiting state - GitLab allows 2000 requests per minute for authenticated users
  private rateLimiter = {
    remaining: 2000,
    reset: Date.now() + 60000,
    limit: 2000,
    requestCount: 0,
    windowStart: Date.now()
  }

  // Cached user data
  private userData?: GitLabUser
  private userProjects: GitLabProject[] = []

  constructor(auth: GitLabAuth) {
    this.auth = auth
    this.baseURL = auth.instanceUrl || 'https://gitlab.com/api/v4'
  }

  /**
   * Authenticate with GitLab and fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<GitLabUser>('/user')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.username = this.userData!.username
      return true
    } catch (error) {
      console.error('GitLab authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from GitLab for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated and have username
    if (!this.auth.username) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.username) {
        throw new Error('GitLab authentication failed')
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

      // 4. Fetch merge requests
      const mergeRequests = await this.fetchMergeRequests({ limit, startDate, endDate })
      allContent.push(...mergeRequests.map(mr => this.mergeRequestToRawContent(mr)))
      sources.push('merge_requests')

      // 5. Fetch comments if requested
      if (includeReplies) {
        const comments = await this.fetchComments({ limit, startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      // 6. Fetch snippets
      try {
        const snippets = await this.fetchSnippets({ limit, startDate, endDate })
        allContent.push(...snippets.map(s => this.snippetToRawContent(s)))
        sources.push('snippets')
      } catch {
        // Snippets might not be available
        console.debug('GitLab Snippets not available')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch GitLab data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw GitLab content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<GitLabUser | null> {
    try {
      const response = await this.makeRequest<GitLabUser>(`/users?username=${this.auth.username}`)

      if (!response.ok || !response.data) {
        return null
      }

      // GitLab returns an array for user search, get first user
      const users = response.data as unknown as GitLabUser[]
      if (!users || users.length === 0) {
        return null
      }

      return users[0]
    } catch {
      return null
    }
  }

  /**
   * Fetch user's projects for context
   */
  private async fetchUserProjects(): Promise<GitLabProject[]> {
    if (this.userProjects.length > 0) {
      return this.userProjects
    }

    try {
      const response = await this.makeRequest<GitLabProject[]>(
        `/projects?membership=true&per_page=100&order_by=last_activity_at&sort=desc`
      )

      if (response.ok && response.data) {
        this.userProjects = response.data
      }
    } catch {
      // Continue without projects
    }

    return this.userProjects
  }

  /**
   * Fetch commits from user's projects
   */
  async fetchCommits(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitLabCommit[]> {
    const { limit = 100, startDate, endDate } = options
    const commits: GitLabCommit[] = []

    // Get user's projects first
    const projects = await this.fetchUserProjects()

    for (const project of projects.slice(0, 20)) { // Limit to 20 most recent projects
      if (commits.length >= limit) break

      try {
        // Build query for commits
        const queryParams = new URLSearchParams({
          per_page: Math.min(100, limit - commits.length).toString(),
          all: 'true' // Include all commits
        })

        // GitLab doesn't filter by author directly in commits API
        // We'll fetch all commits and filter
        if (startDate) {
          queryParams.set('since', startDate.toISOString())
        }

        if (endDate) {
          queryParams.set('until', endDate.toISOString())
        }

        const response = await this.makeRequest<GitLabCommit[]>(
          `/projects/${project.id}/repository/commits?${queryParams.toString()}`
        )

        if (response.ok && response.data) {
          // Filter commits by user
          const userCommits = response.data.filter(
            c => c.author_email === this.userData?.email ||
                 c.author_name === this.userData?.name ||
                 this.isOwnedByEmail(c.author_email)
          )
          commits.push(...userCommits)
        }
      } catch (error) {
        // Skip projects we can't access
        console.debug(`Could not fetch commits from ${project.name}`)
      }
    }

    return commits.slice(0, limit)
  }

  /**
   * Helper method to check if an email belongs to the user
   */
  private isOwnedByEmail(email: string | undefined): boolean {
    if (!email || !this.userData?.email) return false

    // Check exact match
    if (email.toLowerCase() === this.userData.email.toLowerCase()) {
      return true
    }

    // Check if email contains username (common pattern)
    const emailLocal = email.split('@')[0].toLowerCase()
    const username = this.userData.username.toLowerCase()

    return emailLocal.includes(username) || username.includes(emailLocal)
  }

  /**
   * Fetch issues created by user
   */
  async fetchIssues(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitLabIssue[]> {
    const { limit = 100 } = options
    const issues: GitLabIssue[] = []

    try {
      // Get user's projects
      const projects = await this.fetchUserProjects()

      for (const project of projects.slice(0, 20)) {
        if (issues.length >= limit) break

        try {
          const queryParams = new URLSearchParams({
            per_page: Math.min(100, limit - issues.length).toString(),
            author_username: this.auth.username!,
            order_by: 'created_at',
            sort: 'desc'
          })

          const response = await this.makeRequest<GitLabIssue[]>(
            `/projects/${project.id}/issues?${queryParams.toString()}`
          )

          if (response.ok && response.data) {
            issues.push(...response.data)
          }
        } catch {
          // Skip projects we can't access
        }
      }
    } catch {
      // Return empty array on error
    }

    return issues.slice(0, limit)
  }

  /**
   * Fetch merge requests created by user
   */
  async fetchMergeRequests(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitLabMergeRequest[]> {
    const { limit = 100 } = options
    const mergeRequests: GitLabMergeRequest[] = []

    try {
      // Get user's projects
      const projects = await this.fetchUserProjects()

      for (const project of projects.slice(0, 20)) {
        if (mergeRequests.length >= limit) break

        try {
          const queryParams = new URLSearchParams({
            per_page: Math.min(100, limit - mergeRequests.length).toString(),
            author_username: this.auth.username!,
            order_by: 'created_at',
            sort: 'desc'
          })

          const response = await this.makeRequest<GitLabMergeRequest[]>(
            `/projects/${project.id}/merge_requests?${queryParams.toString()}`
          )

          if (response.ok && response.data) {
            mergeRequests.push(...response.data)
          }
        } catch {
          // Skip projects we can't access
        }
      }
    } catch {
      // Return empty array on error
    }

    return mergeRequests.slice(0, limit)
  }

  /**
   * Fetch comments/notes made by user on issues and MRs
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitLabNote[]> {
    const { limit = 100 } = options
    const comments: GitLabNote[] = []

    try {
      // Get user's projects
      const projects = await this.fetchUserProjects()

      for (const project of projects.slice(0, 10)) {
        if (comments.length >= limit) break

        try {
          // Fetch issue notes (comments)
          const queryParams = new URLSearchParams({
            per_page: Math.min(100, limit - comments.length).toString(),
            order_by: 'created_at',
            sort: 'desc'
          })

          const issuesResponse = await this.makeRequest<GitLabIssue[]>(
            `/projects/${project.id}/issues?per_page=20`
          )

          if (issuesResponse.ok && issuesResponse.data) {
            // For each issue, fetch notes
            for (const issue of issuesResponse.data.slice(0, 10)) {
              if (comments.length >= limit) break

              try {
                const issueNotesResponse = await this.makeRequest<GitLabNote[]>(
                  `/projects/${project.id}/issues/${issue.iid}/notes?${queryParams.toString()}`
                )

                if (issueNotesResponse.ok && issueNotesResponse.data) {
                  const userNotes = issueNotesResponse.data.filter(
                    n => n.author.username === this.auth.username
                  )
                  comments.push(...userNotes)
                }
              } catch {
                // Skip issues we can't access
              }
            }
          }
        } catch {
          // Skip projects we can't access
        }
      }
    } catch {
      // Return empty array on error
    }

    return comments.slice(0, limit)
  }

  /**
   * Fetch snippets created by user
   */
  async fetchSnippets(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<GitLabSnippet[]> {
    const { limit = 100 } = options

    try {
      const queryParams = new URLSearchParams({
        per_page: limit.toString()
      })

      const response = await this.makeRequest<GitLabSnippet[]>(
        `/snippets?${queryParams.toString()}`
      )

      return response.data || []
    } catch {
      return []
    }
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: GitLabUser): RawContent {
    const textParts = [
      user.name || user.username,
      user.bio || '',
      user.location || '',
      user.organization || '',
      user.job_title || '',
      user.website_url || '',
      user.public_email || '',
      user.linkedin || '',
      user.twitter || '',
      user.skype || '',
      user.pronouns || ''
    ].filter(Boolean).join(' ')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: user.created_at,
      author: {
        id: user.id.toString(),
        username: user.username,
        name: user.name || user.username
      },
      metadata: {
        profile: {
          bio: user.bio,
          location: user.location,
          organization: user.organization,
          job_title: user.job_title,
          website_url: user.website_url,
          public_projects: user.public_projects,
          followers: user.followers,
          following: user.following,
          two_factor_enabled: user.two_factor_enabled,
          is_admin: user.is_admin,
          pronouns: user.pronouns
        }
      }
    }
  }

  /**
   * Convert commit to raw content
   */
  private commitToRawContent(commit: GitLabCommit): RawContent {
    return {
      id: commit.id,
      type: 'commit',
      text: commit.message || commit.title,
      created_at: commit.authored_date,
      author: {
        id: this.userData?.id.toString() || 'unknown',
        username: this.auth.username || commit.author_name,
        name: commit.author_name
      },
      metadata: {
        sha: commit.id,
        short_id: commit.short_id,
        title: commit.title,
        web_url: commit.web_url,
        stats: commit.stats
      }
    }
  }

  /**
   * Convert issue to raw content
   */
  private issueToRawContent(issue: GitLabIssue): RawContent {
    const text = `${issue.title}\n\n${issue.description || ''}`

    return {
      id: `issue_${issue.id}`,
      type: 'issue',
      text,
      created_at: issue.created_at,
      author: {
        id: issue.author.id.toString(),
        username: issue.author.username,
        name: issue.author.name
      },
      metrics: {
        likes: issue.upvotes - issue.downvotes,
        replies: issue.user_notes_count
      },
      metadata: {
        iid: issue.iid,
        project_id: issue.project_id,
        state: issue.state,
        labels: issue.labels,
        assignees: issue.assignees.map(a => a.username),
        web_url: issue.web_url,
        confidential: issue.confidential,
        has_tasks: issue.has_tasks,
        type: issue.type,
        severity: issue.severity,
        weight: issue.weight
      }
    }
  }

  /**
   * Convert merge request to raw content
   */
  private mergeRequestToRawContent(mr: GitLabMergeRequest): RawContent {
    const text = `${mr.title}\n\n${mr.description || ''}`

    return {
      id: `mr_${mr.id}`,
      type: 'merge_request',
      text,
      created_at: mr.created_at,
      author: {
        id: mr.author.id.toString(),
        username: mr.author.username,
        name: mr.author.name
      },
      metrics: {
        likes: mr.upvotes - mr.downvotes,
        replies: mr.user_notes_count
      },
      metadata: {
        iid: mr.iid,
        project_id: mr.project_id,
        state: mr.state,
        merged: mr.state === 'merged',
        merged_at: mr.merged_at,
        merged_by: mr.merged_by?.username,
        target_branch: mr.target_branch,
        source_branch: mr.source_branch,
        labels: mr.labels,
        assignees: mr.assignees.map(a => a.username),
        reviewers: mr.reviewers.map(r => r.username),
        web_url: mr.web_url,
        work_in_progress: mr.work_in_progress,
        has_conflicts: mr.has_conflicts,
        first_contribution: mr.first_contribution
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: GitLabNote): RawContent {
    return {
      id: `comment_${comment.id}`,
      type: 'comment',
      text: comment.body,
      created_at: comment.created_at,
      author: {
        id: comment.author.id.toString(),
        username: comment.author.username,
        name: comment.author.name
      },
      metrics: {
        likes: comment.award_emoji?.length || 0
      },
      metadata: {
        noteable_id: comment.noteable_id,
        noteable_type: comment.noteable_type,
        system: comment.system,
        resolvable: comment.resolvable,
        resolved: comment.resolved,
        confidential: comment.confidential,
        discussion_id: comment.discussion_id
      }
    }
  }

  /**
   * Convert snippet to raw content
   */
  private snippetToRawContent(snippet: GitLabSnippet): RawContent {
    const text = `${snippet.title}\n\n${snippet.description || ''}\n\nFile: ${snippet.file_name}`

    return {
      id: `snippet_${snippet.id}`,
      type: 'snippet',
      text,
      created_at: snippet.created_at,
      author: {
        id: snippet.author.id.toString(),
        username: snippet.author.username,
        name: snippet.author.name
      },
      metadata: {
        title: snippet.title,
        file_name: snippet.file_name,
        visibility: snippet.visibility,
        project_id: snippet.project_id,
        web_url: snippet.web_url,
        expires_at: snippet.expires_at
      }
    }
  }

  /**
   * Extract raw text content from GitLab data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<GitLabAdapterOutput> {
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
   * Make an authenticated request to GitLab API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'idiomark-gitlab-adapter'
    }

    if (this.auth.token) {
      headers['Authorization'] = `Bearer ${this.auth.token}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })
      this.updateRateLimits()

      if (response.status === 404) {
        return { ok: false, status: 404 }
      }

      if (response.status === 403 || response.status === 401) {
        // Rate limit exceeded or unauthorized
        if (response.status === 403 && this.rateLimiter.remaining <= 10) {
          await this.waitForRateLimitReset()
          return this.makeRequest(endpoint)
        }
        return { ok: false, status: response.status }
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('GitLab API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   * GitLab: 2000 requests per minute for authenticated users
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.rateLimiter.windowStart

    // Reset window if more than a minute has passed
    if (windowElapsed >= 60000) {
      this.rateLimiter.requestCount = 0
      this.rateLimiter.windowStart = now
      this.rateLimiter.remaining = this.rateLimiter.limit
    }

    // If we've used 90% of our limit, wait for reset
    if (this.rateLimiter.requestCount >= this.rateLimiter.limit * 0.9) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.rateLimiter.windowStart
    const waitTime = Math.max(0, 60000 - windowElapsed + 1000) // Wait for next minute window

    if (waitTime > 0) {
      console.log(`GitLab rate limit approaching. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))

      // Reset counters
      this.rateLimiter.requestCount = 0
      this.rateLimiter.windowStart = Date.now()
      this.rateLimiter.remaining = this.rateLimiter.limit
    }
  }

  /**
   * Update rate limit tracking from request
   */
  private updateRateLimits(): void {
    this.rateLimiter.requestCount++
    this.rateLimiter.remaining = Math.max(0, this.rateLimiter.limit - this.rateLimiter.requestCount)
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const start = Date.now()

    try {
      const response = await this.makeRequest<GitLabUser>('/user')

      if (response.ok) {
        return {
          healthy: true,
          latency: Date.now() - start
        }
      }

      return {
        healthy: false,
        latency: Date.now() - start,
        error: `Authentication failed with status ${response.status}`
      }
    } catch (error) {
      return {
        healthy: false,
        error: (error as Error).message
      }
    }
  }

  /**
   * Reset cached data
   */
  async reset(): Promise<void> {
    this.userData = undefined
    this.userProjects = []
    this.rateLimiter = {
      remaining: 2000,
      reset: Date.now() + 60000,
      limit: 2000,
      requestCount: 0,
      windowStart: Date.now()
    }
  }

  /**
   * Get metrics for monitoring
   */
  getMetrics(): {
    requests: number
    cacheHits: number
    cacheMisses: number
    retries: number
    errors: number
    avgLatency: number
  } {
    return {
      requests: this.rateLimiter.requestCount,
      cacheHits: this.userData !== undefined ? 1 : 0,
      cacheMisses: this.userData === undefined ? 1 : 0,
      retries: 0,
      errors: 0,
      avgLatency: 0
    }
  }

  /**
   * Dispose of resources
   */
  async dispose(): Promise<void> {
    await this.reset()
  }
}
