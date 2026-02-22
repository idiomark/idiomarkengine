'use client'

/**
 * EarningsFeed Component
 *
 * Displays a list of recent crystal earning events in reverse chronological order.
 * Supports pagination with "load more" functionality.
 */

import { useState } from 'react'
import { Loader2, Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getEventDisplay, formatRelativeTime, formatCrystalAmount, type CrystalEvent } from '@/lib/crystals/formatting'
import { CRYSTAL_TYPES } from './crystal-types'

/**
 * Props for EarningsFeed
 */
export interface EarningsFeedProps {
  /** Array of crystal events to display */
  events: CrystalEvent[]
  /** Whether feed is currently loading */
  loading: boolean
  /** Whether there are more events to load */
  hasMore: boolean
  /** Callback to load more events */
  onLoadMore: () => void
  /** Optional callback when an event is clicked */
  onEventClick?: (event: CrystalEvent) => void
}

/**
 * Skeleton item for loading state
 */
function EventSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 animate-pulse">
      <div className="w-8 h-8 rounded-full bg-muted" />
      <div className="flex-1 space-y-1">
        <div className="h-4 w-32 bg-muted rounded" />
        <div className="h-3 w-24 bg-muted rounded" />
      </div>
      <div className="h-4 w-16 bg-muted rounded" />
    </div>
  )
}

/**
 * Empty state for new users
 */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Inbox className="w-8 h-8 text-muted-foreground" />
      </div>
      <h4 className="text-lg font-semibold text-foreground mb-1">No earnings yet</h4>
      <p className="text-sm text-muted-foreground max-w-xs">
        Complete your first check-in to start earning crystals!
      </p>
    </div>
  )
}

/**
 * Single event item in the feed
 */
function EventItem({
  event,
  onClick,
}: {
  event: CrystalEvent
  onClick?: () => void
}) {
  const { icon, label, color } = getEventDisplay(event.type)
  const crystalType = CRYSTAL_TYPES[event.crystalType]
  const isMilestone = event.metadata?.isMilestone === true

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-lg transition-all",
        "hover:bg-accent/50 active:scale-[0.98]",
        onClick && "cursor-pointer"
      )}
    >
      {/* Event Icon */}
      <div className={cn(
        "flex items-center justify-center w-8 h-8 rounded-full bg-muted",
        color
      )}>
        {icon}
      </div>

      {/* Event Details */}
      <div className="flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            {label}
          </span>
          {isMilestone && (
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-500 font-medium">
              Milestone
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {formatRelativeTime(event.timestamp)}
        </span>
      </div>

      {/* Amount */}
      <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <span className="text-muted-foreground">+</span>
        <span>{formatCrystalAmount(event.amount, event.crystalType)}</span>
        <span className={cn("text-xs", crystalType.glowColor.replace('0.4', '0.6').replace('0.5', '0.7'))}>
          {crystalType.icon}
        </span>
      </div>
    </button>
  )
}

export function EarningsFeed({
  events,
  loading,
  hasMore,
  onLoadMore,
  onEventClick,
}: EarningsFeedProps) {
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return

    setIsLoadingMore(true)
    try {
      await onLoadMore()
    } finally {
      setIsLoadingMore(false)
    }
  }

  // Show empty state if no events and not loading
  if (events.length === 0 && !loading) {
    return (
      <div className="border border-border/50 rounded-xl bg-card/50 backdrop-blur-sm p-4">
        <EmptyState />
      </div>
    )
  }

  return (
    <div className="border border-border/50 rounded-xl bg-card/50 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="border-b border-border/50 px-4 py-3 bg-muted/30">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
          Recent Earnings
        </h3>
      </div>

      {/* Events List */}
      <div className="divide-y divide-border/50">
        {events.map((event) => (
          <div key={event.id} className="px-2">
            <EventItem
              event={event}
              onClick={onEventClick ? () => onEventClick(event) : undefined}
            />
          </div>
        ))}

        {/* Loading skeleton during initial load */}
        {loading && events.length === 0 && (
          <>
            <EventSkeleton />
            <EventSkeleton />
            <EventSkeleton />
          </>
        )}

        {/* Loading skeleton during load more */}
        {(isLoadingMore || loading) && events.length > 0 && (
          <EventSkeleton />
        )}
      </div>

      {/* Load More Button */}
      {hasMore && events.length > 0 && !loading && (
        <div className="p-3 border-t border-border/50">
          <Button
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            variant="outline"
            className="w-full"
            size="sm"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}

      {/* View Full Ledger Link */}
      {events.length > 0 && !hasMore && (
        <div className="p-3 border-t border-border/50 text-center">
          <button
            type="button"
            className="text-sm text-primary hover:underline font-medium"
            onClick={() => {
              // Navigate to full ledger page
              window.location.href = '/crystals/ledger'
            }}
          >
            View Full Ledger →
          </button>
        </div>
      )}
    </div>
  )
}
