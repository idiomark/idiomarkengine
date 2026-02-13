/**
 * Signup API Integration Tests
 *
 * Tests user signup with guest session handoff functionality
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { testContext, cleanupTestServer } from '../../helpers'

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
        email: 'test@example.com',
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
    // First signup
    await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'duplicate@example.com',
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
        email: 'duplicate@example.com',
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
        email: 'handoff@example.com',
        password: 'secure123',
        consents: {
          dataProcessing: true
        }
      })
    })

    expect(response.status).toBe(201)
    expect(response.body.userId).toBeDefined()
    expect(response.body.sessionToken).toBeDefined()
    expect(response.body.migratedData).toEqual({ test: 'data' })
  })
})
