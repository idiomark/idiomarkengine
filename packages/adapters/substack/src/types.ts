export interface SubstackAuth {
  username?: string
  publicationUrl?: string
}

export interface SubstackAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    writingStyle: { avgWordCount: number; topics: string[] }
    interests: { categories: string[] }
  }
}

export interface SubstackFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}
