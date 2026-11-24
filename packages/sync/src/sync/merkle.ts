/**
 * Idiomark Sync - Merkle Tree
 *
 * Merkle tree implementation for efficient diff detection.
 *
 * Leaves are keyed by leaf ID (e.g. a Idiomark file ID) so inclusion proofs can
 * be requested per file. The tree is padded to the next power of two by
 * duplicating the last leaf, which keeps every node paired and makes proofs
 * uniform in length (depth = ceil(log2(leafCount))).
 */

import { createHash } from 'crypto'

// ============================================================================
// Merkle Tree Types
// ============================================================================

/**
 * A single sibling step along a proof path
 */
export interface MerkleProofStep {
  /**
   * Sibling hash
   */
  hash: string

  /**
   * Position of the sibling relative to the current hash:
   * - 'left':  parent = hash(sibling + current)
   * - 'right': parent = hash(current + sibling)
   */
  position: 'left' | 'right'
}

/**
 * Proof of inclusion for a leaf
 */
export interface MerkleProof {
  /**
   * ID of the leaf being proved
   */
  leafId: string

  /**
   * Hash of the leaf itself
   */
  leafHash: string

  /**
   * Sibling hashes along the path from the leaf to the root
   */
  siblings: MerkleProofStep[]

  /**
   * Root hash the proof resolves to
   */
  rootHash: string
}

/**
 * Input accepted by proof verification.
 *
 * Verification is a trust boundary: it accepts arbitrary proof-shaped input
 * (e.g. from the network) and validates it structurally at runtime instead
 * of assuming a well-formed MerkleProof.
 */
export interface MerkleProofInput {
  leafHash: string
  siblings: unknown[]
}

/**
 * Tree statistics
 */
export interface MerkleTreeStats {
  /**
   * Number of leaves added
   */
  leafCount: number

  /**
   * Tree depth (0 for a single leaf)
   */
  depth: number

  /**
   * Total number of nodes including leaves and internal nodes
   */
  nodeCount: number

  /**
   * leafCount / padded leaf capacity of the balanced tree (0..1]
   */
  efficiency: number
}

// ============================================================================
// Hashing
// ============================================================================

/**
 * Hash two child hashes into a parent hash
 */
function hashPair(left: string, right: string): string {
  return createHash('sha256').update(left + right).digest('hex')
}

/**
 * Compute a leaf hash (identity-bound: the leaf ID is mixed into the hash)
 */
function hashLeaf(leafId: string, content: string): string {
  return createHash('sha256').update(`${leafId}:${content}`).digest('hex')
}

// ============================================================================
// Merkle Tree
// ============================================================================

/**
 * A built Merkle tree with proof generation and verification
 */
export class MerkleTree {
  readonly rootHash: string
  readonly leaves: ReadonlyArray<{ leafId: string; hash: string }>
  readonly depth: number
  readonly leafCount: number
  readonly nodeCount: number

  /**
   * Hash levels; levels[0] holds the (padded) leaf hashes
   */
  private readonly levels: string[][]

  constructor(
    leaves: Array<{ leafId: string; hash: string }>,
    levels: string[][],
    depth: number
  ) {
    this.leaves = leaves
    this.levels = levels
    this.leafCount = leaves.length
    this.depth = depth
    this.rootHash = levels.length > 0 ? levels[levels.length - 1][0] : ''
    this.nodeCount = levels.length > 0 ? 2 * levels[0].length - 1 : 0
  }

  /**
   * Generate an inclusion proof for a leaf ID
   *
   * Returns null when no leaf with the given ID exists.
   */
  async getProof(leafId: string): Promise<MerkleProof | null> {
    const index = this.leaves.findIndex(leaf => leaf.leafId === leafId)

    if (index === -1) {
      return null
    }

    const siblings: MerkleProofStep[] = []
    let currentIndex = index

    for (let level = 0; level < this.levels.length - 1; level++) {
      const currentLevel = this.levels[level]
      const siblingIndex = currentIndex % 2 === 0 ? currentIndex + 1 : currentIndex - 1

      siblings.push({
        hash: currentLevel[siblingIndex],
        position: currentIndex % 2 === 0 ? 'right' : 'left'
      })

      currentIndex = Math.floor(currentIndex / 2)
    }

    return {
      leafId,
      leafHash: this.leaves[index].hash,
      siblings,
      rootHash: this.rootHash
    }
  }

  /**
   * Verify an inclusion proof against an expected root hash
   *
   * Malformed proofs (missing fields, non-string hashes, invalid positions)
   * return false rather than throwing.
   */
  async verifyProof(proof: MerkleProofInput, expectedRootHash: string): Promise<boolean> {
    if (!proof || typeof proof !== 'object') {
      return false
    }

    if (typeof proof.leafHash !== 'string' || proof.leafHash.length === 0) {
      return false
    }

    if (!Array.isArray(proof.siblings)) {
      return false
    }

    let currentHash = proof.leafHash

    for (const step of proof.siblings) {
      if (!step || typeof step !== 'object') {
        return false
      }

      const { hash, position } = step as Partial<MerkleProofStep>

      if (typeof hash !== 'string' || (position !== 'left' && position !== 'right')) {
        return false
      }

      currentHash = position === 'left'
        ? hashPair(hash, currentHash)
        : hashPair(currentHash, hash)
    }

    return currentHash === expectedRootHash
  }

  /**
   * Get tree statistics
   */
  getStatistics(): MerkleTreeStats {
    return {
      leafCount: this.leafCount,
      depth: this.depth,
      nodeCount: this.nodeCount,
      efficiency: this.levels.length > 0 ? this.leafCount / this.levels[0].length : 1
    }
  }
}

// ============================================================================
// Merkle Tree Builder
// ============================================================================

/**
 * Merkle tree builder for Idiomark files
 */
export class MerkleTreeBuilder {
  private readonly leaves: Array<{ leafId: string; hash: string }> = []

  /**
   * Add a leaf to the tree
   *
   * @param leafId Identifier of the item (e.g. Idiomark file ID)
   * @param content Content to hash into the leaf
   */
  addLeaf(leafId: string, content: string): void {
    if (this.leaves.some(leaf => leaf.leafId === leafId)) {
      throw new Error(`Leaf already exists: ${leafId}`)
    }

    this.leaves.push({
      leafId,
      hash: hashLeaf(leafId, content)
    })
  }

  /**
   * Build the Merkle tree from the added leaves
   */
  build(): MerkleTree {
    if (this.leaves.length === 0) {
      return new MerkleTree([], [], 0)
    }

    const leafHashes = this.leaves.map(leaf => leaf.hash)

    // Pad to the next power of two by duplicating the last leaf so every
    // node has a sibling and all proofs have uniform depth.
    const paddedSize = Math.pow(2, Math.ceil(Math.log2(leafHashes.length)))
    const padded = leafHashes.slice()

    while (padded.length < paddedSize) {
      padded.push(padded[padded.length - 1])
    }

    const levels: string[][] = [padded]

    while (levels[levels.length - 1].length > 1) {
      const current = levels[levels.length - 1]
      const next: string[] = []

      for (let i = 0; i < current.length; i += 2) {
        next.push(hashPair(current[i], current[i + 1]))
      }

      levels.push(next)
    }

    return new MerkleTree(this.leaves.slice(), levels, Math.log2(paddedSize))
  }

  /**
   * Clear all leaves
   */
  reset(): void {
    this.leaves.length = 0
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a Merkle tree builder
 */
export function createMerkleTreeBuilder(): MerkleTreeBuilder {
  return new MerkleTreeBuilder()
}

/**
 * Build Merkle tree from data array
 */
export function buildMerkleTree(data: string[]): MerkleTree {
  const builder = createMerkleTreeBuilder()

  data.forEach((item, index) => {
    builder.addLeaf(`leaf-${index}`, item)
  })

  return builder.build()
}

/**
 * Verify data against Merkle proof (against the root carried by the proof)
 */
export function verifyMerkleProof(
  proof: MerkleProofInput & { rootHash?: string }
): Promise<boolean> {
  const tree = new MerkleTree([], [], 0)
  return tree.verifyProof(proof, proof.rootHash ?? '')
}
