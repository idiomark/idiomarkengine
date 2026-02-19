import { describe, it, expect } from 'vitest'
import { TwitterAdapter } from '../adapter'

describe('TwitterAdapter', () => {
  describe('normalize', () => {
    it('should normalize a tweet to NormalizedContent', () => {
      const adapter = new TwitterAdapter({})
      const tweet = {
        id: '123',
        text: 'Hello world! This is a test tweet.',
        created_at: '2024-01-15T10:30:00Z',
        user: {
          id: '456',
          username: 'testuser',
          name: 'Test User'
        },
        public_metrics: {
          like_count: 10,
          retweet_count: 5,
          reply_count: 2
        }
      }

      const result = adapter.normalize(tweet)

      expect(result.id).toBe('123')
      expect(result.platform).toBe('twitter')
      expect(result.type).toBe('post')
      expect(result.text).toBe('Hello world! This is a test tweet.')
      expect(result.author.username).toBe('testuser')
      expect(result.metrics?.likes).toBe(10)
    })

    it('should handle missing optional fields', () => {
      const adapter = new TwitterAdapter({})
      const tweet = {
        id: '123',
        text: 'Minimal tweet',
        created_at: '2024-01-15T10:30:00Z'
      }

      const result = adapter.normalize(tweet)

      expect(result.author.username).toBe('unknown')
      expect(result.metrics).toBeUndefined()
    })
  })

  describe('createMockTweets', () => {
    it('should create mock tweets for testing', () => {
      const tweets = TwitterAdapter.createMockTweets(10)

      expect(tweets).toHaveLength(10)
      expect(tweets[0].id).toBe('mock_tweet_0')
      expect(tweets[0].text).toBeDefined()
      expect(tweets[0].created_at).toBeDefined()
    })

    it('should create varied timestamps', () => {
      const tweets = TwitterAdapter.createMockTweets(5)
      const timestamps = tweets.map(t => new Date(t.created_at).getTime())

      // Each tweet should be older than the previous
      for (let i = 1; i < timestamps.length; i++) {
        expect(timestamps[i]).toBeLessThan(timestamps[i - 1])
      }
    })
  })

  describe('authenticate', () => {
    it('should return false without auth', async () => {
      const adapter = new TwitterAdapter({})
      const result = await adapter.authenticate()

      expect(result).toBe(false)
    })
  })
})
