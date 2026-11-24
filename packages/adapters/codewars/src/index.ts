/**
 * Codewars Adapter for Idiomark
 *
 * Fetches completed challenges and user stats from Codewars
 */

import type { PlatformAdapter, NormalizedContent, FetchOptions, RawContent } from '@idiomark/core'

export interface CodewarsAuth {
  username: string
  apiKey?: string // Optional: for accessing private user data
}

export interface CodewarsUser {
  username: string
  name: string
  honor: number
  clan: string
  leaderboardPosition: number
  skills: string[]
  ranks: {
    overall: { rank: number; name: string; color: string }
    languages: Record<string, { rank: number; name: string; color: string }>
  }
  codeChallenges: { totalAuthored: number; totalCompleted: number }
}

export interface CodewarsCompletedChallenge {
  id: string
  name: string
  slug: string
  completedLanguages: string[]
  completedAt: string
}

export interface CodewarsAuthoredChallenge {
  id: string
  name: string
  description: string
  rank: { id: number; name: string }
  tags: string[]
  languages: string[]
}

export interface CodewarsAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { languages: string[]; categories: string[] }
    codingStyle: {
      totalChallenges: number
      honor: number
      rank: string
      languages: Record<string, { rank: string; count: number }>
    }
  }
}

export interface CodewarsFetchOptions {
  limit?: number
  includeAuthored?: boolean
}

export class CodewarsAdapterError extends Error {
  constructor(message: string, public code: string, public statusCode?: number) {
    super(message)
    this.name = 'CodewarsAdapterError'
  }
}

export class CodewarsAuthError extends CodewarsAdapterError {
  constructor(message = 'Codewars authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'CodewarsAuthError'
  }
}

class CodewarsRateLimiter {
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

  getStats() {
    return { requestCount: 0 }
  }

  reset(): void {
    this.lastRequestTime = Date.now()
  }
}

export class CodewarsAdapter implements PlatformAdapter {
  readonly name = 'codewars'
  private auth: CodewarsAuth
  private baseURL = 'https://www.codewars.com/api/v1/users'
  private rateLimiter: CodewarsRateLimiter
  private currentUser?: CodewarsUser

  constructor(auth: CodewarsAuth) {
    this.auth = auth
    this.rateLimiter = new CodewarsRateLimiter()
  }

  async authenticate(): Promise<boolean> {
    await this.rateLimiter.acquire()

    const headers: Record<string, string> = {
      'Accept': 'application/json'
    }

    if (this.auth.apiKey) {
      headers['Authorization'] = this.auth.apiKey
    }

    try {
      const response = await fetch(`${this.baseURL}/${this.auth.username}`, { headers })

      if (!response.ok) {
        if (response.status === 404) {
          throw new CodewarsAuthError(`User '${this.auth.username}' not found`)
        }
        throw new CodewarsAuthError(`Authentication failed: ${response.statusText}`)
      }

      this.currentUser = await response.json()
      return true
    } catch (error) {
      if (error instanceof CodewarsAdapterError) throw error
      throw new CodewarsAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    await this.authenticate()

    const limit = (options as CodewarsFetchOptions).limit || 100
    const includeAuthored = (options as CodewarsFetchOptions).includeAuthored || false

    const allContent: RawContent[] = []

    try {
      // Fetch completed challenges
      const completed = await this.fetchCompletedChallenges(limit)
      allContent.push(...completed.map(c => this.challengeToRawContent(c)))

      // Fetch authored challenges if requested
      if (includeAuthored) {
        const authored = await this.fetchAuthoredChallenges()
        allContent.push(...authored.map(c => this.authoredToRawContent(c)))
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new CodewarsAdapterError(`Failed to fetch Codewars data: ${(error as Error).message}`, 'FETCH_FAILED')
    }
  }

  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  async fetchCompletedChallenges(limit: number = 100): Promise<CodewarsCompletedChallenge[]> {
    await this.rateLimiter.acquire()

    const headers: Record<string, string> = {
      'Accept': 'application/json'
    }

    if (this.auth.apiKey) {
      headers['Authorization'] = this.auth.apiKey
    }

    const response = await fetch(
      `${this.baseURL}/${this.auth.username}/code-challenges/completed?page=0&per_page=${limit}`,
      { headers }
    )

    if (!response.ok) {
      return []
    }

    return await response.json()
  }

  async fetchAuthoredChallenges(): Promise<CodewarsAuthoredChallenge[]> {
    await this.rateLimiter.acquire()

    const headers: Record<string, string> = {
      'Accept': 'application/json'
    }

    if (this.auth.apiKey) {
      headers['Authorization'] = this.auth.apiKey
    }

    const response = await fetch(
      `${this.baseURL}/${this.auth.username}/code-challenges/authored`,
      { headers }
    )

    if (!response.ok) {
      return []
    }

    return await response.json()
  }

  private challengeToRawContent(challenge: CodewarsCompletedChallenge): RawContent {
    return {
      id: `codewars_${challenge.id}`,
      type: 'challenge',
      text: `${challenge.name}\nLanguages: ${challenge.completedLanguages.join(', ')}`,
      created_at: challenge.completedAt,
      author: {
        id: this.auth.username,
        username: this.auth.username,
        name: this.auth.username
      },
      metadata: {
        slug: challenge.slug,
        languages: challenge.completedLanguages
      }
    }
  }

  private authoredToRawContent(challenge: CodewarsAuthoredChallenge): RawContent {
    return {
      id: `codewars_authored_${challenge.id}`,
      type: 'authored_challenge',
      text: `${challenge.name}\n\n${challenge.description}\n\nRank: ${challenge.rank.name}\nTags: ${challenge.tags.join(', ')}`,
      created_at: new Date().toISOString(),
      author: {
        id: this.auth.username,
        username: this.auth.username,
        name: this.auth.username
      },
      metadata: {
        rank: challenge.rank.name,
        tags: challenge.tags,
        languages: challenge.languages
      }
    }
  }

  async getStructuredOutput(options: CodewarsFetchOptions = {}): Promise<CodewarsAdapterOutput> {
    const content = await this.fetchData(options)
    const rawContent = content.map(item => item.text).filter(Boolean)
    const personalitySignals = this.extractPersonalitySignals(content)

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: { from: new Date().toISOString(), to: new Date().toISOString() },
        sources: ['challenges']
      },
      personalitySignals
    }
  }

  private extractPersonalitySignals(content: RawContent[]): CodewarsAdapterOutput['personalitySignals'] {
    const challenges = content.filter(c => c.type === 'challenge' || c.type === 'authored_challenge')

    // Extract languages
    const languages = new Map<string, { count: number; rank: string }>()
    challenges.forEach(challenge => {
      const challengeLanguages = (challenge.metadata as any)?.languages || []
      challengeLanguages.forEach((lang: string) => {
        const key = lang.toLowerCase()
        if (!languages.has(key)) {
          languages.set(key, { count: 0, rank: this.getUserRankForLanguage(key) })
        }
        languages.get(key)!.count++
      })
    })

    // Extract categories from tags
    const categories = new Set<string>()
    challenges.forEach(challenge => {
      const tags = (challenge.metadata as any)?.tags || []
      tags.forEach((tag: string) => categories.add(tag))
    })

    return {
      interests: {
        languages: Array.from(languages.keys()),
        categories: Array.from(categories)
      },
      codingStyle: {
        totalChallenges: this.currentUser?.codeChallenges.totalCompleted || 0,
        honor: this.currentUser?.honor || 0,
        rank: this.currentUser?.ranks.overall.name || '',
        languages: Object.fromEntries(languages)
      }
    }
  }

  private getUserRankForLanguage(language: string): string {
    if (!this.currentUser?.ranks.languages) return 'Unknown'
    const langRank = this.currentUser.ranks.languages[language.toLowerCase()]
    return langRank?.name || 'Unknown'
  }

  getRateLimitStats() { return this.rateLimiter.getStats() }
  resetRateLimiter(): void { this.rateLimiter = new CodewarsRateLimiter() }
}

export function createCodewarsAdapter(options: CodewarsAuth): CodewarsAdapter {
  return new CodewarsAdapter(options)
}
