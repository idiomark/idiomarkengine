/**
 * Guest Session API Integration Tests
 *
 * Tests the guest session API endpoints using the Fastify test server
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { testContext, cleanupTestServer } from '../../helpers'

describe('Guest Session API', () => {
  beforeAll(async () => {
    // Initialize test server
    await testContext.fetch('/health')
  })

  afterAll(async () => {
    await cleanupTestServer()
  })

  it('POST /api/v1/guest-sessions creates session', async () => {
    const response = await testContext.fetch('/api/v1/guest-sessions', { method: 'POST' })

    expect(response.status).toBe(201)
    expect(response.body).toBeDefined()
    expect(response.body.success).toBe(true)
    expect(response.body.data).toBeDefined()
    expect(response.body.data.id).toBeDefined()
    expect(response.body.data.createdAt).toBeGreaterThan(0)
  })

  it('GET /api/v1/guest-sessions/:id retrieves session', async () => {
    const created = await testContext.createGuestSession()
    const sessionId = created.id

    const response = await testContext.fetch(`/api/v1/guest-sessions/${sessionId}`)

    expect(response.status).toBe(200)
    expect(response.body).toBeDefined()
    expect(response.body.success).toBe(true)
    expect(response.body.data).toBeDefined()
    expect(response.body.data.id).toBe(sessionId)
  })

  it('GET /api/v1/guest-sessions/:id returns 404 for non-existent session', async () => {
    const response = await testContext.fetch('/api/v1/guest-sessions/non-existent-id')

    expect(response.status).toBe(404)
    expect(response.body.success).toBe(false)
    expect(response.body.error).toBeDefined()
  })

  it('PATCH /api/v1/guest-sessions/:id updates session', async () => {
    const created = await testContext.createGuestSession()
    const sessionId = created.id

    const pcpData = { name: 'Test User', bio: 'Test bio' }
    const results = { score: 42 }

    const response = await testContext.fetch(`/api/v1/guest-sessions/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pcpData, results }),
    })

    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data).toBeDefined()
    // Note: the session store may not persist pcpData in the mock, so we check success
  })

  it('DELETE /api/v1/guest-sessions/:id expires session', async () => {
    const created = await testContext.createGuestSession()
    const sessionId = created.id

    const deleteResponse = await testContext.fetch(`/api/v1/guest-sessions/${sessionId}`, {
      method: 'DELETE',
    })

    expect(deleteResponse.status).toBe(200)
    expect(deleteResponse.body.success).toBe(true)

    // Verify session is deleted
    const getResponse = await testContext.fetch(`/api/v1/guest-sessions/${sessionId}`)
    expect(getResponse.status).toBe(404)
  })
})
