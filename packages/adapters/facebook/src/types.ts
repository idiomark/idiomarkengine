/**
 * Facebook Adapter Types
 */

export interface FacebookAuth {
  accessToken: string
  userId?: string
}

export interface FacebookPost {
  id: string
  message?: string
  created_time: string
  permalink_url: string
  type?: string
  shares?: { count: number }
  reactions?: { data: Array<{ type: string; id: string }> }
}

export interface FacebookComment {
  id: string
  message: string
  created_time: string
  from: { id: string; name: string }
}

export interface FacebookUser {
  id: string
  name: string
  email?: string
}

export interface FacebookAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
  personalitySignals?: {
    interests: { topics: string[] }
    engagement: { totalPosts: number; totalComments: number }
  }
}

export interface FacebookFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeComments?: boolean
}
