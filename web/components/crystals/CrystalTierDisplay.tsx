'use client'

import React from 'react'

export type CrystalType = 'sparkle' | 'crystal' | 'prism' | 'orb' | 'star'

export interface CrystalTier {
  type: CrystalType
  emoji: string
  label: string
  shortLabel: string
  color: string
  baseUnitValue: number
}

export const CRYSTAL_TIERS: Record<CrystalType, CrystalTier> = {
  sparkle: {
    type: 'sparkle',
    emoji: '✨',
    label: 'Sparkles',
    shortLabel: 'SPK',
    color: '#E8D5A8',
    baseUnitValue: 1,
  },
  crystal: {
    type: 'crystal',
    emoji: '💎',
    label: 'Crystals',
    shortLabel: 'CRY',
    color: '#C9A86C',
    baseUnitValue: 1000,
  },
  prism: {
    type: 'prism',
    emoji: '◇',
    label: 'Prisms',
    shortLabel: 'PRM',
    color: '#8B7355',
    baseUnitValue: 10000,
  },
  orb: {
    type: 'orb',
    emoji: '🔮',
    label: 'Orbs',
    shortLabel: 'ORB',
    color: '#5C7A6C',
    baseUnitValue: 100000,
  },
  star: {
    type: 'star',
    emoji: '⭐',
    label: 'Stars',
    shortLabel: 'STR',
    color: '#D4A574',
    baseUnitValue: 1000000,
  },
}

interface CrystalTierDisplayProps {
  type: CrystalType
  amount: number
  showLabel?: boolean
  compact?: boolean
  showProgress?: boolean
  progress?: number // 0-100, percentage filled toward next tier
  className?: string
}

export function CrystalTierDisplay({
  type,
  amount,
  showLabel = true,
  compact = false,
  showProgress = false,
  progress = 0,
  className = '',
}: CrystalTierDisplayProps) {
  const tier = CRYSTAL_TIERS[type]

  if (compact) {
    return (
      <div className={`flex items-center gap-1.5 ${className}`}>
        <span className="text-lg" style={{ color: tier.color }}>{tier.emoji}</span>
        <span className="font-mono text-sm font-medium" style={{ color: tier.color }}>
          {amount.toLocaleString()}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60">
          {tier.shortLabel}
        </span>
      </div>
    )
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Crystal Icon with Glow */}
      <div
        className="relative mb-2 transition-all duration-300 hover:scale-105"
        style={{ color: tier.color }}
      >
        <span className="text-3xl drop-shadow-lg">{tier.emoji}</span>
        {type === 'star' && (
          <div
            className="absolute inset-0 blur-xl opacity-30"
            style={{ backgroundColor: tier.color }}
          />
        )}
      </div>

      {/* Amount */}
      <div
        className="font-mono text-2xl font-medium tracking-tight mb-1"
        style={{ color: tier.color }}
      >
        {amount.toLocaleString()}
      </div>

      {/* Label */}
      {showLabel && (
        <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/60">
          {tier.label}
        </div>
      )}

      {/* Progress Bar */}
      {showProgress && (
        <div className="w-full mt-2 h-1 bg-muted/30 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              backgroundColor: tier.color,
            }}
          />
        </div>
      )}
    </div>
  )
}
