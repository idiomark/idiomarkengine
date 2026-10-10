/**
 * Signup API Integration Tests
 *
 * Tests user signup with guest session handoff functionality
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { testContext, cleanupTestServer, uniqueEmail } from '../../helpers'

describe('Signup API', () => {
  beforeAll(async () => {
    // Initialize test server
    await testContext.fetch('/health')
  })

  afterAll(async () => {
    await cleanupTestServer()
  })

  it('creates user account', async () => {
    const response = await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // Unique per run: the database persists between runs and emails are
        // UNIQUE, so a fixed address would 409 on the second run.
        email: uniqueEmail('signup-create'),
        password: 'secure123',
        consents: {
          dataProcessing: true
        }
      })
    })

    expect(response.status).toBe(201)
    expect(response.body.userId).toBeDefined()
    expect(response.body.sessionToken).toBeDefined()
  })

  it('requires data processing consent', async () => {
    const response = await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test2@example.com',
        password: 'secure123',
        consents: {
          dataProcessing: false
        }
      })
    })

    expect(response.status).toBe(400)
    expect(response.body.error).toBeDefined()
  })

  it('rejects duplicate email', async () => {
    const duplicateEmail = uniqueEmail('signup-duplicate')

    // First signup
    await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: duplicateEmail,
        password: 'secure123',
        consents: {
          dataProcessing: true
        }
      })
    })

    // Second signup with same email
    const response = await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: duplicateEmail,
        password: 'different123',
        consents: {
          dataProcessing: true
        }
      })
    })

    expect(response.status).toBe(409)
    expect(response.body.error).toBeDefined()
  })

  it('carries over guest session data on signup', async () => {
    const guestSession = await testContext.createGuestSession()

    // Update guest session with test data
    await testContext.fetch(`/api/v1/guest-sessions/${guestSession.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pcpData: { test: 'data' },
        results: { personality: 'friendly' }
      })
    })

    const response = await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `guest_session_id=${guestSession.id}`
      },
      body: JSON.stringify({
        email: uniqueEmail('signup-handoff'),
        password: 'secure123',
        consents: {
          dataProcessing: true
        }
      })
    })

    expect(response.status).toBe(201)
    expect(response.body.userId).toBeDefined()
    expect(response.body.sessionToken).toBeDefined()
    // The signup route returns the migrated guest data wrapped by source
    // (src/routes/api/auth/signup.ts builds migratedData as
    // { pcpData, results } from the guest session).
    expect(response.body.migratedData).toEqual({
      pcpData: { test: 'data' },
      results: { personality: 'friendly' }
    })
  })
})
