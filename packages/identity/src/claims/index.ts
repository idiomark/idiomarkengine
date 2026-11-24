/**
 * Idiomark Identity Claims System
 *
 * Create, issue, and manage identity claims with ZK proofs
 */

import { v4 as uuidv4 } from 'uuid'
import { sign, verify, generateKeyPair, generateDID } from '../crypto/keys.js'
import {
  generatePlatformOwnershipProof,
  generateIdiomarkAuthorshipProof,
  generateVerifiedProof,
  verifyProof
} from '../crypto/proofs.js'
import type {
  IdentityClaim,
  ClaimType,
  ClaimData,
  PlatformOwnershipData,
  PlatformVerifiedData,
  IdentityCreatedData,
  IdiomarkAuthorshipData,
  IdiomarkDelegationData,
  CredentialIssuedData
} from '../types.js'

// ============================================================================
// Claim Manager
// ============================================================================

/**
 * Claim manager for issuing and verifying claims
 */
export class ClaimManager {
  private issuerDID: string
  private privateKey: string
  private publicKey: string

  constructor(issuerDID: string, privateKey: string, publicKey: string) {
    this.issuerDID = issuerDID
    this.privateKey = privateKey
    this.publicKey = publicKey
  }

  // ========================================================================
  // Issue Claims
  // ========================================================================

  /**
   * Issue a platform ownership claim
   */
  async issuePlatformOwnershipClaim(
    subject: string,
    data: PlatformOwnershipData
  ): Promise<IdentityClaim> {
    // Generate ZK proof of ownership
    const proof = await generatePlatformOwnershipProof(
      data,
      this.publicKey,
      this.privateKey
    )

    // Create claim
    const claim = await this.createClaim(
      'platform:ownership',
      subject,
      data,
      proof
    )

    return claim
  }

  /**
   * Issue a platform verified claim
   */
  async issuePlatformVerifiedClaim(
    subject: string,
    data: PlatformVerifiedData
  ): Promise<IdentityClaim> {
    // Generate ZK proof of verification
    const proof = await generateVerifiedProof(data, this.publicKey)

    // Create claim
    const claim = await this.createClaim(
      'platform:verified',
      subject,
      data,
      proof
    )

    return claim
  }

  /**
   * Issue identity created claim
   */
  async issueIdentityCreatedClaim(
    subject: string,
    data: IdentityCreatedData
  ): Promise<IdentityClaim> {
    // Identity created is a simple claim
    const claim = await this.createClaim(
      'identity:created',
      subject,
      data,
      {
        type: 'timestamp',
        publicInputs: { ...data },
        proof: JSON.stringify({ createdAt: data.createdAt }),
        verifier: this.issuerDID,
        timestamp: new Date()
      }
    )

    return claim
  }

  /**
   * Issue Idiomark authorship claim
   */
  async issueIdiomarkAuthorshipClaim(
    subject: string,
    data: IdiomarkAuthorshipData
  ): Promise<IdentityClaim> {
    // Generate ZK proof of authorship
    const proof = await generateIdiomarkAuthorshipProof(data, this.privateKey)

    // Create claim
    const claim = await this.createClaim(
      'idiomark:authorship',
      subject,
      data,
      proof
    )

    return claim
  }

  /**
   * Issue Idiomark delegation claim
   */
  async issueIdiomarkDelegationClaim(
    subject: string,
    data: IdiomarkDelegationData
  ): Promise<IdentityClaim> {
    // Create claim
    const claim = await this.createClaim(
      'idiomark:delegation',
      subject,
      data,
      {
        type: 'ownership',
        publicInputs: { delegate: data.delegate, scope: data.scope },
        proof: await this.signData({ ...data, subject }),
        verifier: this.issuerDID,
        timestamp: new Date(),
        expiresAt: data.expiresAt
      }
    )

    return claim
  }

  /**
   * Issue credential claim
   */
  async issueCredentialClaim(
    subject: string,
    data: CredentialIssuedData
  ): Promise<IdentityClaim> {
    // Create claim
    const claim = await this.createClaim(
      'credential:issued',
      subject,
      data,
      {
        type: 'ownership',
        publicInputs: { credentialType: data.credentialType, schema: data.schema },
        proof: await this.signData({ ...data, subject }),
        verifier: data.issuer,
        timestamp: new Date()
      }
    )

    return claim
  }

  // ========================================================================
  // Claim Operations
  // ========================================================================

  /**
   * Revoke a claim
   */
  revokeClaim(claim: IdentityClaim, reason: string): IdentityClaim {
    return {
      ...claim,
      revoked: true,
      revocationReason: reason
    }
  }

  /**
   * Check if claim is valid (not revoked, not expired)
   */
  isClaimValid(claim: IdentityClaim): boolean {
    if (claim.revoked) {
      return false
    }

    if (claim.expiresAt && claim.expiresAt < new Date()) {
      return false
    }

    return true
  }

  /**
   * Verify claim signature
   */
  async verifyClaimSignature(claim: IdentityClaim): Promise<boolean> {
    return verify(
      JSON.stringify({ ...claim, signature: '' }),
      claim.signature,
      this.publicKey,
      'ed25519'
    )
  }

  /**
   * Verify claim proof
   */
  async verifyClaimProof(claim: IdentityClaim): Promise<boolean> {
    return verifyProof(claim.proof)
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  /**
   * Create a claim with signature
   */
  private async createClaim(
    type: ClaimType,
    subject: string,
    data: ClaimData,
    proof: unknown
  ): Promise<IdentityClaim> {
    const claim: Omit<IdentityClaim, 'signature'> = {
      id: uuidv4(),
      type,
      subject,
      issuer: this.issuerDID,
      issuedAt: new Date(),
      expiresAt: undefined,
      data,
      proof: proof as IdentityClaim['proof'],
      revoked: false
    }

    // Sign the claim
    const signature = await sign(JSON.stringify(claim), this.privateKey, 'ed25519')

    return {
      ...claim,
      signature: signature.signature
    }
  }

  /**
   * Sign data for proof
   */
  private async signData(data: Record<string, unknown>): Promise<string> {
    const signature = await sign(JSON.stringify(data), this.privateKey, 'ed25519')
    return signature.signature
  }
}

// ============================================================================
// Claim Builder
// ============================================================================

/**
 * Fluent builder for creating claims
 */
export class ClaimBuilder {
  private claim: Partial<IdentityClaim>

  constructor() {
    this.claim = {
      revoked: false
    }
  }

  /**
   * Set claim type
   */
  type(type: ClaimType): ClaimBuilder {
    this.claim.type = type
    return this
  }

  /**
   * Set subject (DID or Idiomark file ID)
   */
  subject(subject: string): ClaimBuilder {
    this.claim.subject = subject
    return this
  }

  /**
   * Set issuer (DID)
   */
  issuer(issuer: string): ClaimBuilder {
    this.claim.issuer = issuer
    return this
  }

  /**
   * Set claim data
   */
  data(data: ClaimData): ClaimBuilder {
    this.claim.data = data
    return this
  }

  /**
   * Set expiration
   */
  expiresAt(date: Date): ClaimBuilder {
    this.claim.expiresAt = date
    return this
  }

  /**
   * Set proof
   */
  proof(proof: IdentityClaim['proof']): ClaimBuilder {
    this.claim.proof = proof
    return this
  }

  /**
   * Build the claim (without signature)
   */
  build(): Omit<IdentityClaim, 'id' | 'signature' | 'revoked'> {
    if (!this.claim.type || !this.claim.subject || !this.claim.issuer) {
      throw new Error('Claim must have type, subject, and issuer')
    }

    if (!this.claim.data) {
      throw new Error('Claim must have data')
    }

    if (!this.claim.proof) {
      throw new Error('Claim must have proof')
    }

    return {
      type: this.claim.type,
      subject: this.claim.subject,
      issuer: this.claim.issuer,
      issuedAt: new Date(),
      expiresAt: this.claim.expiresAt,
      data: this.claim.data!,
      proof: this.claim.proof
    }
  }
}

// ============================================================================
// Claim Store
// ============================================================================

/**
 * In-memory store for claims
 *
 * In production, this would use a database or blockchain
 */
export class ClaimStore {
  private claims: Map<string, IdentityClaim> = new Map()
  private claimsBySubject: Map<string, Set<string>> = new Map()
  private claimsByType: Map<string, Set<string>> = new Map()

  /**
   * Add a claim to the store
   */
  add(claim: IdentityClaim): void {
    this.claims.set(claim.id, claim)

    // Index by subject
    if (!this.claimsBySubject.has(claim.subject)) {
      this.claimsBySubject.set(claim.subject, new Set())
    }
    this.claimsBySubject.get(claim.subject)!.add(claim.id)

    // Index by type
    if (!this.claimsByType.has(claim.type)) {
      this.claimsByType.set(claim.type, new Set())
    }
    this.claimsByType.get(claim.type)!.add(claim.id)
  }

  /**
   * Get a claim by ID
   */
  get(id: string): IdentityClaim | undefined {
    return this.claims.get(id)
  }

  /**
   * Get all claims for a subject
   */
  getBySubject(subject: string): IdentityClaim[] {
    const ids = this.claimsBySubject.get(subject)
    if (!ids) return []
    return Array.from(ids)
      .map(id => this.claims.get(id))
      .filter((c): c is IdentityClaim => c !== undefined)
  }

  /**
   * Get all claims of a type
   */
  getByType(type: ClaimType): IdentityClaim[] {
    const ids = this.claimsByType.get(type)
    if (!ids) return []
    return Array.from(ids)
      .map(id => this.claims.get(id))
      .filter((c): c is IdentityClaim => c !== undefined)
  }

  /**
   * Get all active (non-revoked, non-expired) claims for a subject
   */
  getActiveBySubject(subject: string): IdentityClaim[] {
    return this.getBySubject(subject).filter(claim =>
      !claim.revoked &&
      (!claim.expiresAt || claim.expiresAt > new Date())
    )
  }

  /**
   * Revoke a claim
   */
  revoke(id: string, reason: string): boolean {
    const claim = this.claims.get(id)
    if (!claim) return false

    const revoked = {
      ...claim,
      revoked: true,
      revocationReason: reason
    }

    this.claims.set(id, revoked)
    return true
  }

  /**
   * Delete a claim
   */
  delete(id: string): boolean {
    const claim = this.claims.get(id)
    if (!claim) return false

    this.claims.delete(id)
    this.claimsBySubject.get(claim.subject)?.delete(id)
    this.claimsByType.get(claim.type)?.delete(id)
    return true
  }

  /**
   * List all claims
   */
  list(): IdentityClaim[] {
    return Array.from(this.claims.values())
  }

  /**
   * Clear all claims
   */
  clear(): void {
    this.claims.clear()
    this.claimsBySubject.clear()
    this.claimsByType.clear()
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a new claim manager with generated keys
 */
export async function createClaimManager(): Promise<{
  manager: ClaimManager
  did: string
  privateKey: string
  publicKey: string
}> {
  const keyPair = await generateKeyPair({ type: 'ed25519' })
  const did = generateDID(keyPair.publicKey)

  const manager = new ClaimManager(
    did,
    keyPair.privateKey,
    keyPair.publicKey
  )

  return {
    manager,
    did,
    privateKey: keyPair.privateKey,
    publicKey: keyPair.publicKey
  }
}

/**
 * Create a claim manager from existing keys
 */
export function createClaimManagerFromKeys(
  privateKey: string,
  publicKey: string
): ClaimManager {
  const did = generateDID(publicKey)
  return new ClaimManager(did, privateKey, publicKey)
}
