'use client'

/**
 * StreakWidget Component
 *
 * Daily check-in component that displays user streak information
 * and allows users to claim their daily crystal reward.
 */

import { useState } from 'react'
import { Flame, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatCrystalAmount, getTimeUntilNextCheckin } from '@/lib/crystals/formatting'
import type { CrystalTypeName } from './crystal-types'

/**
 * Props for StreakWidget
 */
export interface StreakWidgetProps {
  /** Current streak count */
  currentStreak: number
  /** Longest streak achieved */
  longestStreak: number
  /** Total check-ins all time */
  totalCheckins: number
  /** Whether user can check in today */
  canCheckIn: boolean
  /** Last check-in timestamp */
  lastCheckinAt: Date | null
  /** Function to perform check-in */
  onCheckIn: () => Promise<{ success: boolean; currentStreak: number; longestStreak: number; crystalType: CrystalTypeName; amount: bigint; isMilestone: boolean; alreadyCheckedIn?: boolean; error?: string }>
  /** Next reward info */
  nextReward: {
    type: CrystalTypeName
    amount: bigint
    daysAway: number
  }
}

export function StreakWidget({
  currentStreak,
  longestStreak,
  totalCheckins,
  canCheckIn,
  lastCheckinAt,
  onCheckIn,
  nextReward,
}: StreakWidgetProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [result, setResult] = useState<{
    crystalType: CrystalTypeName
    amount: bigint
    isMilestone: boolean
  } | null>(null)

  const handleCheckIn = async () => {
    if (!canCheckIn || isLoading) return

    setIsLoading(true)
    setSuccessMessage(null)
    setResult(null)

    try {
      const checkinResult = await onCheckIn()

      if (checkinResult.success) {
        setResult({
          crystalType: checkinResult.crystalType,
          amount: checkinResult.amount,
          isMilestone: checkinResult.isMilestone,
        })

        const amountStr = formatCrystalAmount(checkinResult.amount, checkinResult.crystalType)
        const milestoneText = checkinResult.isMilestone ? ' Milestone!' : ''
        setSuccessMessage(`+${amountStr} ${checkinResult.crystalType}${milestoneText}`)

        // Clear success message after 5 seconds
        setTimeout(() => {
          setSuccessMessage(null)
          setResult(null)
        }, 5000)
      } else if (checkinResult.alreadyCheckedIn) {
        setSuccessMessage('Already checked in today')
        setTimeout(() => setSuccessMessage(null), 3000)
      }
    } catch (error) {
      console.error('Check-in error:', error)
      setSuccessMessage('Check-in failed. Please try again.')
      setTimeout(() => setSuccessMessage(null), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  const timeUntilNext = getTimeUntilNextCheckin(lastCheckinAt)
  const isMilestoneStreak = currentStreak > 0 && (currentStreak % 7 === 0 || currentStreak % 30 === 0 || currentStreak % 100 === 0)

  return (
    <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-card/70 backdrop-blur-sm p-6">
      {/* Celebration glow for milestones */}
      {result?.isMilestone && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-amber-500/20 via-transparent to-purple-500/20 pointer-events-none" />
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className={cn(
          "flex items-center justify-center w-12 h-12 rounded-full",
          isMilestoneStreak ? "bg-gradient-to-br from-amber-500 to-orange-500" : "bg-primary/10"
        )}>
          <Flame className={cn(
            "w-6 h-6",
            isMilestoneStreak ? "text-white" : "text-primary"
          )} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">
            {currentStreak} DAY STREAK
          </h3>
          <p className="text-sm text-muted-foreground">
            Best: {longestStreak} day{longestStreak !== 1 ? 's' : ''} • Total: {totalCheckins} check-in{totalCheckins !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Check-in Button */}
      <div className="mb-4">
        <Button
          onClick={handleCheckIn}
          disabled={!canCheckIn || isLoading}
          className={cn(
            "w-full font-semibold transition-all",
            canCheckIn && "hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/20",
            !canCheckIn && "bg-muted text-muted-foreground hover:bg-muted"
          )}
          size="lg"
        >
          {isLoading ? (
            <>
              <Clock className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : canCheckIn ? (
            <>
              <Flame className="w-4 h-4" />
              Claim Daily Reward
            </>
          ) : (
            <>
              <span className="text-green-500">✓</span>
              Already Claimed
            </>
          )}
        </Button>

        {/* Success Message */}
        {successMessage && (
          <div className={cn(
            "mt-2 text-center text-sm font-medium",
            result?.isMilestone ? "text-amber-500" : "text-green-500"
          )}>
            {successMessage}
          </div>
        )}

        {/* Time until next check-in */}
        {!canCheckIn && !successMessage && lastCheckinAt && (
          <div className="mt-2 text-center text-sm text-muted-foreground flex items-center justify-center gap-1">
            <Clock className="w-3 h-3" />
            Next check-in {timeUntilNext}
          </div>
        )}
      </div>

      {/* Next Reward Preview */}
      <div className="border-t border-border/50 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Next milestone{nextReward.daysAway > 0 ? ` in ${nextReward.daysAway} day${nextReward.daysAway !== 1 ? 's' : ''}` : '!'}
          </span>
          <span className="font-semibold text-foreground">
            +{formatCrystalAmount(nextReward.amount, nextReward.type)} {nextReward.type}
          </span>
        </div>

        {/* Progress bar to next milestone */}
        {nextReward.daysAway > 0 && nextReward.daysAway <= 30 && (
          <div className="mt-2 h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-amber-500 transition-all duration-500"
              style={{
                width: `${Math.min(100, ((30 - nextReward.daysAway) / 30) * 100)}%`
              }}
            />
          </div>
        )}
      </div>

      {/* Milestone Animation (CSS-based) */}
      {result?.isMilestone && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 animate-ping bg-amber-500/10" />
        </div>
      )}
    </div>
  )
}
