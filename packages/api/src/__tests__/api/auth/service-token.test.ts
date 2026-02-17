/**
 * Service Token API Integration Tests
 *
 * Tests the service-to-service authentication flow:
 * - Token generation endpoint
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { testContext, cleanupTestServer } from '../../helpers'

// Test constants
const TEST_SERVICE_SECRET = 'test-service-secret-12345678901234567890'
const ORIGINAL_SERVICE_SECRET = process.env.SERVICE_SECRET

describe('Service Token API', () => {
  beforeAll(async () => {
    // Set required environment variable for service secret
    process.env.SERVICE_SECRET = TEST_SERVICE_SECRET

    // Initialize test server
    await testContext.fetch('/health')
  })

  afterAll(async () => {
    // Restore original env
    if (ORIGINAL_SERVICE_SECRET) {
      process.env.SERVICE_SECRET = ORIGINAL_SERVICE_SECRET
    } else {
      delete process.env.SERVICE_SECRET
    }

    await cleanupTestServer()
  })

  describe('POST /api/v1/auth/service-token', () => {
    it('should generate a service token with valid secret and serviceId', async () => {
      const response = await testContext.fetch('/api/v1/auth/service-token', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TEST_SERVICE_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: 'forum-service',
        }),
      })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.serviceToken).toBeDefined()
      expect(response.body.serviceId).toBe('forum-service')
      expect(response.body.expiresAt).toBeDefined()

      // Verify the token is a valid JWT (has 3 parts)
      const tokenParts = response.body.serviceToken.split('.')
      expect(tokenParts.length).toBe(3)
    })

    it('should reject requests without Authorization header', async () => {
      const response = await testContext.fetch('/api/v1/auth/service-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: 'forum-service',
        }),
      })

      expect(response.status).toBe(401)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('missing_secret')
    })

    it('should reject requests with invalid secret', async () => {
      const response = await testContext.fetch('/api/v1/auth/service-token', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer invalid-secret',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: 'forum-service',
        }),
      })

      expect(response.status).toBe(401)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('invalid_secret')
    })

    it('should reject requests without serviceId', async () => {
      const response = await testContext.fetch('/api/v1/auth/service-token', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TEST_SERVICE_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('missing_service_id')
    })

    it('should reject invalid serviceId format (uppercase)', async () => {
      const response = await testContext.fetch('/api/v1/auth/service-token', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TEST_SERVICE_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: 'InvalidServiceId',
        }),
      })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('invalid_service_id')
    })

    it('should reject invalid serviceId format (special chars)', async () => {
      const response = await testContext.fetch('/api/v1/auth/service-token', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TEST_SERVICE_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: 'invalid-service!',
        }),
      })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('invalid_service_id')
    })

    it('should accept valid serviceId formats', async () => {
      const validServiceIds = [
        'abc',           // minimum length (3 chars)
        'forum-service', // with hyphen
        'service123',    // with numbers
        'a1b2c3d4e5',    // mixed alphanumeric
      ]

      for (const serviceId of validServiceIds) {
        const response = await testContext.fetch('/api/v1/auth/service-token', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${TEST_SERVICE_SECRET}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ serviceId }),
        })

        expect(response.status).toBe(200)
        expect(response.body.success).toBe(true)
        expect(response.body.serviceId).toBe(serviceId)
      }
    })
  })

  describe('Service Token Payload', () => {
    it('should include correct payload in JWT', async () => {
      const serviceId = 'test-payload-service'
      const response = await testContext.fetch('/api/v1/auth/service-token', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TEST_SERVICE_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ serviceId }),
      })

      expect(response.status).toBe(200)

      // Decode the JWT payload (without verifying - just decode)
      const payload = JSON.parse(
        Buffer.from(response.body.serviceToken.split('.')[1], 'base64').toString()
      )

      expect(payload.serviceId).toBe(serviceId)
      expect(payload.type).toBe('service')
      expect(payload.iat).toBeDefined()
      expect(payload.exp).toBeDefined()

      // Verify expiration is ~30 days from now
      const expectedExp = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60)
      const tolerance = 60 // 60 seconds tolerance
      expect(payload.exp).toBeGreaterThanOrEqual(expectedExp - tolerance)
      expect(payload.exp).toBeLessThanOrEqual(expectedExp + tolerance)
    })
  })
})
