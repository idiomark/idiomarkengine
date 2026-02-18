'use client'

import { cn } from '@/lib/utils'
import { Plus, X, ArrowRight, GitCompare } from 'lucide-react'
import type { PersonalityProfile } from '@/lib/personalities/schema'

interface StagingZoneProps {
  stagedProfiles: PersonalityProfile[]
  onUnstage: (profileId: string) => void
  onExtract: (profile: PersonalityProfile) => void
  onClear: () => void
}

export function StagingZone({ stagedProfiles, onUnstage, onExtract, onClear }: StagingZoneProps) {
  // Get spiciness bars
  const getSpicinessBars = (level: number) => {
    if (level < 25) return 1
    if (level < 50) return 2
    if (level < 75) return 3
    return 4
  }

  // Find common expertise between staged profiles
  const commonExpertise = stagedProfiles.length >= 2
    ? stagedProfiles.reduce((common, profile, index) => {
        if (index === 0) return profile.profile.expertise
        return common.filter(e => profile.profile.expertise.includes(e))
      }, [] as string[])
    : []

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[#C9A86C]/10 flex items-center justify-between">
        <div>
          <p className="cabinet-label text-[#C9A86C]">Staging Area</p>
          <p className="text-[10px] text-[#8B8578] mt-0.5">
            {stagedProfiles.length}/3 specimens
          </p>
        </div>
        {stagedProfiles.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] text-[#8B8578] hover:text-[#C9A86C] transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Staging slots */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {/* Empty state */}
        {stagedProfiles.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-12 h-12 border border-dashed border-[#C9A86C]/30 flex items-center justify-center mb-4">
              <Plus className="w-5 h-5 text-[#C9A86C]/40" />
            </div>
            <p className="text-sm text-[#8B8578] mb-1">
              Stage specimens to compare
            </p>
            <p className="text-[10px] text-[#5A5850]">
              Click specimens from the browse area
            </p>
          </div>
        )}

        {/* Staged profiles */}
        {stagedProfiles.map((profile) => (
          <div
            key={profile.id}
            className="group relative p-3 bg-[#141418] border border-[#C9A86C]/20 hover:border-[#C9A86C]/40 transition-colors"
          >
            {/* Remove button */}
            <button
              type="button"
              onClick={() => onUnstage(profile.id)}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3.5 h-3.5 text-[#8B8578] hover:text-[#C9A86C]" />
            </button>

            {/* Profile info */}
            <div className="mb-2">
              <h4 className="font-serif text-sm" style={{ color: profile.color }}>
                {profile.shortName}
              </h4>
              <p className="text-[10px] text-[#8B8578]">{profile.era}</p>
            </div>

            {/* Spiciness */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[9px] text-[#8B8578]">Heat</span>
              <div className="flex gap-px">
                {[1, 2, 3, 4].map(bar => (
                  <div
                    key={bar}
                    className={cn(
                      "w-1 h-2",
                      bar <= getSpicinessBars(profile.fun.spiciness)
                        ? "bg-[#C9A86C]"
                        : "bg-[#1A1A1E]"
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Extract button */}
            <button
              type="button"
              onClick={() => onExtract(profile)}
              className="w-full flex items-center justify-center gap-2 py-2 text-[10px] font-mono text-[#C9A86C] border border-[#C9A86C]/20 hover:border-[#C9A86C] hover:bg-[#C9A86C]/5 transition-all"
            >
              Extract
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ))}

        {/* Comparison section */}
        {stagedProfiles.length >= 2 && (
          <div className="pt-4 border-t border-[#C9A86C]/10">
            <div className="flex items-center gap-2 mb-3">
              <GitCompare className="w-3.5 h-3.5 text-[#C9A86C]" />
              <p className="text-[10px] font-mono text-[#C9A86C] uppercase tracking-wider">
                Comparison
              </p>
            </div>

            {/* Common expertise */}
            {commonExpertise.length > 0 && (
              <div className="mb-3">
                <p className="text-[9px] text-[#8B8578] uppercase tracking-wider mb-1.5">
                  Shared Expertise
                </p>
                <div className="flex flex-wrap gap-1">
                  {commonExpertise.slice(0, 4).map((exp, i) => (
                    <span
                      key={i}
                      className="text-[9px] px-1.5 py-0.5 bg-[#C9A86C]/10 border border-[#C9A86C]/20 text-[#C9A86C]"
                    >
                      {exp}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Voice pattern comparison */}
            <div>
              <p className="text-[9px] text-[#8B8578] uppercase tracking-wider mb-1.5">
                Voice Patterns
              </p>
              <div className="space-y-1.5">
                {stagedProfiles.map((profile) => (
                  <div key={profile.id} className="flex items-center gap-2">
                    <span
                      className="text-[9px] w-16 truncate"
                      style={{ color: profile.color }}
                    >
                      {profile.shortName}
                    </span>
                    <div className="flex flex-wrap gap-1 flex-1">
                      {profile.profile.voice.patterns.slice(0, 2).map((pattern, i) => (
                        <span
                          key={i}
                          className="text-[8px] px-1 py-0.5 border border-[#C9A86C]/15 text-[#8B8578]"
                        >
                          {pattern}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
