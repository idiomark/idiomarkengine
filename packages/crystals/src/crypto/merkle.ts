import { sha256 } from './hash'

export type MerkleTree = string[]

// Build a merkle tree from leaves (hashes)
export function buildMerkleTree(leaves: string[]): MerkleTree {
  if (leaves.length === 0) {
    return [sha256('empty')]
  }

  // Hash all leaves first
  const tree: string[] = leaves.map(leaf => sha256(leaf))

  // Build tree bottom-up
  let level = tree.slice()
  while (level.length > 1) {
    const nextLevel: string[] = []
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i]
      const right = level[i + 1] ?? left // Duplicate last if odd
      nextLevel.push(sha256(left + right))
    }
    tree.push(...nextLevel)
    level = nextLevel
  }

  return tree
}

// Get merkle root from leaves
export function getMerkleRoot(leaves: string[]): string {
  const tree = buildMerkleTree(leaves)
  // Root is the last element
  if (tree.length === 1) return tree[0]
  return tree[tree.length - 1]
}
