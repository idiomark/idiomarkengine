'use client'

import React, { useState, useEffect } from 'react'
import { Flame, Calendar, Snowflake } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface StreakInfo {
  current: number
  longest: number
  frozen?: boolean
  lastCheckIn?: Date
  nextCheckIn?: Date
  canCheckIn: boolean
  frozenTokens?: number
}

interface StreakTrackerProps {
  streak: StreakInfo
  onCheckIn?: () => Promise<void>
  loading?: boolean
}

export function StreakTracker({ streak, onCheckIn, loading = false }: StreakTrackerProps) {
  const [isAnimating, setIsAnimating] = useState(false)
  const [countdown, setCountdown] = useState<string>('')

  // Countdown to next check-in
  useEffect(() => {
    if (!streak.nextCheckIn) return

    const updateCountdown = () => {
      const now = new Date()
      const next = new Date(streak.nextCheckIn)
      const diff = next.getTime() - now.getTime()

      if (diff <= 0) {
        setCountdown('Available now!')
        return
      }

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

      setCountdown(`${hours}h ${minutes}m`)
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 60000)

    return () => clearInterval(interval)
  }, [streak.nextCheckIn])

  // Trigger animation on milestone streaks
  useEffect(() => {
    if (streak.current > 0 && (streak.current % 7 === 0 || streak.current % 30 === 0)) {
      setIsAnimating(true)
      const timer = setTimeout(() => setIsAnimating(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [streak.current])

  const handleCheckIn = async () => {
    if (!streak.canCheckIn || !onCheckIn) return

    try {
      await onCheckIn()
      setIsAnimating(true)
      setTimeout(() => setIsAnimating(false), 1000)
    } catch (error) {
      console.error('Check-in failed:', error)
    }
  }

  // Generate calendar for current week
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
  const today = new Date().getDay()

  // Get check-in history for the week (placeholder)
  const weekCheckIns = Array.from({ length: 7 }, (_, i) => {
    if (i < streak.current) return true
    if (i === streak.current && streak.canCheckIn) return 'today'
    return false
  })

  // Milestone messages
  const getMilestoneMessage = () => {
    if (streak.current === 0) return null
    if (streak.current === 1) return 'Started your journey!'
    if (streak.current === 7) return 'One week! Keep it up!'
    if (streak.current === 14) return 'Two weeks! On fire!'
    if (streak.current === 30) return 'A whole month! Incredible!'
    if (streak.current === 100) return 'Century club! Legendary!'
    if (streak.current % 7 === 0) return `${streak.current} days! Unstoppable!`
    return null
  }

  const milestoneMessage = getMilestoneMessage()

  return (
    <div className="border border-border/30 bg-card/70 backdrop-blur-sm p-6 rounded-sm archive-border">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Flame
            className={`w-6 h-6 transition-all duration-500 ${
              isAnimating ? 'scale-125' : ''
            }`}
            style={{
              color: streak.current >= 7 ? '#C9A86C' : '#8B7355',
              filter:
                streak.current >= 7 || isAnimating
                  ? 'drop-shadow(0 0 12px rgba(201, 168, 108, 0.8))'
                  : 'none',
            }}
          />
          <div>
            <h3 className="font-display font-light text-lg text-foreground">
              Daily Streak
            </h3>
            <p className="font-mono text-xs text-muted-foreground/60 uppercase tracking-wider">
              {streak.current} {streak.current === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>

        {streak.frozen && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/30 border border-border/30 rounded-sm">
            <Snowflake className="w-4 h-4 text-primary/60" />
            <span className="font-mono text-xs text-muted-foreground/60">
              {streak.frozenTokens || 0} frozen
            </span>
          </div>
        )}
      </div>

      {/* Milestone Message */}
      {milestoneMessage && isAnimating && (
        <div className="text-center mb-4 animate-entry">
          <p className="font-mono text-sm" style={{ color: '#C9A86C' }}>
            {milestoneMessage}
          </p>
        </div>
      )}

      {/* Week Calendar */}
      <div className="mb-6">
        <div className="flex justify-center gap-2 mb-2">
          {weekDays.map((day, i) => (
            <div
              key={i}
              className={`w-10 h-10 flex items-center justify-center rounded-sm border transition-all duration-300 ${
                weekCheckIns[i] === true
                  ? 'bg-primary/20 border-primary/50 shadow-[0_0_10px_rgba(201,168,108,0.3)]'
                  : weekCheckIns[i] === 'today' && streak.canCheckIn
                  ? 'bg-primary/10 border-primary/30 animate-pulse cursor-pointer hover:bg-primary/20'
                  : weekCheckIns[i] === 'today'
                  ? 'bg-muted/10 border-border/20'
                  : 'bg-muted/5 border-border/10'
              }`}
            >
              <span className="font-mono text-sm">{day}</span>
            </div>
          ))}
        </div>

        {/* Check-in Button */}
        {streak.canCheckIn && onCheckIn && (
          <Button
            onClick={handleCheckIn}
            disabled={loading}
            className="w-full mt-4 font-mono text-xs uppercase tracking-wider"
            style={{
              backgroundColor: '#C9A86C',
              color: '#0F1115',
            }}
          >
            {loading ? 'Claiming...' : 'Claim Daily Crystals'}
          </Button>
        )}

        {!streak.canCheckIn && streak.nextCheckIn && (
          <div className="text-center mt-4">
            <p className="font-mono text-xs text-muted-foreground/60">
              Next check-in: <span className="text-primary">{countdown}</span>
            </p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="border-t border-border/30 pt-4 grid grid-cols-2 gap-4">
        <div className="text-center">
          <p className="font-display text-2xl" style={{ color: '#C9A86C' }}>
            {streak.current}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60">
            Current
          </p>
        </div>
        <div className="text-center">
          <p className="font-display text-2xl" style={{ color: '#8B7355' }}>
            {streak.longest}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60">
            Longest
          </p>
        </div>
      </div>

      {/* Streak Freeze Info */}
      {streak.frozen && streak.frozenTokens && streak.frozenTokens > 0 && (
        <div className="mt-4 p-3 bg-muted/10 border border-border/20 rounded-sm">
          <p className="font-mono text-xs text-muted-foreground/60 text-center">
            <Snowflake className="w-3 h-3 inline mr-1" />
            Streak freeze available - protects your streak if you miss a day
          </p>
        </div>
      )}

      {/* Motivational Message */}
      {!streak.canCheckIn && streak.current === 0 && (
        <div className="mt-4 text-center">
          <p className="font-mono text-xs text-muted-foreground/60">
            Start your streak today! Check in daily to earn bonus crystals.
          </p>
        </div>
      )}
    </div>
  )
}
