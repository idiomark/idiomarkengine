export interface EpicGamesAuth {
  accessToken: string
  accountId?: string
}

export interface EpicGame {
  id: string
  title: string
  description: string
  namespaces: string[]
  categories: Array<{ path: string }>
  url: string
  lastPlayed?: string
  playtime?: number
}

export interface EpicGamesAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { genres: string[]; categories: string[] }
    gamingStyle: { totalGames: number; favoriteGenres: string[] }
  }
}

export interface EpicGamesFetchOptions {
  limit?: number
}
