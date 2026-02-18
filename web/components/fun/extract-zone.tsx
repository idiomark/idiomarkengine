'use client'

import { Eye, FileJson, Download } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PersonalityProfile } from '@/lib/personalities/schema'

export type ExportFormat = 'json' | 'pcp' | 'md'

export interface ExtractZoneProps {
  extractProfile: PersonalityProfile | null
  isStaged?: boolean
  onStage: (profile: PersonalityProfile) => void
  onExport: (profile: PersonalityProfile, format: ExportFormat) => void
}

export function ExtractZone({
  extractProfile,
  isStaged = false,
  onStage,
  onExport,
}: ExtractZoneProps) {
  return (
    <section className="bg-[#0F0F12]/30">
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="cabinet-label text-[#C9A86C]">Extract</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {extractProfile ? (
            <div className="space-y-4">
              {/* Profile image */}
              <div className="aspect-[3/4] overflow-hidden border border-[#C9A86C]/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={extractProfile.image}
                  alt={extractProfile.name}
                  className="w-full h-full object-cover"
                  style={{ filter: 'sepia(15%) contrast(1.05)' }}
                />
              </div>

              {/* Info */}
              <div>
                <p className="font-serif text-xl" style={{ color: extractProfile.color }}>
                  {extractProfile.name}
                </p>
                <p className="text-xs text-[#8B8578]">{extractProfile.era} - {extractProfile.title}</p>
              </div>

              {/* Spiciness */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#8B8578] uppercase tracking-wider">Spiciness</span>
                <div className="flex gap-1 flex-1">
                  {[1, 2, 3, 4].map((bar) => (
                    <div
                      key={bar}
                      className={cn(
                        "h-1.5 flex-1 transition-colors",
                        bar <= Math.ceil(extractProfile.fun.spiciness / 25)
                          ? "bg-[#C9A86C]"
                          : "bg-[#C9A86C]/10"
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm text-[#C9A86C]">{extractProfile.fun.spiciness}%</span>
              </div>

              {/* Quote */}
              {extractProfile.quote && (
                <div className="relative pl-3 border-l border-[#C9A86C]/20">
                  <p className="text-sm italic text-[#D4D0C8] leading-relaxed">
                    {extractProfile.quote}
                  </p>
                </div>
              )}

              {/* Roast */}
              <div className="p-3 border border-[#C9A86C]/10 bg-[#0A0A0C]">
                <p className="text-[10px] text-[#C9A86C] uppercase tracking-wider mb-1">The Vibe</p>
                <p className="text-sm text-[#E8E4DC]">{extractProfile.fun.roast}</p>
              </div>

              {/* Expertise */}
              <div>
                <p className="text-[10px] text-[#8B8578] uppercase tracking-wider mb-2">Expertise</p>
                <div className="flex flex-wrap gap-1">
                  {extractProfile.profile.expertise.slice(0, 6).map((exp, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 text-[10px] border border-[#C9A86C]/20 text-[#E8E4DC]"
                    >
                      {exp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Export buttons */}
              <div className="space-y-2 mt-4">
                <button
                  type="button"
                  onClick={() => onExport(extractProfile, 'pcp')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#C9A86C] text-[#0A0A0C] text-xs font-mono uppercase tracking-wider hover:bg-[#D4B87A] transition-colors"
                >
                  <FileJson className="w-4 h-4" />
                  Download .pcp.json
                </button>

                <button
                  type="button"
                  onClick={() => onExport(extractProfile, 'md')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-[#C9A86C]/20 text-[#C9A86C] text-xs font-mono uppercase tracking-wider hover:border-[#C9A86C]/40 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download .md
                </button>

                <button
                  type="button"
                  onClick={() => onStage(extractProfile)}
                  className={cn(
                    "w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors",
                    isStaged
                      ? "bg-[#C9A86C]/20 text-[#C9A86C]"
                      : "border border-[#C9A86C]/20 text-[#C9A86C] hover:border-[#C9A86C]/40"
                  )}
                >
                  {isStaged ? 'Staged' : 'Add to Staging'}
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 border border-[#C9A86C]/10 flex items-center justify-center">
                  <Eye className="w-6 h-6 text-[#C9A86C]/30" />
                </div>
                <p className="text-sm text-[#8B8578]">Select a specimen to extract</p>
                <p className="text-[10px] text-[#5A5850] mt-1">Click any specimen from the left panel</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
