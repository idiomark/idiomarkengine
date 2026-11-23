/**
 * CrystalsDashboard Client Component
 *
 * Client-side component that manages state and interactivity for the crystals dashboard.
 * Composes all sub-components and handles real-time updates after check-in.
 */

'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/providers/auth-provider'
import { CrystalGallery } from './crystal-gallery'
import { StatusBanner } from './status-banner'
import { StreakWidget } from './streak-widget'
import { EarningsFeed } from './earnings-feed'
import { performDailyCheckin, canUserCheckIn, type CrystalBalance, type StreakInfo, type CheckinResult } from '@/lib/crystals/api'
import type { CrystalEvent } from '@/lib/crystals/formatting'
import type { CrystalTypeName } from './crystal-types'
import '@/app/crystals/crystals-theme.css'

export interface CrystalsDashboardProps {
  /** Initial crystal balance from server */
  initialBalance: CrystalBalance
  /** Initial streak info from server */
  initialStreak: StreakInfo
  /** Initial events from server */
  initialEvents: CrystalEvent[]
  /** Whether there are more events to load */
  hasMoreEvents: boolean
  /** Next reward info */
  nextReward: {
    type: CrystalTypeName
    amount: bigint
    daysAway: number
  }
}

export function CrystalsDashboard({
  initialBalance,
  initialStreak,
  initialEvents,
  hasMoreEvents,
  nextReward: initialNextReward,
}: CrystalsDashboardProps) {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()

  // State management
  const [balance, setBalance] = useState<CrystalBalance>(initialBalance)
  const [streak, setStreak] = useState<StreakInfo>(initialStreak)
  const [events, setEvents] = useState<CrystalEvent[]>(initialEvents)
  const [hasMore, setHasMore] = useState(hasMoreEvents)
  const [nextReward, setNextReward] = useState(initialNextReward)

  // Check if user can check in
  const [canCheckInToday, setCanCheckInToday] = useState<boolean>(false)

  // Update check-in eligibility when user or streak changes
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      canUserCheckIn(user.id).then(setCanCheckInToday)
    }
  }, [isAuthenticated, user?.id])

  // Redirect to login if not authenticated
  // TODO: Re-enable when auth is properly configured
  // useEffect(() => {
  //   if (!isAuthenticated) {
  //     router.push('/login')
  //   }
  // }, [isAuthenticated, router])

  // Don't render if not authenticated (redirect will happen)
  // TODO: Re-enable when auth is properly configured
  // if (!isAuthenticated) {
  //   return null
  // }

  // Handle check-in action
  const handleCheckIn = useCallback(async (): Promise<CheckinResult> => {
    if (!user?.id) {
      return {
        success: false,
        currentStreak: 0,
        longestStreak: 0,
        crystalType: 'sparkle',
        amount: 0n,
        isMilestone: false,
        error: 'Not authenticated',
      }
    }

    try {
      const result = await performDailyCheckin(user.id)

      if (result.success) {
        // Optimistic UI update
        setStreak(prev => ({
          ...prev,
          currentStreak: result.currentStreak,
          longestStreak: result.longestStreak,
          totalCheckins: prev.totalCheckins + 1,
          lastCheckinAt: new Date(),
        }))

        // Update balance with earned crystals
        if (result.amount > 0n) {
          setBalance(prev => ({
            ...prev,
            [result.crystalType]: prev[result.crystalType] + result.amount,
          }))
        }

        // Add new event to feed
        const newEvent: CrystalEvent = {
          id: `checkin-${Date.now()}`,
          type: result.isMilestone ? 'streak.milestone' : 'user.daily_checkin',
          crystalType: result.crystalType,
          amount: result.amount,
          timestamp: new Date(),
          metadata: {
            isMilestone: result.isMilestone,
            streak: result.currentStreak,
          },
        }
        setEvents(prev => [newEvent, ...prev])

        // Update next reward
        const newNextReward = await import('@/lib/crystals/api').then(m => m.getNextReward(result.currentStreak))
        setNextReward(newNextReward)

        setCanCheckInToday(false)
      }

      return result
    } catch (error) {
      console.error('Check-in error:', error)
      return {
        success: false,
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        crystalType: 'sparkle',
        amount: 0n,
        isMilestone: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }, [user?.id, streak])

  // Handle load more events
  const handleLoadMore = useCallback(async () => {
    if (!user?.id || !hasMore) return

    try {
      const { getEarningsLedger } = await import('@/lib/crystals/api')
      const result = await getEarningsLedger(user.id, 10, events.length)

      setEvents(prev => [...prev, ...result.events])
      setHasMore(result.hasMore)
    } catch (error) {
      console.error('Load more error:', error)
    }
  }, [user?.id, hasMore, events.length])

  // Handle crystal card click (for future features)
  const handleCrystalClick = useCallback((type: CrystalTypeName) => {
    console.log('Crystal clicked:', type)
    // Future: open detail modal, marketplace, etc.
  }, [])

  // Handle event click
  const handleEventClick = useCallback((event: CrystalEvent) => {
    console.log('Event clicked:', event)
    // Future: show event details
  }, [])

  return (
    <div className="crystals-page">
      {/* Ethereal background */}
      <div className="crystals-bg" />

      {/* Main content */}
      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <header className="pt-8 pb-6 px-4 md:px-6">
          <div className="max-w-6xl mx-auto">
            <h1 className="crystal-title text-3xl md:text-4xl text-center mb-2">
              YOUR CRYSTAL VAULT
            </h1>
            <p className="crystal-label text-center text-sm">
              Earn crystals through daily check-ins and build your collection
            </p>
          </div>
        </header>

        {/* Crystal Gallery */}
        <section className="px-4 md:px-6 mb-8">
          <CrystalGallery
            balances={balance}
            onCrystalClick={handleCrystalClick}
          />
        </section>

        {/* Divider */}
        <div className="max-w-6xl mx-auto px-4 mb-8">
          <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>

        {/* Status Banner */}
        <section className="px-4 md:px-6 mb-8">
          <StatusBanner
            streak={streak.currentStreak}
            rank="Early Adopter"
            totalBalance={balance}
          />
        </section>

        {/* Divider */}
        <div className="max-w-6xl mx-auto px-4 mb-8">
          <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>

        {/* Two-column layout for Streak and Feed */}
        <div className="max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Streak Widget */}
          <section>
            <StreakWidget
              currentStreak={streak.currentStreak}
              longestStreak={streak.longestStreak}
              totalCheckins={streak.totalCheckins}
              canCheckIn={canCheckInToday}
              lastCheckinAt={streak.lastCheckinAt}
              onCheckIn={handleCheckIn}
              nextReward={nextReward}
            />
          </section>

          {/* Earnings Feed */}
          <section>
            <EarningsFeed
              events={events}
              loading={false}
              hasMore={hasMore}
              onLoadMore={handleLoadMore}
              onEventClick={handleEventClick}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
