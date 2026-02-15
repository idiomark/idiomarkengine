/**
 * PCP Sync - Merkle Tree
 *
 * Merkle tree implementation for efficient diff detection
 */

import { createHash } from 'crypto'

// ============================================================================
// Merkle Tree Types
// ============================================================================

/**
 * Merkle tree node
 */
export interface MerkleNode {
  /**
   * Node hash
   */
  hash: string

  /**
   * Left child
   */
  left?: MerkleNode

  /**
   * Right child
   */
  right?: MerkleNode

  /**
   * Node data (for leaf nodes)
   */
  data?: string
}

/**
 * Merkle tree
 */
export interface MerkleTree {
  /**
   * Root node
   */
  root: MerkleNode

  /**
   * Tree depth
   */
  depth: number

  /**
   * Number of leaf nodes
   */
  leafCount: number

  /**
   * Total number of nodes
   */
  nodeCount: number
}

/**
 * Proof of inclusion
 */
export interface MerkleProof {
  /**
   * Leaf hash being proved
   */
  leafHash: string

  /**
   * Sibling hashes along the path to root
   */
  path: string[]

  /**
   * Root hash
   */
  rootHash: string
}

// ============================================================================
// Merkle Tree Builder
// ============================================================================

/**
 * Merkle tree builder for PCP files
 */
export class MerkleTreeBuilder {
  private readonly leaves: string[] = []
  private readonly nodes: MerkleNode[] = []

  /**
   * Add a leaf to the tree
   */
  addLeaf(data: string): void {
    const hash = this.hash(data)

    this.leaves.push(hash)
    this.nodes.push({ hash, data })
  }

  /**
   * Build the Merkle tree from leaves
   */
  build(): MerkleTree {
    if (this.leaves.length === 0) {
      return {
        root: { hash: '' },
        depth: 0,
        leafCount: 0,
        nodeCount: 0
      }
    }

    let level = this.nodes

    while (level.length > 1) {
      const nextLevel: MerkleNode[] = []

      for (let i = 0; i < level.length; i += 2) {
        if (i + 1 >= level.length) {
          // Odd number of nodes, promote last one
          nextLevel.push(level[i])
          break
        }

        const left = level[i]
        const right = level[i + 1]

        // Hash concatenated children
        const combined = (left.hash || left.data || '') + (right.hash || right.data || '')
        const hash = this.hash(combined)

        nextLevel.push({ hash, left, right })
      }

      level = nextLevel
    }

    return {
      root: level[0],
      depth: Math.ceil(Math.log2(this.leaves.length)),
      leafCount: this.leaves.length,
      nodeCount: this.nodes.length
    }
  }

  /**
   * Generate proof of inclusion
   */
  generateProof(leafIndex: number): MerkleProof | null {
    if (leafIndex >= this.leaves.length) {
      return null
    }

    const proof: MerkleProof = {
      leafHash: this.leaves[leafIndex],
      path: [],
      rootHash: this.nodes.length > 0 ? (this.nodes[0]?.hash || '') : ''
    }

    // Traverse tree to find path
    let currentIndex = leafIndex
    let currentLevel = this.nodes

    while (currentLevel.length > 1) {
      const parentIndex = Math.floor(currentIndex / 2)

      if (currentIndex % 2 === 0) {
        // Left child
        const sibling = currentLevel[parentIndex + 1]
        proof.path.push(sibling?.hash || sibling?.data || '')
      } else {
        // Right child
        const sibling = currentLevel[parentIndex - 1]
        proof.path.push(sibling?.hash || sibling?.data || '')
      }

      // Get parent hash
      const parent = currentLevel[Math.floor(currentIndex / 2)]
      proof.path.push(parent?.hash || parent?.data || '')

      currentIndex = parentIndex

      // Move to next level
      if (parentIndex === 0) {
        // Reached root
        break
      }

      // Simplified: assume balanced tree for level transitions
      currentLevel = this.nodes
    }

    return proof
  }

  /**
   * Verify proof of inclusion
   */
  verifyProof(proof: MerkleProof): boolean {
    // Reconstruct root from proof path
    let currentHash = proof.leafHash

    for (let i = proof.path.length - 1; i >= 0; i--) {
      const siblingHash = proof.path[i]

      if (!currentHash) {
        return false
      }

      // Combine with sibling (order doesn't matter for hash)
      const combined = currentHash + siblingHash
      currentHash = this.hash(combined)
    }

    return currentHash === proof.rootHash
  }

  /**
   * Get tree statistics
   */
  getStats(): { size: number; depth: number; efficiency: number } {
    const size = this.nodes.length
    const depth = this.nodes.length > 0 ? Math.ceil(Math.log2(this.leaves.length)) : 0
    const efficiency = this.leaves.length > 0 ? this.leaves.length / (Math.pow(2, depth) - 1) : 1

    return { size, depth, efficiency }
  }

  /**
   * Clear all data
   */
  reset(): void {
    this.leaves.length = 0
    this.nodes.length = 0
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  /**
   * Hash data
   */
  private hash(data: string): string {
    return createHash('sha256').update(data).digest('hex')
  }

  /**
   * Create hash from data
   */
  private createHash(data: string): string {
    return this.hash(data)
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

  for (const item of data) {
    builder.addLeaf(item)
  }

  return builder.build()
}

/**
 * Verify data against Merkle proof
 */
export function verifyMerkleProof(proof: MerkleProof): boolean {
  const builder = createMerkleTreeBuilder()
  return builder.verifyProof(proof)
}
