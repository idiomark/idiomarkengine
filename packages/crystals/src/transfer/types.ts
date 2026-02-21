/**
 * P2P Transfer Types
 */

import type { CrystalTypeName } from '../types'

/**
 * Transfer types with visual indicators
 */
export type TransferTypeName =
  | 'gift'      // 🎁 "Here, have some crystals"
  | 'tip'       // 💡 "This post helped me"
  | 'payment'   // 🤝 "For services rendered"
  | 'trade'     // 🔄 "User-initiated exchange"
  | 'challenge' // 🎮 "Bet you can't beat my score"

export interface TransferRequest {
  fromUserId: string
  toUserId: string
  crystalType: CrystalTypeName
  amount: bigint
  type: TransferTypeName
  note?: string
  isPublic?: boolean
}

export interface TransferResult {
  success: boolean
  transactionId?: string
  blockNumber?: number
  error?: string
}

export interface TransferValidationError {
  field: string
  message: string
}

/**
 * Transfer constraints
 */
export const TRANSFER_CONSTRAINTS = {
  MIN_SPARKLE_TRANSFER: 10n, // Minimum 10 sparkles
  MAX_NOTE_LENGTH: 280,
} as const
