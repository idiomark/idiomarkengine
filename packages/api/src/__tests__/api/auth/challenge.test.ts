/**
 * Challenge Authentication API Integration Tests
 *
 * Tests self-sovereign authentication using Ed25519 key pairs.
 * Flow:
 * 1. Client requests a challenge with their public key
 * 2. Server issues a unique challenge string
 * 3. Client signs the challenge with their private key
 * 4. Server verifies the signature and issues a JWT
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buildServer } from '../../../index'
import { generateIdentity, signChallenge } from '../../../lib/identity'
import { FastifyInstance } from 'fastify'

describe('Challenge Authentication', () => {
  let server: FastifyInstance

  beforeAll(async () => {
    server = await buildServer()
  })

  afterAll(async () => {
    await server.close()
  })

  describe('POST /api/v1/auth/challenge', () => {
    it('should issue a challenge for a valid public key', async () => {
      const identity = await generateIdentity()

      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: { publicKey: identity.publicKey },
      })

      expect(response.statusCode).toBe(200)
      const body = JSON.parse(response.body)
      expect(body.challenge).toBeDefined()
      expect(typeof body.challenge).toBe('string')
      expect(body.challenge.length).toBeGreaterThan(20) // Should be a reasonably long challenge
      expect(body.expiresIn).toBeDefined()
      expect(typeof body.expiresIn).toBe('number')
      expect(body.expiresIn).toBe(300) // 5 minutes in seconds
    })

    it('should reject request without public key', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: {},
      })

      expect(response.statusCode).toBe(400)
      const body = JSON.parse(response.body)
      expect(body.error).toBeDefined()
    })

    it('should issue unique challenges for each request', async () => {
      const identity = await generateIdentity()

      const response1 = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: { publicKey: identity.publicKey },
      })

      const response2 = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: { publicKey: identity.publicKey },
      })

      const body1 = JSON.parse(response1.body)
      const body2 = JSON.parse(response2.body)

      expect(body1.challenge).not.toBe(body2.challenge)
    })
  })

  describe('POST /api/v1/auth/verify-challenge', () => {
    it('should verify signed challenge and return token for registered user', async () => {
      const identity = await generateIdentity()

      // First, create a user with this public key in the profiles table
      // For this test, we'll use a direct database insert via the adapter-signup flow
      // or create a test helper to set up the user

      // Get challenge
      const challengeResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: { publicKey: identity.publicKey },
      })

      expect(challengeResp.statusCode).toBe(200)
      const { challenge } = JSON.parse(challengeResp.body)

      // Sign the challenge
      const signature = await signChallenge(challenge, identity.privateKey)

      // Verify the signature
      const verifyResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-challenge',
        payload: {
          publicKey: identity.publicKey,
          signature,
        },
      })

      // Should succeed even without a registered user for now
      // (we'll check the token structure)
      expect(verifyResp.statusCode).toBe(200)
      const body = JSON.parse(verifyResp.body)
      expect(body.success).toBe(true)
      expect(body.token).toBeDefined()
      expect(typeof body.token).toBe('string')
    })

    it('should reject invalid signature', async () => {
      const identity = await generateIdentity()

      // Get challenge
      const challengeResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: { publicKey: identity.publicKey },
      })

      const { challenge } = JSON.parse(challengeResp.body)

      // Use wrong signature (from different key)
      const wrongIdentity = await generateIdentity()
      const wrongSignature = await signChallenge(challenge, wrongIdentity.privateKey)

      const verifyResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-challenge',
        payload: {
          publicKey: identity.publicKey,
          signature: wrongSignature,
        },
      })

      expect(verifyResp.statusCode).toBe(401)
      const body = JSON.parse(verifyResp.body)
      expect(body.success).toBe(false)
      expect(body.error).toBeDefined()
    })

    it('should reject verification without challenge', async () => {
      const identity = await generateIdentity()

      // Try to verify without requesting a challenge first
      const signature = await signChallenge('fake-challenge', identity.privateKey)

      const verifyResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-challenge',
        payload: {
          publicKey: identity.publicKey,
          signature,
        },
      })

      expect(verifyResp.statusCode).toBe(401)
      const body = JSON.parse(verifyResp.body)
      expect(body.success).toBe(false)
    })

    it('should reject verification with missing fields', async () => {
      const response = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-challenge',
        payload: {},
      })

      expect(response.statusCode).toBe(400)
    })

    it('should clean up challenge after successful verification', async () => {
      const identity = await generateIdentity()

      // Get challenge
      const challengeResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: { publicKey: identity.publicKey },
      })

      const { challenge } = JSON.parse(challengeResp.body)
      const signature = await signChallenge(challenge, identity.privateKey)

      // First verification should succeed
      const verifyResp1 = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-challenge',
        payload: {
          publicKey: identity.publicKey,
          signature,
        },
      })

      expect(verifyResp1.statusCode).toBe(200)

      // Second verification with same challenge should fail (challenge consumed)
      const verifyResp2 = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-challenge',
        payload: {
          publicKey: identity.publicKey,
          signature,
        },
      })

      expect(verifyResp2.statusCode).toBe(401)
      const body = JSON.parse(verifyResp2.body)
      expect(body.success).toBe(false)
    })
  })
})
