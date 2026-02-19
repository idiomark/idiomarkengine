/**
 * Twitter adapter types
 */
export interface TwitterAuth {
  bearerToken?: string
  apiKey?: string
  apiSecret?: string
  accessToken?: string
  accessSecret?: string
}

export interface TwitterUser {
  id: string
  username: string
  name: string
  description?: string
  public_metrics?: {
    followers_count?: number
    following_count?: number
    tweet_count?: number
  }
}

export interface TwitterTweet {
  id: string
  text: string
  created_at: string
  public_metrics?: {
    like_count?: number
    retweet_count?: number
    reply_count?: number
  }
  user?: TwitterUser
}

export interface TwitterFetchOptions {
  username?: string
  userId?: string
  limit?: number
  includeReplies?: boolean
  includeRetweets?: boolean
  startDate?: Date
  endDate?: Date
}
