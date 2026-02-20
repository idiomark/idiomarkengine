import { CrystalTransaction, CrystalBlock, createGenesisBlock, validateTransaction } from './types'
import { hashBlock, hashTransaction } from '../crypto/hash'
import { getMerkleRoot } from '../crypto/merkle'

// Storage interface (can be implemented for DB, memory, etc.)
export interface LedgerStorage {
  getBlock(blockNumber: number): Promise<CrystalBlock | null>
  getLatestBlock(): Promise<CrystalBlock | null>
  saveBlock(block: CrystalBlock): Promise<void>
  getTransactionsForUser(userId: string): Promise<CrystalTransaction[]>
  getTransaction(txId: string): Promise<CrystalTransaction | null>
}

// In-memory implementation for testing
export class InMemoryLedgerStorage implements LedgerStorage {
  private blocks: Map<number, CrystalBlock> = new Map()
  private transactionsByUser: Map<string, CrystalTransaction[]> = new Map()
  private transactionsById: Map<string, CrystalTransaction> = new Map()

  async getBlock(blockNumber: number): Promise<CrystalBlock | null> {
    return this.blocks.get(blockNumber) ?? null
  }

  async getLatestBlock(): Promise<CrystalBlock | null> {
    if (this.blocks.size === 0) return null
    const maxNumber = Math.max(...this.blocks.keys())
    return this.blocks.get(maxNumber) ?? null
  }

  async saveBlock(block: CrystalBlock): Promise<void> {
    this.blocks.set(block.blockNumber, block)
    for (const tx of block.transactions) {
      // Index by user
      if (tx.to) {
        const userTxs = this.transactionsByUser.get(tx.to) ?? []
        userTxs.push(tx)
        this.transactionsByUser.set(tx.to, userTxs)
      }
      if (tx.from) {
        const userTxs = this.transactionsByUser.get(tx.from) ?? []
        if (!userTxs.find(t => t.id === tx.id)) {
          userTxs.push(tx)
          this.transactionsByUser.set(tx.from, userTxs)
        }
      }
      // Index by ID
      this.transactionsById.set(tx.id, tx)
    }
  }

  async getTransactionsForUser(userId: string): Promise<CrystalTransaction[]> {
    return this.transactionsByUser.get(userId) ?? []
  }

  async getTransaction(txId: string): Promise<CrystalTransaction | null> {
    return this.transactionsById.get(txId) ?? null
  }
}

// Main ledger class
export class CrystalLedger {
  private storage: LedgerStorage
  private pendingTransactions: CrystalTransaction[] = []
  private initialized = false

  constructor(storage: LedgerStorage) {
    this.storage = storage
  }

  async initialize(): Promise<void> {
    if (this.initialized) return

    const latestBlock = await this.storage.getLatestBlock()
    if (!latestBlock) {
      // Create genesis block
      const genesis = createGenesisBlock()
      await this.storage.saveBlock(genesis)
    }
    this.initialized = true
  }

  async addTransaction(tx: CrystalTransaction): Promise<void> {
    if (!validateTransaction(tx)) {
      throw new Error('Invalid transaction')
    }
    this.pendingTransactions.push(tx)
  }

  async getPendingTransactions(): Promise<CrystalTransaction[]> {
    return [...this.pendingTransactions]
  }

  async commitBlock(): Promise<CrystalBlock> {
    const latestBlock = await this.storage.getLatestBlock()
    if (!latestBlock) {
      throw new Error('Ledger not initialized')
    }

    // Calculate merkle root from pending transactions
    const txHashes = this.pendingTransactions.map(tx =>
      hashTransaction({
        type: tx.type,
        to: tx.to,
        amount: tx.amount,
        crystalType: tx.crystalType,
        timestamp: tx.timestamp,
        from: tx.from,
        reference: tx.referenceId,
        note: tx.note,
      })
    )
    const merkleRoot = getMerkleRoot(txHashes)

    // Create new block
    const newBlock: CrystalBlock = {
      blockNumber: latestBlock.blockNumber + 1,
      previousHash: latestBlock.blockHash,
      merkleRoot,
      transactions: [...this.pendingTransactions],
      timestamp: new Date(),
      blockHash: '', // Set below
    }

    // Calculate block hash
    newBlock.blockHash = hashBlock({
      blockNumber: newBlock.blockNumber,
      previousHash: newBlock.previousHash,
      merkleRoot: newBlock.merkleRoot,
      timestamp: newBlock.timestamp,
    })

    // Save block
    await this.storage.saveBlock(newBlock)

    // Clear pending transactions
    this.pendingTransactions = []

    return newBlock
  }

  async getBlock(blockNumber: number): Promise<CrystalBlock | null> {
    return this.storage.getBlock(blockNumber)
  }

  async getLatestBlock(): Promise<CrystalBlock> {
    const block = await this.storage.getLatestBlock()
    if (!block) {
      throw new Error('Ledger not initialized')
    }
    return block
  }

  async getTransactionsForUser(userId: string): Promise<CrystalTransaction[]> {
    return this.storage.getTransactionsForUser(userId)
  }

  async getTransaction(txId: string): Promise<CrystalTransaction | null> {
    return this.storage.getTransaction(txId)
  }
}
