import { CrystalWallet } from '../wallet/wallet'
import { CrystalLedger } from '../ledger/ledger'
import { createTransaction } from '../ledger/types'
import { RuleStorage, CrystalRule, InMemoryRuleStorage } from './types'
import { CrystalTypeName } from '../types'
import { onCrystalEvent, CrystalEvent } from '../events/emitter'

export interface EmitResult {
  success: boolean
  crystalType?: string
  amountAwarded?: bigint
  totalBaseUnits?: bigint
  rulesApplied?: number
  reason?: string
}

export class CrystalRulesEngine {
  private ruleStorage: RuleStorage
  private wallet: CrystalWallet
  private ledger: CrystalLedger
  private initialized = false
  private eventUnsubscriber: (() => void) | null = null

  constructor(ruleStorage: RuleStorage, wallet: CrystalWallet, ledger: CrystalLedger) {
    this.ruleStorage = ruleStorage
    this.wallet = wallet
    this.ledger = ledger
  }

  initialize(): void {
    this.initialized = true

    // Subscribe to crystal events
    this.eventUnsubscriber = onCrystalEvent((event: CrystalEvent) => {
      this.handleCrystalEvent(event)
    })
  }

  /**
   * Handle crystal events from the emitter
   * Automatically processes events and awards crystals
   */
  private async handleCrystalEvent(event: CrystalEvent): Promise<void> {
    if (!this.initialized) {
      console.warn('[CrystalRulesEngine] Not initialized, ignoring event:', event.type)
      return
    }

    try {
      await this.emit(event.type, event.userId, event.metadata)
    } catch (error) {
      console.error(`[CrystalRulesEngine] Failed to process event ${event.type} for user ${event.userId}:`, error)
    }
  }

  /**
   * Shutdown the engine and clean up event listeners
   */
  shutdown(): void {
    if (this.eventUnsubscriber) {
      this.eventUnsubscriber()
      this.eventUnsubscriber = null
    }
    this.initialized = false
  }

  async emit(eventType: string, userId: string, metadata: Record<string, any> = {}): Promise<EmitResult> {
    if (!this.initialized) {
      throw new Error('Engine not initialized')
    }

    // Get active rules for this event
    const rules = await this.ruleStorage.getActiveRulesForEvent(eventType)

    if (rules.length === 0) {
      return {
        success: false,
        reason: 'No active rule for event'
      }
    }

    let totalCrystalAmount = 0n
    let totalBaseUnits = 0n
    let lastTransactionId: string | undefined

    for (const rule of rules) {
      // Calculate crystal amount with multiplier
      const crystalAmount = BigInt(Math.floor(rule.amount * rule.multiplier))
      const crystalType = rule.crystalType

      // Convert to base units for total tracking
      const multipliers: Record<CrystalTypeName, bigint> = {
        sparkle: 1n,
        crystal: 1000n,
        prism: 10000n,
        orb: 100000n,
        star: 1000000n,
      }

      const baseUnits = crystalAmount * multipliers[crystalType]

      // Credit wallet
      await this.wallet.credit(userId, crystalType, crystalAmount)

      // Create transaction
      const transaction = createTransaction({
        type: 'MINT',
        to: userId,
        amount: crystalAmount,
        crystalType: crystalType,
        referenceType: 'event',
        referenceId: eventType,
        note: `Event: ${eventType}${rule.campaignName ? ` (${rule.campaignName})` : ''}`,
      })

      // Add to ledger
      await this.ledger.addTransaction(transaction)

      totalCrystalAmount += crystalAmount
      totalBaseUnits += baseUnits
      lastTransactionId = transaction.id
    }

    // Commit all transactions
    if (lastTransactionId) {
      await this.ledger.commitBlock()
    }

    return {
      success: true,
      crystalType: rules[0].crystalType, // Primary crystal type
      amountAwarded: totalCrystalAmount,
      totalBaseUnits,
      rulesApplied: rules.length,
    }
  }

  async getRules(): Promise<CrystalRule[]> {
    return this.ruleStorage.getAllRules()
  }

  async getWalletBalance(userId: string): Promise<Record<CrystalTypeName, bigint>> {
    return this.wallet.getBalance(userId)
  }

  async getUserTransactions(userId: string): Promise<any[]> {
    return this.ledger.getTransactionsForUser(userId)
  }
}

export * from './types'
