'use client'

/**
 * Hall of Fame Component
 *
 * Displays top contributors from the community.
 * Fetches real data from the activity API.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Trophy, Medal, Award, Star, RefreshCw, Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface LeaderboardEntry {
  userId: string
  displayName: string
  avatarUrl: string
  totalPoints: number
  eventCount: number
}

interface HallOfFameProps {
  showHeader?: boolean
  showViewAll?: boolean
  maxItems?: number
}

export function HallOfFame({
  showHeader = true,
  showViewAll = true,
  maxItems = 10,
}: HallOfFameProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchLeaderboard = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'
      const response = await fetch(`${apiUrl}/api/v1/activity/leaderboard?limit=${maxItems}`)

      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard')
      }

      const data = await response.json()
      setLeaderboard(data.leaderboard || [])
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [maxItems])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-400" />
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />
      default:
        return <Star className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500/20 border-yellow-500/50'
    if (rank === 2) return 'bg-gray-400/20 border-gray-400/50'
    if (rank === 3) return 'bg-amber-600/20 border-amber-600/50'
    return 'bg-background/50 border-border/30'
  }

  return (
    <div className="h-full flex flex-col">
      {showHeader && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent/10 archive-border flex items-center justify-center">
              <Trophy className="w-4 h-4 text-accent" />
            </div>
            <div>
              <h2 className="font-display text-lg font-light">Hall of Fame</h2>
              <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
                TOP_CONTRIBUTORS
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchLeaderboard}
              className="h-8 w-8 p-0"
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            {showViewAll && (
              <Link
                href="/community/leaderboard"
                className="text-sm text-muted-foreground hover:text-primary transition-colors font-mono-display"
              >
                View All
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <LeaderboardSkeleton key={i} rank={i + 1} />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8 text-muted-foreground">
            <Trophy className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p className="font-mono-display text-sm">Failed to load leaderboard</p>
            <Button variant="ghost" size="sm" onClick={fetchLeaderboard} className="mt-2">
              Try Again
            </Button>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Trophy className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p className="font-mono-display text-sm">No contributors yet</p>
            <p className="text-xs mt-1">Be the first to contribute!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry, index) => (
              <LeaderboardItem
                key={entry.userId}
                entry={entry}
                rank={index + 1}
                icon={getRankIcon(index + 1)}
                badgeClass={getRankBadge(index + 1)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Component: Leaderboard Item
function LeaderboardItem({
  entry,
  rank,
  icon,
  badgeClass,
}: {
  entry: LeaderboardEntry
  rank: number
  icon: React.ReactNode
  badgeClass: string
}) {
  return (
    <Link
      href={`/u/${entry.displayName}`}
      className={`flex items-center gap-3 p-3 rounded-md border ${badgeClass} hover:border-primary/30 transition-colors group`}
    >
      <div className="flex items-center justify-center w-8 h-8">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-primary group-hover:underline">
            {entry.displayName}
          </span>
          {rank <= 3 && (
            <span className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
              #{rank}
            </span>
          )}
        </div>
        <p className="font-mono-display text-[10px] text-muted-foreground">
          {entry.eventCount} {entry.eventCount === 1 ? 'contribution' : 'contributions'}
        </p>
      </div>
      <div className="text-right">
        <span className="font-mono-display text-lg text-accent">
          {entry.totalPoints.toLocaleString()}
        </span>
        <p className="font-mono-display text-[10px] text-muted-foreground uppercase">
          POINTS
        </p>
      </div>
    </Link>
  )
}

// Component: Loading Skeleton
function LeaderboardSkeleton({ rank }: { rank: number }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-background/50 rounded-md border border-border/30 animate-pulse">
      <div className="w-8 h-8 bg-muted rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-muted rounded w-1/3" />
        <div className="h-3 bg-muted rounded w-1/4" />
      </div>
      <div className="w-16 h-6 bg-muted rounded" />
    </div>
  )
}

// Hook: Fetch leaderboard from API
export function useLeaderboard(limit = 10) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchLeaderboard = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'
      const response = await fetch(`${apiUrl}/api/v1/activity/leaderboard?limit=${limit}`)

      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard')
      }

      const data = await response.json()
      setLeaderboard(data.leaderboard || [])
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [limit])

  return {
    leaderboard,
    isLoading,
    error,
    refresh: fetchLeaderboard,
  }
}

export default HallOfFame
