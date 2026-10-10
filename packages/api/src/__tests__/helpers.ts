/**
 * Test Helpers
 *
 * Helper functions for API integration tests
 */

import { buildServer } from '../index'
import RedisMock from 'ioredis-mock'
import { initGuestSessionStore } from '../lib/session-store'
import { initGuestRateLimitStore } from '../middleware/guest-rate-limit'
import { FastifyInstance } from 'fastify'

let testServer: FastifyInstance | null = null

/**
 * Create a test server instance
 */
export async function createTestServer(): Promise<FastifyInstance> {
  if (testServer) {
    return testServer
  }

  // Build the full server
  testServer = await buildServer()

  // Initialize session store with mock Redis (override real Redis)
  const mockRedis = new RedisMock() as any
  initGuestSessionStore(mockRedis)
  initGuestRateLimitStore(mockRedis)

  return testServer
}

/**
 * Clean up test server
 */
export async function cleanupTestServer(): Promise<void> {
  if (testServer) {
    await testServer.close()
    testServer = null
  }
}

/**
 * Test context helper for making HTTP requests
 */
export const testContext = {
  async fetch(url: string, options: RequestInit = {}) {
    const server = await createTestServer()

    // Extract method, headers, and body from options
    const method = (options.method || 'GET') as 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT'
    const headers = (options.headers as Record<string, string>) || {}
    const body = options.body ? JSON.parse(options.body as string) : undefined

    // Make request using Fastify's inject method
    const response = await server.inject({
      method,
      url,
      headers,
      payload: body,
    })

    // Parse response body as JSON
    let responseBody: any
    try {
      responseBody = JSON.parse(response.body)
    } catch {
      responseBody = response.body
    }

    return {
      status: response.statusCode,
      body: responseBody,
      headers: response.headers,
    }
  },

  async createGuestSession() {
    const response = await this.fetch('/api/v1/guest-sessions', { method: 'POST' })
    return response.body.data || response.body
  },
}

let uniqueCounter = 0

/**
 * Generate an email unique to this test run. The database persists between
 * runs, so tests must not reuse fixed emails (they would collide with the
 * users table UNIQUE constraint on the second run).
 */
export function uniqueEmail(prefix = 'test-user'): string {
  uniqueCounter++
  return `${prefix}-${Date.now()}-${process.pid}-${uniqueCounter}@example.com`
}

export interface TestUser {
  email: string
  password: string
  userId: string
  sessionToken: string
}

/**
 * Create a real user through the signup API and return its session token.
 *
 * Posts/Threads routes authenticate with JWT Bearer tokens
 * (request.jwtVerify(), see src/middleware/auth.middleware.ts), so tests must
 * sign in as a real user instead of passing a placeholder token. The returned
 * `sessionToken` is a valid JWT for use in the `authorization` header.
 */
export async function signupTestUser(
  emailOrPassword: string = uniqueEmail(),
  password = 'test-password-123'
): Promise<TestUser> {
  const email = emailOrPassword.includes('@')
    ? emailOrPassword
    : uniqueEmail(emailOrPassword)

  const response = await testContext.fetch('/api/v1/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      password,
      consents: { dataProcessing: true },
    }),
  })

  if (response.status !== 201) {
    throw new Error(
      `Failed to create test user (status ${response.status}): ${JSON.stringify(response.body)}`
    )
  }

  return {
    email,
    password,
    userId: response.body.userId,
    sessionToken: response.body.sessionToken,
  }
}
