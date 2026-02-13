/**
 * Logout API Integration Tests
 *
 * Tests user logout functionality
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { testContext, cleanupTestServer } from '../../helpers'

describe('Logout API', () => {
  beforeAll(async () => {
    // Initialize test server
    await testContext.fetch('/health')
  })

  afterAll(async () => {
    await cleanupTestServer()
  })

  it('logs out successfully (POST)', async () => {
    const response = await testContext.fetch('/api/v1/auth/logout', {
      method: 'POST',
    })

    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.message).toBeDefined()
  })

  it('logs out successfully (GET)', async () => {
    const response = await testContext.fetch('/api/v1/auth/logout', {
      method: 'GET',
    })

    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.message).toBeDefined()
  })

  it('clears session cookie', async () => {
    const response = await testContext.fetch('/api/v1/auth/logout', {
      method: 'POST',
    })

    expect(response.status).toBe(200)
    // Check that set-cookie header includes cleared session token
    const setCookieHeaders = response.headers['set-cookie']
    expect(setCookieHeaders).toBeDefined()
  })
})
