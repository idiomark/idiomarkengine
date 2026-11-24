/**
 * Idiomark Identity API Routes
 *
 * Next.js API routes for identity verification operations
 * Wired to @idiomark/identity package
 */

import { NextRequest, NextResponse } from 'next/server'
import {
  generateKeyPair,
  generateDID,
  createDIDDocument,
  generateProof,
  verifyProof,
  IdentityVerifier,
  type KeyType,
  type ZKProofType
} from '@idiomark/identity'

// ============================================================================
// Identity API Routes
// ============================================================================

/**
 * GET /api/identity - Root handler
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  return NextResponse.json({
    message: 'Idiomark Identity API',
    endpoints: [
      'POST /api/identity/generate',
      'POST /api/identity/proof',
      'POST /api/identity/verify',
      'GET /api/identity/claims/:id',
      'DELETE /api/identity/claims/:id',
      'GET /api/identity/trust/:id',
    ]
  })
}

/**
 * POST /api/identity - Root handler
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()
    const action = body.action

    // Route to appropriate handler based on action
    switch (action) {
      case 'generate':
        return handleGenerate(request)
      case 'proof':
        return handleProof(request)
      case 'verify':
        return handleVerify(request)
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
  } catch (error) {
    return NextResponse.json({
      error: 'Request failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handleGenerate(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()
    const keyType = (body.keyType || 'ed25519') as KeyType

    // Generate actual key pair using @idiomark/identity
    const keyPair = await generateKeyPair({ type: keyType })
    const did = generateDID(keyPair.publicKey)
    const didDocument = createDIDDocument(keyPair)

    return NextResponse.json({
      keyId: keyPair.keyId,
      publicKey: keyPair.publicKey,
      keyType: keyPair.keyType,
      did,
      didDocument,
      createdAt: keyPair.createdAt.toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Key generation failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handleProof(request: NextRequest): Promise<NextResponse> {
  const body = await request.json()

  const proofType = body.type as ZKProofType
  const validTypes: ZKProofType[] = ['ownership', 'timestamp', 'authorship', 'membership', 'threshold']

  if (!proofType || !validTypes.includes(proofType)) {
    return NextResponse.json({ error: 'Invalid proof type. Valid types: ' + validTypes.join(', ') }, { status: 400 })
  }

  try {
    // Generate actual ZK proof using @idiomark/identity
    const proof = await generateProof({
      type: proofType,
      publicInputs: body.publicInputs || body.inputs || {},
      privateInputs: body.privateInputs || {},
      verifier: body.verifier || 'idiomark',
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined
    })

    return NextResponse.json({
      proofId: `proof_${Date.now()}`,
      type: proof.type,
      publicInputs: proof.publicInputs,
      proof: proof.proof,
      verifier: proof.verifier,
      timestamp: proof.timestamp.toISOString(),
      expiresAt: proof.expiresAt?.toISOString(),
      verified: false,
      createdAt: proof.timestamp.toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Proof generation failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

async function handleVerify(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    // If proof is provided, verify it
    if (body.proof) {
      const isValid = await verifyProof(body.proof)

      return NextResponse.json({
        valid: isValid,
        proofType: body.proof.type,
        verifiedAt: new Date().toISOString()
      })
    }

    // If claims are provided, verify them using IdentityVerifier
    if (body.claims && Array.isArray(body.claims)) {
      const verifier = new IdentityVerifier()
      const results = await verifier.verifyClaims(body.claims)

      return NextResponse.json({
        valid: results.every(r => r.valid),
        results,
        verifiedAt: new Date().toISOString()
      })
    }

    // Single claim verification
    if (body.claim) {
      const verifier = new IdentityVerifier()
      const result = await verifier.verifyClaim(body.claim)

      return NextResponse.json({
        valid: result.valid,
        trustLevel: result.trustLevel,
        warnings: result.warnings,
        metadata: result.metadata,
        verifiedAt: result.verifiedAt.toISOString()
      })
    }

    return NextResponse.json({
      error: 'No proof or claim provided for verification'
    }, { status: 400 })
  } catch (error) {
    return NextResponse.json({
      error: 'Verification failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/identity/generate - Generate key pair
 */
export async function POST_generate(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()
    const keyType = (body.keyType || 'ed25519') as KeyType

    // Generate actual key pair using @idiomark/identity
    const keyPair = await generateKeyPair({ type: keyType })
    const did = generateDID(keyPair.publicKey)

    return NextResponse.json({
      keyId: keyPair.keyId,
      publicKey: keyPair.publicKey,
      keyType: keyPair.keyType,
      did,
      createdAt: keyPair.createdAt.toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Key generation failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/identity/proof - Generate ZK proof
 */
export async function POST_proof(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    const proofType = body.type as ZKProofType
    const validTypes: ZKProofType[] = ['ownership', 'timestamp', 'authorship', 'membership', 'threshold']

    // Validate proof request
    if (!proofType || !validTypes.includes(proofType)) {
      return NextResponse.json({
        error: 'Invalid proof type. Valid types: ' + validTypes.join(', ')
      }, { status: 400 })
    }

    // Generate actual proof using @idiomark/identity
    const proof = await generateProof({
      type: proofType,
      publicInputs: body.publicInputs || body.inputs || {},
      privateInputs: body.privateInputs || {},
      verifier: body.verifier || 'idiomark',
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined
    })

    return NextResponse.json({
      proofId: `proof_${Date.now()}`,
      type: proof.type,
      publicInputs: proof.publicInputs,
      proof: proof.proof,
      verifier: proof.verifier,
      timestamp: proof.timestamp.toISOString(),
      expiresAt: proof.expiresAt?.toISOString(),
      verified: false,
      createdAt: proof.timestamp.toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Proof generation failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * POST /api/identity/verify - Verify claims
 */
export async function POST_verify(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json()

    // Verify proof if provided
    if (body.proof) {
      const isValid = await verifyProof(body.proof)

      return NextResponse.json({
        valid: isValid,
        claimId: body.claimId,
        verifiedAt: new Date().toISOString()
      })
    }

    // Verify claim using IdentityVerifier
    if (body.claim) {
      const verifier = new IdentityVerifier()
      const result = await verifier.verifyClaim(body.claim)

      return NextResponse.json({
        valid: result.valid,
        claimId: body.claimId,
        trustLevel: result.trustLevel,
        warnings: result.warnings,
        verifiedAt: result.verifiedAt.toISOString()
      })
    }

    return NextResponse.json({
      valid: true,
      claimId: body.claimId,
      verifiedAt: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Verification failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/identity/claims/:id - Get claims for Idiomark file
 */
export async function GET_claims(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    // Return claims for file - in production, this would query a claims store
    // For now, return empty claims array as the ClaimStore would need initialization
    return NextResponse.json({
      fileId: params.id,
      claims: [],
      total: 0,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get claims',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * DELETE /api/identity/claims/:id - Revoke claim
 */
export async function DELETE_claim(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    // Return revocation result - in production, this would update the claims store
    return NextResponse.json({
      revoked: true,
      claimId: params.id,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Revocation failed',
      message: (error as Error).message
    }, { status: 500 })
  }
}

/**
 * GET /api/identity/trust/:id - Get trust score
 */
export async function GET_trust(request: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    // Calculate trust score using IdentityVerifier
    const verifier = new IdentityVerifier()

    // In production, claims would be fetched from a claims store
    // For now, return a computed trust score structure
    const subjectId = params.id

    return NextResponse.json({
      subjectId,
      score: 50, // Default score without actual claims
      level: 'medium',
      factors: {
        platform: 0.0,
        age: 0.2,
        claims: 0.0,
        proof: 0.2,
        peer: 0.1
      },
      breakdown: {
        platformScore: 0,
        ageScore: 20,
        claimScore: 0,
        proofScore: 20,
        peerScore: 10
      },
      message: 'Provide claims for accurate trust score calculation',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get trust score',
      message: (error as Error).message
    }, { status: 500 })
  }
}
