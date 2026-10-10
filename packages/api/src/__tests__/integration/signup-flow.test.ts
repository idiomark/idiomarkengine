/**
 * Integration Test: Full Signup Flow
 *
 * Tests the complete end-to-end signup and authentication flow:
 * 1. Adapter signup creates a new user and identity
 * 2. Challenge is requested using the public key
 * 3. Challenge is signed with the private key
 * 4. Signed challenge is verified to get a token
 * 5. Token is validated
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { buildServer } from '../../index'
import { signChallenge } from '../../lib/identity'
import { FastifyInstance } from 'fastify'

/**
 * The adapter-signup route derives a stable user id from the OAuth code and
 * truncates it to 20 characters (mockOAuthExchange in adapter-signup.ts), so
 * the unique part of a test code must fit within the first 20 characters.
 * Codes are unique per run because the database persists between runs and
 * users are looked up by provider + code-derived id.
 */
function uniqueCode(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

describe('Full Signup Flow Integration', () => {
  let server: FastifyInstance

  beforeAll(async () => {
    server = await buildServer()
  })

  afterAll(async () => {
    await server.close()
  })

  it('should complete adapter signup and challenge auth flow', async () => {
    // Generate unique test code to ensure new user creation
    const testCode = uniqueCode('tc')

    // Step 1: Adapter signup - Create account with OAuth provider
    const signupResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: testCode,
      },
    })

    expect(signupResp.statusCode).toBe(200)
    const signupBody = JSON.parse(signupResp.body)
    expect(signupBody.success).toBe(true)
    expect(signupBody.data.profile.identity.publicKey).toBeDefined()
    expect(signupBody.data.profile.identity.privateKey).toBeDefined()
    expect(signupBody.data.isNewUser).toBe(true)

    const { publicKey, privateKey } = signupBody.data.profile.identity
    const signupToken = signupBody.data.token

    // Step 2: Get challenge using the public key
    const challengeResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/challenge',
      payload: {
        publicKey,
      },
    })

    expect(challengeResp.statusCode).toBe(200)
    const challengeBody = JSON.parse(challengeResp.body)
    expect(challengeBody.challenge).toBeDefined()
    expect(typeof challengeBody.challenge).toBe('string')
    expect(challengeBody.challenge.length).toBeGreaterThan(20)
    expect(challengeBody.expiresIn).toBe(300) // 5 minutes

    const { challenge } = challengeBody

    // Step 3: Sign the challenge with the private key
    const signature = await signChallenge(challenge, privateKey)
    expect(signature).toBeDefined()
    expect(typeof signature).toBe('string')

    // Step 4: Verify the signed challenge to get a token
    const verifyResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-challenge',
      payload: {
        publicKey,
        signature,
      },
    })

    expect(verifyResp.statusCode).toBe(200)
    const verifyBody = JSON.parse(verifyResp.body)
    expect(verifyBody.success).toBe(true)
    expect(verifyBody.token).toBeDefined()
    expect(typeof verifyBody.token).toBe('string')

    const challengeToken = verifyBody.token

    // Step 5: Verify both tokens are valid JWTs
    // Decode the JWTs to verify structure (without verifying signature)
    const decodeJwt = (token: string) => {
      const parts = token.split('.')
      expect(parts.length).toBe(3) // header, payload, signature
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString())
      return payload
    }

    // Verify signup token structure
    const signupPayload = decodeJwt(signupToken)
    expect(signupPayload.userId).toBeDefined()
    expect(signupPayload.email).toBeDefined()
    expect(signupPayload.oauthProvider).toBe('github')
    expect(signupPayload.exp).toBeDefined()
    expect(signupPayload.iat).toBeDefined()

    // Verify challenge token structure
    const challengePayload = decodeJwt(challengeToken)
    expect(challengePayload.userId).toBeDefined()
    expect(challengePayload.publicKey).toBe(publicKey)
    expect(challengePayload.authMethod).toBe('challenge')
    expect(challengePayload.exp).toBeDefined()
    expect(challengePayload.iat).toBeDefined()
  })

  it('should allow returning user to authenticate via challenge', async () => {
    // Use a code that is consistent within this test to simulate a returning
    // user, but unique per run (the database persists between runs).
    const returningUserCode = uniqueCode('ru')

    // First signup to create the user
    const firstSignupResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: returningUserCode,
      },
    })

    expect(firstSignupResp.statusCode).toBe(200)
    const firstSignupBody = JSON.parse(firstSignupResp.body)

    // Extract identity from first signup
    const { publicKey, privateKey } = firstSignupBody.data.profile.identity

    // Second signup (returning user) should NOT include private key
    const secondSignupResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: returningUserCode,
      },
    })

    expect(secondSignupResp.statusCode).toBe(200)
    const secondSignupBody = JSON.parse(secondSignupResp.body)
    expect(secondSignupBody.data.isNewUser).toBe(false)
    expect(secondSignupBody.data.profile.identity.privateKey).toBeUndefined()

    // But user should still be able to authenticate via challenge
    const challengeResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/challenge',
      payload: { publicKey },
    })

    expect(challengeResp.statusCode).toBe(200)
    const { challenge } = JSON.parse(challengeResp.body)

    // Sign and verify
    const signature = await signChallenge(challenge, privateKey)
    const verifyResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-challenge',
      payload: {
        publicKey,
        signature,
      },
    })

    expect(verifyResp.statusCode).toBe(200)
    const verifyBody = JSON.parse(verifyResp.body)
    expect(verifyBody.success).toBe(true)
    expect(verifyBody.token).toBeDefined()
  })

  it('should support all OAuth providers in the full flow', async () => {
    const providers = ['github', 'twitter', 'reddit', 'discord']

    for (const provider of providers) {
      const testCode = uniqueCode(provider.slice(0, 2))

      // Signup with provider
      const signupResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/adapter-signup',
        payload: {
          provider,
          code: testCode,
        },
      })

      expect(signupResp.statusCode).toBe(200)
      const signupBody = JSON.parse(signupResp.body)
      expect(signupBody.success).toBe(true)

      const { publicKey, privateKey } = signupBody.data.profile.identity

      // Get challenge
      const challengeResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/challenge',
        payload: { publicKey },
      })

      expect(challengeResp.statusCode).toBe(200)
      const { challenge } = JSON.parse(challengeResp.body)

      // Sign and verify
      const signature = await signChallenge(challenge, privateKey)
      const verifyResp = await server.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-challenge',
        payload: {
          publicKey,
          signature,
        },
      })

      expect(verifyResp.statusCode).toBe(200)
      const verifyBody = JSON.parse(verifyResp.body)
      expect(verifyBody.success).toBe(true)
      expect(verifyBody.token).toBeDefined()
    }
  })

  it('should reject challenge auth with wrong signature', async () => {
    // Create a user
    const testCode = uniqueCode('ws')
    const signupResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: testCode,
      },
    })

    const signupBody = JSON.parse(signupResp.body)
    const { publicKey } = signupBody.data.profile.identity

    // Get challenge
    const challengeResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/challenge',
      payload: { publicKey },
    })

    const { challenge } = JSON.parse(challengeResp.body)

    // Create a different identity and sign with wrong key
    const wrongIdentityResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: uniqueCode('wi'),
      },
    })

    const wrongIdentityBody = JSON.parse(wrongIdentityResp.body)
    const wrongPrivateKey = wrongIdentityBody.data.profile.identity.privateKey

    const wrongSignature = await signChallenge(challenge, wrongPrivateKey)

    // Verify should fail with wrong signature
    const verifyResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-challenge',
      payload: {
        publicKey,
        signature: wrongSignature,
      },
    })

    expect(verifyResp.statusCode).toBe(401)
    const verifyBody = JSON.parse(verifyResp.body)
    expect(verifyBody.success).toBe(false)
    expect(verifyBody.error).toBeDefined()
  })

  it('should complete flow and set session cookies', async () => {
    const testCode = uniqueCode('ck')

    // Signup
    const signupResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/adapter-signup',
      payload: {
        provider: 'github',
        code: testCode,
      },
    })

    // Check session cookie is set
    const setCookieHeader = signupResp.headers['set-cookie']
    expect(setCookieHeader).toBeDefined()
    expect(setCookieHeader).toContain('session_token=')

    const signupBody = JSON.parse(signupResp.body)
    const { publicKey, privateKey } = signupBody.data.profile.identity

    // Challenge auth should also set session cookie
    const challengeResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/challenge',
      payload: { publicKey },
    })

    const { challenge } = JSON.parse(challengeResp.body)
    const signature = await signChallenge(challenge, privateKey)

    const verifyResp = await server.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-challenge',
      payload: {
        publicKey,
        signature,
      },
    })

    const verifySetCookie = verifyResp.headers['set-cookie']
    expect(verifySetCookie).toBeDefined()
    expect(verifySetCookie).toContain('session_token=')
  })
})
