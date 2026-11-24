/**
 * Idiomark Consent Token Module
 *
 * Implements consent token generation and validation for the Machine Consumer Loop (MCL).
 * Consent tokens are JWT-like tokens with ES256 signatures that grant time-limited
 * access to specific Idiomark sections.
 *
 * @module consent-token
 */

import { SignJWT, jwtVerify, KeyLike, JWK } from 'jose'

/**
 * Token permission structure embedded in the consent token
 */
export interface TokenPermission {
  /** List of reader types allowed to use this token */
  allowed_readers: string[]
  /** Idiomark sections this token grants access to */
  sections_allowed: number[]
  /** Purpose of the token (e.g., 'restaurant_service', 'emergency_medical') */
  purpose: string
  /** Time in seconds after which the token expires */
  expire_after_seconds: number
}

/**
 * Full token payload structure
 */
export interface TokenPayload {
  /** Idiomark identifier this token is associated with */
  idiomark_id: string
  /** Hash of the Idiomark data for integrity verification */
  idiomark_hash: string
  /** Permissions granted by this token */
  permissions: TokenPermission
  /** Optional user preferences */
  preferences?: {
    /** Preferred communication style */
    communication_style?: string
    /** Marketing categories the user is interested in */
    marketing_categories?: string[]
    /** Categories to exclude from recommendations */
    excluded_categories?: string[]
    /** User's price sensitivity level */
    price_sensitivity?: string
    /** Preferred formality level */
    formality_level?: string
  }
  /** Unix timestamp when token was issued */
  issued_at: string
  /** Unix timestamp when token expires */
  expires_at: string
}

/**
 * Template for generating consent tokens
 */
export interface TokenTemplate {
  /** Human-readable name for the token template */
  name: string
  /** Idiomark sections this template grants access to */
  sections: number[]
  /** Purpose identifier for this token */
  purpose: string
  /** Time in seconds until token expires (-1 for never) */
  expiresAfterSeconds: number
  /** Whether this token can be refreshed */
  refreshable?: boolean
}

/**
 * Result of token validation
 */
export interface TokenValidationResult {
  /** Whether the token is valid */
  valid: boolean
  /** Decoded payload if token is valid */
  payload?: TokenPayload
  /** Error message if token is invalid */
  error?: string
}

/**
 * Generates a consent token from a template.
 *
 * @param template - The token template to use
 * @param idiomarkId - The Idiomark identifier this token is associated with
 * @param privateKey - The ES256 private key to sign with (KeyLike or JWK)
 * @returns Promise resolving to the signed JWT token string
 *
 * @example
 * ```typescript
 * import { generateKeyPair } from 'jose'
 * import { generateToken, TOKEN_TEMPLATES } from '@idiomark/mcl'
 *
 * const { privateKey } = await generateKeyPair('ES256')
 * const token = await generateToken(
 *   TOKEN_TEMPLATES.DINING_OUT,
 *   'user-12345',
 *   privateKey
 * )
 * ```
 */
export async function generateToken(
  template: TokenTemplate,
  idiomarkId: string,
  privateKey: KeyLike | JWK | Uint8Array
): Promise<string> {
  const now = Math.floor(Date.now() / 1000)

  // Handle "never expires" case (-1 means no expiration)
  const expiresAt = template.expiresAfterSeconds === -1
    ? now + (100 * 365 * 24 * 60 * 60) // 100 years in the future (practically never)
    : now + template.expiresAfterSeconds

  const payload: TokenPayload = {
    idiomark_id: idiomarkId,
    idiomark_hash: '', // Would compute from actual Idiomark data in production
    permissions: {
      allowed_readers: [], // Would map from sections/purpose in production
      sections_allowed: template.sections,
      purpose: template.purpose,
      expire_after_seconds: template.expiresAfterSeconds
    },
    issued_at: now.toString(),
    expires_at: expiresAt.toString()
  }

  // Create and sign the JWT with ES256
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({
      alg: 'ES256',
      typ: 'Idiomark-Consent',
      version: '1.0'
    })
    .setIssuedAt(now)
    .setExpirationTime(expiresAt)
    .sign(privateKey)

  return token
}

/**
 * Validates a consent token.
 *
 * @param token - The JWT token string to validate
 * @param expectedIdiomarkId - The expected Idiomark identifier
 * @param publicKey - The ES256 public key to verify with (KeyLike or JWK)
 * @returns Promise resolving to validation result
 *
 * @example
 * ```typescript
 * import { validateToken } from '@idiomark/mcl'
 *
 * const result = await validateToken(token, 'user-12345', publicKey)
 * if (result.valid) {
 *   console.log('Token payload:', result.payload)
 * } else {
 *   console.log('Validation failed:', result.error)
 * }
 * ```
 */
export async function validateToken(
  token: string,
  expectedIdiomarkId: string,
  publicKey: KeyLike | JWK | Uint8Array
): Promise<TokenValidationResult> {
  try {
    // Verify the JWT signature and decode the payload
    const { payload } = await jwtVerify(token, publicKey)

    // Type assertion for our custom payload structure
    const tokenPayload = payload as unknown as TokenPayload

    // Verify Idiomark ID matches
    if (tokenPayload.idiomark_id !== expectedIdiomarkId) {
      return {
        valid: false,
        error: `Idiomark ID mismatch: expected ${expectedIdiomarkId}, got ${tokenPayload.idiomark_id}`
      }
    }

    // Note: jwtVerify already checks expiration, but we double-check
    // in case the token was created with special expiration handling
    const now = Math.floor(Date.now() / 1000)
    const expiresAt = parseInt(tokenPayload.expires_at)
    if (expiresAt < now) {
      return {
        valid: false,
        error: 'Token expired'
      }
    }

    return {
      valid: true,
      payload: tokenPayload
    }
  } catch (error) {
    // Handle various JWT verification errors
    const errorMessage = error instanceof Error ? error.message : String(error)

    if (errorMessage.includes('exp') || errorMessage.includes('expired')) {
      return {
        valid: false,
        error: 'Token expired'
      }
    }

    if (errorMessage.includes('signature')) {
      return {
        valid: false,
        error: 'Invalid signature'
      }
    }

    return {
      valid: false,
      error: errorMessage
    }
  }
}

/**
 * Predefined token templates for common use cases.
 *
 * These templates provide sensible defaults for different scenarios:
 * - DINING_OUT: Short-lived (4 hours) for restaurant interactions
 * - SHOPPING: Long-lived (30 days) for retail recommendations, refreshable
 * - MEDICAL_EMERGENCY: Never expires, for emergency medical access
 */
export const TOKEN_TEMPLATES: Record<string, TokenTemplate> = {
  /**
   * Dining Out template - for restaurant service interactions
   * Grants access to: Personality (1), Commerce (7), MCL-Preferences (13)
   * Expires: 4 hours
   */
  DINING_OUT: {
    name: 'Dining Out',
    sections: [1, 7, 13],
    purpose: 'restaurant_service',
    expiresAfterSeconds: 14400, // 4 hours
    refreshable: false
  },

  /**
   * Shopping template - for retail recommendations
   * Grants access to: Personality (1), Commerce (7)
   * Expires: 30 days
   */
  SHOPPING: {
    name: 'Shopping',
    sections: [1, 7],
    purpose: 'retail_recommendations',
    expiresAfterSeconds: 2592000, // 30 days
    refreshable: true
  },

  /**
   * Medical Emergency template - for emergency responders
   * Grants access to: Personality (1), Biometrics (10), Emergency-Data (14)
   * Expires: Never (-1)
   */
  MEDICAL_EMERGENCY: {
    name: 'Medical Emergency',
    sections: [1, 10, 14],
    purpose: 'emergency_medical',
    expiresAfterSeconds: -1, // Never expires
    refreshable: false
  }
}
