/**
 * Adapter Signup API Tests
 *
 * Tests the combined OAuth + personality extraction + identity generation signup flow
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { testContext, cleanupTestServer } from '../../helpers'

describe('Adapter Signup API', () => {
  beforeAll(async () => {
    // Initialize test server
    await testContext.fetch('/health')
  })

  afterAll(async () => {
    await cleanupTestServer()
  })

  it('should create account and extract personality from GitHub', async () => {
    const response = await testContext.fetch('/api/v1/auth/adapter-signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'github',
        code: 'test-oauth-code',
      }),
    })

    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data.token).toBeDefined()
    expect(response.body.data.profile).toBeDefined()
    expect(response.body.data.profile.identity).toBeDefined()
    expect(response.body.data.profile.identity.publicKey).toBeDefined()
  })

  it('should reject unknown providers', async () => {
    const response = await testContext.fetch('/api/v1/auth/adapter-signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'unknown',
        code: 'test-code',
      }),
    })

    expect(response.status).toBe(400)
  })

  it('should return existing profile for returning users', async () => {
    // First signup
    const firstResponse = await testContext.fetch('/api/v1/auth/adapter-signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'github',
        code: 'test-oauth-code-existing-user',
      }),
    })

    expect(firstResponse.status).toBe(200)
    const firstProfile = firstResponse.body.data.profile

    // Second signup with same OAuth code should return existing profile
    const secondResponse = await testContext.fetch('/api/v1/auth/adapter-signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'github',
        code: 'test-oauth-code-existing-user',
      }),
    })

    expect(secondResponse.status).toBe(200)
    // Existing users should NOT receive private key again
    expect(secondResponse.body.data.profile.identity.privateKey).toBeUndefined()
    // Public key should match the original
    expect(secondResponse.body.data.profile.identity.publicKey).toBe(firstProfile.identity.publicKey)
  })

  it('should require provider and code', async () => {
    const response = await testContext.fetch('/api/v1/auth/adapter-signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'github',
        // missing code
      }),
    })

    expect(response.status).toBe(400)
  })

  it('should support all allowed providers', async () => {
    const providers = ['github', 'twitter', 'reddit', 'discord']

    for (const provider of providers) {
      const response = await testContext.fetch('/api/v1/auth/adapter-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          code: `test-${provider}-code`,
        }),
      })

      // All providers should be accepted (even if mocked for V1)
      expect(response.status).toBe(200)
    }
  })
})
