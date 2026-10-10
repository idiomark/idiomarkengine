/**
 * Posts API Tests
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createTestServer, cleanupTestServer, testContext, signupTestUser } from '../helpers'

describe('Posts API', () => {
  let authToken: string

  beforeAll(async () => {
    await createTestServer()
    // Posts routes authenticate with JWT Bearer tokens
    // (src/middleware/auth.middleware.ts) and write rows scoped to the JWT's
    // user, so sign in as a real user via the signup API.
    const user = await signupTestUser('posts-api-test')
    authToken = user.sessionToken
  })

  afterAll(async () => {
    await cleanupTestServer()
  })

  describe('POST /api/v1/posts', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/posts', {
        method: 'POST',
        body: JSON.stringify({
          platform: 'twitter',
          post_id: '123',
          text: 'Test post',
          author_id: 'author-123',
          author_username: 'testuser',
          author_name: 'Test User',
          created_at: new Date().toISOString(),
        }),
      })

      expect(response.status).toBe(401)
    })

    it('should reject post with missing required fields', async () => {
      const response = await testContext.fetch('/api/v1/posts', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          platform: 'twitter',
          // Missing post_id, text, author_id, etc.
        }),
      })

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error')
    })

    it('should reject post with invalid platform', async () => {
      const response = await testContext.fetch('/api/v1/posts', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          platform: 'invalid-platform',
          post_id: '123',
          text: 'Test post',
          author_id: 'author-123',
          author_username: 'testuser',
          author_name: 'Test User',
          created_at: new Date().toISOString(),
        }),
      })

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'Invalid platform')
    })

    it('should store a valid post', async () => {
      // Unique per run: the store route answers 201 only when it inserts a
      // new row (a repeat post_id for the same user is an update -> 200).
      const postId = `test-post-${Date.now()}`
      const response = await testContext.fetch('/api/v1/posts', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          platform: 'twitter',
          post_id: postId,
          text: 'This is a test post',
          author_id: 'author-123',
          author_username: 'testuser',
          author_name: 'Test User',
          created_at: new Date().toISOString(),
          metrics: {
            likes: 10,
            shares: 5,
            replies: 3,
          },
        }),
      })

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('id')
      expect(response.body).toHaveProperty('platform', 'twitter')
      expect(response.body).toHaveProperty('post_id', postId)
    })
  })

  describe('POST /api/v1/posts/bulk', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/posts/bulk', {
        method: 'POST',
        body: JSON.stringify({
          posts: [],
        }),
      })

      expect(response.status).toBe(401)
    })

    it('should reject empty posts array', async () => {
      const response = await testContext.fetch('/api/v1/posts/bulk', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          posts: [],
        }),
      })

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error')
    })

    it('should reject posts array exceeding 100 items', async () => {
      const posts = Array.from({ length: 101 }, (_, i) => ({
        platform: 'twitter',
        post_id: `post-${i}`,
        text: `Post ${i}`,
        author_id: 'author-123',
        author_username: 'testuser',
        author_name: 'Test User',
        created_at: new Date().toISOString(),
      }))

      const response = await testContext.fetch('/api/v1/posts/bulk', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ posts }),
      })

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error', 'Too many posts')
    })

    it('should bulk store valid posts', async () => {
      const posts = [
        {
          platform: 'twitter' as const,
          post_id: 'bulk-post-1',
          text: 'Bulk post 1',
          author_id: 'author-123',
          author_username: 'testuser',
          author_name: 'Test User',
          created_at: new Date().toISOString(),
        },
        {
          platform: 'bluesky' as const,
          post_id: 'bulk-post-2',
          text: 'Bulk post 2',
          author_id: 'author-456',
          author_username: 'testuser2',
          author_name: 'Test User 2',
          created_at: new Date().toISOString(),
        },
      ]

      const response = await testContext.fetch('/api/v1/posts/bulk', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ posts }),
      })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('created')
      expect(response.body).toHaveProperty('updated')
      expect(response.body).toHaveProperty('failed')
    })
  })

  describe('GET /api/v1/posts', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/posts')

      expect(response.status).toBe(401)
    })

    it('should return posts array with pagination', async () => {
      const response = await testContext.fetch('/api/v1/posts', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('posts')
      expect(Array.isArray(response.body.posts)).toBe(true)
      expect(response.body).toHaveProperty('total')
      expect(response.body).toHaveProperty('limit')
      expect(response.body).toHaveProperty('offset')
    })

    it('should filter posts by platform', async () => {
      const response = await testContext.fetch('/api/v1/posts?platform=twitter', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('posts')
    })
  })

  describe('GET /api/v1/posts/stats', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/posts/stats')

      expect(response.status).toBe(401)
    })

    it('should return posts statistics', async () => {
      const response = await testContext.fetch('/api/v1/posts/stats', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('total_posts')
      expect(response.body).toHaveProperty('platforms_count')
      expect(response.body).toHaveProperty('total_likes')
      expect(response.body).toHaveProperty('total_shares')
      expect(response.body).toHaveProperty('total_replies')
      expect(response.body).toHaveProperty('by_platform')
    })
  })

  describe('GET /api/v1/posts/:id', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/posts/some-id')

      expect(response.status).toBe(401)
    })

    it('should return 404 for non-existent post', async () => {
      const response = await testContext.fetch('/api/v1/posts/nonexistent-id', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error', 'Not found')
    })
  })

  describe('PUT /api/v1/posts/:id', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/posts/some-id', {
        method: 'PUT',
      })

      expect(response.status).toBe(401)
    })

    it('should reject update with no fields provided', async () => {
      const response = await testContext.fetch('/api/v1/posts/some-id', {
        method: 'PUT',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({}),
      })

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error')
    })
  })

  describe('DELETE /api/v1/posts/:id', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/posts/some-id', {
        method: 'DELETE',
      })

      expect(response.status).toBe(401)
    })

    it('should return 404 for non-existent post', async () => {
      const response = await testContext.fetch('/api/v1/posts/nonexistent-id', {
        method: 'DELETE',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error', 'Not found')
    })
  })
})
