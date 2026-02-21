/**
 * PCP Identity Package
 *
 * Zero-knowledge proof-based identity verification system
 * Main entry point
 */

// ============================================================================
// Types
// ============================================================================

export type {
  // Core types
  ZKProofType,
  ClaimType,
  TrustLevel,
  PlatformId,

  // Zero-knowledge proof
  ZeroKnowledgeProof,

  // Identity claim
  IdentityClaim,
  ClaimData,
  PlatformOwnershipData,
  PlatformVerifiedData,
  IdentityCreatedData,
  PCPAuthorshipData,
  PCPDelegationData,
  CredentialIssuedData,

  // Verification
  VerificationResult,
  VerificationMetadata,
  TrustScore,
  TrustBreakdown,

  // Keys and DID
  KeyPair,
  DIDDocument,
  VerificationMethod,
  DIDService,

  // Merkle tree
  MerkleTree,
  MerkleProof
} from './types.js'

// ============================================================================
// Crypto
// ============================================================================

export {
  // Key generation
  generateKeyPair,
  generateKeyPairFromSeed,

  // Signing
  sign,
  signPCPFile,
  signClaim,

  // Verification
  verify,
  verifyPCPFile,
  verifyClaim,

  // DID
  generateDID,
  createDIDDocument,
  resolveDID,

  // Utilities
  hashMessage,
  generateNonce,
  deriveSharedSecret
} from './crypto/keys.js'

export type { KeyType, SigningResult, KeyGenerationOptions } from './crypto/keys.js'

export {
  // Proof generation
  generateProof,
  generatePlatformOwnershipProof,
  generatePCPAuthorshipProof,
  generateVerifiedProof,

  // Proof verification
  verifyProof,
  batchVerifyProofs,
  verifyProofChain
} from './crypto/proofs.js'

export type { ProofOptions } from './crypto/proofs.js'

// ============================================================================
// Claims
// ============================================================================

export {
  // Claim manager
  ClaimManager,

  // Claim builder
  ClaimBuilder,

  // Claim store
  ClaimStore,

  // Factory functions
  createClaimManager,
  createClaimManagerFromKeys
} from './claims/index.js'

// ============================================================================
// Verification
// ============================================================================

export {
  // Verifier
  IdentityVerifier,

  // Batch operations
  verifySubjects,
  calculateTrustScores,

  // Claim type helpers
  getClaimsByType,
  getPlatformClaims,
  hasVerifiedPlatform
} from './verifier/index.js'

export type {
  VerificationWeights,
  DEFAULT_WEIGHTS
} from './verifier/index.js'

// ============================================================================
// API Routes
// ============================================================================

export {
  identityRoutes
} from './api/routes.js'

// ============================================================================
// HSM Integration
// ============================================================================

export {
  // HSM Provider
  HSMIdentityProvider,
  getHSMProvider,
  resetHSMProvider,

  // Convenience functions
  generateHSMKey,
  signWithHSM,
  verifyWithHSM,

  // Types
  type HSMKeyPair,
  type HSMSigningResult,
  type HSMConfig
} from './crypto/hsm-keys.js'

// ============================================================================
// Package Metadata
// ============================================================================

export const PACKAGE_NAME = '@pcp/identity'
export const PACKAGE_VERSION = '1.0.0'
export const PROTOCOL_VERSION = '1.0.0'
