/**
 * Consent Token Tests
 *
 * Tests for Idiomark-MCL consent token generation and validation.
 * Consent tokens are JWT-like with ES256 signatures that grant
 * time-limited access to specific Idiomark sections.
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { generateKeyPair, exportJWK, importJWK, JWK, KeyLike } from 'jose'
import { generateToken, validateToken, TokenTemplate, TokenPayload, TOKEN_TEMPLATES } from '../consent-token'

describe('Consent Token', () => {
  let testPrivateKey: KeyLike
  let testPublicKey: KeyLike
  let testPublicJwk: JWK

  beforeEach(async () => {
    // Generate ES256 keypair for testing
    const keyPair = await generateKeyPair('ES256')
    testPrivateKey = keyPair.privateKey
    testPublicKey = keyPair.publicKey

    // Export public key to JWK for validation
    testPublicJwk = await exportJWK(testPublicKey)
  })

  describe('generateToken', () => {
    it('should generate valid token from template', async () => {
      const template: TokenTemplate = {
        name: 'Dining Out',
        sections: [1, 7, 13],
        purpose: 'restaurant_service',
        expiresAfterSeconds: 14400 // 4 hours
      }

      const token = await generateToken(template, 'test-idiomark-id', testPrivateKey)

      expect(token).toBeDefined()
      expect(typeof token).toBe('string')
      expect(token.split('.').length).toBe(3) // JWT format: header.payload.signature
    })

    it('should include idiomark_id in token payload', async () => {
      const template: TokenTemplate = {
        name: 'Shopping',
        sections: [1, 7],
        purpose: 'retail_recommendations',
        expiresAfterSeconds: 2592000 // 30 days
      }

      const token = await generateToken(template, 'user-12345', testPrivateKey)

      // Decode payload to verify idiomark_id
      const parts = token.split('.')
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'))

      expect(payload.idiomark_id).toBe('user-12345')
    })

    it('should include sections in permissions', async () => {
      const template: TokenTemplate = {
        name: 'Medical Emergency',
        sections: [1, 10, 14],
        purpose: 'emergency_medical',
        expiresAfterSeconds: -1 // Never expires
      }

      const token = await generateToken(template, 'emergency-user', testPrivateKey)

      const parts = token.split('.')
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'))

      expect(payload.permissions.sections_allowed).toEqual([1, 10, 14])
      expect(payload.permissions.purpose).toBe('emergency_medical')
    })

    it('should set correct expiration time', async () => {
      const template: TokenTemplate = {
        name: 'Test Token',
        sections: [1],
        purpose: 'test',
        expiresAfterSeconds: 3600 // 1 hour
      }

      const beforeTime = Math.floor(Date.now() / 1000)
      const token = await generateToken(template, 'test-id', testPrivateKey)
      const afterTime = Math.floor(Date.now() / 1000)

      const parts = token.split('.')
      const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'))

      const expiresAt = parseInt(payload.expires_at)
      // Should expire approximately 3600 seconds from now
      expect(expiresAt).toBeGreaterThanOrEqual(beforeTime + 3600 - 1)
      expect(expiresAt).toBeLessThanOrEqual(afterTime + 3600 + 1)
    })
  })

  describe('validateToken', () => {
    it('should validate token signature', async () => {
      const template: TokenTemplate = {
        name: 'Dining Out',
        sections: [1, 7, 13],
        purpose: 'restaurant_service',
        expiresAfterSeconds: 14400
      }

      const token = await generateToken(template, 'test-idiomark-id', testPrivateKey)
      const result = await validateToken(token, 'test-idiomark-id', testPublicKey)

      expect(result.valid).toBe(true)
      expect(result.payload?.idiomark_id).toBe('test-idiomark-id')
    })

    it('should reject token with wrong idiomark_id', async () => {
      const template: TokenTemplate = {
        name: 'Dining Out',
        sections: [1, 7, 13],
        purpose: 'restaurant_service',
        expiresAfterSeconds: 14400
      }

      const token = await generateToken(template, 'correct-id', testPrivateKey)
      const result = await validateToken(token, 'wrong-id', testPublicKey)

      expect(result.valid).toBe(false)
      expect(result.error).toContain('Idiomark ID mismatch')
    })

    it('should reject forged token', async () => {
      const template: TokenTemplate = {
        name: 'Dining Out',
        sections: [1, 7, 13],
        purpose: 'restaurant_service',
        expiresAfterSeconds: 14400
      }

      const token = await generateToken(template, 'test-idiomark-id', testPrivateKey)
      const forgedToken = `${token}.forged`

      const result = await validateToken(forgedToken, 'test-idiomark-id', testPublicKey)
      expect(result.valid).toBe(false)
    })

    it('should reject token signed with different key', async () => {
      const template: TokenTemplate = {
        name: 'Dining Out',
        sections: [1, 7, 13],
        purpose: 'restaurant_service',
        expiresAfterSeconds: 14400
      }

      // Generate with one key
      const token = await generateToken(template, 'test-idiomark-id', testPrivateKey)

      // Validate with a different key
      const differentKeyPair = await generateKeyPair('ES256')
      const result = await validateToken(token, 'test-idiomark-id', differentKeyPair.publicKey)

      expect(result.valid).toBe(false)
    })

    it('should reject expired token', async () => {
      const template: TokenTemplate = {
        name: 'Expired Token',
        sections: [1],
        purpose: 'test',
        expiresAfterSeconds: -100 // Already expired (negative means past)
      }

      // Create token that's already expired
      const token = await generateToken(template, 'test-idiomark-id', testPrivateKey)
      const result = await validateToken(token, 'test-idiomark-id', testPublicKey)

      expect(result.valid).toBe(false)
      expect(result.error).toContain('expired')
    })

    it('should return payload for valid token', async () => {
      const template: TokenTemplate = {
        name: 'Shopping',
        sections: [1, 7],
        purpose: 'retail_recommendations',
        expiresAfterSeconds: 2592000
      }

      const token = await generateToken(template, 'shopper-123', testPrivateKey)
      const result = await validateToken(token, 'shopper-123', testPublicKey)

      expect(result.valid).toBe(true)
      expect(result.payload).toBeDefined()
      expect(result.payload?.idiomark_id).toBe('shopper-123')
      expect(result.payload?.permissions.sections_allowed).toEqual([1, 7])
      expect(result.payload?.permissions.purpose).toBe('retail_recommendations')
    })
  })

  describe('TOKEN_TEMPLATES', () => {
    it('should have DINING_OUT template', () => {
      expect(TOKEN_TEMPLATES.DINING_OUT).toBeDefined()
      expect(TOKEN_TEMPLATES.DINING_OUT.name).toBe('Dining Out')
      expect(TOKEN_TEMPLATES.DINING_OUT.sections).toEqual([1, 7, 13])
      expect(TOKEN_TEMPLATES.DINING_OUT.purpose).toBe('restaurant_service')
      expect(TOKEN_TEMPLATES.DINING_OUT.expiresAfterSeconds).toBe(14400) // 4 hours
    })

    it('should have SHOPPING template', () => {
      expect(TOKEN_TEMPLATES.SHOPPING).toBeDefined()
      expect(TOKEN_TEMPLATES.SHOPPING.name).toBe('Shopping')
      expect(TOKEN_TEMPLATES.SHOPPING.sections).toEqual([1, 7])
      expect(TOKEN_TEMPLATES.SHOPPING.purpose).toBe('retail_recommendations')
      expect(TOKEN_TEMPLATES.SHOPPING.expiresAfterSeconds).toBe(2592000) // 30 days
      expect(TOKEN_TEMPLATES.SHOPPING.refreshable).toBe(true)
    })

    it('should have MEDICAL_EMERGENCY template', () => {
      expect(TOKEN_TEMPLATES.MEDICAL_EMERGENCY).toBeDefined()
      expect(TOKEN_TEMPLATES.MEDICAL_EMERGENCY.name).toBe('Medical Emergency')
      expect(TOKEN_TEMPLATES.MEDICAL_EMERGENCY.sections).toEqual([1, 10, 14])
      expect(TOKEN_TEMPLATES.MEDICAL_EMERGENCY.purpose).toBe('emergency_medical')
      expect(TOKEN_TEMPLATES.MEDICAL_EMERGENCY.expiresAfterSeconds).toBe(-1) // Never expires
    })
  })
})
