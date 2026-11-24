/**
 * Formatting utilities for crystal display and events
 */

import type { ReactNode } from 'react'
import { Flame, Trophy, Gift, GitCommit, MessageSquare, Calendar, Star, Sparkles, Cloud, Award } from 'lucide-react'
import type { CrystalTypeName, RarityTier } from '@/components/crystals/crystal-types'

/**
 * Crystal event type for the feed
 */
export interface CrystalEvent {
  id: string
  type: string // 'user.daily_checkin', 'idiomark.created', etc.
  crystalType: CrystalTypeName
  amount: bigint
  timestamp: Date
  metadata?: Record<string, unknown>
}

/**
 * Event display metadata
 */
export interface EventDisplayMeta {
  icon: ReactNode
  label: string
  color: string
}

/**
 * Get event display metadata (icon, label, color)
 */
export function getEventDisplay(eventType: string): EventDisplayMeta {
  const eventMap: Record<string, EventDisplayMeta> = {
    'user.daily_checkin': {
      icon: <Flame className="w-4 h-4" />,
      label: 'Daily Check-in',
      color: 'text-orange-500',
    },
    'idiomark.created': {
      icon: <Star className="w-4 h-4" />,
      label: 'Idiomark Created',
      color: 'text-yellow-500',
    },
    'forum.post_created': {
      icon: <MessageSquare className="w-4 h-4" />,
      label: 'Forum Post',
      color: 'text-blue-500',
    },
    'git.commit': {
      icon: <GitCommit className="w-4 h-4" />,
      label: 'Git Commit',
      color: 'text-green-500',
    },
    'activity.contribution': {
      icon: <Sparkles className="w-4 h-4" />,
      label: 'Contribution',
      color: 'text-cyan-500',
    },
    'activity.achievement': {
      icon: <Award className="w-4 h-4" />,
      label: 'Achievement',
      color: 'text-purple-500',
    },
    'activity.milestone': {
      icon: <Trophy className="w-4 h-4" />,
      label: 'Milestone',
      color: 'text-amber-500',
    },
    'cloud.adapter_connected': {
      icon: <Cloud className="w-4 h-4" />,
      label: 'Adapter Connected',
      color: 'text-sky-500',
    },
    // Fallback for other event types
    'checkin': {
      icon: <Flame className="w-4 h-4" />,
      label: 'Check-in',
      color: 'text-orange-500',
    },
    'crystal.earned': {
      icon: <Sparkles className="w-4 h-4" />,
      label: 'Earned',
      color: 'text-yellow-500',
    },
    'crystal.received': {
      icon: <Gift className="w-4 h-4" />,
      label: 'Received',
      color: 'text-pink-500',
    },
    'crystal.sent': {
      icon: <Gift className="w-4 h-4" />,
      label: 'Sent',
      color: 'text-gray-500',
    },
  }

  return eventMap[eventType] || {
    icon: <Sparkles className="w-4 h-4" />,
    label: 'Earned',
    color: 'text-gray-500',
  }
}

/**
 * Format relative time (e.g., "just now", "2h ago", "1d ago")
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) {
    return 'just now'
  }
  if (diffMins < 60) {
    return `${diffMins}m ago`
  }
  if (diffHours < 24) {
    return `${diffHours}h ago`
  }
  if (diffDays === 1) {
    return 'yesterday'
  }
  if (diffDays < 7) {
    return `${diffDays}d ago`
  }

  // For dates older than a week, show the actual date
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Get time until next check-in (e.g., "in 5 hours")
 */
export function getTimeUntilNextCheckin(lastCheckinAt: Date | null): string {
  if (!lastCheckinAt) {
    return 'Check in now'
  }

  const now = new Date()
  const last = new Date(lastCheckinAt)

  // Set last check-in to midnight
  last.setHours(0, 0, 0, 0)

  // Calculate tomorrow at midnight
  const tomorrow = new Date(last)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const diffMs = tomorrow.getTime() - now.getTime()

  if (diffMs <= 0) {
    return 'Available now'
  }

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

  if (diffHours >= 24) {
    const diffDays = Math.floor(diffHours / 24)
    return `in ${diffDays} day${diffDays > 1 ? 's' : ''}`
  }

  if (diffHours > 0) {
    return `in ${diffHours}h ${diffMins}m`
  }

  return `in ${diffMins}min`
}

/**
 * Format crystal amount for display
 */
export function formatCrystalAmount(amount: bigint, type: CrystalTypeName): string {
  const num = Number(amount)

  // Handle zero
  if (num === 0) {
    return '0'
  }

  if (type === 'sparkle') {
    // Use Intl.NumberFormat for large number formatting
    if (num >= 1000000000) {
      return new Intl.NumberFormat('en-US', {
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(num)
    }
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`
    }
    return num.toString()
  }

  // For other types, show the raw number since they're already in their units
  // But still use formatting for large numbers
  if (num >= 1000000) {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num)
  }

  return num.toString()
}

/**
 * Get rarity tier for a crystal type
 *
 * @param type - Crystal type name
 * @returns Rarity tier (common, rare, epic, legendary)
 */
export function getCrystalRarity(type: CrystalTypeName): RarityTier {
  const rarityMap: Record<CrystalTypeName, RarityTier> = {
    sparkle: 'common',      // Base unit
    crystal: 'common',      // 1x multiplier
    prism: 'rare',          // 10x multiplier
    orb: 'epic',            // 100x multiplier
    star: 'legendary',      // 1000x multiplier
  }

  return rarityMap[type] || 'common'
}
