/**
 * Fun Authentication Hook
 *
 * Optional authentication for the Idiomark Fun service.
 * Works for both logged-in users AND guests.
 * - Logged-in users get personalized features
 * - Guests get basic access
 *
 * Usage:
 * ```typescript
 * const { user, isGuest, isLoading } = useFunAuth();
 * // user is null if guest, user object if logged in
 * ```
 */

import { useState, useEffect, useCallback } from 'react'

/**
 * Authenticated user from the API
 */
export interface FunUser {
  id: string
  email: string
  oauthProvider?: string
}

/**
 * Auth state returned by the hook
 */
export interface FunAuthState {
  /** The authenticated user, or null if guest */
  user: FunUser | null
  /** True if user is a guest (not logged in) */
  isGuest: boolean
  /** True while checking authentication status */
  isLoading: boolean
  /** Any error that occurred during auth check */
  error: Error | null
  /** Manually refresh auth status */
  refresh: () => Promise<void>
}

/**
 * API response from /api/v1/auth/me
 */
interface MeResponse {
  authenticated: boolean
  user?: {
    id: string
    email: string
    oauthProvider?: string
  }
}

/**
 * Get the API URL for the Fun auth endpoints
 */
function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'
}

/**
 * Hook for optional authentication in the Fun section
 *
 * This hook checks for a session_token cookie and validates it against
 * the main API's /api/v1/auth/me endpoint. If the token is valid, it
 * provides user context. If invalid or missing, it provides guest context.
 *
 * The hook never blocks rendering - it starts with isLoading=true and
 * transitions to the appropriate state once the API responds.
 *
 * @example
 * ```tsx
 * function FunComponent() {
 *   const { user, isGuest, isLoading } = useFunAuth();
 *
 *   if (isLoading) {
 *     return <div>Loading...</div>;
 *   }
 *
 *   if (isGuest) {
 *     return <div>Welcome, guest! Sign in for personalized features.</div>;
 *   }
 *
 *   return <div>Welcome back, {user.email}!</div>;
 * }
 * ```
 */
export function useFunAuth(): FunAuthState {
  const [user, setUser] = useState<FunUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const checkAuth = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const apiUrl = getApiUrl()
      const response = await fetch(`${apiUrl}/api/v1/auth/me`, {
        method: 'GET',
        credentials: 'include', // Important: include cookies
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Auth check failed: ${response.status}`)
      }

      const data: MeResponse = await response.json()

      if (data.authenticated && data.user) {
        setUser(data.user)
      } else {
        setUser(null)
      }
    } catch (err) {
      // On error, treat as guest but store the error for debugging
      setUser(null)
      setError(err instanceof Error ? err : new Error('Auth check failed'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Check auth on mount
  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return {
    user,
    isGuest: !isLoading && user === null,
    isLoading,
    error,
    refresh: checkAuth,
  }
}

/**
 * Server-side helper to check auth status
 * Useful for SSR/SSG scenarios
 *
 * @param cookies - The cookies from the request
 * @returns Promise resolving to user or null
 */
export async function getFunAuthUser(
  cookies: Record<string, string>
): Promise<FunUser | null> {
  const token = cookies['session_token']

  if (!token) {
    return null
  }

  try {
    const apiUrl = getApiUrl()
    const response = await fetch(`${apiUrl}/api/v1/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `session_token=${token}`,
      },
    })

    if (!response.ok) {
      return null
    }

    const data: MeResponse = await response.json()

    if (data.authenticated && data.user) {
      return data.user
    }

    return null
  } catch {
    return null
  }
}

export default useFunAuth
