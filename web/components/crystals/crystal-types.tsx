/**
 * Crystal Types Registry
 *
 * Defines metadata for all crystal types in the Idiomark ecosystem.
 * This registry provides a single source of truth for crystal display properties.
 */

import type { ReactNode } from 'react'
import { Sparkles, Gem, Diamond, Sparkle, Star } from 'lucide-react'

/**
 * Rarity tiers for crystal types
 */
export type RarityTier = 'common' | 'rare' | 'epic' | 'legendary'

/**
 * Crystal type names
 */
export type CrystalTypeName = 'sparkle' | 'crystal' | 'prism' | 'orb' | 'star'

/**
 * Metadata interface for a crystal type
 */
export interface CrystalTypeMeta {
  /** Display name of the crystal */
  name: string
  /** Multiplier relative to sparkle (base unit) */
  multiplier: number
  /** Rarity tier affecting visual treatment */
  rarity: RarityTier
  /** Icon component for display */
  icon: ReactNode
  /** Primary CSS color */
  color: string
  /** CSS color for ethereal glow effect */
  glowColor: string
}

/**
 * Registry of all crystal types with their metadata
 *
 * Crystal Hierarchy:
 * - Star (1M) = Legendary
 * - Orb (100K) = Epic
 * - Prism (10K) = Rare
 * - Crystal (1K) = Common
 * - Sparkle (1) = Base unit
 */
export const CRYSTAL_TYPES: Record<CrystalTypeName, CrystalTypeMeta> = {
  sparkle: {
    name: 'Sparkle',
    multiplier: 1,
    rarity: 'common',
    icon: <Sparkles className="w-5 h-5" />,
    color: '#C9A86C',
    glowColor: 'rgba(201, 168, 108, 0.4)'
  },
  crystal: {
    name: 'Crystal',
    multiplier: 1000,
    rarity: 'common',
    icon: <Gem className="w-5 h-5" />,
    color: '#C9A86C',
    glowColor: 'rgba(201, 168, 108, 0.4)'
  },
  prism: {
    name: 'Prism',
    multiplier: 10000,
    rarity: 'rare',
    icon: <Diamond className="w-5 h-5" />,
    color: '#93C5FD',
    glowColor: 'rgba(147, 197, 253, 0.5)'
  },
  orb: {
    name: 'Orb',
    multiplier: 100000,
    rarity: 'epic',
    icon: <Sparkle className="w-5 h-5" />,
    color: '#C084FC',
    glowColor: 'rgba(192, 132, 252, 0.5)'
  },
  star: {
    name: 'Star',
    multiplier: 1000000,
    rarity: 'legendary',
    icon: <Star className="w-5 h-5" />,
    color: '#FBBF24',
    glowColor: 'rgba(251, 191, 36, 0.6)'
  }
}

/**
 * Get crystal metadata by type name
 */
export function getCrystalType(type: CrystalTypeName): CrystalTypeMeta {
  return CRYSTAL_TYPES[type]
}

/**
 * Get all crystal types sorted by multiplier (highest first)
 */
export function getCrystalTypesSorted(): Array<{ type: CrystalTypeName } & CrystalTypeMeta> {
  return Object.entries(CRYSTAL_TYPES)
    .map(([type, meta]) => ({ type: type as CrystalTypeName, ...meta }))
    .sort((a, b) => b.multiplier - a.multiplier)
}

/**
 * Format crystal amount for display (e.g., "12.5K", "1.5M")
 */
export function formatCrystalAmount(amount: bigint, type: CrystalTypeName): string {
  const { multiplier, name } = CRYSTAL_TYPES[type]

  // Convert to base units (sparkles)
  const baseAmount = Number(amount) * multiplier

  if (baseAmount >= 1000000) {
    return `${(baseAmount / 1000000).toFixed(1)}M`
  }
  if (baseAmount >= 1000) {
    return `${(baseAmount / 1000).toFixed(1)}K`
  }
  return baseAmount.toString()
}

/**
 * Get rarity tier for a crystal type
 */
export function getCrystalRarity(type: CrystalTypeName): RarityTier {
  return CRYSTAL_TYPES[type].rarity
}

/**
 * Get crystal color for styling
 */
export function getCrystalColor(type: CrystalTypeName): string {
  return CRYSTAL_TYPES[type].color
}

/**
 * Get crystal glow color for ethereal effects
 */
export function getCrystalGlowColor(type: CrystalTypeName): string {
  return CRYSTAL_TYPES[type].glowColor
}
