import { describe, it, expect, beforeEach } from 'vitest'
import { DailyCheckin, InMemoryStreakStorage } from '../../src/streaks/daily-checkin'
import { CrystalTypeName } from '../../src/types'

describe('DailyCheckin', () => {
  let checkin: DailyCheckin
  let storage: InMemoryStreakStorage

  beforeEach(() => {
    storage = new InMemoryStreakStorage()
    checkin = new DailyCheckin(storage)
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
