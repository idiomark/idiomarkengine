/**
 * IdiomarkD Developer Extractor for GitHub Adapter
 *
 * Extends GitHub adapter to fetch code samples for behavioral analysis
 * for IdiomarkD (Idiomark for Developers) profiles.
 */

import type { CodeSample } from '@idiomark/core'

export interface DeveloperExtractionOptions {
  /** Maximum number of code samples to fetch (default: 100) */
  sampleSize?: number
  /** File extensions to include (default: ['.ts', '.tsx', '.js', '.jsx']) */
  extensions?: string[]
  /** Maximum file size in bytes (default: 100KB) */
  maxFileSize?: number
  /** Include test files (default: true) */
  includeTests?: boolean
  /** Start date for fetching code */
  startDate?: Date
  /** End date for fetching code */
  endDate?: Date
  /** Specific repositories to analyze (default: all user repos).
   *  Accepts plain names ("owner/repo") or repository objects with a full_name. */
  repos?: Array<string | { full_name: string }>
}

export interface DeveloperExtractionResult {
  samples: CodeSample[]
  metadata: {
    totalFiles: number
    analyzedFiles: number
    skippedTooLarge: number
    skippedWrongExtension: number
    repositories: string[]
    languages: string[]
    dateRange: {
      from: string
      to: string
    }
  }
}

/**
 * DeveloperExtractor - Fetches code samples from GitHub for behavioral analysis
 */
export class DeveloperExtractor {
  private auth: { token: string; username?: string }
  private baseURL = 'https://api.github.com'
  private reposCache = new Map<string, any[]>()

  constructor(auth: { token: string; username?: string }) {
    this.auth = auth
  }

  /**
   * Fetch code samples from GitHub repositories
   */
  async fetchCodeSamples(
    options: DeveloperExtractionOptions = {}
  ): Promise<DeveloperExtractionResult> {
    const {
      sampleSize = 100,
      extensions = ['.ts', '.tsx', '.js', '.jsx'],
      maxFileSize = 100 * 1024, // 100KB
      includeTests = true,
      startDate,
      endDate,
      repos
    } = options

    const samples: CodeSample[] = []
    const allRepos = new Set<string>()
    const allLanguages = new Set<string>()
    let totalFiles = 0
    let skippedTooLarge = 0
    let skippedWrongExtension = 0

    // Get repositories to analyze
    const targetRepos = repos || await this.fetchUserRepos()

    for (const repo of targetRepos) {
      if (samples.length >= sampleSize) break

      try {
        const repoName = typeof repo === 'string' ? repo : repo.full_name
        allRepos.add(repoName)

        // Fetch code files from repository
        const repoSamples = await this.fetchRepoCodeSamples(repoName, {
          extensions,
          maxFileSize,
          includeTests,
          startDate,
          endDate,
          remaining: sampleSize - samples.length
        })

        totalFiles += repoSamples.totalFiles
        skippedTooLarge += repoSamples.skippedTooLarge
        skippedWrongExtension += repoSamples.skippedWrongExtension

        for (const sample of repoSamples.samples) {
          allLanguages.add(sample.language)
          samples.push(sample)
        }
      } catch (error) {
        console.debug(`Could not fetch code from ${repo}:`, (error as Error).message)
      }
    }

    return {
      samples,
      metadata: {
        totalFiles,
        analyzedFiles: samples.length,
        skippedTooLarge,
        skippedWrongExtension,
        repositories: Array.from(allRepos),
        languages: Array.from(allLanguages),
        dateRange: {
          from: startDate?.toISOString() || new Date(0).toISOString(),
          to: endDate?.toISOString() || new Date().toISOString()
        }
      }
    }
  }

  /**
   * Fetch commits with code diffs
   */
  async fetchCommitsWithDiff(
    options: DeveloperExtractionOptions = {}
  ): Promise<CodeSample[]> {
    const { sampleSize = 50, startDate, endDate, repos } = options

    const samples: CodeSample[] = []
    const targetRepos = repos || await this.fetchUserRepos()

    for (const repo of targetRepos) {
      if (samples.length >= sampleSize) break

      try {
        const repoName = typeof repo === 'string' ? repo : repo.full_name
        const commits = await this.fetchRepoCommits(repoName, {
          startDate,
          endDate,
          limit: sampleSize - samples.length
        })

        for (const commit of commits) {
          const diff = await this.fetchCommitDiff(repoName, commit.sha)
          if (diff) {
            samples.push({
              filePath: `${repoName}/${commit.sha}`,
              content: diff,
              language: this.detectLanguageFromDiff(diff),
              metadata: {
                commitHash: commit.sha,
                timestamp: commit.commit.author.date,
                author: commit.author?.login || commit.commit.author.name
              }
            })
          }
        }
      } catch (error) {
        console.debug(`Could not fetch commits from ${repo}:`, (error as Error).message)
      }
    }

    return samples
  }

  /**
   * Fetch pull request reviews
   */
  async fetchPullRequestReviews(
    options: DeveloperExtractionOptions = {}
  ): Promise<CodeSample[]> {
    const { sampleSize = 50, startDate, endDate, repos } = options

    const samples: CodeSample[] = []
    const targetRepos = repos || await this.fetchUserRepos()

    for (const repo of targetRepos) {
      if (samples.length >= sampleSize) break

      try {
        const repoName = typeof repo === 'string' ? repo : repo.full_name
        const prs = await this.fetchRepoPullRequests(repoName, {
          startDate,
          endDate,
          limit: sampleSize - samples.length
        })

        for (const pr of prs) {
          // Fetch PR reviews and comments
          const reviewComments = await this.fetchPRReviewComments(repoName, pr.number)

          if (reviewComments.length > 0) {
            samples.push({
              filePath: `${repoName}/pr/${pr.number}`,
              content: reviewComments.map(c => c.body).join('\n\n'),
              language: 'text',
              metadata: {
                commitHash: pr.head.sha,
                timestamp: pr.created_at,
                author: pr.user.login
              }
            })
          }
        }
      } catch (error) {
        console.debug(`Could not fetch PRs from ${repo}:`, (error as Error).message)
      }
    }

    return samples
  }

  /**
   * Fetch issues and discussions
   */
  async fetchIssuesAndDiscussions(
    options: DeveloperExtractionOptions = {}
  ): Promise<CodeSample[]> {
    const { sampleSize = 50, startDate, endDate, repos } = options

    const samples: CodeSample[] = []
    const targetRepos = repos || await this.fetchUserRepos()

    for (const repo of targetRepos) {
      if (samples.length >= sampleSize) break

      try {
        const repoName = typeof repo === 'string' ? repo : repo.full_name
        const issues = await this.fetchRepoIssues(repoName, {
          startDate,
          endDate,
          limit: sampleSize - samples.length
        })

        for (const issue of issues) {
          // Combine issue title, body, and comments
          const comments = await this.fetchIssueComments(repoName, issue.number)
          const content = [
            `# ${issue.title}`,
            issue.body || '',
            ...comments.map(c => c.body)
          ].filter(Boolean).join('\n\n---\n\n')

          samples.push({
            filePath: `${repoName}/issue/${issue.number}`,
            content,
            language: 'text',
            metadata: {
              timestamp: issue.created_at,
              author: issue.user.login
            }
          })
        }
      } catch (error) {
        console.debug(`Could not fetch issues from ${repo}:`, (error as Error).message)
      }
    }

    return samples
  }

  /**
   * Extract complete developer behavior data
   */
  async extractDeveloperBehavior(
    options: DeveloperExtractionOptions = {}
  ): Promise<CodeSample[]> {
    const allSamples: CodeSample[] = []

    // Fetch code samples
    const codeResult = await this.fetchCodeSamples(options)
    allSamples.push(...codeResult.samples)

    // Fetch commits with diffs
    const commits = await this.fetchCommitsWithDiff(options)
    allSamples.push(...commits)

    // Fetch PR reviews
    const prReviews = await this.fetchPullRequestReviews(options)
    allSamples.push(...prReviews)

    // Fetch issues and discussions
    const issues = await this.fetchIssuesAndDiscussions(options)
    allSamples.push(...issues)

    return allSamples
  }

  /**
   * Fetch user's repositories
   */
  private async fetchUserRepos(): Promise<string[]> {
    try {
      const response = await this.makeRequest<any[]>(
        `/users/${this.auth.username}/repos?per_page=100&sort=updated&type=owner`
      )

      if (response.ok && response.data) {
        return response.data.map(repo => repo.full_name)
      }
    } catch (error) {
      console.debug('Could not fetch user repos:', error)
    }

    return []
  }

  /**
   * Fetch code samples from a specific repository
   */
  private async fetchRepoCodeSamples(
    repo: string,
    options: {
      extensions: string[]
      maxFileSize: number
      includeTests: boolean
      startDate?: Date
      endDate?: Date
      remaining: number
    }
  ): Promise<{
    samples: CodeSample[]
    totalFiles: number
    skippedTooLarge: number
    skippedWrongExtension: number
  }> {
    const { extensions, maxFileSize, includeTests, startDate, endDate, remaining } = options

    const samples: CodeSample[] = []
    let totalFiles = 0
    let skippedTooLarge = 0
    let skippedWrongExtension = 0

    // Get default branch to fetch tree
    const repoInfo = await this.makeRequest<any>(`/repos/${repo}`)
    if (!repoInfo.ok || !repoInfo.data) {
      return { samples: [], totalFiles: 0, skippedTooLarge: 0, skippedWrongExtension: 0 }
    }

    const defaultBranch = repoInfo.data.default_branch

    // Fetch git tree for the repository
    const treeResponse = await this.makeRequest<{
      tree: { path: string; size: number; type: string; url: string }[]
    }>(`/repos/${repo}/git/trees/${defaultBranch}?recursive=1`)

    if (!treeResponse.ok || !treeResponse.data) {
      return { samples: [], totalFiles: 0, skippedTooLarge: 0, skippedWrongExtension: 0 }
    }

    // Filter for code files with matching extensions
    const codeFiles = treeResponse.data.tree.filter(item => {
      if (item.type !== 'blob') return false

      const hasValidExtension = extensions.some(ext => item.path.endsWith(ext))

      if (!hasValidExtension) {
        skippedWrongExtension++
        return false
      }

      if (!includeTests && item.path.includes('.test.') && item.path.includes('.spec.')) {
        return false
      }

      if (item.size > maxFileSize) {
        skippedTooLarge++
        return false
      }

      return true
    })

    totalFiles = codeFiles.length

    // Fetch file contents (batched to avoid overwhelming API)
    for (const file of codeFiles.slice(0, remaining)) {
      try {
        const contentResponse = await this.makeRequest<{ content: string }>(
          `/repos/${repo}/contents/${file.path}`
        )

        if (contentResponse.ok && contentResponse.data) {
          // Decode base64 content
          const content = Buffer.from(contentResponse.data.content, 'base64').toString('utf-8')

          samples.push({
            filePath: file.path,
            content,
            language: this.detectLanguageFromPath(file.path),
            metadata: {
              timestamp: new Date().toISOString()
            }
          })
        }
      } catch (error) {
        console.debug(`Could not fetch file ${file.path}:`, error)
      }
    }

    return { samples, totalFiles, skippedTooLarge, skippedWrongExtension }
  }

  /**
   * Fetch commits from a repository
   */
  private async fetchRepoCommits(
    repo: string,
    options: { startDate?: Date; endDate?: Date; limit: number }
  ): Promise<any[]> {
    const { startDate, endDate, limit } = options

    const queryParams = new URLSearchParams({
      per_page: limit.toString(),
      author: this.auth.username || ''
    })

    if (startDate) {
      queryParams.set('since', startDate.toISOString())
    }
    if (endDate) {
      queryParams.set('until', endDate.toISOString())
    }

    const response = await this.makeRequest<any[]>(
      `/repos/${repo}/commits?${queryParams.toString()}`
    )

    if (response.ok && response.data) {
      return response.data
    }

    return []
  }

  /**
   * Fetch commit diff
   */
  private async fetchCommitDiff(repo: string, sha: string): Promise<string | null> {
    try {
      const response = await this.makeRequest<{ files: { patch: string }[] }>(
        `/repos/${repo}/commits/${sha}`
      )

      if (response.ok && response.data) {
        return response.data.files.map(f => f.patch).filter(Boolean).join('\n\n')
      }
    } catch (error) {
      console.debug(`Could not fetch diff for ${sha}:`, error)
    }

    return null
  }

  /**
   * Fetch pull requests from a repository
   */
  private async fetchRepoPullRequests(
    repo: string,
    options: { startDate?: Date; endDate?: Date; limit: number }
  ): Promise<any[]> {
    const { startDate, endDate, limit } = options

    const queryParams = new URLSearchParams({
      per_page: limit.toString(),
      state: 'all',
      creator: this.auth.username || ''
    })

    if (startDate) {
      queryParams.set('since', startDate.toISOString())
    }
    if (endDate) {
      queryParams.set('until', endDate.toISOString())
    }

    const response = await this.makeRequest<any[]>(
      `/repos/${repo}/pulls?${queryParams.toString()}`
    )

    if (response.ok && response.data) {
      return response.data
    }

    return []
  }

  /**
   * Fetch PR review comments
   */
  private async fetchPRReviewComments(repo: string, prNumber: number): Promise<any[]> {
    const response = await this.makeRequest<any[]>(
      `/repos/${repo}/pulls/${prNumber}/comments?per_page=100`
    )

    if (response.ok && response.data) {
      return response.data
    }

    return []
  }

  /**
   * Fetch issues from a repository
   */
  private async fetchRepoIssues(
    repo: string,
    options: { startDate?: Date; endDate?: Date; limit: number }
  ): Promise<any[]> {
    const { startDate, endDate, limit } = options

    const queryParams = new URLSearchParams({
      per_page: limit.toString(),
      creator: this.auth.username || '',
      state: 'all'
    })

    if (startDate) {
      const dateStr = startDate.toISOString().split('T')[0]
      queryParams.set('since', dateStr)
    }
    if (endDate) {
      const dateStr = endDate.toISOString().split('T')[0]
      queryParams.set('until', dateStr)
    }

    const response = await this.makeRequest<any[]>(
      `/repos/${repo}/issues?${queryParams.toString()}`
    )

    if (response.ok && response.data) {
      // Filter out pull requests (they appear in issues API)
      return response.data.filter((issue: any) => !issue.pull_request)
    }

    return []
  }

  /**
   * Fetch issue comments
   */
  private async fetchIssueComments(repo: string, issueNumber: number): Promise<any[]> {
    const response = await this.makeRequest<any[]>(
      `/repos/${repo}/issues/${issueNumber}/comments?per_page=100`
    )

    if (response.ok && response.data) {
      return response.data
    }

    return []
  }

  /**
   * Detect language from file path
   */
  private detectLanguageFromPath(filePath: string): string {
    const ext = filePath.split('.').pop()?.toLowerCase()

    const languageMap: Record<string, string> = {
      'ts': 'typescript',
      'tsx': 'typescript',
      'js': 'javascript',
      'jsx': 'javascript',
      'py': 'python',
      'rb': 'ruby',
      'go': 'go',
      'rs': 'rust',
      'java': 'java',
      'cs': 'csharp',
      'cpp': 'cpp',
      'c': 'c',
      'php': 'php',
      'swift': 'swift',
      'kt': 'kotlin',
      'scala': 'scala',
      'sh': 'shell',
      'sql': 'sql'
    }

    return languageMap[ext || ''] || 'text'
  }

  /**
   * Detect language from git diff
   */
  private detectLanguageFromDiff(diff: string): string {
    if (diff.includes('```typescript') || diff.includes('.ts"')) {
      return 'typescript'
    }
    if (diff.includes('```javascript') || diff.includes('.js"')) {
      return 'javascript'
    }
    if (diff.includes('.py"')) {
      return 'python'
    }
    return 'text'
  }

  /**
   * Make an authenticated request to GitHub API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'idiomark-github-developer-extractor'
    }

    if (this.auth.token) {
      headers['Authorization'] = `token ${this.auth.token}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      if (response.status === 404) {
        return { ok: false, status: 404 }
      }

      if (response.status === 403) {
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
}
