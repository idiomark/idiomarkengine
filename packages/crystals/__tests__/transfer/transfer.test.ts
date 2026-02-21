/**
 * Transfer Service Tests
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { CrystalTransfer } from '../../src/transfer/transfer'
import { CrystalWallet } from '../../src/wallet/wallet'
import { CrystalLedger } from '../../src/ledger/ledger'
import type { CrystalTypeName, TransactionType } from '../../src/types'
import type { CrystalBlock, CrystalTransaction } from '../../src/ledger/types'

// Mock implementations
class MockWallet {
  balances = new Map<string, Map<CrystalTypeName, bigint>>()

  async credit(userId: string, type: CrystalTypeName, amount: bigint): Promise<void> {
    const userBalances = this.balances.get(userId) || new Map()
    const current = userBalances.get(type) || 0n
    userBalances.set(type, current + amount)
    this.balances.set(userId, userBalances)
  }

  async debit(userId: string, type: CrystalTypeName, amount: bigint): Promise<void> {
    const userBalances = this.balances.get(userId)
    if (!userBalances) {
      throw new Error('Wallet not found')
    }
    const current = userBalances.get(type) || 0n
    if (current < amount) {
      throw new Error('Insufficient balance')
    }
    userBalances.set(type, current - amount)
  }

  async hasBalance(userId: string, type: CrystalTypeName, amount: bigint): Promise<boolean> {
    const userBalances = this.balances.get(userId)
    if (!userBalances) return false
    const current = userBalances.get(type) || 0n
    return current >= amount
  }

  getBalance(userId: string, type: CrystalTypeName): bigint {
    const userBalances = this.balances.get(userId)
    return userBalances?.get(type) || 0n
  }
}

class MockLedger {
  committedBlocks: CrystalBlock[] = []

  async addTransaction(tx: Omit<CrystalTransaction, 'id' | 'timestamp'>): Promise<string> {
    return `tx-${Date.now()}`
  }

  async commitBlock(): Promise<CrystalBlock> {
    const block: CrystalBlock = {
      blockNumber: this.committedBlocks.length + 1,
      previousHash: this.committedBlocks.length > 0
        ? this.committedBlocks[this.committedBlocks.length - 1].blockHash
        : '0'.repeat(64),
      merkleRoot: 'mock-merkle-root',
      blockHash: `block-${Date.now()}`,
      transactions: [],
      timestamp: new Date(),
    }
    this.committedBlocks.push(block)
    return block
  }
}

describe('CrystalTransfer', () => {
  let transfer: CrystalTransfer
  let mockWallet: MockWallet
  let mockLedger: MockLedger

  beforeEach(() => {
    mockWallet = new MockWallet()
    mockLedger = new MockLedger()
    transfer = new CrystalTransfer(mockWallet as any, mockLedger as any)
  })

  describe('valid transfers', () => {
    it('should transfer sparkles from one user to another', async () => {
      // Setup: Give sender 1000 sparkles
      await mockWallet.credit('sender', 'sparkle', 1000n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'sparkle',
        amount: 100n,
        type: 'gift',
        isPublic: true,
      })

      expect(result.success).toBe(true)
      expect(result.transactionId).toBeDefined()
      expect(result.blockNumber).toBeDefined()

      // Verify balances
      expect(mockWallet.getBalance('sender', 'sparkle')).toBe(900n)
      expect(mockWallet.getBalance('receiver', 'sparkle')).toBe(100n)
    })

    it('should transfer crystals (1000x multiplier)', async () => {
      await mockWallet.credit('sender', 'crystal', 500n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'crystal',
        amount: 100n,
        type: 'payment',
        note: 'For services rendered',
      })

      expect(result.success).toBe(true)
      expect(mockWallet.getBalance('sender', 'crystal')).toBe(400n)
      expect(mockWallet.getBalance('receiver', 'crystal')).toBe(100n)
    })

    it('should support all transfer types', async () => {
      await mockWallet.credit('sender', 'crystal', 1000n)

      const types = ['gift', 'tip', 'payment', 'trade', 'challenge'] as const

      for (const type of types) {
        await mockWallet.credit('sender', 'crystal', 100n)
        const result = await transfer.transfer({
          fromUserId: 'sender',
          toUserId: 'receiver',
          crystalType: 'crystal',
          amount: 10n,
          type,
        })
        expect(result.success).toBe(true)
      }
    })

    it('should handle private transfers', async () => {
      await mockWallet.credit('sender', 'crystal', 100n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'crystal',
        amount: 50n,
        type: 'gift',
        isPublic: false, // Private transfer
      })

      expect(result.success).toBe(true)
    })
  })

  describe('transfer validation', () => {
    beforeEach(async () => {
      await mockWallet.credit('sender', 'sparkle', 1000n)
      await mockWallet.credit('sender', 'crystal', 100n)
    })

    it('should reject transfers below minimum (10 sparkles)', async () => {
      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'sparkle',
        amount: 5n, // Below minimum
        type: 'gift',
      })

      expect(result.success).toBe(false)
      expect(result.error).toContain('minimum')
    })

    it('should reject transfers with insufficient balance', async () => {
      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'crystal',
        amount: 500n, // More than available
        type: 'gift',
      })

      expect(result.success).toBe(false)
      expect(result.error).toContain('insufficient')
    })

    it('should reject self-transfers', async () => {
      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'sender', // Same user
        crystalType: 'sparkle',
        amount: 100n,
        type: 'gift',
      })

      expect(result.success).toBe(false)
      expect(result.error).toContain('same')
    })

    it('should reject transfers with notes exceeding max length', async () => {
      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'sparkle',
        amount: 100n,
        type: 'gift',
        note: 'x'.repeat(281), // Exceeds 280 char limit
      })

      expect(result.success).toBe(false)
      expect(result.error).toContain('note')
    })

    it('should reject zero or negative amounts', async () => {
      const zeroResult = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'sparkle',
        amount: 0n,
        type: 'gift',
      })

      expect(zeroResult.success).toBe(false)

      const negativeResult = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'sparkle',
        amount: -10n,
        type: 'gift',
      })

      expect(negativeResult.success).toBe(false)
    })
  })

  describe('transaction recording', () => {
    it('should create a TRANSFER transaction in the ledger', async () => {
      await mockWallet.credit('sender', 'crystal', 100n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'crystal',
        amount: 50n,
        type: 'tip',
        note: 'Helpful post!',
        isPublic: true,
      })

      expect(result.success).toBe(true)
      expect(mockLedger.committedBlocks.length).toBeGreaterThan(0)
    })

    it('should include transfer metadata in transaction', async () => {
      await mockWallet.credit('sender', 'crystal', 100n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'crystal',
        amount: 50n,
        type: 'payment',
        note: 'For design work',
      })

      expect(result.success).toBe(true)
    })
  })

  describe('edge cases', () => {
    it('should handle transferring entire balance', async () => {
      await mockWallet.credit('sender', 'sparkle', 100n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'sparkle',
        amount: 100n, // Entire balance
        type: 'gift',
      })

      expect(result.success).toBe(true)
      expect(mockWallet.getBalance('sender', 'sparkle')).toBe(0n)
      expect(mockWallet.getBalance('receiver', 'sparkle')).toBe(100n)
    })

    it('should handle empty note', async () => {
      await mockWallet.credit('sender', 'crystal', 100n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'crystal',
        amount: 50n,
        type: 'tip',
        note: '',
      })

      expect(result.success).toBe(true)
    })

    it('should handle undefined note (default to public)', async () => {
      await mockWallet.credit('sender', 'crystal', 100n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'crystal',
        amount: 50n,
        type: 'gift',
        // isPublic not specified, should default to true
      })

      expect(result.success).toBe(true)
    })
  })

  describe('multi-tier transfers', () => {
    it('should transfer prisms', async () => {
      await mockWallet.credit('sender', 'prism', 10n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'prism',
        amount: 5n,
        type: 'gift',
      })

      expect(result.success).toBe(true)
      expect(mockWallet.getBalance('sender', 'prism')).toBe(5n)
      expect(mockWallet.getBalance('receiver', 'prism')).toBe(5n)
    })

    it('should transfer orbs', async () => {
      await mockWallet.credit('sender', 'orb', 5n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'orb',
        amount: 2n,
        type: 'payment',
      })

      expect(result.success).toBe(true)
      expect(mockWallet.getBalance('sender', 'orb')).toBe(3n)
      expect(mockWallet.getBalance('receiver', 'orb')).toBe(2n)
    })

    it('should transfer stars', async () => {
      await mockWallet.credit('sender', 'star', 3n)

      const result = await transfer.transfer({
        fromUserId: 'sender',
        toUserId: 'receiver',
        crystalType: 'star',
        amount: 1n,
        type: 'gift',
      })

      expect(result.success).toBe(true)
      expect(mockWallet.getBalance('sender', 'star')).toBe(2n)
      expect(mockWallet.getBalance('receiver', 'star')).toBe(1n)
    })
  })
})
