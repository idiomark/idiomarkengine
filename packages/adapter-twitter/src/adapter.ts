import type { PlatformAdapter, NormalizedContent, FetchOptions } from '@pcp/core'
import type { TwitterAuth, TwitterTweet } from './types'

/**
 * Twitter/X platform adapter for PCP extraction
 */
export class TwitterAdapter implements PlatformAdapter {
  readonly name = 'twitter'
  private auth: TwitterAuth
  private client: any = null

  constructor(auth: TwitterAuth) {
    this.auth = auth
  }

  async authenticate(): Promise<boolean> {
    // If no auth provided, return false
    if (!this.auth.bearerToken && !this.auth.apiKey) {
      return false
    }

    // Lazy load twitter-api-v2 if available
    try {
      const { TwitterApi } = await import('twitter-api-v2')

      if (this.auth.bearerToken) {
        this.client = new TwitterApi(this.auth.bearerToken)
      } else {
        this.client = new TwitterApi({
          appKey: this.auth.apiKey!,
          appSecret: this.auth.apiSecret!,
          accessToken: this.auth.accessToken!,
          accessSecret: this.auth.accessSecret!
        })
      }

      return true
    } catch {
      console.warn('twitter-api-v2 not installed. Install with: pnpm add twitter-api-v2')
      return false
    }
  }

  async fetchData(options: FetchOptions): Promise<TwitterTweet[]> {
    if (!this.client) {
      throw new Error('Not authenticated. Call authenticate() first.')
    }

    // This would use the actual Twitter API
    // For now, return empty array as placeholder
    throw new Error('Twitter API fetch not implemented. Use mock data for testing.')
  }

  normalize(tweet: TwitterTweet): NormalizedContent {
    return {
      id: tweet.id,
      platform: 'twitter',
      type: 'post',
      text: tweet.text,
      timestamp: tweet.created_at,
      author: {
        id: tweet.user?.id || 'unknown',
        username: tweet.user?.username || 'unknown',
        name: tweet.user?.name || 'Unknown'
      },
      metrics: {
        likes: tweet.public_metrics?.like_count,
        shares: tweet.public_metrics?.retweet_count,
        replies: tweet.public_metrics?.reply_count
      },
      raw: tweet
    }
  }

  /**
   * Create mock tweets for testing
   */
  static createMockTweets(count: number): TwitterTweet[] {
    const mockTexts = [
      'Just shipped a new feature! 🚀 So excited to see people use it.',
      'The key to good software is listening to users. Always be learning.',
      'Hot take: TypeScript is worth the learning curve. Fight me.',
      'Working on something cool today. Can\'t wait to share more soon!',
      'Why does debugging feel like detective work? Because it is. 🔍',
      'Remember: done is better than perfect. Ship it, iterate, improve.',
      'Coffee count: 3. Productivity level: questionable.',
      'Just had the best idea in the shower. Why didn\'t I write it down?!',
      'Open source is not just code. It\'s community, trust, and shared purpose.',
      'Testing in production is just live debugging with extra steps. Change my mind.'
    ]

    return Array.from({ length: count }, (_, i) => ({
      id: `mock_tweet_${i}`,
      text: mockTexts[i % mockTexts.length],
      created_at: new Date(Date.now() - i * 86400000).toISOString(),
      public_metrics: {
        like_count: Math.floor(Math.random() * 100),
        retweet_count: Math.floor(Math.random() * 20),
        reply_count: Math.floor(Math.random() * 10)
      },
      user: {
        id: 'mock_user_1',
        username: 'mockuser',
        name: 'Mock User'
      }
    }))
  }
}

export default TwitterAdapter
