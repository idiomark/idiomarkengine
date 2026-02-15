export interface LetterboxdAuth {
  username?: string
}

export interface LetterboxdReview {
  id: string
  filmTitle: string
  filmYear: number
  rating: number
  review: string
  watchedDate: string
  likes: number
}

export interface LetterboxdAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { genres: string[]; directors: string[] }
    viewingStyle: { totalFilms: number; avgRating: number; favoriteGenres: string[] }
  }
}

export interface LetterboxdFetchOptions {
  limit?: number
}
