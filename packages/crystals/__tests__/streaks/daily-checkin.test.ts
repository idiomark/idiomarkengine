import { describe, it, expect, beforeEach } from 'vitest'
import { DailyCheckin, InMemoryStreakStorage, StreakData } from '../../src/streaks/daily-checkin'
import { CrystalWallet, InMemoryWalletStorage } from '../../src/wallet/wallet'
import { CrystalTypeName } from '../../src/types'

describe('DailyCheckin', () => {
  let checkin: DailyCheckin
  let storage: InMemoryStreakStorage
  let wallet: CrystalWallet
  let walletStorage: InMemoryWalletStorage

  beforeEach(() => {
    storage = new InMemoryStreakStorage()
    walletStorage = new InMemoryWalletStorage()
    wallet = new CrystalWallet(walletStorage)
    checkin = new DailyCheckin(storage, wallet)
  })

  it('should handle first check-in', async () => {
    const result = await checkin.performCheckin('user-1')
    expect(result.currentStreak).toBe(1)
    expect(result.longestStreak).toBe(1)
    expect(result.crystalType).toBe('sparkle')
    expect(result.amount).toBe(10n)
    expect(result.isMilestone).toBe(false)
  })

  it('should increment streak on consecutive days', async () => {
    await checkin.performCheckin('user-1')
    // Simulate next day by setting last_checkin to past
    const streak = await storage.getStreak('user-1')
    streak!.lastCheckinAt = new Date(Date.now() - 25 * 60 * 60 * 1000) // 25 hours ago (next day)
    await storage.saveStreak(streak!)

    const result = await checkin.performCheckin('user-1')
    expect(result.currentStreak).toBe(2)
    expect(result.amount).toBe(10n)
  })

  it('should give higher rewards for longer streaks', async () => {
    // Day 3 should give 15
    await checkin.performCheckin('user-1') // Day 1

    // Simulate day 2
    let streak = await storage.getStreak('user-1')
    streak!.lastCheckinAt = new Date(Date.now() - 25 * 60 * 60 * 1000)
    await storage.saveStreak(streak!)
    await checkin.performCheckin('user-1') // Day 2

    // Simulate day 3
    streak = await storage.getStreak('user-1')
    streak!.lastCheckinAt = new Date(Date.now() - 25 * 60 * 60 * 1000)
    await storage.saveStreak(streak!)

    const day3 = await checkin.performCheckin('user-1') // Day 3
    expect(day3.amount).toBe(15n)
  })

  it('should reset streak if missed a day', async () => {
    await checkin.performCheckin('user-1')
    // After first checkin, currentStreak=1, longestStreak=1
    // Simulate missing a day by setting last_checkin to 2 days ago
    const streak = await storage.getStreak('user-1')
    streak!.lastCheckinAt = new Date(Date.now() - 48 * 60 * 60 * 1000) // 2 days ago
    await storage.saveStreak(streak!)

    const result = await checkin.performCheckin('user-1')
    expect(result.currentStreak).toBe(1) // Reset to 1
    expect(result.longestStreak).toBe(1) // Was only 1 before reset
  })

  it('should award milestone rewards at day 7', async () => {
    const streakData = await storage.getStreak('user-1') || {
      userId: 'user-1',
      currentStreak: 6,
      longestStreak: 6,
      lastCheckinAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      streakFreezeAvailable: true,
      totalCheckins: 6,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await storage.saveStreak(streakData)

    const result = await checkin.performCheckin('user-1')
    expect(result.currentStreak).toBe(7)
    expect(result.crystalType).toBe('prism')
    expect(result.amount).toBe(1n)
    expect(result.isMilestone).toBe(true)
  })

  it('should prevent duplicate check-ins on same day', async () => {
    await checkin.performCheckin('user-1')
    const secondTry = await checkin.performCheckin('user-1')
    expect(secondTry.alreadyCheckedIn).toBe(true)
  })
})

describe('Streak Freeze', () => {
  let checkin: DailyCheckin
  let storage: InMemoryStreakStorage
  let wallet: CrystalWallet
  let walletStorage: InMemoryWalletStorage

  beforeEach(() => {
    storage = new InMemoryStreakStorage()
    walletStorage = new InMemoryWalletStorage()
    wallet = new CrystalWallet(walletStorage)
    checkin = new DailyCheckin(storage, wallet)
  })

  it('should use streak freeze when available', async () => {
    // Setup: user with 7-day streak
    const streakData: StreakData = {
      userId: 'user-1',
      currentStreak: 7,
      longestStreak: 7,
      lastCheckinAt: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago (missed yesterday)
      streakFreezeAvailable: true,
      totalCheckins: 7,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await storage.saveStreak(streakData)
    await wallet.credit('user-1', 'sparkle', 100n)

    // Use freeze
    const result = await checkin.useStreakFreeze('user-1')
    expect(result.success).toBe(true)
    expect(result.streakPreserved).toBe(7)
    expect(result.streakFreezeAvailable).toBe(false)
  })

  it('should not allow freeze when unavailable', async () => {
    const streakData: StreakData = {
      userId: 'user-1',
      currentStreak: 5,
      longestStreak: 5,
      lastCheckinAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      streakFreezeAvailable: false,
      totalCheckins: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await storage.saveStreak(streakData)

    const result = await checkin.useStreakFreeze('user-1')
    expect(result.success).toBe(false)
    expect(result.error).toBe('No streak freeze available')
  })

  it('should check if user has freeze available', async () => {
    const streakData: StreakData = {
      userId: 'user-1',
      currentStreak: 3,
      longestStreak: 3,
      lastCheckinAt: new Date(),
      streakFreezeAvailable: true,
      totalCheckins: 3,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await storage.saveStreak(streakData)

    const available = await checkin.hasStreakFreeze('user-1')
    expect(available).toBe(true)
  })

  it('should not allow freeze with insufficient crystals', async () => {
    const streakData: StreakData = {
      userId: 'user-1',
      currentStreak: 5,
      longestStreak: 5,
      lastCheckinAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      streakFreezeAvailable: true,
      totalCheckins: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await storage.saveStreak(streakData)
    await wallet.credit('user-1', 'sparkle', 30n) // Less than 50 needed

    const result = await checkin.useStreakFreeze('user-1')
    expect(result.success).toBe(false)
    expect(result.error).toBe('Insufficient crystals')
  })

  it('should deduct crystals when using freeze', async () => {
    const streakData: StreakData = {
      userId: 'user-1',
      currentStreak: 10,
      longestStreak: 10,
      lastCheckinAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      streakFreezeAvailable: true,
      totalCheckins: 10,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await storage.saveStreak(streakData)
    await wallet.credit('user-1', 'sparkle', 100n)

    const balanceBefore = await wallet.getBalance('user-1')
    await checkin.useStreakFreeze('user-1')
    const balanceAfter = await wallet.getBalance('user-1')

    expect(balanceAfter.sparkle).toBe(balanceBefore.sparkle - 50n)
  })

  it('should return false for hasStreakFreeze when no streak exists', async () => {
    const available = await checkin.hasStreakFreeze('nonexistent-user')
    expect(available).toBe(false)
  })

  it('should reset freeze availability', async () => {
    const streakData: StreakData = {
      userId: 'user-1',
      currentStreak: 5,
      longestStreak: 5,
      lastCheckinAt: new Date(),
      streakFreezeAvailable: false,
      totalCheckins: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    await storage.saveStreak(streakData)

    await checkin.resetFreezeAvailability('user-1')
    const streak = await storage.getStreak('user-1')

    expect(streak?.streakFreezeAvailable).toBe(true)
  })

  it('should handle resetFreezeAvailability for non-existent streak', async () => {
    // Should not throw error
    await checkin.resetFreezeAvailability('nonexistent-user')
    const available = await checkin.hasStreakFreeze('nonexistent-user')
    expect(available).toBe(false)
  })

  it('should not allow freeze when streak not found', async () => {
    const result = await checkin.useStreakFreeze('nonexistent-user')
    expect(result.success).toBe(false)
    expect(result.error).toBe('No streak found')
  })
})
