export interface AskfmAuth {
  username?: string
}

export interface AskfmAnswer {
  id: string
  question: string
  answer: string
  likes: number
  date: string
}

export interface AskfmAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { topics: string[] }
    engagement: { totalAnswers: number; totalLikes: number }
  }
}

export interface AskfmFetchOptions {
  limit?: number
}
