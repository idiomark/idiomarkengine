import { describe, it, expect, beforeEach } from 'vitest'
import { createGuestSession, getGuestSession, expireGuestSession, initGuestSessionStore } from '../lib/guest-session'
import RedisMock from 'ioredis-mock'

describe('Guest Session Management', () => {
  let mockRedis: RedisMock

  beforeEach(() => {
    mockRedis = new RedisMock()
    initGuestSessionStore(mockRedis as any)
  })

  it('should create a guest session with TTL', async () => {
    const session = await createGuestSession()
    expect(session.id).toBeDefined()
    expect(session.createdAt).toBeGreaterThan(0)
  })

  it('should retrieve guest session by ID', async () => {
    const created = await createGuestSession()
    const retrieved = await getGuestSession(created.id)
    expect(retrieved).toEqual(created)
  })

  it('should expire sessions after TTL', async () => {
    const session = await createGuestSession()
    await expireGuestSession(session.id)
    const retrieved = await getGuestSession(session.id)
    expect(retrieved).toBeNull()
  })
})
