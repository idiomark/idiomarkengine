'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Star, Eye } from 'lucide-react'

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
              <div className="p-4 border-b border-[#C9A86C]/10">
                <p className="cabinet-label text-[#C9A86C]">Browse Specimens</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {/* Specimen grid will go here */}
                <p className="text-sm text-[#8B8578]">Specimens will appear here...</p>
              </div>
            </div>
          </section>

          {/* Staging Zone - Center */}
          <section className="border-r border-[#C9A86C]/10 bg-[#0F0F12]/50">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-[#C9A86C]/10">
                <p className="cabinet-label text-[#C9A86C]">Staging Area</p>
              </div>
              <div className="flex-1 p-4">
                {/* Staging slots will go here */}
                <p className="text-sm text-[#8B8578]">Stage specimens to compare...</p>
              </div>
            </div>
          </section>

          {/* Extract Zone - Right */}
          <section className="bg-[#0F0F12]/30">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-[#C9A86C]/10">
                <p className="cabinet-label text-[#C9A86C]">Extract</p>
              </div>
              <div className="flex-1 p-4">
                {/* Extract panel will go here */}
                <p className="text-sm text-[#8B8578]">Select a specimen to extract...</p>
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
