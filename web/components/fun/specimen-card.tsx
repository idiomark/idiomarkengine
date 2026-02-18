'use client'

import { cn } from '@/lib/utils'
import type { PersonalityProfile } from '@/lib/personalities/schema'

export interface SpecimenCardProps {
  profile: PersonalityProfile
  isStaged?: boolean
  isExtracted?: boolean
  onExtract?: (profile: PersonalityProfile) => void
  onStage?: (profile: PersonalityProfile) => void
}

export function SpecimenCard({
  profile,
  isStaged = false,
  isExtracted = false,
  onExtract,
  onStage,
}: SpecimenCardProps) {
  const handleClick = () => {
    onExtract?.(profile)
  }

  const handleDoubleClick = () => {
    onStage?.(profile)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      className={cn(
        "group text-left p-2 border transition-all w-full",
        isExtracted
          ? "border-[#C9A86C] bg-[#C9A86C]/10"
          : "border-[#C9A86C]/10 hover:border-[#C9A86C]/30 hover:bg-[#C9A86C]/5"
      )}
    >
      {/* Mini image */}
      <div className="aspect-[3/4] mb-2 overflow-hidden border border-[#C9A86C]/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.image}
          alt={profile.name}
          className="w-full h-full object-cover"
          style={{ filter: 'sepia(10%)' }}
        />
      </div>
      <p className="font-serif text-sm truncate" style={{ color: profile.color }}>
        {profile.shortName}
      </p>
      <p className="text-[9px] text-[#8B8578] truncate">{profile.era}</p>

      {/* Staged indicator */}
      {isStaged && (
        <span className="inline-block mt-1 px-1.5 py-0.5 bg-[#C9A86C] text-[#0A0A0C] text-[8px] uppercase">
          Staged
        </span>
      )}
    </button>
  )
}
