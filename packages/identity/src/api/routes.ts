/**
 * PCP Identity API Routes
 *
 * Next.js API routes for identity verification and claims management
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  createClaimManager,
  createClaimManagerFromKeys
} from '../claims/index.js'
import {
  IdentityVerifier,
  verifySubjects,
  calculateTrustScores,
  getClaimsByType,
  hasVerifiedPlatform
} from '../verifier/index.js'
import {
  generateKeyPair,
  generateDID,
  createDIDDocument
} from '../crypto/keys.js'
import {
  generateProof,
  generatePlatformOwnershipProof
} from '../crypto/proofs.js'
import type {
  IdentityClaim,
  ClaimType,
  TrustScore
} from '../types.js'

// ============================================================================
// Request Schemas
// ============================================================================

const GenerateKeyPairSchema = z.object({
  type: z.enum(['ed25519', 'secp256k1']).optional()
})

const IssueClaimSchema = z.object({
  subject: z.string().min(1),
  type: z.enum([
    'platform:ownership',
    'platform:verified',
    'identity:created',
    'pcp:authorship',
    'pcp:delegation',
    'credential:issued'
  ]),
  data: z.object({
    platform: z.enum(['twitter', 'github', 'discord', 'reddit', 'linkedin', 'bluesky', 'mastodon', 'email', 'phone', 'webauthn']).optional(),
    username: z.string().optional(),
    userId: z.string().optional(),
    profileUrl: z.string().url().optional(),
    displayName: z.string().optional(),
    badgeType: z.string().optional(),
    verifiedAt: z.coerce.date().optional(),
    metadata: z.record(z.unknown()).optional(),
    createdAt: z.coerce.date().optional(),
    method: z.enum(['webauthn', 'email', 'phone', 'social']).optional(),
    pcpFileId: z.string().uuid().optional(),
    authorshipSignature: z.string().optional(),
    contentHash: z.string().optional(),
    delegate: z.string().optional(),
    permissions: z.array(z.string()).optional(),
    scope: z.enum(['read', 'write', 'admin', 'all']).optional(),
    credentialType: z.string().optional(),
    issuer: z.string().optional(),
    credentialData: z.record(z.unknown()).optional(),
    schema: z.string().optional()
  }),
  expiresAt: z.coerce.date().optional()
})

const RevokeClaimSchema = z.object({
  claimId: z.string().uuid(),
  reason: z.string().min(1)
})

const VerifyClaimSchema = z.object({
  claimId: z.string().uuid()
})

const VerifySubjectSchema = z.object({
  subject: z.string().min(1)
})

// ============================================================================
// In-Memory Storage (for demo)
// ============================================================================

const claimStore = new Map<string, IdentityClaim>()
const keyStore = new Map<string, { privateKey: string; publicKey: string }>()

// ============================================================================
// API Routes
// ============================================================================

/**
 * Generate key pair
 * POST /api/identity/generate
 */
export async function generateKeyPairRoute(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json()
    const { type } = GenerateKeyPairSchema.parse(body)

    const keyPair = await generateKeyPair({ type })
    const did = generateDID(keyPair.publicKey)

    // Store keys (in production, encrypt and store securely)
    keyStore.set(did, {
      privateKey: keyPair.privateKey,
      publicKey: keyPair.publicKey
    })

    return NextResponse.json({
      did,
      publicKey: keyPair.publicKey,
      keyId: keyPair.keyId,
      keyType: keyPair.keyType,
      createdAt: keyPair.createdAt
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Issue a claim
 * POST /api/identity/issue
 */
export async function issueClaimRoute(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json()
    const { subject, type, data, expiresAt } = IssueClaimSchema.parse(body)

    // Get issuer keys from Authorization header
    const authHeader = req.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Unauthorized: Missing authorization header' },
        { status: 401 }
      )
    }

    // In production, verify JWT and extract DID
    const issuerDID = authHeader.replace('Bearer ', '')

    // Get keys for issuer
    const keys = keyStore.get(issuerDID)
    if (!keys) {
      return NextResponse.json(
        { error: 'Unauthorized: Invalid issuer' },
        { status: 401 }
      )
    }

    const manager = createClaimManagerFromKeys(keys.privateKey, keys.publicKey)

    let claim: IdentityClaim

    switch (type) {
      case 'platform:ownership':
        claim = await manager.issuePlatformOwnershipClaim(subject, data)
        break

      case 'platform:verified':
        claim = await manager.issuePlatformVerifiedClaim(subject, data)
        break

      case 'identity:created':
        claim = await manager.issueIdentityCreatedClaim(subject, data)
        break

      case 'pcp:authorship':
        claim = await manager.issuePCPAuthorshipClaim(subject, data)
        break

      case 'pcp:delegation':
        claim = await manager.issuePCPDelegationClaim(subject, data)
        break

      case 'credential:issued':
        claim = await manager.issueCredentialClaim(subject, data)
        break

      default:
        return NextResponse.json(
          { error: 'Unsupported claim type' },
          { status: 400 }
        )
    }

    // Apply expiration
    if (expiresAt) {
      claim = { ...claim, expiresAt }
    }

    // Store claim
    claimStore.set(claim.id, claim)

    return NextResponse.json({
      claim,
      id: claim.id,
      type: claim.type,
      subject: claim.subject,
      issuer: claim.issuer,
      issuedAt: claim.issuedAt,
      expiresAt: claim.expiresAt
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Revoke a claim
 * DELETE /api/identity/claims/:id
 */
export async function revokeClaimRoute(
  req: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const body = await req.json()
    const { reason } = RevokeClaimSchema.parse(body)
    const claimId = params.id

    const claim = claimStore.get(claimId)
    if (!claim) {
      return NextResponse.json(
        { error: 'Claim not found' },
        { status: 404 }
      )
    }

    // Check authorization
    const authHeader = req.headers.get('authorization')
    const issuerDID = authHeader?.replace('Bearer ', '')

    if (claim.issuer !== issuerDID) {
      return NextResponse.json(
        { error: 'Unauthorized: Not the claim issuer' },
        { status: 403 }
      )
    }

    // Revoke claim
    const revokedClaim = {
      ...claim,
      revoked: true,
      revocationReason: reason
    }

    claimStore.set(claimId, revokedClaim)

    return NextResponse.json({
      success: true,
      claim: revokedClaim
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Get claims for a subject
 * GET /api/identity/claims?subject=:subject
 */
export async function getClaimsRoute(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url)
  const subject = searchParams.get('subject')

  if (!subject) {
    return NextResponse.json(
      { error: 'Missing subject parameter' },
      { status: 400 }
    )
  }

  const claims = Array.from(claimStore.values()).filter(
    c => c.subject === subject
  )

  return NextResponse.json({
    subject,
    claims,
    count: claims.length
  })
}

/**
 * Verify a claim
 * POST /api/identity/verify
 */
export async function verifyClaimRoute(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json()
    const { claimId } = VerifyClaimSchema.parse(body)

    const claim = claimStore.get(claimId)
    if (!claim) {
      return NextResponse.json(
        { error: 'Claim not found' },
        { status: 404 }
      )
    }

    const verifier = new IdentityVerifier()
    const result = await verifier.verifyClaim(claim)

    return NextResponse.json({
      claimId,
      ...result
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Verify all claims for a subject
 * POST /api/identity/verify/subject
 */
export async function verifySubjectRoute(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json()
    const { subject } = VerifySubjectSchema.parse(body)

    const claims = Array.from(claimStore.values()).filter(
      c => c.subject === subject
    )

    if (claims.length === 0) {
      return NextResponse.json(
        { error: 'No claims found for subject' },
        { status: 404 }
      )
    }

    const verifier = new IdentityVerifier()
    const result = await verifier.verifySubjectClaims(subject, claims)

    return NextResponse.json({
      subject,
      claimCount: claims.length,
      ...result
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request', details: (error as Error).message },
      { status: 400 }
    )
  }
}

/**
 * Get trust score for a subject
 * GET /api/identity/trust/:subject
 */
export async function getTrustScoreRoute(
  req: NextRequest,
  { params }: { params: { subject: string } }
): Promise<NextResponse> {
  const subject = params.subject

  const claims = Array.from(claimStore.values()).filter(
    c => c.subject === subject
  )

  if (claims.length === 0) {
    return NextResponse.json(
      { error: 'No claims found for subject' },
      { status: 404 }
    )
  }

  const verifier = new IdentityVerifier()
  const score = verifier.calculateTrustScore(subject, claims)

  return NextResponse.json({
    subject,
    ...score
  })
}

/**
 * Get DID document
 * GET /api/identity/did/:did
 */
export async function getDIDDocumentRoute(
  req: NextRequest,
  { params }: { params: { did: string } }
): Promise<NextResponse> {
  const did = params.did

  const keys = keyStore.get(did)
  if (!keys) {
    return NextResponse.json(
      { error: 'DID not found' },
      { status: 404 }
    )
  }

  const didDocument = createDIDDocument({
    publicKey: keys.publicKey,
    privateKey: keys.privateKey,
    keyType: 'ed25519',
    keyId: did.replace('did:pcp:', ''),
    createdAt: new Date()
  })

  return NextResponse.json(didDocument)
}

/**
 * Resolve DID
 * GET /api/identity/resolve/:did
 */
export async function resolveDIDRoute(
  req: NextRequest,
  { params }: { params: { did: string } }
): Promise<NextResponse> {
  const did = params.did

  // In production, query blockchain or DID resolver
  const keys = keyStore.get(did)
  if (!keys) {
    return NextResponse.json(
      { error: 'DID not found' },
      { status: 404 }
    )
  }

  return NextResponse.json({
    did,
    didDocument: createDIDDocument({
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
      keyType: 'ed25519',
      keyId: did.replace('did:pcp:', ''),
      createdAt: new Date()
    })
  })
}

/**
 * Generate ZK proof
 * POST /api/identity/prove
 */
export async function generateProofRoute(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json()

    const { type, publicInputs, privateInputs, verifier, expiresAt } = body as {
      type: string
      publicInputs: Record<string, unknown>
      privateInputs: Record<string, unknown>
      verifier: string
      expiresAt?: Date
    }

    const proof = await generateProof({
      type,
      publicInputs,
      privateInputs,
      verifier,
      expiresAt
    })

    return NextResponse.json({
      proof,
      type: proof.type,
      timestamp: proof.timestamp
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Proof generation failed', details: (error as Error).message },
      { status: 500 }
    )
  }
}

/**
 * Health check
 * GET /api/identity/health
 */
export async function healthCheckRoute(): Promise<NextResponse> {
  return NextResponse.json({
    status: 'healthy',
    service: 'pcp-identity',
    timestamp: new Date(),
    stats: {
      claimsStored: claimStore.size,
      keysStored: keyStore.size
    }
  })
}

// ============================================================================
// Route Exports
// ============================================================================

export const identityRoutes = {
  generateKeyPair: generateKeyPairRoute,
  issueClaim: issueClaimRoute,
  revokeClaim: revokeClaimRoute,
  getClaims: getClaimsRoute,
  verifyClaim: verifyClaimRoute,
  verifySubject: verifySubjectRoute,
  getTrustScore: getTrustScoreRoute,
  getDIDDocument: getDIDDocumentRoute,
  resolveDID: resolveDIDRoute,
  generateProof: generateProofRoute,
  healthCheck: healthCheckRoute
}
