/**
 * LeetCode Adapter for Idiomark
 *
 * Fetches solved problems and discussions from LeetCode via GraphQL API
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface LeetcodeAuth {
  username: string
  sessionCookie?: string // Optional: for authenticated requests
}

export interface LeetcodeProblem {
  title: string
  titleSlug: string
  difficulty: string
  topicTags: Array<{ name: string; slug: string }>
  status: string
}

export interface LeetcodeSubmission {
  id: string
  title: string
  status: string
  lang: string
  timestamp: string
}

export interface LeetcodeComment {
  id: string
  content: string
  createdAt: string
  upvoteCount: number
}

export interface LeetcodeAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { topics: string[]; difficulty: string }
    codingStyle: {
      totalSolved: number
      languages: Record<string, number>
      preferredLanguage: string
    }
  }
}

export interface LeetcodeFetchOptions {
  limit?: number
  includeSubmissions?: boolean
  includeComments?: boolean
}

export class LeetcodeAdapterError extends Error {
  constructor(message: string, public code: string) {
    super(message)
    this.name = 'LeetcodeAdapterError'
  }
}

class LeetcodeRateLimiter {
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

export class LeetcodeAdapter implements PlatformAdapter {
  readonly name = 'leetcode'
  private auth: LeetcodeAuth
  private baseURL = 'https://leetcode.com/graphql'
  private rateLimiter: LeetcodeRateLimiter

  constructor(auth: LeetcodeAuth) {
    this.auth = auth
    this.rateLimiter = new LeetcodeRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    // LeetCode public data doesn't require authentication
    return true
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.authenticate()

    const limit = (options as LeetcodeFetchOptions).limit || 100
    const includeSubmissions = (options as LeetcodeFetchOptions).includeSubmissions || false
    const includeComments = (options as LeetcodeFetchOptions).includeComments || false

    const allContent: RawContent[] = []

    try {
      // Fetch solved problems
      const problems = await this.fetchSolvedProblems()
      allContent.push(...problems.slice(0, limit).map(p => this.problemToRawContent(p)))

      if (includeSubmissions) {
        const submissions = await this.fetchSubmissions(Math.floor(limit / 2))
        allContent.push(...submissions.map(s => this.submissionToRawContent(s)))
      }

      if (includeComments) {
        const comments = await this.fetchComments(Math.floor(limit / 2))
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new LeetcodeAdapterError(`Failed to fetch LeetCode data: ${(error as Error).message}`, 'FETCH_FAILED')
    }
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  private async graphqlQuery(query: string, variables: Record<string, any>): Promise<any> {
    await this.rateLimiter.acquire()

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    }

    if (this.auth.sessionCookie) {
      headers['Cookie'] = `LEETCODE_SESSION=${this.auth.sessionCookie}`
    }

    const response = await fetch(this.baseURL, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables })
    })

    if (!response.ok) {
      throw new LeetcodeAdapterError(`GraphQL query failed: ${response.statusText}`, 'FETCH_FAILED')
    }

    const data = await response.json()
    if (data.errors) {
      throw new LeetcodeAdapterError(`GraphQL error: ${data.errors[0].message}`, 'GRAPHQL_ERROR')
    }

    return data.data
  }

  async fetchSolvedProblems(): Promise<LeetcodeProblem[]> {
    const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          submitStats: submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
            }
          }
        }
        userStatus(username: $username) {
          acceptedProblemNum
        }
      }
    `

    await this.graphqlQuery(query, { username: this.auth.username })

    // Fetch user's problem list
    const problemsQuery = `
      query getUserProblems($username: String!) {
        userQuestionStatus(username: $username, status: "Accepted") {
          question {
            title
            titleSlug
            difficulty
            topicTags {
              name
              slug
            }
          }
        }
      }
    `

    const data = await this.graphqlQuery(problemsQuery, { username: this.auth.username })

    return data.userQuestionStatus?.map((item: any) => ({
      title: item.question.title,
      titleSlug: item.question.titleSlug,
      difficulty: item.question.difficulty,
      topicTags: item.question.topicTags || [],
      status: 'Accepted'
    })) || []
  }

  async fetchSubmissions(limit: number = 50): Promise<LeetcodeSubmission[]> {
    const query = `
      query getUserSubmissions($username: String!, $limit: Int!) {
        submissionList(username: $username, limit: $limit) {
          id
          title
          status
          lang
          timestamp
        }
      }
    `

    const data = await this.graphqlQuery(query, { username: this.auth.username, limit })

    return data.submissionList || []
  }

  async fetchComments(limit: number = 50): Promise<LeetcodeComment[]> {
    // LeetCode doesn't have a public API for user comments
    // This would require scraping or authenticated API access
    return []
  }

  private problemToRawContent(problem: LeetcodeProblem): RawContent {
    const topics = problem.topicTags.map(t => t.name).join(', ')

    return {
      id: `leetcode_problem_${problem.titleSlug}`,
      type: 'problem',
      text: `${problem.title}\nDifficulty: ${problem.difficulty}\nTopics: ${topics}`,
      created_at: new Date().toISOString(),
      author: {
        id: this.auth.username,
        username: this.auth.username,
        name: this.auth.username
      },
      metadata: {
        titleSlug: problem.titleSlug,
        difficulty: problem.difficulty,
        topics: problem.topicTags.map(t => t.name)
      }
    }
  }

  private submissionToRawContent(submission: LeetcodeSubmission): RawContent {
    return {
      id: `leetcode_submission_${submission.id}`,
      type: 'submission',
      text: `${submission.title} - ${submission.status} in ${submission.lang}`,
      created_at: new Date(parseInt(submission.timestamp) * 1000).toISOString(),
      author: {
        id: this.auth.username,
        username: this.auth.username,
        name: this.auth.username
      },
      metadata: {
        language: submission.lang,
        status: submission.status
      }
    }
  }

  private commentToRawContent(comment: LeetcodeComment): RawContent {
    return {
      id: `leetcode_comment_${comment.id}`,
      type: 'comment',
      text: comment.content,
      created_at: comment.createdAt,
      author: {
        id: this.auth.username,
        username: this.auth.username,
        name: this.auth.username
      },
      metadata: {
        upvotes: comment.upvoteCount
      }
    }
  }

  async getStructuredOutput(options: LeetcodeFetchOptions = {}): Promise<LeetcodeAdapterOutput> {
    const content = await this.fetchData(options)
    const rawContent = content.map(item => item.text).filter(Boolean)
    const personalitySignals = this.extractPersonalitySignals(content)

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['problems']
      },
      personalitySignals
    }
  }

  private extractPersonalitySignals(content: RawContent[]): LeetcodeAdapterOutput['personalitySignals'] {
    const problems = content.filter(c => c.type === 'problem')
    const submissions = content.filter(c => c.type === 'submission')

    // Extract topics
    const topics = new Set<string>()
    problems.forEach(problem => {
      const problemTopics = (problem.metadata as any)?.topics || []
      problemTopics.forEach((t: string) => topics.add(t))
    })

    // Count languages from submissions
    const languages = new Map<string, number>()
    submissions.forEach(submission => {
      const lang = (submission.metadata as any)?.language || 'Unknown'
      languages.set(lang, (languages.get(lang) || 0) + 1)
    })

    // Find preferred language
    let preferredLanguage = 'Unknown'
    let maxCount = 0
    languages.forEach((count, lang) => {
      if (count > maxCount) {
        maxCount = count
        preferredLanguage = lang
      }
    })

    // Calculate average difficulty
    const difficulties = problems.map(p => {
      const diff = (p.metadata as any)?.difficulty || ''
      if (diff === 'Easy') return 1
      if (diff === 'Medium') return 2
      if (diff === 'Hard') return 3
      return 0
    })
    const avgDifficulty = difficulties.length > 0
      ? difficulties.reduce((a: number, b: number) => a + b, 0) / difficulties.length
      : 0

    let difficultyLevel = 'Unknown'
    if (avgDifficulty >= 2.3) difficultyLevel = 'Hard'
    else if (avgDifficulty >= 1.7) difficultyLevel = 'Medium'
    else if (avgDifficulty > 0) difficultyLevel = 'Easy'

    return {
      interests: {
        topics: Array.from(topics).slice(0, 20),
        difficulty: difficultyLevel
      },
      codingStyle: {
        totalSolved: problems.length,
        languages: Object.fromEntries(languages),
        preferredLanguage
      }
    }
  }

  getRateLimitStats() { return { requestCount: 0 } }
  resetRateLimiter(): void {}
}

export function createLeetcodeAdapter(options: LeetcodeAuth): LeetcodeAdapter {
  return new LeetcodeAdapter(options)
}
