/**
 * Authentication Configuration
 *
 * Client-side authentication configuration for the Idiomark web application.
 * Works with the self-hosted Fastify JWT-based authentication API.
 */

export const authConfig = {
  // API endpoints
  endpoints: {
    login: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/login`,
    signup: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/signup`,
    logout: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/logout`,
    verify: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/verify`,
    oauth: {
      github: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/oauth/github`,
      githubCallback: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/oauth/github/callback`,
    },
  },

  // Session configuration
  session: {
    // Session duration in milliseconds (7 days)
    maxAge: 7 * 24 * 60 * 60 * 1000,
    // Key for storing session token in localStorage
    storageKey: 'idiomark_session_token',
    // Key for storing user data in localStorage
    userStorageKey: 'idiomark_user',
  },

  // Cookie names (must match backend)
  cookies: {
    session: 'session_token',
    guest: 'guest_session_id',
  },

  // OAuth configuration
  oauth: {
    github: {
      clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID || '',
      enabled: !!process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
    },
  },
}

/**
 * Authentication provider configuration
 */
export const authProviders = {
  credentials: {
    id: 'credentials',
    name: 'Email and Password',
    type: 'credentials' as const,
  },
  github: {
    id: 'github',
    name: 'GitHub',
    type: 'oauth' as const,
    enabled: authConfig.oauth.github.enabled,
  },
}

export default authConfig
