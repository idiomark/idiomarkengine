import { describe, it, expect } from 'vitest'
import { buildMerkleTree, getMerkleRoot } from '../../src/crypto/merkle'

describe('Merkle Tree', () => {
  it('should build merkle tree from single leaf', () => {
    const leaves = ['leaf1']
    const tree = buildMerkleTree(leaves)
    expect(tree.length).toBeGreaterThan(0)
  })

  it('should build merkle tree from multiple leaves', () => {
    const leaves = ['tx1', 'tx2', 'tx3', 'tx4']
    const tree = buildMerkleTree(leaves)
    expect(tree.length).toBeGreaterThan(4)
  })

  it('should produce consistent merkle root', () => {
    const leaves = ['a', 'b', 'c', 'd']
    const root1 = getMerkleRoot(leaves)
    const root2 = getMerkleRoot(leaves)
    expect(root1).toBe(root2)
    expect(root1).toHaveLength(64)
  })

  it('should produce different roots for different leaves', () => {
    const root1 = getMerkleRoot(['a', 'b', 'c'])
    const root2 = getMerkleRoot(['x', 'y', 'z'])
    expect(root1).not.toBe(root2)
  })

  it('should handle odd number of leaves', () => {
    const leaves = ['a', 'b', 'c']
    const root = getMerkleRoot(leaves)
    expect(root).toHaveLength(64)
  })

  it('should handle empty leaves', () => {
    const root = getMerkleRoot([])
    expect(root).toHaveLength(64)
  })
})
