/**
 * Shared Authentication Module
 *
 * Provides JWT verification and user context for all PCP Protocol services.
 * Used by: Forum, Fun, Enterprise, and other microservices.
 */

import { jwtVerify, SignJWT, importPkcs8, importSPKI, KeyLike } from 'jose'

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
 * Get the public key for JWT verification
 */
async function getPublicKey(config: AuthConfig): Promise<KeyLike> {
  // Check cache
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

  throw new Error('No JWT public key configuration provided')
}

/**
 * Verify a JWT token and extract user context
 */
export async function verifyToken(
  token: string,
  config: AuthConfig
): Promise<AuthUser> {
  const publicKey = await getPublicKey(config)

  const verifyOptions: any = {
    algorithms: ['RS256'],
  }

  if (config.jwtIssuer) {
    verifyOptions.issuer = config.jwtIssuer
  }

  if (config.jwtAudience) {
    verifyOptions.audience = config.jwtAudience
  }

  const { payload } = await jwtVerify(token, publicKey, verifyOptions)

  const authPayload = payload as AuthJWTPayload

  return {
    userId: authPayload.userId,
    email: authPayload.email,
    oauthProvider: authPayload.oauthProvider,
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
  const privateKey = await importPkcs8(privateKeyPem, 'RS256')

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
