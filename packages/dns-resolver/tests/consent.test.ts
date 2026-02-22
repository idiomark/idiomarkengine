/**
 * Consent Engine Tests
 */

import { describe, it, expect } from 'vitest'
import { evaluateConsent, filterClaims, createDefaultPolicy } from '../src/consent.js'
import type { ConsentPolicy, RequestContext } from '../src/types.js'

describe('Consent Engine', () => {
  describe('evaluateConsent', () => {
    const policy: ConsentPolicy = {
      entityId: 'test_user',
      version: 1,
      defaultRule: 'allow',
      categories: {
        creative_writing_ai: {
          rule: 'allow',
          allowedPeps: ['pep_p'],
          allowedFields: { pep_p: ['voice', 'patterns'] }
        },
        hr_and_hiring: {
          rule: 'deny'
        },
        advertising: {
          rule: 'deny'
        },
        personal_assistant: {
          rule: 'allow',
          allowedPeps: ['pep_p', 'pep_d'],
          allowedFields: { pep_p: ['*'], pep_d: ['languages'] }
        }
      },
      requesters: {
        'claude.ai': {
          requester: 'claude.ai',
          rule: 'allow',
          allowedPeps: ['pep_p', 'pep_d'],
          allowedFields: { pep_p: ['*'], pep_d: ['*'] },
          rateLimit: 10000
        },
        'hr.tool.com': {
          requester: 'hr.tool.com',
          rule: 'deny'
        }
      },
      createdAt: '2026-02-21T00:00:00Z',
      updatedAt: '2026-02-21T00:00:00Z'
    }

    it('should allow access for whitelisted requester', () => {
      const context: RequestContext = {
        requester: 'claude.ai',
        purpose: 'creative_writing_ai'
      }

      const result = evaluateConsent(policy, context)

      expect(result.allowed).toBe(true)
      expect(result.allowedPeps).toContain('pep_p')
      expect(result.allowedFields).toHaveProperty('pep_p')
    })

    it('should deny access for blacklisted requester', () => {
      const context: RequestContext = {
        requester: 'hr.tool.com',
        purpose: 'hr_and_hiring'
      }

      const result = evaluateConsent(policy, context)

      expect(result.allowed).toBe(false)
      expect(result.reason).toContain('hr.tool.com')
    })

    it('should deny access for denied category', () => {
      const context: RequestContext = {
        requester: 'ad-network.io',
        purpose: 'advertising'
      }

      const result = evaluateConsent(policy, context)

      expect(result.allowed).toBe(false)
      expect(result.reason).toContain('advertising')
    })

    it('should allow emergency override', () => {
      const context: RequestContext = {
        requester: 'emergency.services',
        purpose: 'emergency',
        emergency: true
      }

      const result = evaluateConsent(policy, context)

      expect(result.allowed).toBe(true)
      expect(result.allowedPeps).toContain('pep_h') // Health data allowed in emergency
    })

    it('should apply default rule when no specific match', () => {
      const context: RequestContext = {
        requester: 'unknown.app',
        purpose: 'general'
      }

      const result = evaluateConsent(policy, context)

      expect(result.allowed).toBe(true)
      expect(result.allowedPeps).toEqual(['pep_p'])
    })
  })

  describe('filterClaims', () => {
    it('should filter claims based on consent result', () => {
      const claims = {
        pep_p: {
          voice: { formality: 0.62, humor: 0.81 },
          patterns: { writing_style: 'casual' },
          domains: ['tech', 'gaming']
        },
        pep_d: {
          languages: ['TypeScript', 'Python'],
          frameworks: ['React']
        },
        pep_h: {
          steps: 5000,
          sleep: 7
        }
      }

      const consent = {
        allowed: true,
        allowedPeps: ['pep_p'],
        allowedFields: {
          pep_p: ['voice', 'patterns']
        }
      }

      const filtered = filterClaims(claims, consent)

      expect(filtered).toHaveProperty('pep_p')
      expect(filtered.pep_p).toHaveProperty('voice')
      expect(filtered.pep_p).toHaveProperty('patterns')
      expect(filtered.pep_p).not.toHaveProperty('domains')
      expect(filtered).not.toHaveProperty('pep_d')
      expect(filtered).not.toHaveProperty('pep_h')
    })

    it('should allow all fields with wildcard', () => {
      const claims = {
        pep_p: {
          voice: { formality: 0.62 },
          patterns: { style: 'casual' }
        }
      }

      const consent = {
        allowed: true,
        allowedPeps: ['pep_p'],
        allowedFields: {
          pep_p: ['*']
        }
      }

      const filtered = filterClaims(claims, consent)

      expect(filtered.pep_p).toEqual(claims.pep_p)
    })

    it('should return empty object when not allowed', () => {
      const claims = { pep_p: { voice: { formality: 0.62 } } }

      const consent = {
        allowed: false,
        allowedPeps: [],
        allowedFields: {}
      }

      const filtered = filterClaims(claims, consent)

      expect(filtered).toEqual({})
    })
  })

  describe('createDefaultPolicy', () => {
    it('should create a valid default policy', () => {
      const policy = createDefaultPolicy('new_user')

      expect(policy.entityId).toBe('new_user')
      expect(policy.version).toBe(1)
      expect(policy.defaultRule).toBe('allow')
      expect(policy.categories).toHaveProperty('creative_writing_ai')
      expect(policy.categories).toHaveProperty('hr_and_hiring')
      expect(policy.categories).toHaveProperty('advertising')
    })
  })
})
