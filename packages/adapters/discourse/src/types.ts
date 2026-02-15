export interface DiscourseAuth {
  apiUrl: string
  apiKey?: string
  username?: string
}

export interface DiscoursePost {
  id: number
  username: string
  cooked: string
  created_at: string
  topic_id: number
  post_number: number
}

export interface DiscourseUser {
  id: number
  username: string
  name: string
  bio_raw?: string
}

export interface DiscourseAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { topics: string[] }
    engagement: { totalPosts: number }
  }
}

export interface DiscourseFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
}
