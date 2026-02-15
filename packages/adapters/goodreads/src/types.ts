export interface GoodreadsAuth {
  userId?: string
  username?: string
}

export interface GoodreadsBook {
  id: string
  title: string
  author: string
  rating: number
  review?: string
  dateRead?: string
  shelves: string[]
}

export interface GoodreadsAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { genres: string[]; authors: string[] }
    readingStyle: { totalBooks: number; avgRating: number; favoriteGenres: string[] }
  }
}

export interface GoodreadsFetchOptions {
  limit?: number
  includeReviews?: boolean
}
