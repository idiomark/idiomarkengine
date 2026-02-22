/**
 * CrystalGallery Component
 *
 * Grid layout displaying all 5 crystal cards in a tarot spread formation:
 * - 3 cards on top row
 * - 2 cards on bottom row (centered)
 * - Responsive (stacks vertically on mobile)
 * - Empty state for new users
 * - Loading skeleton state
 */

'use client'

import React from 'react'
import { CrystalCard } from './crystal-card'
import { CRYSTAL_TYPES, type CrystalTypeName } from './crystal-types'
import type { CrystalBalance } from '@/lib/crystals/api'
import { cn } from '@/lib/utils'

export interface CrystalGalleryProps {
  /** Balance object containing all crystal type balances */
  balances: CrystalBalance
  /** Optional click handler for when a crystal card is clicked */
  onCrystalClick?: (type: CrystalTypeName) => void
  /** Loading state */
  loading?: boolean
}

/**
 * Skeleton loader for crystal card
 */
function CrystalCardSkeleton() {
  return (
    <div className="crystal-card relative flex flex-col items-center justify-between p-6 min-h-[200px] animate-pulse">
      <div className="w-12 h-12 rounded-lg bg-white/10 mb-4" />
      <div className="h-6 w-20 bg-white/10 rounded mb-2" />
      <div className="h-3 w-24 bg-white/5 rounded mb-4" />
      <div className="flex flex-col items-center mb-4">
        <div className="h-3 w-12 bg-white/5 rounded mb-2" />
        <div className="h-8 w-16 bg-white/10 rounded" />
      </div>
      <div className="h-5 w-16 bg-white/10 rounded" />
    </div>
  )
}

/**
 * Empty state for new users
 */
function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-white/30"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      </div>
      <h3 className="crystal-title text-xl mb-2">Your Crystal Vault Awaits</h3>
      <p className="crystal-label text-sm max-w-md">
        Complete your first daily check-in to start earning crystals. Build your streak
        and unlock rare rewards!
      </p>
    </div>
  )
}

/**
 * Check if user has any crystals
 */
function hasAnyCrystals(balances: CrystalBalance): boolean {
  return (
    balances.sparkle > 0n ||
    balances.crystal > 0n ||
    balances.prism > 0n ||
    balances.orb > 0n ||
    balances.star > 0n
  )
}

export function CrystalGallery({ balances, onCrystalClick, loading = false }: CrystalGalleryProps) {
  const crystalTypes: CrystalTypeName[] = ['star', 'orb', 'prism', 'crystal', 'sparkle']
  const isEmpty = !hasAnyCrystals(balances)

  if (loading) {
    return (
      <div className="crystal-gallery">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
          {Array.from({ length: 5 }).map((_, index) => (
            <CrystalCardSkeleton key={index} />
          ))}
        </div>
      </div>
    )
  }

  if (isEmpty) {
    return <EmptyState />
  }

  return (
    <div className="crystal-gallery w-full">
      <div
        className={cn(
          'grid gap-4 max-w-6xl mx-auto',
          'grid-cols-1',
          'md:grid-cols-2 lg:grid-cols-3'
        )}
      >
        {/* Top row: 3 cards */}
        {crystalTypes.slice(0, 3).map((type) => (
          <CrystalCard
            key={type}
            type={type}
            balance={balances[type]}
            onClick={() => onCrystalClick?.(type)}
            disabled={false}
          />
        ))}

        {/* Bottom row: 2 cards (centered) */}
        <div className="hidden lg:block" /> {/* Spacer */}
        {crystalTypes.slice(3).map((type) => (
          <CrystalCard
            key={type}
            type={type}
            balance={balances[type]}
            onClick={() => onCrystalClick?.(type)}
            disabled={false}
          />
        ))}
        <div className="hidden lg:block" /> {/* Spacer */}
      </div>
    </div>
  )
}
