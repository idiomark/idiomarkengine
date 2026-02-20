import { v4 as uuidv4 } from 'uuid'
import { z } from 'zod'
import { CrystalTypeName, CrystalTypeSchema, TransactionTypeName, TransactionTypeSchema } from '../types'
import { sha256 } from '../crypto/hash'

// Transaction schema
export const CrystalTransactionSchema = z.object({
  id: z.string().uuid(),
  type: TransactionTypeSchema,
  from: z.string().optional(),
  to: z.string(),
  amount: z.bigint().positive(),
  crystalType: CrystalTypeSchema,
  referenceType: z.string().optional(),
  referenceId: z.string().optional(),
  note: z.string().optional(),
  isPublic: z.boolean().default(true),
  timestamp: z.date(),
  signature: z.string().optional(),
})

export interface CrystalTransaction {
  id: string
  type: TransactionTypeName
  from?: string
  to: string
  amount: bigint
  crystalType: CrystalTypeName
  referenceType?: string
  referenceId?: string
  note?: string
  isPublic: boolean
  timestamp: Date
  signature?: string
}

// Block schema
export const CrystalBlockSchema = z.object({
  blockNumber: z.number().int().nonnegative(),
  previousHash: z.string().length(64),
  merkleRoot: z.string().length(64),
  blockHash: z.string().length(64),
  transactions: z.array(CrystalTransactionSchema),
  timestamp: z.date(),
})

export interface CrystalBlock {
  blockNumber: number
  previousHash: string
  merkleRoot: string
  blockHash: string
  transactions: CrystalTransaction[]
  timestamp: Date
}

// Create a new transaction
export interface CreateTransactionInput {
  type: TransactionTypeName
  to: string
  amount: bigint
  crystalType: CrystalTypeName
  from?: string
  referenceType?: string
  referenceId?: string
  note?: string
  isPublic?: boolean
}

export function createTransaction(input: CreateTransactionInput): CrystalTransaction {
  return {
    id: uuidv4(),
    type: input.type,
    from: input.from,
    to: input.to,
    amount: input.amount,
    crystalType: input.crystalType,
    referenceType: input.referenceType,
    referenceId: input.referenceId,
    note: input.note,
    isPublic: input.isPublic ?? true,
    timestamp: new Date(),
  }
}

// Create genesis block
export function createGenesisBlock(): CrystalBlock {
  const block: CrystalBlock = {
    blockNumber: 0,
    previousHash: '0'.repeat(64),
    merkleRoot: sha256('genesis'),
    transactions: [],
    timestamp: new Date('2026-02-20T00:00:00Z'),
    blockHash: '', // Will be set below
  }
  block.blockHash = sha256(JSON.stringify({
    blockNumber: block.blockNumber,
    previousHash: block.previousHash,
    merkleRoot: block.merkleRoot,
    timestamp: block.timestamp.toISOString(),
  }))
  return block
}

// Validate a transaction
export function validateTransaction(tx: CrystalTransaction): boolean {
  // Amount must be positive
  if (tx.amount <= 0n) return false

  // Must have recipient
  if (!tx.to || tx.to.trim() === '') return false

  // TRANSFER and SPEND must have a sender
  if ((tx.type === 'TRANSFER' || tx.type === 'SPEND') && !tx.from) return false

  return true
}
