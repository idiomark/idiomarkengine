'use client'

import { cn } from '@/lib/utils'
import type { PersonalityProfile } from '@/lib/personalities/schema'

export interface StagingZoneProps {
  stagedProfiles: PersonalityProfile[]
  onUnstage: (profileId: string) => void
  onClearStaging: () => void
}

export function StagingZone({
  stagedProfiles,
  onUnstage,
  onClearStaging,
}: StagingZoneProps) {
  return (
    <section className="border-r border-[#C9A86C]/10 bg-[#0F0F12]/50">
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-[#C9A86C]/10 flex items-center justify-between">
          <p className="cabinet-label text-[#C9A86C]">Staging Area</p>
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
        <div className="flex-1 p-4 space-y-4">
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
                  <div className="p-3 flex gap-3">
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
                      <p className="font-serif text-sm truncate" style={{ color: profile.color }}>
                        {profile.shortName}
                      </p>
                      <p className="text-[9px] text-[#8B8578] mb-2">{profile.era}</p>
                      <div className="flex flex-wrap gap-1">
                        {profile.profile.expertise.slice(0, 3).map((exp, i) => (
                          <span key={i} className="text-[8px] px-1 py-0.5 border border-[#C9A86C]/15 text-[#8B8578]">
                            {exp}
                          </span>
                        ))}
                      </div>
                    </div>
                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => onUnstage(profile.id)}
                      className="self-start text-[#8B8578] hover:text-[#C9A86C] transition-colors"
                      aria-label="Remove from staging"
                    >
                      x
                    </button>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-[#8B8578]/40 text-xs">
                    Slot {slot + 1}
                  </div>
                )}
              </div>
            )
          })}

          <p className="text-[10px] text-[#8B8578] text-center">
            Double-click specimens to stage them for comparison
          </p>
        </div>
      </div>
    </section>
  )
}
