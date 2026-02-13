/**
 * Guest Session Management
 *
 * Manages temporary sessions for guest users with Redis-based persistence.
 * Sessions have a 1-hour TTL and store PCP data and results temporarily.
 */

import { Redis } from 'ioredis'

// Get Redis connection - will be initialized when Redis plugin is registered
let redis: Redis | null = null

const GUEST_TTL = 3600 // 1 hour in seconds

export interface GuestSession {
  id: string
  pcpData?: any
  results?: any
  createdAt: number
}

/**
 * Initialize Redis connection for guest sessions
 * This should be called when the Fastify Redis plugin is ready
 */
export function initGuestSessionStore(redisClient: Redis): void {
  redis = redisClient
}

/**
 * Get the Redis instance, throwing if not initialized
 */
function getRedis(): Redis {
  if (!redis) {
    throw new Error('Redis not initialized. Call initGuestSessionStore() first.')
  }
  return redis
}

/**
 * Create a new guest session with a unique ID and TTL
 * @returns Promise<GuestSession> The created session
 */
export async function createGuestSession(): Promise<GuestSession> {
  const id = `guest_${crypto.randomUUID()}`
  const session: GuestSession = {
    id,
    createdAt: Date.now()
  }

  await getRedis().setex(id, GUEST_TTL, JSON.stringify(session))
  return session
}

/**
 * Retrieve a guest session by ID
 * @param id - The session ID
 * @returns Promise<GuestSession | null> The session if found, null otherwise
 */
export async function getGuestSession(id: string): Promise<GuestSession | null> {
  const data = await getRedis().get(id)
  return data ? JSON.parse(data) : null
}

/**
 * Update a guest session with new data
 * @param id - The session ID
 * @param updates - Partial session data to update
 * @throws Error if session not found
 */
export async function updateGuestSession(id: string, updates: Partial<GuestSession>): Promise<void> {
  const current = await getGuestSession(id)
  if (!current) {
    throw new Error('Session not found')
  }
  const updated = { ...current, ...updates }
  await getRedis().setex(id, GUEST_TTL, JSON.stringify(updated))
}

/**
 * Expire/delete a guest session immediately
 * @param id - The session ID to expire
 */
export async function expireGuestSession(id: string): Promise<void> {
  await getRedis().del(id)
}
