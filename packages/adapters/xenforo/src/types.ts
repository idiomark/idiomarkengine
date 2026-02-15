export interface XenforoAuth {
  forumUrl: string
  username?: string
}

export interface XenforoAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export interface XenforoFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}
