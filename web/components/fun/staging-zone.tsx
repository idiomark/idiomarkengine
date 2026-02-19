'use client'

import { cn } from '@/lib/utils'
import type { PersonalityProfile } from '@/lib/personalities/schema'

export interface StagingZoneProps {
  stagedProfiles: PersonalityProfile[]
  onUnstage: (profileId: string) => void
  onExtract: (profile: PersonalityProfile) => void
  onClearStaging: () => void
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function SpicinessIndicator({ level }: { level: number }) {
  // Convert 0-100 spiciness to 0-4 bars
  const bars = Math.round(level / 25)

  return (
    <div className="flex gap-0.5 items-end" title={`Spiciness: ${level}%`}>
      {[1, 2, 3, 4].map((bar) => (
        <div
          key={bar}
          className={cn(
            "w-1 rounded-sm transition-colors",
            bar <= bars ? "bg-[#C9A86C]" : "bg-[#C9A86C]/20"
          )}
          style={{ height: `${bar * 2 + 2}px` }}
        />
      ))}
    </div>
  )
}

export function StagingZone({
  stagedProfiles,
  onUnstage,
  onExtract,
  onClearStaging,
}: StagingZoneProps) {
  // Find shared expertise (intersection of all staged profiles)
  const sharedExpertise = stagedProfiles.length >= 2
    ? stagedProfiles.reduce((shared, profile) => {
        return shared.filter(exp => profile.profile.expertise.includes(exp))
      }, stagedProfiles[0]?.profile.expertise || [])
    : []

  return (
    <section className="border-r border-[#C9A86C]/10 bg-[#0F0F12]/50">
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-[#C9A86C]/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="cabinet-label text-[#C9A86C]">Staging Area</p>
            <span className="text-[10px] text-[#8B8578]">
              {stagedProfiles.length}/3 specimens
            </span>
          </div>
          {stagedProfiles.length > 0 && (
            <button
              type="button"
              onClick={onClearStaging}
              className="text-[10px] text-[#8B8578] hover:text-[#C9A86C] transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* 3 staging slots */}
          {[0, 1, 2].map((slot) => {
            const profile = stagedProfiles[slot]
            return (
              <div
                key={slot}
                className={cn(
                  "border transition-all min-h-[140px]",
                  profile
                    ? "border-[#C9A86C]/30 bg-[#0A0A0C]"
                    : "border-dashed border-[#C9A86C]/20"
                )}
              >
                {profile ? (
                  <div className="p-3">
                    <div className="flex gap-3">
                      {/* Mini image */}
                      <div className="w-16 h-20 flex-shrink-0 overflow-hidden border border-[#C9A86C]/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={profile.image}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                          style={{ filter: 'sepia(10%)' }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <p className="font-serif text-sm truncate" style={{ color: profile.color }}>
                            {profile.shortName}
                          </p>
                          <SpicinessIndicator level={profile.fun.spiciness} />
                        </div>
                        <p className="text-[9px] text-[#8B8578] mb-2">{profile.era}</p>
                        <div className="flex flex-wrap gap-1">
                          {profile.profile.expertise.slice(0, 3).map((exp, i) => (
                            <span key={i} className="text-[8px] px-1 py-0.5 border border-[#C9A86C]/15 text-[#8B8578]">
                              {exp}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    {/* Action buttons */}
                    <div className="flex justify-between items-center mt-3 pt-2 border-t border-[#C9A86C]/10">
                      <button
                        type="button"
                        onClick={() => onExtract(profile)}
                        className="text-[10px] px-2 py-1 border border-[#C9A86C]/30 text-[#C9A86C] hover:bg-[#C9A86C]/10 transition-colors"
                      >
                        Extract
                      </button>
                      <button
                        type="button"
                        onClick={() => onUnstage(profile.id)}
                        className="text-[10px] text-[#8B8578] hover:text-[#C9A86C] transition-colors"
                        aria-label="Remove from staging"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-[#8B8578]/40 gap-2">
                    <PlusIcon className="w-6 h-6" />
                    <span className="text-xs">Slot {slot + 1}</span>
                  </div>
                )}
              </div>
            )
          })}

          {/* Comparison section - shows when 2+ profiles staged */}
          {stagedProfiles.length >= 2 && (
            <div className="border border-[#C9A86C]/20 bg-[#0A0A0C] p-3 space-y-3">
              <p className="cabinet-label text-[#C9A86C] text-[10px]">Comparison</p>

              {/* Shared expertise */}
              <div>
                <p className="text-[9px] text-[#8B8578] mb-1">Shared Expertise</p>
                {sharedExpertise.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {sharedExpertise.map((exp, i) => (
                      <span key={i} className="text-[8px] px-1.5 py-0.5 bg-[#C9A86C]/10 border border-[#C9A86C]/20 text-[#C9A86C]">
                        {exp}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[8px] text-[#8B8578]/60 italic">No shared expertise found</p>
                )}
              </div>

              {/* Voice patterns comparison */}
              <div>
                <p className="text-[9px] text-[#8B8578] mb-2">Voice Patterns</p>
                <div className="space-y-2">
                  {stagedProfiles.map((profile) => (
                    <div key={profile.id} className="flex items-start gap-2">
                      <span
                        className="text-[8px] font-medium flex-shrink-0 w-16 truncate"
                        style={{ color: profile.color }}
                      >
                        {profile.shortName}:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {profile.profile.voice.patterns.slice(0, 3).map((pattern, i) => (
                          <span key={i} className="text-[7px] px-1 py-0.5 border border-[#C9A86C]/15 text-[#8B8578]">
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

          <p className="text-[10px] text-[#8B8578] text-center">
            Double-click specimens to stage them for comparison
          </p>
        </div>
      </div>
    </section>
  )
}
