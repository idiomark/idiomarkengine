/**
 * Shared Authentication Module
 *
 * Provides JWT verification and user context for all PCP Protocol services.
 * Used by: Forum, Fun, Enterprise, and other microservices.
 *
 * Supports both:
 * - HS256 (symmetric) with shared secret via JWT_SECRET
 * - RS256 (asymmetric) with public key
 */

import { jwtVerify, SignJWT, importPKCS8, importSPKI, KeyLike } from 'jose'

// User context extracted from JWT
export interface AuthUser {
  userId: string
  email?: string
  oauthProvider?: string
  displayName?: string
  avatarUrl?: string
}

// JWT payload structure
export interface AuthJWTPayload {
  userId: string
  email?: string
  oauthProvider?: string
  iat: number
  exp: number
}

// Auth configuration
export interface AuthConfig {
  // For HS256 (symmetric) - shared secret
  jwtSecret?: string
  // For RS256 (asymmetric) - public key
  jwtPublicKey?: string
  jwtPublicKeyUrl?: string
  jwtIssuer?: string
  jwtAudience?: string
  cacheMaxAge?: number
}

// Cached public key
let cachedPublicKey: KeyLike | null = null
let cachedPublicKeyExpiry = 0

/**
 * Get the verification key for JWT verification
 * Supports both HS256 (secret) and RS256 (public key)
 */
async function getVerificationKey(config: AuthConfig): Promise<KeyLike | Uint8Array> {
  // HS256: If secret is provided, use it directly
  if (config.jwtSecret) {
    return new TextEncoder().encode(config.jwtSecret)
  }

  // RS256: Check cache for public key
  const now = Date.now()
  const cacheMaxAge = config.cacheMaxAge || 3600000 // 1 hour default

  if (cachedPublicKey && cachedPublicKeyExpiry > now) {
    return cachedPublicKey
  }

  // If public key is provided directly
  if (config.jwtPublicKey) {
    const key = await importSPKI(config.jwtPublicKey, 'RS256')
    cachedPublicKey = key
    cachedPublicKeyExpiry = now + cacheMaxAge
    return key
  }

  // Fetch from URL
  if (config.jwtPublicKeyUrl) {
    const response = await fetch(config.jwtPublicKeyUrl)
    if (!response.ok) {
      throw new Error('Failed to fetch JWT public key')
    }
    const keyData = await response.text()
    const key = await importSPKI(keyData, 'RS256')
    cachedPublicKey = key
    cachedPublicKeyExpiry = now + cacheMaxAge
    return key
  }

  throw new Error('No JWT secret or public key configuration provided')
}

/**
 * Determine which algorithm to use based on config
 */
function getAlgorithms(config: AuthConfig): string[] {
  if (config.jwtSecret) {
    return ['HS256']
  }
  return ['RS256']
}

/**
 * Verify a JWT token and extract user context
 */
export async function verifyToken(
  token: string,
  config: AuthConfig
): Promise<AuthUser> {
  const key = await getVerificationKey(config)
  const algorithms = getAlgorithms(config)

  const verifyOptions: any = {
    algorithms,
  }

  if (config.jwtIssuer) {
    verifyOptions.issuer = config.jwtIssuer
  }

  if (config.jwtAudience) {
    verifyOptions.audience = config.jwtAudience
  }

  const { payload } = await jwtVerify(token, key, verifyOptions)

  return {
    userId: payload.userId as string,
    email: payload.email as string | undefined,
    oauthProvider: payload.oauthProvider as string | undefined,
  }
}

/**
 * Extract Bearer token from Authorization header
 */
export function extractBearerToken(authHeader: string | null | undefined): string | null {
  if (!authHeader) return null

  const parts = authHeader.split(' ')
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return null
  }

  return parts[1]
}

/**
 * Extract token from cookie header
 * @param cookieHeader - The value of the Cookie header
 * @param cookieName - The name of the cookie to extract (default: 'session_token')
 */
export function extractCookieToken(cookieHeader: string | null | undefined, cookieName: string = 'session_token'): string | null {
  if (!cookieHeader) return null

  const cookies = cookieHeader.split(';')
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === cookieName && value) {
      return decodeURIComponent(value)
    }
  }

  return null
}

/**
 * Extract token from either Authorization header or cookie
 * Authorization header takes precedence
 * @param authHeader - The value of the Authorization header
 * @param cookieHeader - The value of the Cookie header
 * @param cookieName - The name of the cookie to check (default: 'session_token')
 */
export function extractToken(authHeader: string | null | undefined, cookieHeader: string | null | undefined, cookieName: string = 'session_token'): string | null {
  // Prefer Authorization header
  const bearerToken = extractBearerToken(authHeader)
  if (bearerToken) return bearerToken

  // Fall back to cookie
  return extractCookieToken(cookieHeader, cookieName)
}

/**
 * Create a service-to-service token
 */
export async function createServiceToken(
  payload: { service: string; purpose: string },
  privateKeyPem: string,
  options: {
    issuer: string
    audience: string
    expiresIn?: string | number
  }
): Promise<string> {
  const privateKey = await importPKCS8(privateKeyPem, 'RS256')

  const jwt = new SignJWT({
    service: payload.service,
    purpose: payload.purpose,
  })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(options.issuer)
    .setAudience(options.audience)
    .setIssuedAt()
    .setExpirationTime(options.expiresIn || '5m')

  return jwt.sign(privateKey)
}

/**
 * Clear the cached public key (useful for testing)
 */
export function clearKeyCache(): void {
  cachedPublicKey = null
  cachedPublicKeyExpiry = 0
}

// Re-export middleware creators
export { createFastifyAuthMiddleware } from './fastify'
export { createHonoAuthMiddleware } from './hono'
