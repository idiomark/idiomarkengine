/**
 * Authentication Session Management
 *
 * Client-side session management for authenticated users.
 * Handles session storage, retrieval, and validation.
 * Supports both email/password and OAuth authentication.
 */

import { authConfig } from '../auth'

/**
 * User data from session
 */
export interface AuthUser {
  id: string
  email: string
  displayName?: string
  avatarUrl?: string
  oauthProvider?: string
}

/**
 * User session data
 */
export interface AuthSession {
  user: AuthUser
  sessionToken: string
  expiresAt: number
}

/**
 * OAuth callback data from URL fragment
 */
interface OAuthCallbackData {
  user: AuthUser
  sessionToken: string
}

/**
 * Get the current authenticated session
 * @returns The current session or null if not authenticated
 */
export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null

  try {
    const sessionData = localStorage.getItem(authConfig.session.userStorageKey)
    if (!sessionData) return null

    const session: AuthSession = JSON.parse(sessionData)

    // Check if session is expired
    if (Date.now() > session.expiresAt) {
      clearAuthSession()
      return null
    }

    return session
  } catch (error) {
    // Session parse failure - return null to force re-auth
    return null
  }
}

/**
 * Get the current session token
 * @returns The session token or null if not authenticated
 */
export function getSessionToken(): string | null {
  const session = getAuthSession()
  return session?.sessionToken || null
}

/**
 * Get the current user
 * @returns The current user or null if not authenticated
 */
export function getCurrentUser(): AuthUser | null {
  const session = getAuthSession()
  return session?.user || null
}

/**
 * Set an authenticated session
 * @param user - User data
 * @param sessionToken - Session token from API
 */
export function setAuthSession(
  user: AuthUser,
  sessionToken: string
): void {
  if (typeof window === 'undefined') return

  const session: AuthSession = {
    user,
    sessionToken,
    expiresAt: Date.now() + authConfig.session.maxAge,
  }

  localStorage.setItem(authConfig.session.userStorageKey, JSON.stringify(session))
  localStorage.setItem(authConfig.session.storageKey, sessionToken)
}

/**
 * Update the current session
 * @param updates - Partial session data to update
 */
export function updateAuthSession(updates: Partial<AuthSession>): void {
  const current = getAuthSession()
  if (!current) return

  const updated = { ...current, ...updates }
  localStorage.setItem(authConfig.session.userStorageKey, JSON.stringify(updated))
}

/**
 * Clear the current session
 */
export function clearAuthSession(): void {
  if (typeof window === 'undefined') return

  localStorage.removeItem(authConfig.session.userStorageKey)
  localStorage.removeItem(authConfig.session.storageKey)
}

/**
 * Check if user is authenticated
 * @returns True if user has a valid session
 */
export function isAuthenticated(): boolean {
  return getAuthSession() !== null
}

/**
 * Handle OAuth callback from URL fragment
 * Called after OAuth redirect to extract session data
 * @returns OAuth callback data or null if not present
 */
export function handleOAuthCallback(): OAuthCallbackData | null {
  if (typeof window === 'undefined') return null

  const hash = window.location.hash
  if (!hash) return null

  try {
    // Parse URL fragment: #session=encoded_json
    const params = new URLSearchParams(hash.substring(1))
    const sessionParam = params.get('session')

    if (!sessionParam) return null

    const data: OAuthCallbackData = JSON.parse(decodeURIComponent(sessionParam))

    // Store the session
    if (data.user && data.sessionToken) {
      setAuthSession(data.user, data.sessionToken)

      // Clean up URL by removing the fragment
      window.history.replaceState(null, '', window.location.pathname + window.location.search)

      return data
    }

    return null
  } catch (error) {
    // OAuth callback parse failure - return null to allow normal flow
    return null
  }
}

/**
 * Initiate GitHub OAuth flow
 * Redirects user through the API's OAuth endpoint for proper state management
 */
export function initiateGitHubOAuth(redirect?: string): void {
  if (typeof window === 'undefined') return

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'

  // Store redirect path for after OAuth
  if (redirect) {
    sessionStorage.setItem('oauth_redirect', redirect)
  }

  // Redirect to API's OAuth endpoint which handles state generation
  const oauthUrl = new URL(`${apiUrl}/api/v1/auth/oauth/github`)
  if (redirect) {
    oauthUrl.searchParams.set('redirect', redirect)
  }

  window.location.href = oauthUrl.toString()
}

/**
 * Check for OAuth callback on page load
 * Call this in useEffect on pages that might receive OAuth callbacks
 * @returns True if OAuth callback was handled
 */
export function checkOAuthCallback(): boolean {
  const callbackData = handleOAuthCallback()
  return callbackData !== null
}

/**
 * Get stored OAuth redirect path and clear it
 * @returns The redirect path or default '/account'
 */
export function getOAuthRedirect(): string {
  if (typeof window === 'undefined') return '/account'

  const redirect = sessionStorage.getItem('oauth_redirect') || '/account'
  sessionStorage.removeItem('oauth_redirect')
  return redirect
}

/**
 * Auth login function
 * @param email - User email
 * @param password - User password
 * @returns Promise that resolves with session data or rejects with error
 */
export async function login(email: string, password: string): Promise<AuthSession> {
  const response = await fetch(authConfig.endpoints.login, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Login failed' }))
    throw new Error(error.error || 'Login failed')
  }

  const data = await response.json()

  const session: AuthSession = {
    user: data.user,
    sessionToken: data.sessionToken,
    expiresAt: Date.now() + authConfig.session.maxAge,
  }

  // Store session
  setAuthSession(data.user, data.sessionToken)

  return session
}

/**
 * Auth signup function
 * @param email - User email
 * @param password - User password
 * @param consents - User consents
 * @returns Promise that resolves with session data or rejects with error
 */
export async function signup(
  email: string,
  password: string,
  consents: { dataProcessing: boolean; marketing?: boolean }
): Promise<AuthSession & { migratedData?: any }> {
  const response = await fetch(authConfig.endpoints.signup, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ email, password, consents }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Signup failed' }))
    throw new Error(error.error || 'Signup failed')
  }

  const data = await response.json()

  const session: AuthSession = {
    user: { id: data.userId, email },
    sessionToken: data.sessionToken,
    expiresAt: Date.now() + authConfig.session.maxAge,
  }

  // Store session
  setAuthSession(session.user, session.sessionToken)

  return {
    ...session,
    migratedData: data.migratedData,
  }
}

/**
 * Auth logout function
 * @returns Promise that resolves when logout is complete
 */
export async function logout(): Promise<void> {
  try {
    await fetch(authConfig.endpoints.logout, {
      method: 'POST',
      credentials: 'include',
    })
  } catch {
    // Logout API call failed - continue with local cleanup
  } finally {
    // Always clear local session
    clearAuthSession()
  }
}

/**
 * React hook for authentication session (client-side only)
 * Note: This is a simplified hook. For full React integration,
 * consider using a proper auth context provider.
 */
export function useAuthSession() {
  if (typeof window === 'undefined') {
    return {
      session: null,
      user: null,
      isAuthenticated: false,
      login,
      signup,
      logout,
      initiateGitHubOAuth,
      checkOAuthCallback,
      getOAuthRedirect,
    }
  }

  const session = getAuthSession()
  const user = getCurrentUser()
  const authenticated = isAuthenticated()

  return {
    session,
    user,
    isAuthenticated: authenticated,
    login,
    signup,
    logout,
    initiateGitHubOAuth,
    checkOAuthCallback,
    getOAuthRedirect,
  }
}
