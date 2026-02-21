import { CrystalWallet, WalletStorage, InMemoryWalletStorage } from '../wallet/wallet'
import { CrystalLedger, LedgerStorage, InMemoryLedgerStorage } from '../ledger/ledger'
import { DailyCheckin, StreakStorage, InMemoryStreakStorage } from './daily-checkin'
import { createTransaction } from '../ledger/types'

// Re-export storage classes for convenience
export { InMemoryStreakStorage } from './daily-checkin'
export { InMemoryWalletStorage } from '../wallet/wallet'
export { InMemoryLedgerStorage } from '../ledger/ledger'

// Check-in service result
export interface CheckinServiceResult {
  success: boolean
  currentStreak: number
  longestStreak: number
  crystalType: string
  amount: bigint
  isMilestone: boolean
  transactionId?: string
  alreadyCheckedIn?: boolean
}

// Complete check-in service
export class CheckinService {
  private dailyCheckin: DailyCheckin
  private wallet: CrystalWallet
  private ledger: CrystalLedger

  constructor(dailyCheckin: DailyCheckin, wallet: CrystalWallet, ledger: CrystalLedger) {
    this.dailyCheckin = dailyCheckin
    this.wallet = wallet
    this.ledger = ledger
  }

  async initializeLedger(): Promise<void> {
    await this.ledger.initialize()
  }

  async performCheckin(userId: string): Promise<CheckinServiceResult> {
    // Perform the check-in (calculates streak and reward)
    const checkinResult = await this.dailyCheckin.performCheckin(userId)

    // If already checked in today, return early
    if (checkinResult.alreadyCheckedIn) {
      return {
        success: false,
        currentStreak: checkinResult.currentStreak,
        longestStreak: checkinResult.longestStreak,
        crystalType: checkinResult.crystalType,
        amount: checkinResult.amount,
        isMilestone: checkinResult.isMilestone,
        alreadyCheckedIn: true,
      }
    }

    // Create mint transaction
    const transaction = createTransaction({
      type: 'MINT',
      to: userId,
      amount: checkinResult.amount,
      crystalType: checkinResult.crystalType,
      referenceType: 'checkin',
      note: `Daily check-in - streak ${checkinResult.currentStreak}${checkinResult.isMilestone ? ' (milestone!)' : ''}`,
    })

    // Add transaction to ledger
    await this.ledger.addTransaction(transaction)

    // Commit block (in production, you'd batch these)
    await this.ledger.commitBlock()

    // Credit user wallet
    await this.wallet.credit(userId, checkinResult.crystalType, checkinResult.amount)

    return {
      success: true,
      currentStreak: checkinResult.currentStreak,
      longestStreak: checkinResult.longestStreak,
      crystalType: checkinResult.crystalType,
      amount: checkinResult.amount,
      isMilestone: checkinResult.isMilestone,
      transactionId: transaction.id,
    }
  }

  async getWalletBalance(userId: string) {
    return this.wallet.getBalance(userId)
  }

  async getTransactionsForUser(userId: string) {
    return this.ledger.getTransactionsForUser(userId)
  }

  async getStreak(userId: string) {
    return this.dailyCheckin.getStreak(userId)
  }

  async canCheckIn(userId: string): Promise<boolean> {
    return this.dailyCheckin.canCheckIn(userId)
  }
}
