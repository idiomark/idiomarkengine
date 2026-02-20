import { describe, it, expect } from 'vitest'
import {
  CrystalTransaction,
  CrystalBlock,
  createTransaction,
  createGenesisBlock,
  validateTransaction,
} from '../../src/ledger/types'

describe('Ledger Types', () => {
  it('should create a valid transaction', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-123',
      amount: 100n,
      crystalType: 'sparkle',
    })
    expect(tx.type).toBe('MINT')
    expect(tx.to).toBe('user-123')
    expect(tx.amount).toBe(100n)
    expect(tx.id).toBeDefined()
    expect(tx.signature).toBeUndefined() // Not signed yet
  })

  it('should create genesis block', () => {
    const genesis = createGenesisBlock()
    expect(genesis.blockNumber).toBe(0)
    expect(genesis.previousHash).toBe('0'.repeat(64))
    expect(genesis.transactions).toEqual([])
    expect(genesis.blockHash).toBeDefined()
  })

  it('should validate a valid transaction', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-123',
      amount: 100n,
      crystalType: 'sparkle',
    })
    expect(validateTransaction(tx)).toBe(true)
  })

  it('should invalidate transaction with negative amount', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-123',
      amount: -1n,
      crystalType: 'sparkle',
    })
    expect(validateTransaction(tx)).toBe(false)
  })

  it('should invalidate transaction with empty recipient', () => {
    const tx = createTransaction({
      type: 'MINT',
      to: '',
      amount: 100n,
      crystalType: 'sparkle',
    })
    expect(validateTransaction(tx)).toBe(false)
  })
})
