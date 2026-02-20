import { describe, it, expect, beforeEach } from 'vitest'
import { CrystalLedger, InMemoryLedgerStorage } from '../../src/ledger/ledger'
import { createTransaction } from '../../src/ledger/types'

describe('CrystalLedger', () => {
  let ledger: CrystalLedger
  let storage: InMemoryLedgerStorage

  beforeEach(() => {
    storage = new InMemoryLedgerStorage()
    ledger = new CrystalLedger(storage)
  })

  it('should initialize with genesis block', async () => {
    await ledger.initialize()
    const block = await ledger.getLatestBlock()
    expect(block.blockNumber).toBe(0)
  })

  it('should add transaction to pending pool', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    const pending = await ledger.getPendingTransactions()
    expect(pending.length).toBe(1)
    expect(pending[0].id).toBe(tx.id)
  })

  it('should commit block with pending transactions', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    const block = await ledger.commitBlock()
    expect(block.blockNumber).toBe(1)
    expect(block.transactions.length).toBe(1)
    const pending = await ledger.getPendingTransactions()
    expect(pending.length).toBe(0)
  })

  it('should get block by number', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    await ledger.commitBlock()
    const block = await ledger.getBlock(1)
    expect(block).toBeDefined()
    expect(block?.transactions.length).toBe(1)
  })

  it('should get all transactions for user', async () => {
    await ledger.initialize()
    const tx1 = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    const tx2 = createTransaction({
      type: 'MINT',
      to: 'user-2',
      amount: 50n,
      crystalType: 'sparkle',
    })
    const tx3 = createTransaction({
      type: 'TRANSFER',
      from: 'user-1',
      to: 'user-2',
      amount: 25n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx1)
    await ledger.addTransaction(tx2)
    await ledger.addTransaction(tx3)
    await ledger.commitBlock()

    const user1Txs = await ledger.getTransactionsForUser('user-1')
    expect(user1Txs.length).toBe(2) // tx1 (to) and tx3 (from)
  })

  it('should calculate merkle root correctly', async () => {
    await ledger.initialize()
    const tx = createTransaction({
      type: 'MINT',
      to: 'user-1',
      amount: 100n,
      crystalType: 'sparkle',
    })
    await ledger.addTransaction(tx)
    const block = await ledger.commitBlock()
    expect(block.merkleRoot).toHaveLength(64)
    expect(block.merkleRoot).toMatch(/^[0-9a-f]{64}$/)
  })
})
