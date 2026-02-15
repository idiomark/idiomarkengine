/**
 * Guest Session Management
 *
 * Client-side localStorage-based session for guest users.
 * Allows users to use the playground without authentication,
 * with prompts to sign up to save their work.
 */

export interface GuestSession {
  id: string
  createdAt: string
  pcpData?: any
  results?: any
  uploadedFileName?: string
  funData?: any
  exportsData?: any
}

const GUEST_SESSION_KEY = 'guest_session'

/**
 * Generate a unique guest session ID
 */
function generateSessionId(): string {
  return `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

/**
 * Get the current guest session from localStorage
 * Returns null if no session exists
 */
export function getGuestSession(): GuestSession | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = localStorage.getItem(GUEST_SESSION_KEY)
    return stored ? JSON.parse(stored) : null
  } catch (error) {
    console.error('Failed to parse guest session:', error)
    return null
  }
}

/**
 * Create a new guest session
 * Generates a unique ID and initializes the session
 */
export function createGuestSession(): GuestSession {
  const session: GuestSession = {
    id: generateSessionId(),
    createdAt: new Date().toISOString()
  }

  setGuestSession(session)
  return session
}

/**
 * Set a guest session in localStorage
 */
export function setGuestSession(session: GuestSession): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session))
  } catch (error) {
    console.error('Failed to save guest session:', error)
  }
}

/**
 * Update the current guest session with partial data
 * If no session exists, creates one first
 */
export function updateGuestSession(updates: Partial<GuestSession>): GuestSession | null {
  const current = getGuestSession()

  if (!current) {
    // If no session exists and we have meaningful data, create one
    if (Object.keys(updates).length > 0) {
      const newSession = createGuestSession()
      const updated = { ...newSession, ...updates }
      setGuestSession(updated)
      return updated
    }
    return null
  }

  const updated = { ...current, ...updates }
  setGuestSession(updated)
  return updated
}

/**
 * Clear the guest session from localStorage
 */
export function clearGuestSession(): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(GUEST_SESSION_KEY)
  } catch (error) {
    console.error('Failed to clear guest session:', error)
  }
}

/**
 * Check if there's an active guest session
 */
export function hasGuestSession(): boolean {
  return getGuestSession() !== null
}

/**
 * Get or create a guest session
 * Always returns a valid session
 */
export function getOrCreateGuestSession(): GuestSession {
  const existing = getGuestSession()
  if (existing) return existing
  return createGuestSession()
}
