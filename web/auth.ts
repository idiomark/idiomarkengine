/**
 * Authentication Configuration
 *
 * Client-side authentication configuration for the PCP web application.
 * Works with the self-hosted Fastify JWT-based authentication API.
 */

export const authConfig = {
  // API endpoints
  endpoints: {
    login: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/login`,
    signup: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/signup`,
    logout: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/logout`,
    verify: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/auth/verify`,
  },

  // Session configuration
  session: {
    // Session duration in milliseconds (7 days)
    maxAge: 7 * 24 * 60 * 60 * 1000,
    // Key for storing session token in localStorage
    storageKey: 'pcp_session_token',
    // Key for storing user data in localStorage
    userStorageKey: 'pcp_user',
  },

  // Cookie names (must match backend)
  cookies: {
    session: 'session_token',
    guest: 'guest_session_id',
  },
}

/**
 * Authentication provider configuration
 * This can be extended with OAuth providers in the future
 */
export const authProviders = {
  credentials: {
    id: 'credentials',
    name: 'Email and Password',
    type: 'credentials' as const,
  },
  // Future OAuth providers can be added here
  // github: { id: 'github', name: 'GitHub', type: 'oauth' as const },
  // google: { id: 'google', name: 'Google', type: 'oauth' as const },
}

export default authConfig
