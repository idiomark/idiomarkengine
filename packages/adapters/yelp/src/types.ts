export interface YelpAuth {
  apiKey: string
  userId?: string
}

export interface YelpReview {
  id: string
  rating: number
  text: string
  timeCreated: string
  business: {
    id: string
    name: string
    categories: Array<{ alias: string; title: string }>
  }
}

export interface YelpAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { categories: string[] }
    reviewStyle: { totalReviews: number; avgRating: number }
  }
}

export interface YelpFetchOptions {
  limit?: number
}
