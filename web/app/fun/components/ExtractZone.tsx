'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Copy,
  Check,
  FileJson,
  FileText,
  MessageSquare,
  Download,
  ChevronDown,
  ChevronUp,
  Flame,
} from 'lucide-react'
import type { PersonalityProfile } from '@/lib/personalities/schema'

export type ExportFormat = 'tavern' | 'idiomark' | 'prompt' | 'markdown'

interface ExtractZoneProps {
  profile: PersonalityProfile | null
  onExport: (format: ExportFormat) => Promise<void>
  copiedFormat: ExportFormat | null
}

export function ExtractZone({ profile, onExport, copiedFormat }: ExtractZoneProps) {
  const [showJson, setShowJson] = useState(false)

  // Get spiciness bars visualization
  const getSpicinessBars = (level: number) => {
    if (level < 25) return 1
    if (level < 50) return 2
    if (level < 75) return 3
    return 4
  }

  // Get spiciness label
  const getSpicinessLabel = (level: number) => {
    if (level < 25) return 'Mild'
    if (level < 50) return 'Medium'
    if (level < 75) return 'Hot'
    return 'Extra Hot'
  }

  // Export format buttons config
  const exportFormats: Array<{ format: ExportFormat; label: string; icon: React.ReactNode }> = [
    { format: 'tavern', label: 'SillyTavern', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { format: 'idiomark', label: 'Idiomark', icon: <FileJson className="w-3.5 h-3.5" /> },
    { format: 'prompt', label: 'System Prompt', icon: <FileText className="w-3.5 h-3.5" /> },
    { format: 'markdown', label: 'Markdown', icon: <Download className="w-3.5 h-3.5" /> },
  ]

  // Empty state
  if (!profile) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="cabinet-label text-[#C9A86C]">Extract</p>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <div className="w-16 h-20 border border-dashed border-[#C9A86C]/30 flex items-center justify-center mb-4">
            <Copy className="w-6 h-6 text-[#C9A86C]/40" />
          </div>
          <p className="text-sm text-[#8B8578] mb-1">
            Select a specimen to extract
          </p>
          <p className="text-[10px] text-[#5A5850] max-w-[200px]">
            Click on any specimen card to view its full details and export options
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[#C9A86C]/10">
        <p className="cabinet-label text-[#C9A86C]">Extract Specimen</p>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Specimen header */}
        <div className="p-4 border-b border-[#C9A86C]/10">
          {/* Specimen number and category */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-[9px] font-mono text-[#8B8578] uppercase tracking-wider">
              Specimen #{profile.id.slice(0, 6).toUpperCase()}
            </span>
            <span className="text-[9px] px-2 py-0.5 bg-[#C9A86C]/10 border border-[#C9A86C]/20 text-[#C9A86C]">
              {profile.category}
            </span>
          </div>

          {/* Name and title */}
          <h2 className="font-serif text-2xl mb-1" style={{ color: profile.color }}>
            {profile.name}
          </h2>
          <p className="text-sm text-[#8B8578]">{profile.title}</p>
          <p className="text-[10px] text-[#5A5850] mt-1">{profile.era}</p>
        </div>

        {/* Spiciness visualization */}
        <div className="p-4 border-b border-[#C9A86C]/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#C9A86C]" />
              <span className="text-[10px] font-mono text-[#C9A86C] uppercase tracking-wider">
                Spiciness
              </span>
            </div>
            <span className="text-[10px] text-[#8B8578]">
              {profile.fun.spiciness}/100
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className={cn(
                    'w-3 h-5 transition-colors',
                    bar <= getSpicinessBars(profile.fun.spiciness)
                      ? 'bg-[#C9A86C]'
                      : 'bg-[#1A1A1E]'
                  )}
                />
              ))}
            </div>
            <span className="text-[10px] text-[#8B8578] italic">
              {getSpicinessLabel(profile.fun.spiciness)}
            </span>
          </div>
        </div>

        {/* Quote */}
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="text-[9px] font-mono text-[#8B8578] uppercase tracking-wider mb-2">
            Notable Quote
          </p>
          <blockquote className="text-sm text-[#E8E4DC] italic leading-relaxed">
            &ldquo;{profile.quote}&rdquo;
          </blockquote>
        </div>

        {/* The Vibe (Roast) */}
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="text-[9px] font-mono text-[#8B8578] uppercase tracking-wider mb-2">
            The Vibe
          </p>
          <p className="text-xs text-[#8B8578] leading-relaxed">
            {profile.fun.roast}
          </p>
        </div>

        {/* Voice patterns */}
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="text-[9px] font-mono text-[#8B8578] uppercase tracking-wider mb-2">
            Voice Patterns
          </p>
          <p className="text-xs text-[#C9A86C] mb-2 italic">
            {profile.profile.voice.tone}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profile.profile.voice.patterns.map((pattern, i) => (
              <span
                key={i}
                className="text-[9px] px-2 py-1 border border-[#C9A86C]/20 text-[#8B8578] hover:border-[#C9A86C]/40 transition-colors"
              >
                {pattern}
              </span>
            ))}
          </div>
        </div>

        {/* Expertise domains */}
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="text-[9px] font-mono text-[#8B8578] uppercase tracking-wider mb-2">
            Expertise Domains
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profile.profile.expertise.map((exp, i) => (
              <span
                key={i}
                className="text-[9px] px-2 py-1 bg-[#C9A86C]/10 border border-[#C9A86C]/15 text-[#C9A86C]"
              >
                {exp}
              </span>
            ))}
          </div>
        </div>

        {/* Export format buttons */}
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="text-[9px] font-mono text-[#8B8578] uppercase tracking-wider mb-3">
            Export Format
          </p>
          <div className="grid grid-cols-2 gap-2">
            {exportFormats.map(({ format, label, icon }) => (
              <button
                key={format}
                type="button"
                onClick={() => onExport(format)}
                className={cn(
                  'flex items-center justify-center gap-2 px-3 py-2.5 border transition-all',
                  copiedFormat === format
                    ? 'border-[#C9A86C] bg-[#C9A86C]/10 text-[#C9A86C]'
                    : 'border-[#C9A86C]/20 text-[#8B8578] hover:border-[#C9A86C]/50 hover:text-[#C9A86C]'
                )}
              >
                {copiedFormat === format ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  icon
                )}
                <span className="text-[10px] font-mono uppercase tracking-wide">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* JSON preview toggle */}
        <div className="p-4">
          <button
            type="button"
            onClick={() => setShowJson(!showJson)}
            className="flex items-center justify-between w-full text-left group"
          >
            <span className="text-[9px] font-mono text-[#8B8578] uppercase tracking-wider group-hover:text-[#C9A86C] transition-colors">
              JSON Preview
            </span>
            {showJson ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#8B8578] group-hover:text-[#C9A86C] transition-colors" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#8B8578] group-hover:text-[#C9A86C] transition-colors" />
            )}
          </button>

          {showJson && (
            <div className="mt-3 p-3 bg-[#0A0A0C] border border-[#C9A86C]/10 overflow-x-auto">
              <pre className="text-[10px] font-mono text-[#8B8578] leading-relaxed whitespace-pre-wrap">
                {JSON.stringify(profile, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
