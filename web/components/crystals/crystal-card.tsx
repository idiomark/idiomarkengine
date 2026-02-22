/**
 * CrystalCard Component
 *
 * Displays a single crystal type as a premium collectible card with:
 * - Crystal icon from registry
 * - Crystal name and rarity badge
 * - Balance in human-readable format
 * - Multiplier subtitle
 * - Hover effects (glass morphism sheen + subtle scale)
 * - Disabled state with "Coming Soon" badge
 */

'use client'

import React from 'react'
import { CRYSTAL_TYPES, type CrystalTypeName, type RarityTier } from './crystal-types'
import { formatCrystalAmount } from '@/lib/crystals/formatting'
import { cn } from '@/lib/utils'

export interface CrystalCardProps {
  /** Crystal type to display */
  type: CrystalTypeName
  /** Raw balance as bigint from API */
  balance: bigint
  /** Optional click handler for future features */
  onClick?: () => void
  /** Whether this crystal type is disabled (feature-gated) */
  disabled?: boolean
}

/**
 * Get rarity label for display
 */
function getRarityLabel(rarity: RarityTier): string {
  switch (rarity) {
    case 'common':
      return 'Common'
    case 'rare':
      return 'Rare'
    case 'epic':
      return 'Epic'
    case 'legendary':
      return 'Legendary'
    default:
      return 'Unknown'
  }
}

/**
 * Format multiplier for display (e.g., "1,000,000 per unit")
 */
function formatMultiplier(multiplier: number): string {
  if (multiplier >= 1000000) {
    return `${(multiplier / 1000000).toFixed(0)}M per unit`
  }
  if (multiplier >= 1000) {
    return `${(multiplier / 1000).toFixed(0)}K per unit`
  }
  return `${multiplier} per unit`
}

export function CrystalCard({ type, balance, onClick, disabled = false }: CrystalCardProps) {
  const crystalMeta = CRYSTAL_TYPES[type]
  const { name, multiplier, rarity, icon, color } = crystalMeta

  const formattedBalance = formatCrystalAmount(balance, type)
  const multiplierText = formatMultiplier(multiplier)
  const rarityLabel = getRarityLabel(rarity)

  const cardContent = (
    <div
      className={cn(
        'crystal-card relative flex flex-col items-center justify-between p-6 min-h-[200px]',
        'transition-all duration-300',
        disabled && 'opacity-60 cursor-not-allowed',
        !disabled && 'cursor-pointer'
      )}
      data-rarity={rarity}
      onClick={!disabled ? onClick : undefined}
      role={!disabled ? 'button' : undefined}
      tabIndex={!disabled ? 0 : undefined}
      aria-label={`${name} crystal card${disabled ? ', coming soon' : ''}`}
    >
      {/* Crystal Icon */}
      <div className={cn('crystal-icon mb-4', `crystal-icon--${rarity}`)}>
        <div style={{ color }}>{icon}</div>
      </div>

      {/* Crystal Name */}
      <h3 className="crystal-title text-lg mb-2">{name}</h3>

      {/* Multiplier Subtitle */}
      <p className="crystal-subtitle text-xs mb-4">{multiplierText}</p>

      {/* Balance Display */}
      <div className="flex flex-col items-center mb-4">
        <span className="crystal-label text-xs mb-1">Balance</span>
        <span className="crystal-balance crystal-balance--small">
          {formattedBalance}
        </span>
      </div>

      {/* Rarity Badge */}
      <span
        className={cn(
          'crystal-rarity',
          `crystal-rarity--${rarity}`
        )}
      >
        {rarityLabel}
      </span>

      {/* Disabled Overlay */}
      {disabled && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10">
          <span className="crystal-rarity crystal-rarity--common">
            Coming Soon
          </span>
        </div>
      )}
    </div>
  )

  return cardContent
}
