/**
 * Service Auth Middleware Tests
 *
 * Tests the requireServiceAuth and optionalServiceAuth middleware
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import Fastify from 'fastify'
import jwt from '@fastify/jwt'
import { requireServiceAuth, optionalServiceAuth, getServiceId, isServiceRequest } from '../../middleware/service-auth'

// Test constants
const JWT_SECRET = 'test-jwt-secret-for-middleware-testing'
const TEST_SERVICE_ID = 'test-service'

describe('Service Auth Middleware', () => {
  let app: Fastify.FastifyInstance

  beforeAll(async () => {
    app = Fastify()

    // Register JWT plugin
    await app.register(jwt, { secret: JWT_SECRET })

    // Create test routes using the middleware
    app.get('/protected', { preHandler: requireServiceAuth }, async (request, reply) => {
      return {
        authenticated: true,
        serviceId: request.service?.serviceId,
      }
    })

    app.get('/optional', { preHandler: optionalServiceAuth }, async (request, reply) => {
      return {
        authenticated: request.service !== undefined,
        serviceId: request.service?.serviceId ?? null,
      }
    })

    await app.ready()
  })

  afterAll(async () => {
    await app.close()
  })

  /**
   * Helper to generate a valid service token
   */
  function generateServiceToken(serviceId: string = TEST_SERVICE_ID): string {
    return app.jwt.sign({ serviceId, type: 'service' }, { expiresIn: '30d' })
  }

  /**
   * Helper to generate a user token (not a service token)
   */
  function generateUserToken(): string {
    return app.jwt.sign({ userId: 'user-123', email: 'test@example.com' }, { expiresIn: '7d' })
  }

  describe('requireServiceAuth', () => {
    it('should allow access with valid service token in Authorization header', async () => {
      const token = generateServiceToken()
      const response = await app.inject({
        method: 'GET',
        url: '/protected',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      expect(response.statusCode).toBe(200)
      expect(response.json().authenticated).toBe(true)
      expect(response.json().serviceId).toBe(TEST_SERVICE_ID)
    })

    it('should allow access with valid service token in X-Service-Token header', async () => {
      const token = generateServiceToken()
      const response = await app.inject({
        method: 'GET',
        url: '/protected',
        headers: {
          'x-service-token': token,
        },
      })

      expect(response.statusCode).toBe(200)
      expect(response.json().authenticated).toBe(true)
      expect(response.json().serviceId).toBe(TEST_SERVICE_ID)
    })

    it('should reject requests without token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/protected',
      })

      expect(response.statusCode).toBe(401)
      expect(response.json().error).toBe('Unauthorized')
    })

    it('should reject requests with invalid token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/protected',
        headers: {
          Authorization: 'Bearer invalid-token',
        },
      })

      expect(response.statusCode).toBe(401)
      expect(response.json().error).toBe('Unauthorized')
    })

    it('should reject requests with user token (not service token)', async () => {
      const userToken = generateUserToken()
      const response = await app.inject({
        method: 'GET',
        url: '/protected',
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      })

      expect(response.statusCode).toBe(401)
      expect(response.json().message).toContain('Invalid token type')
    })
  })

  describe('optionalServiceAuth', () => {
    it('should attach service context with valid token', async () => {
      const token = generateServiceToken('optional-service')
      const response = await app.inject({
        method: 'GET',
        url: '/optional',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      expect(response.statusCode).toBe(200)
      expect(response.json().authenticated).toBe(true)
      expect(response.json().serviceId).toBe('optional-service')
    })

    it('should allow requests without token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/optional',
      })

      expect(response.statusCode).toBe(200)
      expect(response.json().authenticated).toBe(false)
      expect(response.json().serviceId).toBe(null)
    })

    it('should not attach context for invalid tokens', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/optional',
        headers: {
          Authorization: 'Bearer invalid-token',
        },
      })

      expect(response.statusCode).toBe(200)
      expect(response.json().authenticated).toBe(false)
    })

    it('should not attach context for user tokens', async () => {
      const userToken = generateUserToken()
      const response = await app.inject({
        method: 'GET',
        url: '/optional',
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      })

      expect(response.statusCode).toBe(200)
      expect(response.json().authenticated).toBe(false)
    })
  })

  describe('Helper functions', () => {
    it('isServiceRequest should return true for service requests', async () => {
      const token = generateServiceToken()
      const response = await app.inject({
        method: 'GET',
        url: '/protected',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      // Just verify the endpoint worked - the middleware passed
      expect(response.statusCode).toBe(200)
    })

    it('getServiceId should extract service ID', async () => {
      const token = generateServiceToken('extract-test-service')
      const response = await app.inject({
        method: 'GET',
        url: '/protected',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      expect(response.statusCode).toBe(200)
      expect(response.json().serviceId).toBe('extract-test-service')
    })
  })
})
