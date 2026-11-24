/**
 * Idiomark Identity Types
 *
 * Zero-knowledge proof types, claim definitions, and verification interfaces
 */

import { z } from 'zod'

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Zero-knowledge proof types supported
 */
export type ZKProofType =
  | 'ownership'      // Proves you own the account
  | 'timestamp'      // Proves claim was made at specific time
  | 'authorship'     // Proves you authored content without revealing it
  | 'membership'     // Proves membership in a group
  | 'threshold'      // Proves value exceeds threshold without revealing it

/**
 * Claim types supported
 */
export type ClaimType =
  | 'platform:ownership'    // Own a platform account
  | 'platform:verified'     // Verified by platform
  | 'identity:created'      // Identity creation timestamp
  | 'idiomark:authorship'       // Authored a Idiomark file
  | 'idiomark:delegation'       // Delegated authority
  | 'credential:issued'     // Issued credential

/**
 * Trust levels for verified identities
 */
export type TrustLevel = 'none' | 'low' | 'medium' | 'high' | 'verified'

/**
 * Platform identifiers
 */
export type PlatformId =
  | 'twitter'
  | 'github'
  | 'discord'
  | 'reddit'
  | 'linkedin'
  | 'bluesky'
  | 'mastodon'
  | 'email'
  | 'phone'
  | 'webauthn'

// ============================================================================
// Zero-Knowledge Proof
// ============================================================================

/**
 * Zero-knowledge proof structure
 */
export interface ZeroKnowledgeProof {
  /** Proof type */
  type: ZKProofType

  /** Public inputs for verification */
  publicInputs: Record<string, unknown>

  /** Proof data (base64 encoded) */
  proof: string

  /** Verifier contract/function address */
  verifier: string

  /** Proof timestamp */
  timestamp: Date

  /** Proof expiration (optional) */
  expiresAt?: Date
}

/**
 * ZK proof schema
 */
export const ZKProofSchema = z.object({
  type: z.enum(['ownership', 'timestamp', 'authorship', 'membership', 'threshold']),
  publicInputs: z.record(z.unknown()),
  proof: z.string(),
  verifier: z.string(),
  timestamp: z.date(),
  expiresAt: z.date().optional()
})

// ============================================================================
// Identity Claim
// ============================================================================

/**
 * Identity claim structure
 */
export interface IdentityClaim {
  /** Claim ID (unique) */
  id: string

  /** Claim type */
  type: ClaimType

  /** Subject (Idiomark file ID or DID) */
  subject: string

  /** Issuer (platform or identity service DID) */
  issuer: string

  /** Issued timestamp */
  issuedAt: Date

  /** Expiration timestamp (optional) */
  expiresAt?: Date

  /** Claim-specific data */
  data: ClaimData

  /** Zero-knowledge proof */
  proof: ZeroKnowledgeProof

  /** Digital signature */
  signature: string

  /** Revocation status */
  revoked: boolean

  /** Revocation reason (if revoked) */
  revocationReason?: string
}

/**
 * Claim data based on type
 */
export type ClaimData =
  | PlatformOwnershipData
  | PlatformVerifiedData
  | IdentityCreatedData
  | IdiomarkAuthorshipData
  | IdiomarkDelegationData
  | CredentialIssuedData

/**
 * Platform ownership claim data
 */
export interface PlatformOwnershipData {
  /** Platform identifier */
  platform: PlatformId

  /** Platform username/handle */
  username: string

  /** Platform user ID */
  userId: string

  /** Profile URL */
  profileUrl?: string

  /** Display name */
  displayName?: string
}

/**
 * Platform verified claim data
 */
export interface PlatformVerifiedData {
  /** Platform identifier */
  platform: PlatformId

  /** Verification badge type */
  badgeType?: string

  /** Verified timestamp */
  verifiedAt: Date

  /** Verification metadata */
  metadata?: Record<string, unknown>
}

/**
 * Identity created claim data
 */
export interface IdentityCreatedData {
  /** Creation timestamp */
  createdAt: Date

  /** Identity method (how it was created) */
  method: 'webauthn' | 'email' | 'phone' | 'social'

  /** Initial metadata */
  metadata?: Record<string, unknown>
}

/**
 * Idiomark authorship claim data
 */
export interface IdiomarkAuthorshipData {
  /** Idiomark file ID */
  idiomarkFileId: string

  /** Authorship signature */
  authorshipSignature: string

  /** Content hash (without revealing content) */
  contentHash: string

  /** Creation timestamp */
  createdAt: Date
}

/**
 * Idiomark delegation claim data
 */
export interface IdiomarkDelegationData {
  /** Delegated authority (DID) */
  delegate: string

  /** Permissions granted */
  permissions: string[]

  /** Delegation scope */
  scope: 'read' | 'write' | 'admin' | 'all'

  /** Expiration */
  expiresAt: Date
}

/**
 * Credential issued claim data
 */
export interface CredentialIssuedData {
  /** Credential type */
  credentialType: string

  /** Issuer DID */
  issuer: string

  /** Credential data */
  credentialData: Record<string, unknown>

  /** Credential schema */
  schema: string
}

// ============================================================================
// Claim Schemas
// ============================================================================

export const PlatformOwnershipDataSchema = z.object({
  platform: z.enum(['twitter', 'github', 'discord', 'reddit', 'linkedin', 'bluesky', 'mastodon', 'email', 'phone', 'webauthn']),
  username: z.string(),
  userId: z.string(),
  profileUrl: z.string().url().optional(),
  displayName: z.string().optional()
})

export const PlatformVerifiedDataSchema = z.object({
  platform: z.enum(['twitter', 'github', 'discord', 'reddit', 'linkedin', 'bluesky', 'mastodon', 'email', 'phone', 'webauthn']),
  badgeType: z.string().optional(),
  verifiedAt: z.date(),
  metadata: z.record(z.unknown()).optional()
})

export const IdentityCreatedDataSchema = z.object({
  createdAt: z.date(),
  method: z.enum(['webauthn', 'email', 'phone', 'social']),
  metadata: z.record(z.unknown()).optional()
})

export const IdiomarkAuthorshipDataSchema = z.object({
  idiomarkFileId: z.string().uuid(),
  authorshipSignature: z.string(),
  contentHash: z.string(),
  createdAt: z.date()
})

export const IdiomarkDelegationDataSchema = z.object({
  delegate: z.string(),
  permissions: z.array(z.string()),
  scope: z.enum(['read', 'write', 'admin', 'all']),
  expiresAt: z.date()
})

export const CredentialIssuedDataSchema = z.object({
  credentialType: z.string(),
  issuer: z.string(),
  credentialData: z.record(z.unknown()),
  schema: z.string()
})

export const IdentityClaimSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['platform:ownership', 'platform:verified', 'identity:created', 'idiomark:authorship', 'idiomark:delegation', 'credential:issued']),
  subject: z.string(),
  issuer: z.string(),
  issuedAt: z.date(),
  expiresAt: z.date().optional(),
  data: z.union([
    PlatformOwnershipDataSchema,
    PlatformVerifiedDataSchema,
    IdentityCreatedDataSchema,
    IdiomarkAuthorshipDataSchema,
    IdiomarkDelegationDataSchema,
    CredentialIssuedDataSchema
  ]),
  proof: ZKProofSchema,
  signature: z.string(),
  revoked: z.boolean(),
  revocationReason: z.string().optional()
})

// ============================================================================
// Verification Result
// ============================================================================

/**
 * Verification result
 */
export interface VerificationResult {
  /** Verification status */
  valid: boolean

  /** Trust level */
  trustLevel: TrustLevel

  /** Verification timestamp */
  verifiedAt: Date

  /** Verifier DID */
  verifier: string

  /** Error message (if invalid) */
  error?: string

  /** Warnings (non-critical issues) */
  warnings?: string[]

  /** Claim metadata */
  metadata?: VerificationMetadata
}

/**
 * Verification metadata
 */
export interface VerificationMetadata {
  /** Checks performed */
  checks: string[]

  /** Platform verification status */
  platformVerified?: boolean

  /** Proof verification status */
  proofValid: boolean

  /** Signature verification status */
  signatureValid: boolean

  /** Claim not expired */
  notExpired: boolean

  /** Claim not revoked */
  notRevoked: boolean
}

// ============================================================================
// Trust Score
// ============================================================================

/**
 * Trust score calculation result
 */
export interface TrustScore {
  /** Numeric score (0-100) */
  score: number

  /** Trust level */
  level: TrustLevel

  /** Score breakdown */
  breakdown: TrustBreakdown

  /** Calculated at */
  calculatedAt: Date
}

/**
 * Trust score breakdown
 */
export interface TrustBreakdown {
  /** Platform verification score */
  platformScore: number

  /** Identity age score */
  ageScore: number

  /** Claim count score */
  claimScore: number

  /** Proof strength score */
  proofScore: number

  /** Peer verification score */
  peerScore: number
}

// ============================================================================
// Key Pairs
// ============================================================================

/**
 * Key pair for signing and encryption
 */
export interface KeyPair {
  /** Public key */
  publicKey: string

  /** Private key (encrypted) */
  privateKey: string

  /** Key type */
  keyType: 'ed25519' | 'secp256k1' | 'rsa'

  /** Key ID (hash of public key) */
  keyId: string

  /** Created timestamp */
  createdAt: Date
}

/**
 * DID Document structure
 */
export interface DIDDocument {
  /** DID */
  id: string

  /** Public keys */
  verificationMethod: VerificationMethod[]

  /** Authentication relationships */
  authentication: string[]

  /** Assertion method */
  assertionMethod: string[]

  /** Services */
  service?: DIDService[]
}

/**
 * Verification method
 */
export interface VerificationMethod {
  /** ID */
  id: string

  /** Key type */
  type: string

  /** Controller */
  controller: string

  /** Public key (base64) */
  publicKeyBase58: string
}

/**
 * DID service
 */
export interface DIDService {
  /** Service ID */
  id: string

  /** Service type */
  type: string

  /** Service endpoint */
  serviceEndpoint: string
}

// ============================================================================
// Merkle Tree (for claim batching)
// ============================================================================

/**
 * Merkle tree structure
 */
export interface MerkleTree {
  /** Root hash */
  root: string

  /** Tree depth */
  depth: number

  /** Leaf count */
  leafCount: number

  /** Merkle proof */
  getProof(index: number): MerkleProof

  /** Verify proof */
  verifyProof(proof: MerkleProof, leaf: string): boolean
}

/**
 * Merkle proof
 */
export interface MerkleProof {
  /** Leaf index */
  index: number

  /** Leaf hash */
  leaf: string

  /** Sibling hashes */
  siblings: string[]

  /** Root hash */
  root: string
}
