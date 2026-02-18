'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Star, Eye, FileJson } from 'lucide-react'
import { cn } from '@/lib/utils'

// Import all personalities from the database
import { allPersonalities, getActiveCategories } from '@/lib/personalities'
import type { PersonalityCategory, PersonalityProfile } from '@/lib/personalities/schema'

import './cabinet-theme.css'

export default function CollectionRoomPage() {
  const categories = getActiveCategories(allPersonalities)

  // Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<PersonalityCategory[]>([])
  const [spicinessRange, setSpicinessRange] = useState<[number, number]>([0, 100])

  // Staging state
  const [stagedProfiles, setStagedProfiles] = useState<PersonalityProfile[]>([])

  // Active extraction
  const [extractProfile, setExtractProfile] = useState<PersonalityProfile | null>(null)

  // Get unique categories
  const allCategories = useMemo(() =>
    [...new Set(allPersonalities.map(p => p.category))],
    []
  )

  // Filtered profiles
  const filteredProfiles = useMemo(() => {
    return allPersonalities.filter(profile => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesSearch =
          profile.name.toLowerCase().includes(query) ||
          profile.shortName.toLowerCase().includes(query) ||
          profile.profile.expertise.some(e => e.toLowerCase().includes(query))
        if (!matchesSearch) return false
      }

      // Category filter
      if (selectedCategories.length > 0 && !selectedCategories.includes(profile.category)) {
        return false
      }

      // Spiciness filter
      if (profile.fun.spiciness < spicinessRange[0] || profile.fun.spiciness > spicinessRange[1]) {
        return false
      }

      return true
    })
  }, [searchQuery, selectedCategories, spicinessRange])

  // Staging handlers
  const handleStage = useCallback((profile: PersonalityProfile) => {
    setStagedProfiles(prev => {
      if (prev.find(p => p.id === profile.id)) {
        return prev.filter(p => p.id !== profile.id)
      }
      if (prev.length >= 3) {
        // Replace the oldest
        return [...prev.slice(1), profile]
      }
      return [...prev, profile]
    })
  }, [])

  const handleUnstage = useCallback((profileId: string) => {
    setStagedProfiles(prev => prev.filter(p => p.id !== profileId))
  }, [])

  const handleClearStaging = useCallback(() => {
    setStagedProfiles([])
  }, [])

  const handleExtract = useCallback((profile: PersonalityProfile) => {
    setExtractProfile(profile)
  }, [])

  const handleCategoryToggle = useCallback((category: PersonalityCategory) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    )
  }, [])

  return (
    <div className="cabinet-page">
      {/* Grain texture */}
      <div className="grain-overlay" />

      {/* Archive grid */}
      <div className="fixed inset-0 archive-grid pointer-events-none" />

      {/* Gold accent lines */}
      <div className="gold-line-top" />
      <div className="gold-line-bottom" />

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-8 py-5 border-b border-[#C9A86C]/10">
        <div className="flex items-center gap-6">
          <Link href="/fun-landing" className="group flex items-center gap-3">
            <div className="relative w-10 h-10">
              <Image
                src="/brand/logos/pcp.bl.gld.png"
                alt="PCP"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="font-serif text-lg tracking-wide text-[#E8E4DC]">Collection Room</span>
              <span className="hidden md:inline ml-3 text-[10px] text-[#8B8578] tracking-[0.2em] uppercase">Curator&apos;s Study</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-6 text-xs text-[#8B8578] tracking-wide">
            <span className="flex items-center gap-2">
              <Star className="w-3 h-3 text-[#C9A86C]" />
              {allPersonalities.length} specimens
            </span>
            <span className="flex items-center gap-2">
              <Eye className="w-3 h-3 text-[#C9A86C]" />
              {categories.length} collections
            </span>
          </div>
          <Link
            href="/fun-landing"
            className="px-4 py-2 border border-[#C9A86C]/30 text-[#C9A86C] text-xs font-mono uppercase tracking-wider hover:border-[#C9A86C]/60 transition-colors"
          >
            ← Return to Gallery
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* Three-zone layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px_380px] min-h-[calc(100vh-120px)]">

          {/* Browse Zone - Left */}
          <section className="border-r border-[#C9A86C]/10 overflow-hidden">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-[#C9A86C]/10 space-y-3">
                <p className="cabinet-label text-[#C9A86C]">Browse Specimens</p>

                {/* Search */}
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search specimens..."
                  className="w-full bg-[#0A0A0C] border border-[#C9A86C]/20 px-3 py-2 text-sm text-[#E8E4DC] placeholder-[#8B8578] focus:outline-none focus:border-[#C9A86C]/40"
                />

                {/* Category pills */}
                <div className="flex flex-wrap gap-1.5">
                  {allCategories.slice(0, 6).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryToggle(cat as PersonalityCategory)}
                      className={cn(
                        "px-2 py-0.5 text-[10px] tracking-wide transition-colors",
                        selectedCategories.includes(cat as PersonalityCategory)
                          ? "bg-[#C9A86C] text-[#0A0A0C]"
                          : "border border-[#C9A86C]/25 text-[#8B8578] hover:border-[#C9A86C]/50"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Count */}
                <p className="text-[10px] text-[#8B8578]">
                  {filteredProfiles.length} of {allPersonalities.length} specimens
                </p>
              </div>

              {/* Specimen grid */}
              <div className="flex-1 overflow-y-auto p-3">
                <div className="grid grid-cols-2 gap-2">
                  {filteredProfiles.slice(0, 50).map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => handleExtract(profile)}
                      onDoubleClick={() => handleStage(profile)}
                      className={cn(
                        "group text-left p-2 border transition-all",
                        extractProfile?.id === profile.id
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
                      {stagedProfiles.find(p => p.id === profile.id) && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 bg-[#C9A86C] text-[#0A0A0C] text-[8px] uppercase">
                          Staged
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Staging Zone - Center */}
          <section className="border-r border-[#C9A86C]/10 bg-[#0F0F12]/50">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-[#C9A86C]/10 flex items-center justify-between">
                <p className="cabinet-label text-[#C9A86C]">Staging Area</p>
                {stagedProfiles.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearStaging}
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
                            onClick={() => handleUnstage(profile.id)}
                            className="self-start text-[#8B8578] hover:text-[#C9A86C] transition-colors"
                            aria-label="Remove from staging"
                          >
                            ×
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

          {/* Extract Zone - Right */}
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
                      <p className="text-xs text-[#8B8578]">{extractProfile.era} · {extractProfile.title}</p>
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

                    {/* Export button */}
                    <button
                      type="button"
                      className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-[#C9A86C] text-[#0A0A0C] text-xs font-mono uppercase tracking-wider hover:bg-[#D4B87A] transition-colors"
                    >
                      <FileJson className="w-4 h-4" />
                      Download .pcp.json
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStage(extractProfile)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-[#C9A86C]/20 text-[#C9A86C] text-xs font-mono uppercase tracking-wider hover:border-[#C9A86C]/40 transition-colors"
                    >
                      Add to Staging
                    </button>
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

        </div>

        {/* Footer */}
        <footer className="border-t border-[#C9A86C]/10 py-8 px-6 md:px-8">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-xs text-[#8B8578] tracking-wide">
                All portraits from Wikimedia Commons · Public Domain
              </p>
              <p className="text-[10px] text-[#5A5850] tracking-widest uppercase mt-1">
                A legacy project · Built for a million years
              </p>
            </div>
            <div className="flex items-center gap-6 text-xs text-[#8B8578]">
              <Link href="/" className="hover:text-[#C9A86C] transition-colors">PCP Protocol</Link>
              <Link href="/fun-landing" className="hover:text-[#C9A86C] transition-colors">Gallery</Link>
              <Link href="/elements" className="hover:text-[#C9A86C] transition-colors">Ecosystem</Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
