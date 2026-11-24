'use client'

/**
 * Activity Feed Component
 *
 * Displays recent activity from the Idiomark community.
 * Used in the developer hub and community pages.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Activity,
  Trophy,
  Sparkles,
  GitBranch,
  Star,
  MessageSquare,
  Code2,
  Zap,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface ActivityEvent {
  id: string
  type: 'bounty_claimed' | 'idiomark_created' | 'pep_proposed' | 'hall_of_fame' | 'forum_post' | 'adapter_built' | 'contribution'
  userId: string
  username: string
  title: string
  description?: string
  points: number
  metadata?: Record<string, any>
  createdAt: string
}

interface ActivityFeedProps {
  activities?: ActivityEvent[]
  showHeader?: boolean
  showViewAll?: boolean
  maxItems?: number
  isLoading?: boolean
  onRefresh?: () => void
}

export function ActivityFeed({
  activities: propActivities,
  showHeader = true,
  showViewAll = true,
  maxItems = 10,
  isLoading = false,
  onRefresh,
}: ActivityFeedProps) {
  const [activities, setActivities] = useState<ActivityEvent[]>(propActivities || [])

  useEffect(() => {
    if (propActivities) {
      setActivities(propActivities.slice(0, maxItems))
    }
  }, [propActivities, maxItems])

  const getActivityIcon = (type: ActivityEvent['type']) => {
    switch (type) {
      case 'bounty_claimed':
        return <Trophy className="w-4 h-4 text-accent" />
      case 'idiomark_created':
        return <Sparkles className="w-4 h-4 text-primary" />
      case 'pep_proposed':
        return <GitBranch className="w-4 h-4 text-blue-400" />
      case 'hall_of_fame':
        return <Star className="w-4 h-4 text-yellow-400" />
      case 'forum_post':
        return <MessageSquare className="w-4 h-4 text-green-400" />
      case 'adapter_built':
        return <Code2 className="w-4 h-4 text-purple-400" />
      case 'contribution':
        return <Zap className="w-4 h-4 text-orange-400" />
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getActivityTypeLabel = (type: ActivityEvent['type']) => {
    switch (type) {
      case 'bounty_claimed':
        return 'Bounty Completed'
      case 'idiomark_created':
        return 'Profile Created'
      case 'pep_proposed':
        return 'PEP Proposed'
      case 'hall_of_fame':
        return 'Hall of Fame'
      case 'forum_post':
        return 'Forum Post'
      case 'adapter_built':
        return 'Adapter Built'
      case 'contribution':
        return 'Contribution'
      default:
        return 'Activity'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString()
  }

  const displayedActivities = activities.slice(0, maxItems)

  return (
    <div className="h-full flex flex-col">
      {showHeader && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/10 archive-border flex items-center justify-center">
              <Activity className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-lg font-light">Live Activity</h2>
              <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
                COMMUNITY_FEED
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onRefresh && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onRefresh}
                className="h-8 w-8 p-0"
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            )}
            {showViewAll && (
              <Link
                href="/community/activity"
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
              <ActivitySkeleton key={i} />
            ))}
          </div>
        ) : displayedActivities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="w-8 h-8 mx-auto mb-3 opacity-50" />
            <p className="font-mono-display text-sm">No recent activity</p>
            <p className="text-xs mt-1">Check back later for updates</p>
          </div>
        ) : (
          <div className="space-y-2">
            {displayedActivities.map((activity) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                icon={getActivityIcon(activity.type)}
                typeLabel={getActivityTypeLabel(activity.type)}
                timeAgo={formatTimeAgo(activity.createdAt)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Component: Activity Item
function ActivityItem({
  activity,
  icon,
  typeLabel,
  timeAgo,
}: {
  activity: ActivityEvent
  icon: React.ReactNode
  typeLabel: string
  timeAgo: string
}) {
  return (
    <div className="flex items-start gap-3 p-3 bg-background/50 rounded-md border border-border/30 hover:border-primary/30 transition-colors group">
      <div className="mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
            {typeLabel}
          </span>
        </div>
        <p className="text-sm">
          <Link
            href={`/u/${activity.username}`}
            className="font-medium text-primary hover:underline"
          >
            @{activity.username}
          </Link>{' '}
          <span className="text-muted-foreground">{activity.title}</span>
        </p>
        {activity.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
            {activity.description}
          </p>
        )}
        <p className="font-mono-display text-[10px] text-muted-foreground mt-1">
          {timeAgo}
        </p>
      </div>
      {activity.points > 0 && (
        <span className="font-mono-display text-xs text-accent bg-accent/10 px-2 py-1 rounded">
          +{activity.points}
        </span>
      )}
    </div>
  )
}

// Component: Loading Skeleton
function ActivitySkeleton() {
  return (
    <div className="flex items-start gap-3 p-3 bg-background/50 rounded-md border border-border/30 animate-pulse">
      <div className="w-4 h-4 bg-muted rounded" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-muted rounded w-1/4" />
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/3" />
      </div>
    </div>
  )
}

// Hook: Fetch activity from API
export function useActivityFeed(limit = 10) {
  const [activities, setActivities] = useState<ActivityEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchActivities = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'
      const response = await fetch(`${apiUrl}/api/v1/activity/recent?limit=${limit}`)

      if (!response.ok) {
        throw new Error('Failed to fetch activities')
      }

      const data = await response.json()

      // Map API response to ActivityEvent format
      const mappedActivities: ActivityEvent[] = (data.events || []).map((event: any) => ({
        id: event.id,
        type: mapEventType(event.eventType),
        userId: event.userId,
        username: event.displayName || 'anonymous',
        title: event.title,
        description: event.description,
        points: event.points || 0,
        metadata: event.metadata,
        createdAt: event.createdAt,
      }))

      setActivities(mappedActivities)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchActivities()
  }, [limit])

  return {
    activities,
    isLoading,
    error,
    refresh: fetchActivities,
  }
}

// Map backend event types to frontend types
function mapEventType(eventType: string): ActivityEvent['type'] {
  const typeMap: Record<string, ActivityEvent['type']> = {
    'contribution': 'contribution',
    'achievement': 'hall_of_fame',
    'milestone': 'bounty_claimed',
    'social': 'forum_post',
  }
  return typeMap[eventType] || 'contribution'
}

export default ActivityFeed
