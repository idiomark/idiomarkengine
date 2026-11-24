/**
 * Cloud Authentication Hook
 *
 * Authentication for the Idiomark Cloud service.
 * Requires authentication - redirects to /cloud on 401.
 * Uses session_token cookie and validates against /api/v1/auth/me.
 */

import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Authenticated user from the API
 */
export interface CloudUser {
  id: string
  email: string
  displayName?: string
  avatarUrl?: string
  oauthProvider?: string
  publicKey?: string
  createdAt?: string
}

/**
 * Profile data from the API
 */
export interface CloudProfile {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  personality: {
    voice?: { tone: string; formality: number; humor: number }
    domains?: { name: string; confidence: number }[]
    values?: { name: string; sentiment: string }[]
  }
}

/**
 * Adapter connection info
 */
export interface CloudAdapter {
  id: string
  name: string
  connected: boolean
  connectedAt?: string
}

/**
 * Auth state returned by the hook
 */
export interface CloudAuthState {
  /** The authenticated user, or null if not authenticated */
  user: CloudUser | null
  /** True while checking authentication status */
  isLoading: boolean
  /** Any error that occurred during auth check */
  error: Error | null
  /** Manually refresh auth status */
  refresh: () => Promise<void>
  /** Logout and redirect to /cloud */
  logout: () => Promise<void>
}

/**
 * API response from /api/v1/auth/me
 */
interface MeResponse {
  authenticated: boolean
  user?: CloudUser
  adapters?: CloudAdapter[]
}

/**
 * API response from /api/v1/profiles
 */
interface ProfilesResponse {
  profiles: CloudProfile[]
  activeProfile?: CloudProfile
}

/**
 * Get the API URL for the Cloud auth endpoints
 */
function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'
}

/**
 * Hook for required authentication in the Cloud section
 *
 * This hook checks for a session_token cookie and validates it against
 * the main API's /api/v1/auth/me endpoint. If the token is invalid or
 * missing (401), it redirects to /cloud for login.
 *
 * @example
 * ```tsx
 * function CloudPage() {
 *   const { user, isLoading, error } = useCloudAuth();
 *
 *   if (isLoading) {
 *     return <div>Loading...</div>;
 *   }
 *
 *   if (error) {
 *     return <div>Error: {error.message}</div>;
 *   }
 *
 *   return <div>Welcome, {user.email}!</div>;
 * }
 * ```
 */
export function useCloudAuth(): CloudAuthState {
  const router = useRouter()
  const [user, setUser] = useState<CloudUser | null>(null)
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

      if (response.status === 401) {
        // Not authenticated - redirect to /cloud
        setUser(null)
        router.push('/cloud')
        return
      }

      if (!response.ok) {
        throw new Error(`Auth check failed: ${response.status}`)
      }

      const data: MeResponse = await response.json()

      if (data.authenticated && data.user) {
        setUser(data.user)
      } else {
        setUser(null)
        router.push('/cloud')
      }
    } catch (err) {
      // On network error, still redirect to /cloud for safety
      setUser(null)
      setError(err instanceof Error ? err : new Error('Auth check failed'))
      // Don't redirect on network errors - let the page show an error
    } finally {
      setIsLoading(false)
    }
  }, [router])

  const handleLogout = useCallback(async () => {
    try {
      const apiUrl = getApiUrl()
      await fetch(`${apiUrl}/api/v1/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch {
      // Logout API call failed - continue with redirect
    } finally {
      setUser(null)
      router.push('/cloud')
    }
  }, [router])

  // Check auth on mount
  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return {
    user,
    isLoading,
    error,
    refresh: checkAuth,
    logout: handleLogout,
  }
}

/**
 * Fetch profile data from /api/v1/profiles
 */
export async function fetchProfile(): Promise<CloudProfile | null> {
  const apiUrl = getApiUrl()

  try {
    const response = await fetch(`${apiUrl}/api/v1/profiles`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (response.status === 401) {
      return null
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch profile: ${response.status}`)
    }

    const data: ProfilesResponse = await response.json()
    return data.activeProfile || (data.profiles?.length > 0 ? data.profiles[0] : null)
  } catch (error) {
    console.error('[Cloud] Failed to fetch profile:', error)
    throw error
  }
}

/**
 * Fetch user account data from /api/v1/auth/me
 */
export async function fetchAccount(): Promise<{ user: CloudUser; adapters: CloudAdapter[] } | null> {
  const apiUrl = getApiUrl()

  try {
    const response = await fetch(`${apiUrl}/api/v1/auth/me`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (response.status === 401) {
      return null
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch account: ${response.status}`)
    }

    const data: MeResponse = await response.json()

    if (data.authenticated && data.user) {
      return {
        user: data.user,
        adapters: data.adapters || getDefaultAdapters(),
      }
    }

    return null
  } catch (error) {
    console.error('[Cloud] Failed to fetch account:', error)
    throw error
  }
}

/**
 * Default adapters list when none returned from API
 */
function getDefaultAdapters(): CloudAdapter[] {
  return [
    { id: 'github', name: 'GitHub', connected: false },
    { id: 'twitter', name: 'X', connected: false },
    { id: 'discord', name: 'Discord', connected: false },
    { id: 'bluesky', name: 'Bluesky', connected: false },
  ]
}

// ============================================================================
// React Context for Cloud Auth
// ============================================================================

const CloudAuthContext = createContext<CloudAuthState | null>(null)

/**
 * Provider component for Cloud auth state
 * Wrap this around cloud pages that need shared auth state
 */
export function CloudAuthProvider({ children }: { children: React.ReactNode }) {
  const authState = useCloudAuth()

  return (
    <CloudAuthContext.Provider value={authState}>
      {children}
    </CloudAuthContext.Provider>
  )
}

/**
 * Hook to access Cloud auth context
 * Must be used within a CloudAuthProvider
 */
export function useCloudAuthContext(): CloudAuthState {
  const context = useContext(CloudAuthContext)
  if (!context) {
    throw new Error('useCloudAuthContext must be used within a CloudAuthProvider')
  }
  return context
}

export default useCloudAuth
