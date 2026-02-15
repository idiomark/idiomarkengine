export interface CodewarsAuth {
  username: string
  apiKey?: string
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
