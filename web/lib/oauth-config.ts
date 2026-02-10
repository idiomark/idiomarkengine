/**
 * OAuth Configuration
 *
 * Environment variables needed:
 * - TWITTER_CLIENT_ID
 * - TWITTER_CLIENT_SECRET (for PKCE verification)
 * - TWITTER_CALLBACK_URL
 * - GITHUB_CLIENT_ID
 * - GITHUB_CLIENT_SECRET
 * - GITHUB_CALLBACK_URL
 */

export const oauthConfig = {
  twitter: {
    clientId: process.env.TWITTER_CLIENT_ID || '',
    clientSecret: process.env.TWITTER_CLIENT_SECRET || '',
    callbackUrl: process.env.TWITTER_CALLBACK_URL || 'http://localhost:3000/api/oauth/twitter/callback',
    authUrl: 'https://twitter.com/i/oauth2/authorize',
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    scopes: ['tweet.read', 'users.read', 'like.read']
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    callbackUrl: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/api/oauth/github/callback',
    authUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    scopes: ['read:org', 'read:user', 'repo']
  }
}

/**
 * Generate a random state parameter for OAuth security
 */
export function generateState(): string {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15)
}

/**
 * Generate a code verifier for PKCE (Proof Key for Code Exchange)
 * Used by Twitter OAuth 2.0
 */
export function generateCodeVerifier(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return base64URLEncode(array)
}

/**
 * Generate a code challenge from the verifier for PKCE
 */
export async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(verifier)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return base64URLEncode(new Uint8Array(digest))
}

function base64URLEncode(buffer: Uint8Array): string {
  return btoa(String.fromCharCode(...buffer))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

/**
 * Build Twitter OAuth authorization URL with PKCE
 */
export function buildTwitterAuthUrl(state: string, codeChallenge: string): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: oauthConfig.twitter.clientId,
    redirect_uri: oauthConfig.twitter.callbackUrl,
    scope: oauthConfig.twitter.scopes.join(' '),
    state: state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  })

  return `${oauthConfig.twitter.authUrl}?${params.toString()}`
}

/**
 * Build GitHub OAuth authorization URL
 */
export function buildGitHubAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: oauthConfig.github.clientId,
    redirect_uri: oauthConfig.github.callbackUrl,
    scope: oauthConfig.github.scopes.join(' '),
    state: state
  })

  return `${oauthConfig.github.authUrl}?${params.toString()}`
}
