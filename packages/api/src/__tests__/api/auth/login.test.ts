/**
 * Login API Integration Tests
 *
 * Tests user login with email and password functionality
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { testContext, cleanupTestServer } from '../../helpers'

describe('Login API', () => {
  beforeAll(async () => {
    // Initialize test server
    await testContext.fetch('/health')
  })

  afterAll(async () => {
    await cleanupTestServer()
  })

  it('requires email and password', async () => {
    const response = await testContext.fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    })

    expect(response.status).toBe(400)
    expect(response.body.error).toBeDefined()
  })

  it('rejects invalid email format', async () => {
    const response = await testContext.fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'invalid-email',
        password: 'password123'
      })
    })

    expect(response.status).toBe(400)
    expect(response.body.error).toBeDefined()
  })

  it('rejects non-existent user', async () => {
    const response = await testContext.fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent@example.com',
        password: 'password123'
      })
    })

    expect(response.status).toBe(401)
    expect(response.body.error).toBeDefined()
  })

  it('authenticates valid user', async () => {
    // First, create a user
    await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'login-test@example.com',
        password: 'securepassword123',
        consents: {
          dataProcessing: true
        }
      })
    })

    // Then login with that user
    const response = await testContext.fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'login-test@example.com',
        password: 'securepassword123'
      })
    })

    expect(response.status).toBe(201)
    expect(response.body.user).toBeDefined()
    expect(response.body.user.id).toBeDefined()
    expect(response.body.user.email).toBe('login-test@example.com')
    expect(response.body.sessionToken).toBeDefined()
  })

  it('rejects wrong password', async () => {
    // First, create a user
    await testContext.fetch('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'wrong-password-test@example.com',
        password: 'correctpassword123',
        consents: {
          dataProcessing: true
        }
      })
    })

    // Try login with wrong password
    const response = await testContext.fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'wrong-password-test@example.com',
        password: 'wrongpassword123'
      })
    })

    expect(response.status).toBe(401)
    expect(response.body.error).toBeDefined()
  })
})
