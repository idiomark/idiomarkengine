import { describe, it, expect } from 'vitest'
import { sha256, hashTransaction, hashBlock } from '../../src/crypto/hash'

describe('Crypto Hash', () => {
  it('should produce consistent SHA-256 hashes', () => {
    const input = 'test input'
    const hash1 = sha256(input)
    const hash2 = sha256(input)
    expect(hash1).toBe(hash2)
    expect(hash1).toHaveLength(64) // 32 bytes = 64 hex chars
  })

  it('should produce different hashes for different inputs', () => {
    const hash1 = sha256('input1')
    const hash2 = sha256('input2')
    expect(hash1).not.toBe(hash2)
  })

  it('should hash transaction data', () => {
    const txData = {
      type: 'MINT',
      to: 'user-123',
      amount: 100n,
      crystalType: 'sparkle',
      timestamp: new Date('2026-02-20T00:00:00Z'),
    }
    const hash = hashTransaction(txData)
    expect(hash).toHaveLength(64)
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
  })

  it('should hash block data', () => {
    const blockData = {
      blockNumber: 1,
      previousHash: '0'.repeat(64),
      merkleRoot: 'a'.repeat(64),
      timestamp: new Date('2026-02-20T00:00:00Z'),
    }
    const hash = hashBlock(blockData)
    expect(hash).toHaveLength(64)
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
  })
})
