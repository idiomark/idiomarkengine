'use client'

import React, { useState } from 'react'
import { CrystalTierDisplay, CRYSTAL_TIERS, type CrystalType } from './CrystalTierDisplay'
import { Flame, TrendingUp, Award } from 'lucide-react'
import type { StreakInfo as TrackerStreakInfo } from './StreakTracker'

export interface CrystalBalance {
  sparkle: number
  crystal: number
  prism: number
  orb: number
  star: number
}

export type StreakInfo = TrackerStreakInfo

export interface TodayEarning {
  amount: number
  crystalType: CrystalType
  source: string
}

interface CrystalBalanceCardProps {
  balances: CrystalBalance
  streak?: StreakInfo
  todayEarnings?: TodayEarning[]
  loading?: boolean
}

export function CrystalBalanceCard({
  balances,
  streak,
  todayEarnings = [],
  loading = false,
}: CrystalBalanceCardProps) {
  const [hoveredTier, setHoveredTier] = useState<CrystalType | null>(null)

  // Calculate total value in base units
  const totalValueInBaseUnits =
    balances.sparkle * CRYSTAL_TIERS.sparkle.baseUnitValue +
    balances.crystal * CRYSTAL_TIERS.crystal.baseUnitValue +
    balances.prism * CRYSTAL_TIERS.prism.baseUnitValue +
    balances.orb * CRYSTAL_TIERS.orb.baseUnitValue +
    balances.star * CRYSTAL_TIERS.star.baseUnitValue

  // Convert to display format (show highest tiers first)
  const tierOrder: CrystalType[] = ['star', 'orb', 'prism', 'crystal', 'sparkle']
  const nonZeroTiers = tierOrder.filter((tier) => balances[tier] > 0)

  // Calculate today's total
  const todayTotal = todayEarnings.reduce((sum, earning) => sum + earning.amount, 0)

  if (loading) {
    return (
      <div className="border border-border/30 bg-card/70 backdrop-blur-sm p-6 rounded-sm archive-border-thick">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-muted/30 rounded w-32" />
          <div className="flex gap-8 justify-center">
            <div className="h-20 bg-muted/20 rounded w-24" />
            <div className="h-20 bg-muted/20 rounded w-24" />
            <div className="h-20 bg-muted/20 rounded w-24" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-border/30 bg-card/70 backdrop-blur-sm p-6 md:p-8 rounded-sm archive-border-thick hover-lift">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="font-display font-light text-xl md:text-2xl text-foreground mb-1 tracking-tight">
          Your Crystals
        </h2>
        <p className="font-mono text-xs text-muted-foreground/60 uppercase tracking-wider">
          Proof of Contribution
        </p>
      </div>

      {/* Crystal Tiers */}
      {nonZeroTiers.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-6 md:gap-8 mb-8">
          {tierOrder.map((tier) => {
            const amount = balances[tier]
            if (amount === 0 && !hoveredTier) return null

            // Calculate progress toward next tier (for display)
            const progress = tier === 'sparkle' ? 0 : 50 // Placeholder calculation

            return (
              <div
                key={tier}
                onMouseEnter={() => setHoveredTier(tier)}
                onMouseLeave={() => setHoveredTier(null)}
                className="transition-all duration-300"
              >
                <CrystalTierDisplay
                  type={tier}
                  amount={amount}
                  showProgress={tier !== 'star'}
                  progress={progress}
                  className={amount === 0 ? 'opacity-30' : ''}
                />
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="font-mono text-sm text-muted-foreground/60">
            No crystals yet. Start contributing to earn!
          </p>
        </div>
      )}

      {/* Streak Section */}
      {streak && streak.current > 0 && (
        <div className="border-t border-border/30 pt-6 mb-6">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Flame
              className="w-5 h-5"
              style={{
                color: streak.current >= 7 ? '#C9A86C' : '#8B7355',
                filter: streak.current >= 7 ? 'drop-shadow(0 0 8px rgba(201, 168, 108, 0.6))' : 'none',
              }}
            />
            <span className="font-display text-lg text-foreground">
              {streak.current}-Day Streak
            </span>
            {streak.frozen && (
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60 px-2 py-1 border border-border/30">
                ❄️ Frozen
              </span>
            )}
          </div>

          {/* Streak Progress Dots */}
          <div className="flex justify-center gap-1.5 mb-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i < streak.current
                    ? 'bg-primary shadow-[0_0_6px_rgba(201,168,108,0.6)]'
                    : i === streak.current
                    ? 'bg-primary/50 animate-pulse'
                    : 'bg-muted/30'
                }`}
              />
            ))}
          </div>

          <p className="font-mono text-xs text-muted-foreground/60 text-center">
            Longest: {streak.longest} days
            {streak.nextCheckIn && (
              <span className="ml-3">
                Next check-in: {new Date(streak.nextCheckIn).toLocaleDateString()}
              </span>
            )}
          </p>
        </div>
      )}

      {/* Today's Earnings */}
      {todayEarnings.length > 0 && (
        <div className="border-t border-border/30 pt-6">
          <div className="flex items-center justify-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary/60" />
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
              Today&apos;s Crystals
            </span>
            <span className="font-mono text-sm font-medium" style={{ color: '#C9A86C' }}>
              +{todayTotal}
            </span>
          </div>

          <div className="space-y-2 max-h-40 overflow-y-auto">
            {todayEarnings.map((earning, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 px-3 bg-muted/10 border border-border/20 rounded-sm"
              >
                <span className="font-mono text-sm text-foreground">{earning.source}</span>
                <CrystalTierDisplay
                  type={earning.crystalType}
                  amount={earning.amount}
                  compact
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State for Today */}
      {todayEarnings.length === 0 && (
        <div className="border-t border-border/30 pt-6 text-center">
          <p className="font-mono text-xs text-muted-foreground/60">
            No crystals earned today. Check back daily!
          </p>
        </div>
      )}
    </div>
  )
}
