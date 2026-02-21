import { describe, it, expect, beforeEach } from 'vitest'
import { CheckinService, InMemoryStreakStorage, InMemoryWalletStorage, InMemoryLedgerStorage } from '../../src/streaks/checkin-service'
import { DailyCheckin } from '../../src/streaks/daily-checkin'
import { CrystalWallet } from '../../src/wallet/wallet'
import { CrystalLedger } from '../../src/ledger/ledger'

describe('CheckinService', () => {
  let service: CheckinService
  let streakStorage: InMemoryStreakStorage
  let walletStorage: InMemoryWalletStorage
  let ledgerStorage: InMemoryLedgerStorage

  beforeEach(() => {
    streakStorage = new InMemoryStreakStorage()
    walletStorage = new InMemoryWalletStorage()
    ledgerStorage = new InMemoryLedgerStorage()

    const dailyCheckin = new DailyCheckin(streakStorage, new CrystalWallet(walletStorage))
    const wallet = new CrystalWallet(walletStorage)
    const ledger = new CrystalLedger(ledgerStorage)

    service = new CheckinService(dailyCheckin, wallet, ledger)
  })

  it('should perform complete check-in', async () => {
    await service.initializeLedger()
    const result = await service.performCheckin('user-1')

    expect(result.success).toBe(true)
    expect(result.currentStreak).toBe(1)
    expect(result.crystalType).toBe('sparkle')
    expect(result.amount).toBe(10n)
    expect(result.transactionId).toBeDefined()
  })

  it('should credit crystals to wallet', async () => {
    await service.initializeLedger()
    await service.performCheckin('user-1')

    const balance = await service.getWalletBalance('user-1')
    expect(balance.sparkle).toBe(10n)
  })

  it('should record transaction in ledger', async () => {
    await service.initializeLedger()
    await service.performCheckin('user-1')

    const transactions = await service.getTransactionsForUser('user-1')
    expect(transactions.length).toBe(1)
    expect(transactions[0].type).toBe('MINT')
    expect(transactions[0].crystalType).toBe('sparkle')
  })

  it('should not allow duplicate check-ins', async () => {
    await service.initializeLedger()
    await service.performCheckin('user-1')

    const secondTry = await service.performCheckin('user-1')
    expect(secondTry.success).toBe(false)
    expect(secondTry.alreadyCheckedIn).toBe(true)
  })

  it('should get user streak info', async () => {
    await service.initializeLedger()
    await service.performCheckin('user-1')

    const streak = await service.getStreak('user-1')
    expect(streak?.currentStreak).toBe(1)
  })
})
