/**
 * Threads API Tests
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createTestServer, cleanupTestServer, testContext, signupTestUser } from '../helpers'

describe('Threads API', () => {
  let authToken: string

  beforeAll(async () => {
    await createTestServer()
    // Threads routes authenticate with JWT Bearer tokens
    // (src/middleware/auth.middleware.ts) and read/write rows scoped to the
    // JWT's user, so sign in as a real user via the signup API.
    const user = await signupTestUser('threads-api-test')
    authToken = user.sessionToken
  })

  afterAll(async () => {
    await cleanupTestServer()
  })

  describe('POST /api/v1/threads/connect', () => {
    it('should reject connection without access token', async () => {
      const response = await testContext.fetch('/api/v1/threads/connect', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({}),
      })

      expect(response.status).toBe(400)
      expect(response.body).toHaveProperty('error')
    })

    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/threads/connect', {
        method: 'POST',
        body: JSON.stringify({
          access_token: 'test-token',
        }),
      })

      expect(response.status).toBe(401)
    })
  })

  describe('GET /api/v1/threads/status', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/threads/status')

      expect(response.status).toBe(401)
    })

    it('should return not connected when no Threads account linked', async () => {
      const response = await testContext.fetch('/api/v1/threads/status', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error', 'Not connected')
    })
  })

  describe('DELETE /api/v1/threads/disconnect', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/threads/disconnect', {
        method: 'DELETE',
      })

      expect(response.status).toBe(401)
    })
  })

  describe('GET /api/v1/threads/fetch', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/threads/fetch')

      expect(response.status).toBe(401)
    })

    it('should return 404 when no Threads account connected', async () => {
      const response = await testContext.fetch('/api/v1/threads/fetch', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error', 'Not connected')
    })
  })

  describe('GET /api/v1/threads', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/threads')

      expect(response.status).toBe(401)
    })

    it('should return empty array when no threads stored', async () => {
      const response = await testContext.fetch('/api/v1/threads', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('threads')
      expect(Array.isArray(response.body.threads)).toBe(true)
    })
  })

  describe('GET /api/v1/threads/:id', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/threads/some-id')

      expect(response.status).toBe(401)
    })

    it('should return 404 for non-existent thread', async () => {
      const response = await testContext.fetch('/api/v1/threads/some-id', {
        headers: {
          authorization: `Bearer ${authToken}`,
        },
      })

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error', 'Not found')
    })
  })

  describe('DELETE /api/v1/threads/:id', () => {
    it('should return 401 without authentication', async () => {
      const response = await testContext.fetch('/api/v1/threads/some-id', {
        method: 'DELETE',
      })

      expect(response.status).toBe(401)
    })

    it('should return 404 for non-existent thread', async () => {
      const response = await testContext.fetch('/api/v1/threads/some-id', {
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
