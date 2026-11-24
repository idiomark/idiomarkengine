/**
 * Client Integration Tests
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { resolveIdiomark, __test__ } from '../src/client.js'

describe('Client Integration', () => {
  beforeEach(() => {
    // Reset test state
    const { dnsResolver, idiomarkStorage, consentStore } = __test__

    dnsResolver.addRecord(
      'integration_test',
      '"v=idiomark1;id=did:idiomark:integration_test;s3=s3://idiomark-cloud/integration_test_v1.idiomark;consent=https://consent.idiomark.cloud/integration_test;ver=v1;sig=integration"'
    )

    idiomarkStorage.addFile('integration_test_v1.idiomark', {
      entity: { id: 'integration_test', version: 'v1' },
      claims: {
        pep_p: {
          voice: { formality: 0.5, humor: 0.7 },
          patterns: { style: 'casual' }
        }
      },
      generated_at: '2026-02-21T00:00:00Z'
    })
  })

  describe('resolveIdiomark', () => {
    it('should resolve a Idiomark address and return filtered claims', async () => {
      const result = await resolveIdiomark('usr_abc123', {
        requester: 'claude.ai',
        purpose: 'creative_writing_ai',
        fetchClaims: true
      })

      expect(result.resolution.entityId).toBe('usr_abc123')
      expect(result.resolution.did).toBe('did:idiomark:usr_abc123')
      expect(result.consent.allowed).toBe(true)
      expect(result.claims).toBeDefined()
      expect(result.claims?.claims).toHaveProperty('pep_p')
    })

    it('should deny access for blacklisted requester', async () => {
      const result = await resolveIdiomark('usr_abc123', {
        requester: 'ad.network.io',
        purpose: 'advertising',
        fetchClaims: true
      })

      expect(result.consent.allowed).toBe(false)
      expect(result.claims).toBeUndefined()
    })

    it('should return partial claims based on consent', async () => {
      const result = await resolveIdiomark('usr_abc123', {
        requester: 'some.app',
        purpose: 'personal_assistant',
        fetchClaims: true
      })

      expect(result.consent.allowed).toBe(true)
      expect(result.claims?.claims).toHaveProperty('pep_p')
      // PEP-D fields should be limited to languages and frameworks
      if (result.claims?.claims.pep_d) {
        const pepD = result.claims.claims.pep_d as Record<string, unknown>
        expect(pepD).toHaveProperty('languages')
        expect(Object.keys(pepD)).not.toContain('experience')
      }
    })

    it('should handle emergency override', async () => {
      const result = await resolveIdiomark('usr_abc123', {
        requester: 'emergency.services',
        purpose: 'emergency',
        emergency: true,
        fetchClaims: true
      })

      expect(result.consent.allowed).toBe(true)
      expect(result.consent.allowedPeps).toContain('pep_h')
    })

    it('should not fetch claims when fetchClaims=false', async () => {
      const result = await resolveIdiomark('usr_abc123', {
        requester: 'claude.ai',
        purpose: 'creative_writing_ai',
        fetchClaims: false
      })

      expect(result.resolution.entityId).toBe('usr_abc123')
      expect(result.consent.allowed).toBe(true)
      expect(result.claims).toBeUndefined()
    })

    it('should throw error for unknown entity', async () => {
      await expect(
        resolveIdiomark('unknown_entity', {
          requester: 'test.app',
          purpose: 'test'
        })
      ).rejects.toThrow('DNS record not found')
    })
  })

  describe('end-to-end flow', () => {
    it('should complete full resolution flow', async () => {
      const result = await resolveIdiomark('usr_abc123', {
        requester: 'claude.ai',
        purpose: 'creative_writing_ai'
      })

      // Verify DNS resolution
      expect(result.resolution.endpoints).toHaveLength(2)
      expect(result.resolution.endpoints[0].type).toBe('s3')

      // Verify consent evaluation
      expect(result.consent.allowed).toBe(true)
      expect(result.consent.allowedPeps).toContain('pep_p')

      // Verify claims are fetched and filtered
      expect(result.claims).toBeDefined()
      expect(result.claims?.entityId).toBe('usr_abc123')
      expect(result.claims?.claims).toHaveProperty('pep_p')

      // Verify omitted fields tracking
      expect(result.claims?.omittedFields).toBeInstanceOf(Array)
      expect(result.claims?.omittedFields.length).toBeGreaterThan(0)
    })
  })
})
