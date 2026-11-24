/**
 * Stack Exchange Adapter for Idiomark
 *
 * Fetches user data, questions, answers, comments, and reputation from Stack Exchange network
 * for personality analysis via the Idiomark protocol.
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export interface StackExchangeAuth {
  apiKey?: string
  accessToken?: string
  accountId?: string
  site?: string
}

export interface StackExchangeUser {
  user_id: number
  display_name: string
  profile_image: string
  reputation: number
  creation_date: number
  location: string
  website_url: string
  about_me: string
  badge_counts: {
    bronze: number
    silver: number
    gold: number
  }
  question_count: number
  answer_count: number
}

export interface StackExchangeQuestion {
  question_id: number
  title: string
  body: string
  creation_date: number
  score: number
  view_count: number
  answer_count: number
  comment_count: number
  owner: {
    user_id: number
    display_name: string
    reputation: number
  }
  tags: string[]
  accepted_answer_id?: number
}

export interface StackExchangeAnswer {
  answer_id: number
  question_id: number
  body: string
  creation_date: number
  score: number
  is_accepted: boolean
  owner: {
    user_id: number
    display_name: string
    reputation: number
  }
  comment_count: number
}

export interface StackExchangeComment {
  comment_id: number
  post_id: number
  body: string
  creation_date: number
  score: number
    owner: {
    user_id: number
    display_name: string
    reputation: number
  }
  edited: boolean
}

export interface StackExchangeAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class StackExchangeAdapter implements PlatformAdapter {
  readonly name = 'stackexchange'
  private auth: StackExchangeAuth
  private baseURL = 'https://api.stackexchange.com/2.3'
  private site = 'stackoverflow'

  // Rate limiting (Stack Exchange: 300 requests per day)
  private quotaRemaining = 300
  private dailyQuota = 300

  // Cached user data
  private userData?: StackExchangeUser

  constructor(auth: StackExchangeAuth) {
    this.auth = { ...auth, site: auth.site || 'stackoverflow' }
    this.site = this.auth.site || 'stackoverflow'
  }

  /**
   * Authenticate with Stack Exchange and optionally fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      if (!this.auth.accountId) {
        throw new Error('Stack Exchange accountId is required')
      }

      const response = await this.makeRequest<{ items: StackExchangeUser[] }>(
        `/users/${this.auth.accountId}?order=desc&sort=reputation&site=${this.site}`
      )

      if (response.ok && response.data?.items?.[0]) {
        this.userData = response.data.items[0]
        return true
      }

      return false
    } catch (error) {
      console.error('Stack Exchange authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Stack Exchange for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    if (!this.auth.accountId) {
      throw new Error('Stack Exchange accountId is required for data fetching')
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Fetch questions asked by user
      const questions = await this.fetchQuestions({ limit, startDate, endDate })
      allContent.push(...questions.map(q => this.questionToRawContent(q)))
      sources.push('questions')

      // 3. Fetch answers given by user
      const answers = await this.fetchAnswers({ limit, startDate, endDate })
      allContent.push(...answers.map(a => this.answerToRawContent(a)))
      sources.push('answers')

      // 4. Fetch comments if requested
      if (includeReplies) {
        const comments = await this.fetchComments({ limit, startDate, endDate })
        allContent.push(...comments.map(c => this.commentToRawContent(c)))
        sources.push('comments')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Stack Exchange data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Stack Exchange content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<StackExchangeUser | null> {
    try {
      const response = await this.makeRequest<{ items: StackExchangeUser[] }>(
        `/users/${this.auth.accountId}?order=desc&sort=reputation&site=${this.site}&filter=!-*LbYZMlP4iC`
      )

      if (response.ok && response.data?.items?.[0]) {
        return response.data.items[0]
      }

      return null
    } catch {
      return null
    }
  }

  /**
   * Fetch questions asked by user
   */
  async fetchQuestions(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<StackExchangeQuestion[]> {
    const { limit = 100, startDate, endDate } = options
    const questions: StackExchangeQuestion[] = []

    try {
      let url = `/users/${this.auth.accountId}/questions?order=desc&sort=activity&site=${this.site}&filter=withbody&pagesize=${limit}`

      if (startDate) {
        url += `&min=${Math.floor(startDate.getTime() / 1000)}`
      }
      if (endDate) {
        url += `&max=${Math.floor(endDate.getTime() / 1000)}`
      }

      const response = await this.makeRequest<{ items: StackExchangeQuestion[] }>(url)

      if (response.ok && response.data?.items) {
        questions.push(...response.data.items)
      }
    } catch (error) {
      console.error('Error fetching Stack Exchange questions:', error)
    }

    return questions.slice(0, limit)
  }

  /**
   * Fetch answers given by user
   */
  async fetchAnswers(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<StackExchangeAnswer[]> {
    const { limit = 100, startDate, endDate } = options
    const answers: StackExchangeAnswer[] = []

    try {
      let url = `/users/${this.auth.accountId}/answers?order=desc&sort=activity&site=${this.site}&filter=withbody&pagesize=${limit}`

      if (startDate) {
        url += `&min=${Math.floor(startDate.getTime() / 1000)}`
      }
      if (endDate) {
        url += `&max=${Math.floor(endDate.getTime() / 1000)}`
      }

      const response = await this.makeRequest<{ items: StackExchangeAnswer[] }>(url)

      if (response.ok && response.data?.items) {
        answers.push(...response.data.items)
      }
    } catch (error) {
      console.error('Error fetching Stack Exchange answers:', error)
    }

    return answers.slice(0, limit)
  }

  /**
   * Fetch comments made by user
   */
  async fetchComments(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<StackExchangeComment[]> {
    const { limit = 100, startDate, endDate } = options
    const comments: StackExchangeComment[] = []

    try {
      let url = `/users/${this.auth.accountId}/comments?order=desc&sort=creation&site=${this.site}&filter=withbody&pagesize=${limit}`

      if (startDate) {
        url += `&min=${Math.floor(startDate.getTime() / 1000)}`
      }
      if (endDate) {
        url += `&max=${Math.floor(endDate.getTime() / 1000)}`
      }

      const response = await this.makeRequest<{ items: StackExchangeComment[] }>(url)

      if (response.ok && response.data?.items) {
        comments.push(...response.data.items)
      }
    } catch (error) {
      console.error('Error fetching Stack Exchange comments:', error)
    }

    return comments.slice(0, limit)
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: StackExchangeUser): RawContent {
    const textParts = [
      user.display_name,
      user.location || '',
      user.about_me || '',
      `Reputation: ${user.reputation}`,
      `Badges: ${user.badge_counts.gold} gold, ${user.badge_counts.silver} silver, ${user.badge_counts.bronze} bronze`,
      `${user.question_count} questions asked`,
      `${user.answer_count} answers given`
    ].filter(Boolean).join('\n\n')

    return {
      id: `profile_${user.user_id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date(user.creation_date * 1000).toISOString(),
      author: {
        id: user.user_id.toString(),
        username: user.display_name,
        name: user.display_name
      },
      metadata: {
        profile: {
          reputation: user.reputation,
          location: user.location,
          website: user.website_url,
          badges: user.badge_counts
        }
      }
    }
  }

  /**
   * Convert question to raw content
   */
  private questionToRawContent(question: StackExchangeQuestion): RawContent {
    const text = `${question.title}\n\n${question.body}`

    return {
      id: `question_${question.question_id}`,
      type: 'question',
      text,
      created_at: new Date(question.creation_date * 1000).toISOString(),
      author: {
        id: question.owner.user_id.toString(),
        username: question.owner.display_name,
        name: question.owner.display_name
      },
      metrics: {
        likes: question.score,
        replies: question.answer_count,
        views: question.view_count
      },
      metadata: {
        question: {
          tags: question.tags,
          accepted_answer: question.accepted_answer_id !== undefined,
          comment_count: question.comment_count
        }
      }
    }
  }

  /**
   * Convert answer to raw content
   */
  private answerToRawContent(answer: StackExchangeAnswer): RawContent {
    return {
      id: `answer_${answer.answer_id}`,
      type: 'answer',
      text: answer.body,
      created_at: new Date(answer.creation_date * 1000).toISOString(),
      author: {
        id: answer.owner.user_id.toString(),
        username: answer.owner.display_name,
        name: answer.owner.display_name
      },
      metrics: {
        likes: answer.score,
        replies: answer.comment_count
      },
      metadata: {
        answer: {
          is_accepted: answer.is_accepted,
          question_id: answer.question_id
        }
      }
    }
  }

  /**
   * Convert comment to raw content
   */
  private commentToRawContent(comment: StackExchangeComment): RawContent {
    return {
      id: `comment_${comment.comment_id}`,
      type: 'comment',
      text: comment.body,
      created_at: new Date(comment.creation_date * 1000).toISOString(),
      author: {
        id: comment.owner.user_id.toString(),
        username: comment.owner.display_name,
        name: comment.owner.display_name
      },
      metrics: {
        likes: comment.score
      },
      metadata: {
        comment: {
          post_id: comment.post_id,
          edited: comment.edited
        }
      }
    }
  }

  /**
   * Extract raw text content from Stack Exchange data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<StackExchangeAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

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
   * Make an authenticated request to Stack Exchange API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.checkQuota()

    const url = new URL(`${this.baseURL}${endpoint}`)
    if (this.auth.apiKey) {
      url.searchParams.set('key', this.auth.apiKey)
    }

    try {
      const response = await fetch(url.toString())

      if (response.status === 400) {
        throw new Error('Stack Exchange API bad request - check parameters')
      }

      if (response.status === 429) {
        throw new Error('Stack Exchange API quota exceeded (300 requests per day)')
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      // Update quota tracking
      this.quotaRemaining -= 1

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Stack Exchange API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching quota limits
   */
  private async checkQuota(): Promise<void> {
    if (this.quotaRemaining <= 5) {
      throw new Error('Stack Exchange daily quota nearly exhausted. Please try again tomorrow.')
    }
  }
}
