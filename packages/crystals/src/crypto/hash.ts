import { sha256 as nobleSha256 } from '@noble/hashes/sha256'
import { bytesToHex } from '@noble/hashes/utils'

// Simple SHA-256 hash of a string
export function sha256(input: string): string {
  const bytes = new TextEncoder().encode(input)
  const hash = nobleSha256(bytes)
  return bytesToHex(hash)
}

// Hash transaction data deterministically
export interface TransactionData {
  type: string
  to: string
  amount: bigint
  crystalType: string
  timestamp: Date
  from?: string
  reference?: string
  note?: string
}

export function hashTransaction(tx: TransactionData): string {
  // Create deterministic string representation
  const parts = [
    tx.type,
    tx.from ?? '',
    tx.to,
    tx.amount.toString(),
    tx.crystalType,
    tx.timestamp.toISOString(),
    tx.reference ?? '',
    tx.note ?? '',
  ]
  return sha256(parts.join(':'))
}

// Hash block data deterministically
export interface BlockData {
  blockNumber: number
  previousHash: string
  merkleRoot: string
  timestamp: Date
}

export function hashBlock(block: BlockData): string {
  const parts = [
    block.blockNumber.toString(),
    block.previousHash,
    block.merkleRoot,
    block.timestamp.toISOString(),
  ]
  return sha256(parts.join(':'))
}
