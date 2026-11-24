/**
 * Idiomark Machine Consumer Loop (MCL) Module
 *
 * This module provides consent token generation and validation for
 * the Machine Consumer Loop, enabling privacy-preserving interactions
 * between AI systems and Idiomark personality profiles.
 *
 * @module @idiomark/mcl
 */

export {
  generateToken,
  validateToken,
  TOKEN_TEMPLATES,
  type TokenTemplate,
  type TokenPayload,
  type TokenPermission,
  type TokenValidationResult
} from './consent-token'
