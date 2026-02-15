export interface QuoraAuth {
  username?: string
}

export interface QuoraAnswer {
  id: string
  question: string
  answer: string
  upvotes: number
  views: number
  date: string
  topics: string[]
}

export interface QuoraAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { topics: string[] }
    expertise: { totalAnswers: number; topTopics: string[] }
  }
}

export interface QuoraFetchOptions {
  limit?: number
}
