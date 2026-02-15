export interface LeetcodeAuth {
  username: string
  sessionCookie?: string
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
