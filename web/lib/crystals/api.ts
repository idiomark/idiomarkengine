/**
 * Idiomark Crystals API Client
 *
 * Client functions for interacting with the Idiomark Crystals backend API.
 * All functions handle BigInt serialization and error handling.
 *
 * API Endpoints:
 * - GET /crystals/balance - Get user crystal balance
 * - GET /crystals/streak - Get user streak information
 * - POST /crystals/checkin - Perform daily check-in
 * - GET /crystals/transfers - Get transaction history (used as ledger)
 */

import type { CrystalTypeName } from '@/components/crystals/crystal-types'
import type { CrystalEvent } from './formatting'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'

/**
 * Crystal balance for all crystal types
 */
export interface CrystalBalance {
  sparkle: bigint
  crystal: bigint
  prism: bigint
  orb: bigint
  star: bigint
}

/**
 * Streak information for a user
 */
export interface StreakInfo {
  currentStreak: number
  longestStreak: number
  totalCheckins: number
  lastCheckinAt: Date | null
  streakFreezeAvailable: boolean
}

/**
 * Result from daily check-in
 */
export interface CheckinResult {
  success: boolean
  currentStreak: number
  longestStreak: number
  crystalType: CrystalTypeName
  amount: bigint
  isMilestone: boolean
  alreadyCheckedIn?: boolean
  transactionId?: string
  error?: string
}

/**
 * Earnings ledger response
 */
export interface EarningsLedger {
  events: CrystalEvent[]
  hasMore: boolean
}

/**
 * API error response
 */
interface APIError {
  error: string
  message?: string
}

/**
 * Helper to check if response is an error
 */
function isAPIError(data: unknown): data is APIError {
  return typeof data === 'object' && data !== null && 'error' in data
}

/**
 * Parse API response strings to bigint for crystal balance
 */
function parseBalance(data: Record<string, string>): CrystalBalance {
  return {
    sparkle: BigInt(data.sparkle || '0'),
    crystal: BigInt(data.crystal || '0'),
    prism: BigInt(data.prism || '0'),
    orb: BigInt(data.orb || '0'),
    star: BigInt(data.star || '0'),
  }
}

/**
 * Get crystal balance for a user
 *
 * @param userId - User ID from auth session
 * @returns Promise<CrystalBalance> - Balance for all crystal types
 * @throws Error if API request fails
 */
export async function getCrystalBalance(userId: string): Promise<CrystalBalance> {
  try {
    const response = await fetch(`${API_URL}/crystals/balance`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for session auth
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    if (isAPIError(data)) {
      throw new Error(data.message || data.error)
    }

    return parseBalance(data)
  } catch (error) {
    console.error('Failed to fetch crystal balance:', error)
    // Return empty balance on error for graceful degradation
    return {
      sparkle: 0n,
      crystal: 0n,
      prism: 0n,
      orb: 0n,
      star: 0n,
    }
  }
}

/**
 * Get streak information for a user
 *
 * @param userId - User ID from auth session
 * @returns Promise<StreakInfo> - Current streak, longest streak, total check-ins, etc.
 * @throws Error if API request fails
 */
export async function getCrystalStreak(userId: string): Promise<StreakInfo> {
  try {
    const response = await fetch(`${API_URL}/crystals/streak`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    if (isAPIError(data)) {
      throw new Error(data.message || data.error)
    }

    return {
      currentStreak: data.currentStreak ?? 0,
      longestStreak: data.longestStreak ?? 0,
      totalCheckins: data.totalCheckins ?? 0,
      lastCheckinAt: data.lastCheckinAt ? new Date(data.lastCheckinAt) : null,
      streakFreezeAvailable: data.streakFreezeAvailable ?? true,
    }
  } catch (error) {
    console.error('Failed to fetch crystal streak:', error)
    // Return default streak info on error for graceful degradation
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalCheckins: 0,
      lastCheckinAt: null,
      streakFreezeAvailable: true,
    }
  }
}

/**
 * Perform daily check-in to earn crystals
 *
 * @param userId - User ID from auth session
 * @returns Promise<CheckinResult> - Check-in result with reward info
 * @throws Error if API request fails
 */
export async function performDailyCheckin(userId: string): Promise<CheckinResult> {
  try {
    const response = await fetch(`${API_URL}/crystals/checkin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    if (isAPIError(data)) {
      throw new Error(data.message || data.error)
    }

    return {
      success: data.success ?? true,
      currentStreak: data.currentStreak ?? 0,
      longestStreak: data.longestStreak ?? 0,
      crystalType: data.crystalType ?? 'sparkle',
      amount: BigInt(data.amount || '0'),
      isMilestone: data.isMilestone ?? false,
      alreadyCheckedIn: data.alreadyCheckedIn,
      transactionId: data.transactionId,
    }
  } catch (error) {
    console.error('Failed to perform daily check-in:', error)
    return {
      success: false,
      currentStreak: 0,
      longestStreak: 0,
      crystalType: 'sparkle',
      amount: 0n,
      isMilestone: false,
      error: error instanceof Error ? error.message : 'Failed to perform daily check-in',
    }
  }
}

/**
 * Get earnings ledger (transaction history) for a user
 *
 * Note: Uses the /crystals/transfers endpoint which returns all transactions.
 * Filters for earning events (MINT transactions and received TRANSFERs).
 *
 * @param userId - User ID from auth session
 * @param limit - Maximum number of events to return (default: 10)
 * @param offset - Number of events to skip (default: 0)
 * @returns Promise with events array and pagination info
 * @throws Error if API request fails
 */
export async function getEarningsLedger(
  userId: string,
  limit: number = 10,
  offset: number = 0
): Promise<EarningsLedger> {
  try {
    const response = await fetch(
      `${API_URL}/crystals/transfers?limit=${limit}&offset=${offset}&type=all`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      }
    )

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    if (isAPIError(data)) {
      throw new Error(data.message || data.error)
    }

    // Transform transfer data to CrystalEvent format
    const transfers = data.transfers || []

    // Map transactions to CrystalEvent format
    const events: CrystalEvent[] = transfers
      .map((tx: any) => {
        // Determine event type from transaction data
        let eventType = 'crystal.earned'
        if (tx.type === 'MINT') {
          eventType = tx.referenceType ? `user.${tx.referenceType}` : 'user.daily_checkin'
        } else if (tx.type === 'TRANSFER') {
          eventType = tx.from === userId ? 'crystal.sent' : 'crystal.received'
        }

        return {
          id: tx.id,
          type: eventType,
          crystalType: tx.crystalType as CrystalTypeName,
          amount: BigInt(tx.amount || '0'),
          timestamp: new Date(tx.timestamp),
          metadata: {
            note: tx.note,
            from: tx.from,
            to: tx.to,
            isPublic: tx.isPublic,
            blockNumber: tx.blockNumber,
            transactionType: tx.type,
          },
        }
      })
      // Filter to only show earning events (MINT and received transfers)
      .filter((event: CrystalEvent) => {
        return event.metadata?.transactionType === 'MINT' || event.type === 'crystal.received'
      })

    const total = data.total || 0
    const hasMore = offset + limit < total

    return { events, hasMore }
  } catch (error) {
    console.error('Failed to fetch earnings ledger:', error)
    // Return empty result on error for graceful degradation
    return {
      events: [],
      hasMore: false,
    }
  }
}

/**
 * Check if user can perform daily check-in
 *
 * @param lastCheckinAt - Last check-in date
 * @returns true if check-in is available
 */
/**
 * Check whether a user is eligible for today's check-in (server-backed)
 *
 * @param userId - User ID from auth session
 * @returns Promise<boolean> - true if the user can check in today
 */
export async function canUserCheckIn(userId: string): Promise<boolean> {
  try {
    const streak = await getCrystalStreak(userId)
    return canCheckIn(streak.lastCheckinAt)
  } catch (error) {
    console.error('Failed to check check-in eligibility:', error)
    return false
  }
}

export function canCheckIn(lastCheckinAt: Date | null): boolean {
  if (!lastCheckinAt) {
    return true // Never checked in before
  }

  const now = new Date()
  const last = new Date(lastCheckinAt)

  // Reset to start of day for comparison
  last.setHours(0, 0, 0, 0)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  // Can check in if last check-in was before today
  return last.getTime() < today.getTime()
}

/**
 * Calculate next milestone reward based on current streak
 *
 * Milestones:
 * - Day 7: +1 Prism
 * - Day 30: +1 Orb
 * - Day 100: +1 Star
 *
 * @param currentStreak - Current streak count
 * @returns Next reward info or null if at highest milestone
 */
export function getNextMilestone(currentStreak: number): {
  type: CrystalTypeName
  amount: bigint
  daysAway: number
} | null {
  const milestones = [
    { days: 7, type: 'prism' as CrystalTypeName, amount: 1n },
    { days: 30, type: 'orb' as CrystalTypeName, amount: 1n },
    { days: 100, type: 'star' as CrystalTypeName, amount: 1n },
  ]

  for (const milestone of milestones) {
    if (currentStreak < milestone.days) {
      return {
        type: milestone.type,
        amount: milestone.amount,
        daysAway: milestone.days - currentStreak,
      }
    }
  }

  // Already at or past all milestones
  return null
}

/**
 * Get next reward preview based on current streak
 * @deprecated Use getNextMilestone instead
 */
export function getNextReward(currentStreak: number): {
  type: CrystalTypeName
  amount: bigint
  daysAway: number
} {
  const milestone = getNextMilestone(currentStreak)
  if (milestone) {
    return milestone
  }

  // Beyond 100 days, show next 100-day milestone
  const nextMilestone = Math.floor(currentStreak / 100) * 100 + 100
  return {
    type: 'star',
    amount: BigInt(Math.floor(currentStreak / 100) + 1),
    daysAway: nextMilestone - currentStreak
  }
}
