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
