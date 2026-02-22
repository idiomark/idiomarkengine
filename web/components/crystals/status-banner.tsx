/**
 * StatusBanner Component
 *
 * Displays key user metrics in a horizontal banner:
 * - Current streak with fire emoji
 * - User rank (e.g., "Early Adopter", "Contributor")
 * - Total crystal balance (sum of all crystals)
 * - Tier badge based on total balance
 */

'use client'

import React from 'react'
import { Flame, Trophy, Coins } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCrystalAmount } from '@/lib/crystals/formatting'
import type { CrystalBalance } from '@/lib/crystals/api'

export interface StatusBannerProps {
  /** Current streak count */
  streak: number
  /** User rank label */
  rank?: string
  /** Total balance object containing all crystal types */
  totalBalance: CrystalBalance
  /** Optional custom className */
  className?: string
}

/**
 * Calculate total crystals in base units (sparkles)
 */
function calculateTotalBalance(balances: CrystalBalance): bigint {
  const multipliers: Record<keyof CrystalBalance, number> = {
    sparkle: 1,
    crystal: 1000,
    prism: 10000,
    orb: 100000,
    star: 1000000,
  }

  return (Object.keys(balances) as Array<keyof CrystalBalance>).reduce(
    (total, key) => {
      return total + balances[key] * BigInt(multipliers[key])
    },
    0n
  )
}

/**
 * Get user tier based on total balance
 */
function getUserTier(totalBalance: bigint): string {
  const total = Number(totalBalance)
  if (total >= 1000000000) return 'Crystal Holder V'
  if (total >= 500000000) return 'Crystal Holder IV'
  if (total >= 100000000) return 'Crystal Holder III'
  if (total >= 10000000) return 'Crystal Holder II'
  if (total >= 1000000) return 'Crystal Holder I'
  if (total >= 100000) return 'Collector'
  if (total >= 10000) return 'Enthusiast'
  if (total >= 1000) return 'Novice'
  return 'Newcomer'
}

/**
 * Format total balance for display
 */
function formatTotalBalance(total: bigint): string {
  const num = Number(total)
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`
  }
  return num.toString()
}

export function StatusBanner({
  streak,
  rank = 'Early Adopter',
  totalBalance,
  className,
}: StatusBannerProps) {
  const total = calculateTotalBalance(totalBalance)
  const tier = getUserTier(total)
  const formattedTotal = formatTotalBalance(total)

  return (
    <div
      className={cn(
        'crystal-status-banner',
        'w-full max-w-6xl mx-auto',
        className
      )}
    >
      {/* Streak */}
      <div className="crystal-status-item">
        <Flame className={cn(
          'w-4 h-4',
          streak > 0 ? 'text-orange-500 crystal-streak-fire' : 'text-muted-foreground'
        )} />
        <span className="text-muted-foreground">Streak:</span>
        <span className="crystal-status-value">{streak}</span>
        {streak === 1 && <span className="text-muted-foreground">day</span>}
        {streak !== 1 && <span className="text-muted-foreground">days</span>}
      </div>

      {/* Rank */}
      <div className="crystal-status-item">
        <Trophy className="w-4 h-4 text-amber-500" />
        <span className="text-muted-foreground">Rank:</span>
        <span className="crystal-status-value">{rank}</span>
      </div>

      {/* Total Balance */}
      <div className="crystal-status-item">
        <Coins className="w-4 h-4 text-primary" />
        <span className="text-muted-foreground">Total:</span>
        <span className="crystal-status-value">{formattedTotal}</span>
      </div>

      {/* Tier Badge */}
      <div className="hidden md:flex crystal-status-item">
        <span className="crystal-rarity crystal-rarity--common">
          {tier}
        </span>
      </div>
    </div>
  )
}
