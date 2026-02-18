'use client'

import { cn } from '@/lib/utils'
import { Star, Eye } from 'lucide-react'
import type { PersonalityProfile } from '@/lib/personalities/schema'

interface SpecimenCardProps {
  profile: PersonalityProfile
  onStage: (profile: PersonalityProfile) => void
  isStaged?: boolean
}

export function SpecimenCard({ profile, onStage, isStaged }: SpecimenCardProps) {
  // Get spiciness visualization
  const getSpicinessBars = (level: number) => {
    if (level < 25) return 1
    if (level < 50) return 2
    if (level < 75) return 3
    return 4
  }

  return (
    <button
      type="button"
      onClick={() => onStage(profile)}
      className={cn(
        "group relative w-full text-left p-3 bg-[#141418] border transition-all duration-300",
        isStaged
          ? "border-[#C9A86C] bg-[#C9A86C]/5"
          : "border-[#C9A86C]/10 hover:border-[#C9A86C]/30"
      )}
    >
      {/* Header: Name and Era */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <h3
            className="font-serif text-sm truncate transition-colors"
            style={{ color: isStaged ? profile.color : undefined }}
          >
            {profile.shortName}
          </h3>
          <p className="text-[10px] text-[#8B8578] font-mono tracking-wide truncate">
            {profile.era}
          </p>
        </div>

        {/* Spiciness indicator */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <div className="flex gap-px">
            {[1, 2, 3, 4].map(bar => (
              <div
                key={bar}
                className={cn(
                  "w-1 h-2.5 transition-colors",
                  bar <= getSpicinessBars(profile.fun.spiciness)
                    ? "bg-[#C9A86C]"
                    : "bg-[#1A1A1E]"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Category tag */}
      <div className="mb-2">
        <span className="text-[9px] font-mono text-[#8B8578] tracking-wider uppercase">
          {profile.category}
        </span>
      </div>

      {/* Voice pattern preview */}
      <div className="flex flex-wrap gap-1">
        {profile.profile.voice.patterns.slice(0, 2).map((pattern, i) => (
          <span
            key={i}
            className="text-[9px] px-1.5 py-0.5 border border-[#C9A86C]/20 text-[#8B8578]"
          >
            {pattern}
          </span>
        ))}
      </div>

      {/* Hover indicator */}
      <div className={cn(
        "absolute bottom-0 left-0 right-0 h-0.5 bg-[#C9A86C] transition-transform origin-left",
        "scale-x-0 group-hover:scale-x-100",
        isStaged && "scale-x-100"
      )} />
    </button>
  )
}
