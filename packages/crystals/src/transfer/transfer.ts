/**
 * P2P Transfer Service
 * Handles crystal transfers between users with validation
 */

import type { CrystalWallet } from '../wallet/wallet'
import type { CrystalLedger } from '../ledger/ledger'
import type { CrystalTypeName } from '../types'
import { createTransaction } from '../ledger/types'
import type {
  TransferRequest,
  TransferResult,
  TransferValidationError,
} from './types'
import { TRANSFER_CONSTRAINTS } from './types'

export class CrystalTransfer {
  constructor(
    private readonly wallet: CrystalWallet,
    private readonly ledger: CrystalLedger,
  ) {}

  /**
   * Transfer crystals from one user to another
   */
  async transfer(request: TransferRequest): Promise<TransferResult> {
    // Validate request
    const validation = this.validateTransfer(request)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.errors.map((e) => e.message).join(', '),
      }
    }

    const { fromUserId, toUserId, crystalType, amount, type, note, isPublic = true } =
      request

    try {
      // Check sender has sufficient balance
      const hasBalance = await this.wallet.hasBalance(fromUserId, crystalType, amount)
      if (!hasBalance) {
        return {
          success: false,
          error: `insufficient ${crystalType} balance`,
        }
      }

      // Create transaction record
      const transaction = createTransaction({
        type: 'TRANSFER',
        from: fromUserId,
        to: toUserId,
        amount,
        crystalType,
        referenceType: type,
        note,
        isPublic,
      })

      // Debit sender
      await this.wallet.debit(fromUserId, crystalType, amount)

      // Credit receiver
      await this.wallet.credit(toUserId, crystalType, amount)

      // Record transaction in ledger
      await this.ledger.addTransaction(transaction)

      // Commit block
      const block = await this.ledger.commitBlock()

      return {
        success: true,
        transactionId: transaction.id,
        blockNumber: block.blockNumber,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Transfer failed',
      }
    }
  }

  /**
   * Validate transfer request
   */
  private validateTransfer(request: TransferRequest): {
    valid: boolean
    errors: TransferValidationError[]
  } {
    const errors: TransferValidationError[] = []

    // Check from and to are not the same
    if (request.fromUserId === request.toUserId) {
      errors.push({
        field: 'toUserId',
        message: 'Cannot transfer to the same user',
      })
    }

    // Check amount is positive
    if (request.amount <= 0n) {
      errors.push({
        field: 'amount',
        message: 'Amount must be greater than zero',
      })
    }

    // Check minimum transfer amount
    const minTransfer = this.getMinTransfer(request.crystalType)
    if (request.amount < minTransfer) {
      errors.push({
        field: 'amount',
        message: `minimum transfer is ${minTransfer} ${request.crystalType}`,
      })
    }

    // Check note length
    if (request.note && request.note.length > TRANSFER_CONSTRAINTS.MAX_NOTE_LENGTH) {
      errors.push({
        field: 'note',
        message: `note cannot exceed ${TRANSFER_CONSTRAINTS.MAX_NOTE_LENGTH} characters`,
      })
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Get minimum transfer amount for crystal type
   */
  private getMinTransfer(type: CrystalTypeName): bigint {
    // All crystal types have minimum equivalent to 10 sparkles
    // Sparkle: 10, Crystal: 1 (1000x), Prism: 1 (10000x = 100 sparkles), etc.
    const sparkleEquivalent = TRANSFER_CONSTRAINTS.MIN_SPARKLE_TRANSFER

    switch (type) {
      case 'sparkle':
        return sparkleEquivalent // 10
      case 'crystal':
        return sparkleEquivalent / 1000n // 1 crystal = 1000 sparkles, so 10 sparkles = 0.01 crystal, but we'll use 1 crystal as min
      case 'prism':
        return 1n
      case 'orb':
        return 1n
      case 'star':
        return 1n
      default:
        return 1n
    }
  }

  /**
   * Calculate transfer fee (currently 0% - free transfers)
   */
  calculateFee(amount: bigint): bigint {
    return 0n // Free transfers
  }
}
