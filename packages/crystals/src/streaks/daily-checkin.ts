import { CrystalTypeName } from '../types'
import { CrystalWallet, WalletStorage } from '../wallet/wallet'

// Streak data structure
export interface StreakData {
  userId: string
  currentStreak: number
  longestStreak: number
  lastCheckinAt: Date | null
  streakFreezeAvailable: boolean
  totalCheckins: number
  createdAt: Date
  updatedAt: Date
}

// Check-in result
export interface CheckinResult {
  currentStreak: number
  longestStreak: number
  crystalType: CrystalTypeName
  amount: bigint
  isMilestone: boolean
  alreadyCheckedIn?: boolean
}

// Streak freeze result
export interface StreakFreezeResult {
  success: boolean
  streakPreserved?: number
  streakFreezeAvailable?: boolean
  error?: string
}

// Storage interface
export interface StreakStorage {
  getStreak(userId: string): Promise<StreakData | null>
  saveStreak(streak: StreakData): Promise<void>
}

// In-memory implementation
export class InMemoryStreakStorage implements StreakStorage {
  private streaks: Map<string, StreakData> = new Map()

  async getStreak(userId: string): Promise<StreakData | null> {
    return this.streaks.get(userId) ?? null
  }

  async saveStreak(streak: StreakData): Promise<void> {
    this.streaks.set(streak.userId, { ...streak })
  }
}

// Reward calculation based on streak
function getCheckinReward(streak: number): { type: CrystalTypeName; amount: bigint; isMilestone: boolean } {
  // Milestone rewards
  if (streak === 7) return { type: 'prism', amount: 1n, isMilestone: true }
  if (streak === 30) return { type: 'orb', amount: 1n, isMilestone: true }
  if (streak === 100) return { type: 'star', amount: 1n, isMilestone: true }

  // Standard rewards
  if (streak >= 30) return { type: 'crystal', amount: 200n, isMilestone: false }
  if (streak >= 14) return { type: 'crystal', amount: 75n, isMilestone: false }
  if (streak >= 7) return { type: 'crystal', amount: 50n, isMilestone: false }
  if (streak >= 3) return { type: 'sparkle', amount: 15n, isMilestone: false }

  // Days 1-2
  return { type: 'sparkle', amount: 10n, isMilestone: false }
}

// Check if same day
function isSameDay(date1: Date, date2: Date): boolean {
  const d1 = new Date(date1)
  const d2 = new Date(date2)
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate()
}

// Daily check-in service
export class DailyCheckin {
  private storage: StreakStorage
  private wallet: CrystalWallet
  private readonly FREEZE_COST = 50n
  private readonly FREEZE_CRYSTAL: CrystalTypeName = 'sparkle'

  constructor(storage: StreakStorage, wallet: CrystalWallet) {
    this.storage = storage
    this.wallet = wallet
  }

  async performCheckin(userId: string): Promise<CheckinResult> {
    const now = new Date()
    let streak = await this.storage.getStreak(userId)

    // First check-in ever
    if (!streak) {
      streak = {
        userId,
        currentStreak: 0,
        longestStreak: 0,
        lastCheckinAt: null,
        streakFreezeAvailable: true,
        totalCheckins: 0,
        createdAt: now,
        updatedAt: now,
      }
    }

    // Check if already checked in today
    if (streak.lastCheckinAt && isSameDay(streak.lastCheckinAt, now)) {
      return {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        crystalType: 'sparkle',
        amount: 0n,
        isMilestone: false,
        alreadyCheckedIn: true,
      }
    }

    // Calculate streak (reset if missed a day)
    // Streak is broken if last checkin was more than 1 calendar day ago (not 24 hours)
    if (streak.lastCheckinAt) {
      const lastCheckinDate = new Date(streak.lastCheckinAt)
      lastCheckinDate.setHours(0, 0, 0, 0)

      const todayDate = new Date(now)
      todayDate.setHours(0, 0, 0, 0)

      const yesterdayDate = new Date(todayDate)
      yesterdayDate.setDate(yesterdayDate.getDate() - 1)

      // If last checkin was before yesterday, streak is broken
      if (lastCheckinDate.getTime() < yesterdayDate.getTime()) {
        streak.currentStreak = 0 // Reset, will become 1 below
      }
    }

    // Increment streak
    streak.currentStreak += 1
    streak.totalCheckins += 1
    streak.lastCheckinAt = now
    streak.updatedAt = now

    // Update longest streak
    if (streak.currentStreak > streak.longestStreak) {
      streak.longestStreak = streak.currentStreak
    }

    // Calculate reward
    const reward = getCheckinReward(streak.currentStreak)

    // Save streak data
    await this.storage.saveStreak(streak)

    return {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      crystalType: reward.type,
      amount: reward.amount,
      isMilestone: reward.isMilestone,
    }
  }

  async getStreak(userId: string): Promise<StreakData | null> {
    return this.storage.getStreak(userId)
  }

  async canCheckIn(userId: string): Promise<boolean> {
    const streak = await this.storage.getStreak(userId)
    if (!streak) return true

    if (!streak.lastCheckinAt) return true

    return !isSameDay(streak.lastCheckinAt, new Date())
  }

  async useStreakFreeze(userId: string): Promise<StreakFreezeResult> {
    const streak = await this.storage.getStreak(userId)

    if (!streak) {
      return { success: false, error: 'No streak found' }
    }

    if (!streak.streakFreezeAvailable) {
      return { success: false, error: 'No streak freeze available' }
    }

    // Check if user has enough crystals
    const hasBalance = await this.wallet.hasBalance(userId, this.FREEZE_CRYSTAL, this.FREEZE_COST)
    if (!hasBalance) {
      return { success: false, error: 'Insufficient crystals' }
    }

    // Deduct crystals
    await this.wallet.debit(userId, this.FREEZE_CRYSTAL, this.FREEZE_COST)

    // Reset streak freeze availability
    streak.streakFreezeAvailable = false
    streak.updatedAt = new Date()
    await this.storage.saveStreak(streak)

    return {
      success: true,
      streakPreserved: streak.currentStreak,
      streakFreezeAvailable: false,
    }
  }

  async hasStreakFreeze(userId: string): Promise<boolean> {
    const streak = await this.storage.getStreak(userId)
    return streak?.streakFreezeAvailable ?? false
  }

  async resetFreezeAvailability(userId: string): Promise<void> {
    const streak = await this.storage.getStreak(userId)
    if (streak && !streak.streakFreezeAvailable) {
      streak.streakFreezeAvailable = true
      streak.updatedAt = new Date()
      await this.storage.saveStreak(streak)
    }
  }
}
