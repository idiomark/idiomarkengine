/**
 * PCP Protocol - ZK Proof Engine Types
 *
 * Type definitions for zero-knowledge proof system
 *
 * @version 0.1.0
 */

import type { IdentityClaim } from '@idiomark/universal-identity'

// ===== ZK PROOF TYPES =====

/**
 * Zero-knowledge proof (ZK-SNARK) structure
 */
export interface ZKProof {
  // Proof identifier
  proofId: string

  // Type of ZK circuit used
  circuitType: 'groth16' | 'circom' | 'snarkjs' | 'arkworks'

  // The actual proof (base64 encoded)
  proofValue: string

  // Proof metadata
  createdAt: string
  expiresAt?: string

  // Verification status
  verified?: boolean
  confidence: number  // 0.0 - 1.0
}

/**
 * Verification request for a claim
 */
export interface ProofRequest {
  // Identity claim to verify
  claim: IdentityClaim

  // Verification parameters
  publicInputs?: string[]  // Public data used in proof (for transparency)
  entropy?: number  // Random entropy added for proof variation

  // Request metadata
  requestedAt: string
  requestId: string
}

/**
 * Verification result
 */
export interface ProofResult {
  // Generated proof
  proof: ZKProof

  // Verification metadata
  verified: boolean
  confidence: number
  method: 'zk_snark'
  gasUsed: number
  timestamp: string
}

/**
 * ZK Proof Generator interface
 */
export interface ZKProofGenerator {
  /**
   * Generate zero-knowledge proof for identity claim
   */
  generateProof(request: ProofRequest): Promise<ProofResult>

  /**
   * Verify a ZK proof structure
   */
  verifyProof(proof: ZKProof): Promise<boolean>

  /**
   * Get proving circuit parameters for claim type
   */
  getProvingCircuit(claimType: string): ProvingCircuit
}

/**
 * Proving circuit configuration
 */
export interface ProvingCircuit {
  // Circuit type identifier
  circuitType: string

  // Groth16 circuit address (deployed)
  circuitAddress: string

  // Verification key hash (for proof verification)
  verificationKeyHash: string

  // Circuit parameters
  params?: Record<string, unknown>
}

// ===== STORAGE INTERFACES =====

/**
 * Store and retrieve ZK proofs
 */
export interface ProofStorage {
  /**
   * Store generated proof with metadata
   */
  storeProof(proof: ZKProof): Promise<string>

  /**
   * Retrieve proof by ID
   */
  getProof(proofId: string): Promise<ZKProof>

  /**
   * Retrieve proofs for a claim
   */
  getProofsByClaim(claimId: string): Promise<ZKProof[]>

  /**
   * Revoke a proof (if compromised)
   */
  revokeProof(proofId: string): Promise<void>
}

// ===== VERIFICATION SERVICE =====

/**
 * Top-level service for identity verification operations
 */
export interface VerificationService {
  /**
   * Generate ZK proof for identity claim
   */
  generateProof(request: ProofRequest): Promise<ProofResult>

  /**
   * Verify existing proof structure
   */
  verifyProof(proof: ZKProof): Promise<boolean>

  /**
   * Get verification service status
   */
  getServiceStatus(): Promise<{ available: boolean; message: string }>

  /**
   * Prove a claim with platform API attestation
   */
  attestClaim(claimId: string, platform: string): Promise<VerificationMetadata>
}

// ===== CRYPTOGRAPHIC HELPERS =====

/**
 * Utility functions for cryptographic operations
 */
export interface CryptoUtils {
  /**
   * Encode data to base64
   */
  base64Encode(data: unknown): string

  /**
   * Generate cryptographic hash
   */
  hash(input: string): string

  /**
   * Generate random entropy for proof variation
   */
  randomEntropy(): number
}

// ===== CIRCUIT CONFIGURATIONS =====

/**
 * ZK circuit parameters for different proof types
 */
export const CircuitConfig = {
  // Steam identity verification
  steam: {
    circuitType: 'groth16',
    circuitAddress: '0x...',  // TODO: Deploy Groth16 circuit
    verificationKeyHash: '0x...' // Steam Web API public key
    params: {
      steamId: 'uint256',
      gameStateHash: '0x...'
    }
  },

  // Xbox gamertag verification
  xbox: {
    circuitType: 'groth16',
    circuitAddress: '0x...',  // TODO: Deploy Groth16 circuit
    verificationKeyHash: '0x...',  // Xbox Live public key
    params: {
      gamertag: 'string',
      gamerScore: 'uint32'
    }
  },

  // Epic Games account verification
  epic: {
    circuitType: 'groth16',
    circuitAddress: '0x...',  // TODO: Deploy Groth16 circuit
    verificationKeyHash: '0x...',  // Epic Games developer key
    params: {
      accountId: 'string',
      username: 'string'
    }
  },

  // PlayStation trophy verification
  playstation: {
    circuitType: 'arkworks',  // PlayStation uses different system
    verificationKeyHash: '0x...',  // TODO: Get PSN API key
    params: {
      trophyTitleId: 'uint32',
      trophyCount: 'uint16'
    }
  },

  // Nintendo friend code verification
  nintendo: {
    circuitType: 'manual',  // No cryptographic verification - manual friend code
    verificationKeyHash: 'manual',
    params: {
      friendCode: 'string'  // SW-1234-5678-9012
    }
  }
}

// ===== ERROR TYPES =====

/**
 * ZK proof engine specific errors
 */
export class ZKProofError extends Error {
  code: string
  constructor(message: string, options?: { cause?: string }) {
    super(message, 'ZKProofError', options)
    this.name = 'ZKProofError'
  }
}

export const errorCodes = {
  // Error codes
  INVALID_CLAIM: 'INVALID_CLAIM',
  PROOF_GENERATION_FAILED: 'PROOF_GENERATION_FAILED',
  VERIFICATION_FAILED: 'VERIFICATION_FAILED',
  CIRCUIT_NOT_DEPLOYED: 'CIRCUIT_NOT_DEPLOYED',
  INSUFFICIENT_ENTROPY: 'INSUFFICIENT_ENTROPY',
  STORAGE_ERROR: 'STORAGE_ERROR'
}

// ===== EXPORT =====

export {
  ZKProofGenerator,
  ProofStorage,
  VerificationService,
  CircuitConfig,
  CryptoUtils,
  errorCodes
}
