export interface PhpbbAuth {
  forumUrl: string
  username?: string
}

export interface PhpbbAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export interface PhpbbFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}
