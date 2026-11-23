/**
 * Tests for Cryptographic Identity Utilities
 *
 * Self-sovereign identity for PCP profiles using Ed25519 key pairs
 */

import { describe, it, expect } from 'vitest'
import { generateIdentity, verifyIdentity, signChallenge } from '../../lib/identity'

describe('Identity', () => {
  it('should generate a valid key pair', async () => {
    const identity = await generateIdentity()

    expect(identity.publicKey).toBeDefined()
    expect(identity.privateKey).toBeDefined()
    expect(identity.method).toBe('did:pcp')
    expect(identity.publicKey.length).toBeGreaterThan(40)
  })

  it('should sign and verify a challenge', async () => {
    const identity = await generateIdentity()
    const challenge = 'test-challenge-' + Date.now()

    const signature = await signChallenge(challenge, identity.privateKey)
    const valid = await verifyIdentity(challenge, signature, identity.publicKey)

    expect(valid).toBe(true)
  })

  it('should reject invalid signatures', async () => {
    const identity = await generateIdentity()
    const challenge = 'test-challenge'
    const wrongSignature = 'invalid-signature'

    const valid = await verifyIdentity(challenge, wrongSignature, identity.publicKey)

    expect(valid).toBe(false)
  })
})
