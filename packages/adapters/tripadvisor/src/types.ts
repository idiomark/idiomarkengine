export interface TripadvisorAuth {
  username?: string
}

export interface TripadvisorReview {
  id: string
  title: string
  text: string
  rating: number
  date: string
  location: string
}

export interface TripadvisorAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { destinations: string[] }
    travelStyle: { totalReviews: number; avgRating: number }
  }
}

export interface TripadvisorFetchOptions {
  limit?: number
}
