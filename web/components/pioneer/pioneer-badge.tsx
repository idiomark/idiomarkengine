'use client'

import { Crown, Flame, Trophy, Sparkles, Medal } from 'lucide-react'
import type { Badge } from '@/lib/contributor-types'

interface PioneerBadgeProps {
  badge: Badge
}

const tierConfig = {
  diamond: {
    bg: 'bg-gradient-to-br from-primary to-accent',
    border: 'border-primary/50',
    glow: 'amber-glow-strong',
    icon: Crown
  },
  gold: {
    bg: 'bg-primary',
    border: 'border-primary/30',
    glow: 'amber-glow',
    icon: Trophy
  },
  silver: {
    bg: 'bg-secondary',
    border: 'border-border',
    glow: '',
    icon: Sparkles
  },
  bronze: {
    bg: 'bg-secondary/60',
    border: 'border-border/50',
    glow: '',
    icon: Medal
  }
}

export function PioneerBadge({ badge }: PioneerBadgeProps) {
  const config = tierConfig[badge.tier]
  const Icon = config.icon

  return (
    <div className="relative group">
      {/* Main Badge - Archival seal style */}
      <div className={`
        ${config.bg} ${config.border} ${config.glow}
        archive-border-thick rounded-sm px-3 py-2 flex items-center gap-2
        transition-all duration-300
        group-hover:scale-105
        group-hover:border-primary
      `}>
        <Icon className="w-4 h-4 text-background" />
        <div className="flex flex-col">
          <span className="text-xs font-bold text-background leading-tight font-mono-display">{badge.title}</span>
          <span className="text-[10px] text-background/80">{badge.platform}</span>
        </div>
        <span className="text-xs font-mono-display text-background/90 ml-1">+{badge.points}</span>
      </div>

      {/* First Builder Bonus Badge - Wax seal style */}
      {badge.firstBuilder && (
        <div className="absolute -top-1.5 -right-1.5">
          <div className="bg-accent archive-border rounded-full p-1 sharp-shadow animate-pulse">
            <Flame className="w-3 h-3 text-background" />
          </div>
        </div>
      )}

      {/* Tooltip - Archive catalog style */}
      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2
        bg-card border border-border text-foreground text-xs px-3 py-2 rounded
        opacity-0 group-hover:opacity-100 transition-opacity
        whitespace-nowrap pointer-events-none z-50 shadow-xl">
        {badge.firstBuilder ? `🔥 First Builder - 2x points! (${badge.points} total)` : `${badge.points} Idiomark Score`}
      </div>
    </div>
  )
}
