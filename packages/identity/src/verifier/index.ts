/**
 * Idiomark Identity Verification API
 *
 * Verify identity claims and compute trust scores
 */

import { verify } from '../crypto/keys.js'
import { verifyProof } from '../crypto/proofs.js'
import type {
  IdentityClaim,
  VerificationResult,
  VerificationMetadata,
  TrustScore,
  TrustBreakdown,
  TrustLevel,
  ClaimType
} from '../types.js'

// ============================================================================
// Verification Configuration
// ============================================================================

/**
 * Verification weights for trust score calculation
 */
export interface VerificationWeights {
  platformVerified: number
  identityAge: number
  claimCount: number
  proofStrength: number
  peerVerification: number
}

/**
 * Default verification weights
 */
export const DEFAULT_WEIGHTS: VerificationWeights = {
  platformVerified: 30,
  identityAge: 20,
  claimCount: 20,
  proofStrength: 20,
  peerVerification: 10
}

// ============================================================================
// Verifier Class
// ============================================================================

/**
 * Identity verifier
 *
 * Verifies claims and computes trust scores
 */
export class IdentityVerifier {
  private weights: VerificationWeights
  private platformTrustList: Set<string>

  constructor(
    weights: VerificationWeights = DEFAULT_WEIGHTS,
    platformTrustList: string[] = []
  ) {
    this.weights = weights
    this.platformTrustList = new Set(platformTrustList)
  }

  // ========================================================================
  // Claim Verification
  // ========================================================================

  /**
   * Verify a single claim
   */
  async verifyClaim(claim: IdentityClaim): Promise<VerificationResult> {
    const checks: string[] = []
    const warnings: string[] = []

    // Check 1: Not revoked
    const notRevoked = !claim.revoked
    checks.push('revocation_check')
    if (!notRevoked) {
      return {
        valid: false,
        trustLevel: 'none',
        verifiedAt: new Date(),
        verifier: 'idiomark-identity-verifier',
        error: `Claim is revoked: ${claim.revocationReason || 'no reason provided'}`
      }
    }

    // Check 2: Not expired
    const notExpired = !claim.expiresAt || claim.expiresAt > new Date()
    checks.push('expiration_check')
    if (!notExpired) {
      return {
        valid: false,
        trustLevel: 'none',
        verifiedAt: new Date(),
        verifier: 'idiomark-identity-verifier',
        error: 'Claim has expired'
      }
    }

    // Check 3: Verify proof
    const proofValid = await verifyProof(claim.proof)
    checks.push('proof_verification')
    if (!proofValid) {
      return {
        valid: false,
        trustLevel: 'none',
        verifiedAt: new Date(),
        verifier: 'idiomark-identity-verifier',
        error: 'Invalid proof'
      }
    }

    // Check 4: Verify signature
    const signatureValid = await this.verifyClaimSignature(claim)
    checks.push('signature_verification')
    if (!signatureValid) {
      warnings.push('Signature verification failed')
    }

    // Check 5: Platform verification (if applicable)
    let platformVerified = false
    if (claim.type === 'platform:ownership' || claim.type === 'platform:verified') {
      checks.push('platform_verification')
      platformVerified = await this.verifyPlatformClaim(claim)
      if (!platformVerified) {
        warnings.push('Platform verification not confirmed')
      }
    }

    // Determine trust level
    const trustLevel = this.calculateTrustLevel(
      notRevoked,
      notExpired,
      proofValid,
      signatureValid,
      platformVerified
    )

    return {
      valid: warnings.length === 0,
      trustLevel,
      verifiedAt: new Date(),
      verifier: 'idiomark-identity-verifier',
      warnings: warnings.length > 0 ? warnings : undefined,
      metadata: {
        checks,
        platformVerified,
        proofValid,
        signatureValid,
        notExpired,
        notRevoked
      }
    }
  }

  /**
   * Verify multiple claims
   */
  async verifyClaims(claims: IdentityClaim[]): Promise<VerificationResult[]> {
    return Promise.all(
      claims.map(claim => this.verifyClaim(claim))
    )
  }

  /**
   * Verify all claims for a subject (DID or Idiomark file ID)
   */
  async verifySubjectClaims(subject: string, claims: IdentityClaim[]): Promise<VerificationResult> {
    const subjectClaims = claims.filter(c => c.subject === subject)

    if (subjectClaims.length === 0) {
      return {
        valid: false,
        trustLevel: 'none',
        verifiedAt: new Date(),
        verifier: 'idiomark-identity-verifier',
        error: 'No claims found for subject'
      }
    }

    // Verify all claims
    const results = await this.verifyClaims(subjectClaims)

    // Overall validity requires all claims to be valid
    const allValid = results.every(r => r.valid)
    const hasWarnings = results.some(r => r.warnings && r.warnings.length > 0)

    // Aggregate trust level
    const trustLevel = this.aggregateTrustLevel(results.map(r => r.trustLevel))

    return {
      valid: allValid,
      trustLevel,
      verifiedAt: new Date(),
      verifier: 'idiomark-identity-verifier',
      warnings: hasWarnings ? ['Some claims have warnings'] : undefined
    }
  }

  // ========================================================================
  // Trust Score Calculation
  // ========================================================================

  /**
   * Calculate trust score for a subject based on their claims
   */
  calculateTrustScore(
    subject: string,
    claims: IdentityClaim[]
  ): TrustScore {
    const subjectClaims = claims.filter(c => c.subject === subject)

    // Platform verification score
    const platformScore = this.calculatePlatformScore(subjectClaims)

    // Identity age score
    const ageScore = this.calculateAgeScore(subjectClaims)

    // Claim count score
    const claimScore = this.calculateClaimCountScore(subjectClaims)

    // Proof strength score
    const proofScore = this.calculateProofStrengthScore(subjectClaims)

    // Peer verification score
    const peerScore = this.calculatePeerScore(subjectClaims)

    // Weighted total
    const totalScore =
      (platformScore * this.weights.platformVerified +
        ageScore * this.weights.identityAge +
        claimScore * this.weights.claimCount +
        proofScore * this.weights.proofStrength +
        peerScore * this.weights.peerVerification) / 100

    return {
      score: Math.round(totalScore),
      level: this.scoreToLevel(totalScore),
      breakdown: {
        platformScore,
        ageScore,
        claimScore,
        proofScore,
        peerScore
      },
      calculatedAt: new Date()
    }
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  /**
   * Verify claim signature
   */
  private async verifyClaimSignature(claim: IdentityClaim): Promise<boolean> {
    try {
      const claimCopy = { ...claim, signature: '' }
      const claimData = JSON.stringify(claimCopy)

      // Extract public key from proof
      const publicKey = claim.proof.verifier

      return await verify(
        claimData,
        claim.signature,
        publicKey,
        'ed25519'
      )
    } catch {
      return false
    }
  }

  /**
   * Verify platform claim (mock implementation)
   *
   * In production, this would query the platform's API
   */
  private async verifyPlatformClaim(claim: IdentityClaim): Promise<boolean> {
    // Check if platform is in trust list
    if (this.platformTrustList.size > 0) {
      const platform = (claim.data as any)?.platform
      return this.platformTrustList.has(platform)
    }

    // Default: trust platforms with ZK proofs
    return claim.proof.type === 'ownership'
  }

  /**
   * Calculate trust level from check results
   */
  private calculateTrustLevel(
    notRevoked: boolean,
    notExpired: boolean,
    proofValid: boolean,
    signatureValid: boolean,
    platformVerified: boolean
  ): TrustLevel {
    if (!notRevoked || !notExpired || !proofValid) {
      return 'none'
    }

    if (platformVerified && signatureValid) {
      return 'verified'
    }

    if (platformVerified || signatureValid) {
      return 'high'
    }

    return 'medium'
  }

  /**
   * Aggregate multiple trust levels
   */
  private aggregateTrustLevel(levels: TrustLevel[]): TrustLevel {
    if (levels.includes('verified')) return 'verified'
    if (levels.includes('high')) return 'high'
    if (levels.includes('medium')) return 'medium'
    if (levels.includes('low')) return 'low'
    return 'none'
  }

  /**
   * Calculate platform verification score (0-100)
   */
  private calculatePlatformScore(claims: IdentityClaim[]): number {
    const platformClaims = claims.filter(c =>
      c.type === 'platform:verified' ||
      c.type === 'platform:ownership'
    )

    if (platformClaims.length === 0) return 0

    // Each verified platform adds 25 points, max 100
    return Math.min(platformClaims.length * 25, 100)
  }

  /**
   * Calculate identity age score (0-100)
   */
  private calculateAgeScore(claims: IdentityClaim[]): number {
    const oldestClaim = claims.reduce((oldest, claim) =>
      claim.issuedAt < oldest.issuedAt ? claim : oldest
    )

    const ageInDays = (Date.now() - oldestClaim.issuedAt.getTime()) / (1000 * 60 * 60 * 24)

    // 100 points for 1 year old, 10 points for 1 month
    if (ageInDays >= 365) return 100
    if (ageInDays >= 30) return Math.round((ageInDays / 365) * 100)
    return 10
  }

  /**
   * Calculate claim count score (0-100)
   */
  private calculateClaimCountScore(claims: IdentityClaim[]): number {
    // More claims = higher trust, up to a point
    const count = claims.length

    if (count === 0) return 0
    if (count >= 10) return 100

    // Logarithmic scaling
    return Math.round(Math.log2(count + 1) * 30)
  }

  /**
   * Calculate proof strength score (0-100)
   */
  private calculateProofStrengthScore(claims: IdentityClaim[]): number {
    let score = 0

    for (const claim of claims) {
      switch (claim.proof.type) {
        case 'ownership':
          score += 30
          break
        case 'timestamp':
          score += 10
          break
        case 'authorship':
          score += 25
          break
        case 'membership':
          score += 20
          break
        case 'threshold':
          score += 15
          break
      }
    }

    return Math.min(score, 100)
  }

  /**
   * Calculate peer verification score (0-100)
   *
   * In production, this would check peer endorsements/verifications
   */
  private calculatePeerScore(_claims: IdentityClaim[]): number {
    // Mock: return 50 for demo
    // In production, query peer verification graph
    return 50
  }

  /**
   * Convert numeric score to trust level
   */
  private scoreToLevel(score: number): TrustLevel {
    if (score >= 90) return 'verified'
    if (score >= 70) return 'high'
    if (score >= 40) return 'medium'
    if (score >= 20) return 'low'
    return 'none'
  }
}

// ============================================================================
// Batch Verification
// ============================================================================

/**
 * Verify multiple subjects in parallel
 */
export async function verifySubjects(
  subjects: string[],
  claims: IdentityClaim[],
  verifier?: IdentityVerifier
): Promise<Map<string, VerificationResult>> {
  const v = verifier ?? new IdentityVerifier()
  const results = new Map<string, VerificationResult>()

  await Promise.all(
    subjects.map(async subject => {
      const result = await v.verifySubjectClaims(subject, claims)
      results.set(subject, result)
    })
  )

  return results
}

/**
 * Calculate trust scores for multiple subjects
 */
export function calculateTrustScores(
  subjects: string[],
  claims: IdentityClaim[],
  verifier?: IdentityVerifier
): Map<string, TrustScore> {
  const v = verifier ?? new IdentityVerifier()
  const scores = new Map<string, TrustScore>()

  for (const subject of subjects) {
    const score = v.calculateTrustScore(subject, claims)
    scores.set(subject, score)
  }

  return scores
}

// ============================================================================
// Claim Type Helpers
// ============================================================================

/**
 * Get claims of a specific type for a subject
 */
export function getClaimsByType(
  subject: string,
  type: ClaimType,
  allClaims: IdentityClaim[]
): IdentityClaim[] {
  return allClaims.filter(c => c.subject === subject && c.type === type)
}

/**
 * Get all platform ownership claims for a subject
 */
export function getPlatformClaims(
  subject: string,
  allClaims: IdentityClaim[]
): IdentityClaim[] {
  return allClaims.filter(c =>
    c.subject === subject &&
    (c.type === 'platform:ownership' || c.type === 'platform:verified')
  )
}

/**
 * Check if subject has verified platform claim
 */
export function hasVerifiedPlatform(
  subject: string,
  allClaims: IdentityClaim[]
): boolean {
  return allClaims.some(c =>
    c.subject === subject &&
    c.type === 'platform:verified' &&
    !c.revoked &&
    (!c.expiresAt || c.expiresAt > new Date())
  )
}
