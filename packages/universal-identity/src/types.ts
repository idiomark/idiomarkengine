/**
 * Idiomark - Universal Identity Types
 *
 * Extended schema for digital identity claims, cryptographic verification,
 * access control, token economics, and privacy settings.
 *
 * @version 0.1.0
 */

// ===== CORE Idiomark TYPES =====

import type { IdiomarkFile, Personality } from '@idiomark/core'

// ===== EXTENDED SCHEMA =====

/**
 * Identity claim - verifiable statement about user's identity across platforms
 */
export interface IdentityClaim {
  // Claim identifier
  id: string

  // Type of identity
  type: 'gaming' | 'social' | 'professional' | 'creative'

  // Platform this claim relates to
  platform: string

  // Platform-specific identifier
  identifier: string

  // Display name (optional)
  display_name?: string

  // Has this been cryptographically verified?
  verified?: boolean

  // Proof of this claim (can be ZK-proof, signature, etc.)
  proof?: IdentityProof

  // When was this claim created/verified
  created_at?: string

  // Confidence score in this claim (0-100)
  confidence?: number
}

/**
 * Cryptographic proof of identity claim
 */
export interface IdentityProof {
  // Type of proof
  type: 'zk_snark' | 'platform_signature' | 'merkle_proof' | 'optimistic'

  // Actual proof value (base64 encoded)
  value: string

  // Who created this proof (platform ID, verifier, etc.)
  created_by?: string

  // When does this proof expire?
  expires_at?: string
}

/**
 * Verification metadata for identity claims
 */
export interface VerificationMetadata {
  // Has platform verified this claim?
  verified: boolean

  // Verification method used
  method: 'oauth' | 'api_key' | 'manual_upload' | 'statistical_analysis' | 'cross_reference'

  // Timestamp of verification
  verified_at?: string

  // Who performed verification
  verified_by?: string

  // Service that performed verification
  verifier?: string

  // Confidence in verification (0-100)
  confidence?: number
}

/**
 * Access control and privacy settings for Idiomark profiles
 */
export interface AccessControl {
  // Is this profile publicly visible?
  is_public: boolean

  // List of user IDs who can access this profile
  shared_with?: string[]

  // Owner of this profile (for enterprise/team accounts)
  owner?: string

  // Team ID (for enterprise team management)
  team_id?: string

  // Granular disclosure controls by category
  selective_disclosure?: {
    // Show gaming achievements to everyone?
    gaming_achievements: boolean

    // Show gaming friends list?
    gaming_friends: boolean

    // Show social posts/followers?
    social_posts: boolean

    // Show social follower count?
    social_followers: boolean

    // Show professional history?
    professional_history: boolean

    // Show creative portfolio?
    creative_portfolio: boolean
  }

  // Session timeout for temporary access grants
  temporary_access?: {
    type: 'time_bound' | 'use_limited'
    duration: number
    reason?: string
    expires_at?: string
  }
}

/**
 * Token economics and staking configuration
 */
export interface TokenEconomics {
  // Idiomark Identity Token contract address
  token_contract?: string

  // Does user staked tokens?
  staking_enabled?: boolean

  // Staked amount for voting/weight
  staked_amount?: number

  // Current staking rewards APY
  staking_apy?: number

  // Last staking action timestamp
  last_stake_at?: string
}

/**
 * Privacy settings for granular data control
 */
export interface PrivacySettings {
  // Default visibility for each data category
  default_visibility: {
    gaming_achievements: 'public' | 'friends_only' | 'private'
    gaming_friends: 'public' | 'private'
    social_posts: 'public' | 'followers_only' | 'private'
    social_followers: 'public' | 'private'
    professional_history: 'public' | 'private'
    creative_portfolio: 'public' | 'private'
  }

  // Verified vs unverified claims display settings
  show_verified_badge: boolean

  // Warning threshold for unverified claims
  unverified_warning_threshold: number

  // Data categories to exclude from sharing
  share_analytics_exclude: boolean

  // Platform-specific privacy settings
  platform_privacy?: Record<string, {
    [platform: string]: {
      show_playtime: boolean
      show_purchase_history: boolean
      show_exact_hours: boolean
    }
  }
}

/**
 * Session token for API access
 */
export interface SessionToken {
  // JWT session token
  token: string

  // Refresh token
  refresh_token?: string

  // Token expiration
  expires_at: string

  // Token scope/permissions
  scope: string[]

  // Device this token is bound to
  device_binding?: string

  // Maximum usage count
  max_uses?: number

  // Issue timestamp
  issued_at: string
}

// ===== EXTENDED Idiomark FILE =====

/**
 * Extended Idiomark file with identity layer
 */
export interface ExtendedIdiomarkFile extends IdiomarkFile {
  // Existing Idiomark fields
  idiomark: string
  id: string
  created: string
  updated: string
  metadata: IdiomarkFile['metadata']
  personality: IdiomarkFile['personality']

  // ===== NEW: IDENTITY LAYER =====

  // Identity claims across all platforms
  identity_claims: IdentityClaim[]

  // Cryptographic verification proofs
  verification?: {
    // Self-verification status
    self_verified: boolean

    // Platform verifications by platform
    platform_verified: Record<string, {
      [platform: string]: {
        verified: boolean
        verified_at: string
        verification_method: VerificationMetadata['method']
        verified_by?: string
        verifier?: string
        confidence?: number
      }
    }
  }

  // Access control settings
  access_control?: AccessControl

  // Privacy settings
  privacy?: PrivacySettings

  // Token economics configuration
  token_economics?: TokenEconomics

  // Session tokens for API access
  sessions?: SessionToken[]
}

// ===== CLAIM CATEGORIES =====

/**
 * Gaming identity claim types
 */
export type GamingClaimType =
  | 'steam_id'
  | 'xbox_gamertag'
  | 'playstation_trophies'
  | 'nintendo_switch_code'
  | 'epic_account'
  | 'fortnite_stats'
  | 'vrchat_username'
  | 'roblox_username'

/**
 * Social identity claim types
 */
export type SocialClaimType =
  | 'twitter_handle'
  | 'reddit_username'
  | 'discord_id'
  | 'mastodon_handle'
  | 'bluesky_handle'
  | 'linkedin_profile'

/**
 * Professional identity claim types
 */
export type ProfessionalClaimType =
  | 'github_profile'
  | 'gitlab_username'
  | 'behance_portfolio'
  | 'dribbble_portfolio'

/**
 * Creative identity claim types
 */
export type CreativeClaimType =
  | 'artstation_portfolio'
  | 'dribbble_shots'
  | 'medium_blog'

// ===== VERIFICATION HELPERS =====

/**
 * Validate identity claims
 */
export interface ClaimValidator {
  /**
   * Validate a single identity claim
   */
  validateClaim(claim: IdentityClaim): Promise<{
    valid: boolean
    confidence: number
    issues: string[]
  }>

  /**
   * Validate multiple claims (batch validation)
   */
  validateClaims(claims: IdentityClaim[]): Promise<{
    valid: IdentityClaim[]
    invalid: IdentityClaim[]
    confidence: number
  }>

  /**
   * Verify a claim with platform API
   */
  verifyClaim(platform: string, identifier: string): Promise<VerificationMetadata>
}

/**
 * ZK-SNARK proof system for privacy-preserving verification
 */
export interface ZKProofSystem {
  /**
   * Generate zero-knowledge proof for identity claim
   */
  generateProof(claim: IdentityClaim): Promise<IdentityProof>

  /**
   * Verify a zero-knowledge proof
   */
  verifyProof(proof: IdentityProof): Promise<boolean>

  /**
   * Get proving circuit for specific claim type
   */
  getProvingCircuit(claimType: string): string
}

// ===== CLAIM STORAGE =====

/**
 * Storage interface for identity claims
 */
export interface ClaimStorage {
  /**
   * Store identity claim
   */
  storeClaim(claim: IdentityClaim): Promise<void>

  /**
   * Retrieve identity claims for user
   */
  getClaims(userId: string): Promise<IdentityClaim[]>

  /**
   * Retrieve identity claims for specific platform
   */
  getClaimsByPlatform(userId: string, platform: string): Promise<IdentityClaim[]>

  /**
   * Revoke an identity claim
   */
  revokeClaim(claimId: string): Promise<void>

  /**
   * Search identity claims
   */
  searchClaims(filter: ClaimFilter): Promise<IdentityClaim[]>
}

/**
 * Filter for searching identity claims
 */
export interface ClaimFilter {
  types?: GamingClaimType[] | SocialClaimType[] | ProfessionalClaimType[] | CreativeClaimType[]
  platforms?: string[]
  verified?: boolean
  minConfidence?: number
  maxConfidence?: number
  dateFrom?: string
  dateTo?: string
}

// ===== EXPORTS =====

export {
  // Types
  ExtendedIdiomarkFile,

  // Identity layer
  IdentityClaim,
  IdentityProof,
  VerificationMetadata,
  AccessControl,
  PrivacySettings,
  TokenEconomics,
  SessionToken,

  // Validators
  ClaimValidator,
  ZKProofSystem,
  ClaimStorage,

  // Helpers
  ClaimFilter
}

// ===== RE-EXPORT CORE TYPES FOR COMPATIBILITY =====

export type {
  IdiomarkFile,
  Personality
} from '@idiomark/core'