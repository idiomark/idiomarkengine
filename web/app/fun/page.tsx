'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Star, Eye } from 'lucide-react'
import { cn } from '@/lib/utils'

// Import all personalities from the database
import {
  allPersonalities,
  getActiveCategories,
  getById,
} from '@/lib/personalities'
import type { PersonalityCategory, PersonalityProfile } from '@/lib/personalities/schema'

// Import collection room components
import { SpecimenCard } from '@/components/fun/specimen-card'
import { FilterBar } from '@/components/fun/filter-bar'
import { StagingZone } from '@/components/fun/staging-zone'
import { ExtractZone, type ExportFormat } from '@/components/fun/extract-zone'

// Import the localStorage hook
import { useCollectionStorage } from '@/hooks/useCollectionStorage'

import './cabinet-theme.css'

export default function CollectionRoomPage() {
  return (
    <Suspense>
      <CollectionRoomContent />
    </Suspense>
  )
}

function CollectionRoomContent() {
  const categories = getActiveCategories()
  const searchParams = useSearchParams()

  // Use the localStorage hook for state management
  const {
    storage,
    isLoaded,
    setSearchQuery,
    toggleCategory,
    setSpicinessRange,
    clearFilters,
    stageProfile,
    unstageProfile,
    clearStaging,
    setExtractedProfile,
  } = useCollectionStorage()

  // Mobile tab state
  const [mobileTab, setMobileTab] = useState<'browse' | 'staging' | 'extract'>('browse')

  // Derive staged profiles from IDs
  const [stagedProfiles, setStagedProfiles] = useState<PersonalityProfile[]>([])

  // Sync staged profiles from storage.stagedIds
  useEffect(() => {
    const profiles = storage.stagedIds
      .map(id => getById(allPersonalities, id))
      .filter((p): p is PersonalityProfile => p !== undefined)
    setStagedProfiles(profiles)
  }, [storage.stagedIds])

  // Handle direct link with ?character=X parameter
  useEffect(() => {
    const characterId = searchParams.get('character')
    if (characterId && isLoaded) {
      const profile = allPersonalities.find(p => p.id === characterId)
      if (profile) {
        // Stage the profile if not already staged
        if (!storage.stagedIds.includes(characterId)) {
          stageProfile(profile)
        }
        // Set for extraction
        setExtractedProfile(profile)
        // On mobile, switch to extract tab
        setMobileTab('extract')
      }
    }
  }, [searchParams, isLoaded, storage.stagedIds, stageProfile, setExtractedProfile])

  // Derive extracted profile from ID
  const extractProfile = useMemo(() => {
    if (!storage.extractedId) return null
    return getById(allPersonalities, storage.extractedId) || null
  }, [storage.extractedId])

  // Get unique categories
  const allCategories = useMemo(() =>
    [...new Set(allPersonalities.map(p => p.category))],
    []
  )

  // Filtered profiles based on storage.filters
  const filteredProfiles = useMemo(() => {
    return allPersonalities.filter(profile => {
      // Search filter
      if (storage.filters.searchQuery) {
        const query = storage.filters.searchQuery.toLowerCase()
        const matchesSearch =
          profile.name.toLowerCase().includes(query) ||
          profile.shortName.toLowerCase().includes(query) ||
          profile.profile.expertise.some(e => e.toLowerCase().includes(query))
        if (!matchesSearch) return false
      }

      // Category filter
      if (storage.filters.selectedCategories.length > 0 &&
          !storage.filters.selectedCategories.includes(profile.category)) {
        return false
      }

      // Spiciness filter
      if (profile.fun.spiciness < storage.filters.spicinessRange[0] ||
          profile.fun.spiciness > storage.filters.spicinessRange[1]) {
        return false
      }

      return true
    })
  }, [storage.filters])

  // Export handler
  const handleExport = useCallback(async (profile: PersonalityProfile, format: ExportFormat) => {
    try {
      const response = await fetch(`http://localhost:3002/api/export/${format}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profile),
      })

      if (!response.ok) {
        throw new Error('Export failed')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${profile.id}.${format === 'idiomark' ? 'idiomark.json' : format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export error:', error)
      // Fallback: download the profile directly as JSON
      const dataStr = JSON.stringify(profile, null, 2)
      const blob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${profile.id}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }, [])

  // Handlers
  const handleExtract = useCallback((profile: PersonalityProfile) => {
    setExtractedProfile(profile)
  }, [setExtractedProfile])

  const handleStage = useCallback((profile: PersonalityProfile) => {
    stageProfile(profile)
  }, [stageProfile])

  const handleUnstage = useCallback((profileId: string) => {
    unstageProfile(profileId)
  }, [unstageProfile])

  const handleClearStaging = useCallback(() => {
    clearStaging()
  }, [clearStaging])

  const handleCategoryToggle = useCallback((category: PersonalityCategory) => {
    toggleCategory(category)
  }, [toggleCategory])

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query)
  }, [setSearchQuery])

  // Show loading state
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] flex items-center justify-center">
        <div className="text-[#8B8578] text-sm">Loading collection...</div>
      </div>
    )
  }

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
                src="/brand/logos/idiomark.icon.rust.png"
                alt="Idiomark"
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
            Return to Gallery
          </Link>
        </div>
      </header>

      {/* Mobile tab navigation */}
      <div className="lg:hidden border-b border-[#C9A86C]/10 flex">
        {[
          { id: 'browse' as const, label: 'Browse', count: filteredProfiles.length },
          { id: 'staging' as const, label: 'Staging', count: stagedProfiles.length },
          { id: 'extract' as const, label: 'Extract', count: extractProfile ? 1 : 0 },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={cn(
              "flex-1 py-3 text-xs font-mono uppercase tracking-wider transition-colors",
              mobileTab === tab.id
                ? "text-[#C9A86C] border-b-2 border-[#C9A86C]"
                : "text-[#8B8578]"
            )}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-1.5 text-[10px]">({tab.count})</span>
            )}
          </button>
        ))}
      </div>

      <main className="relative z-10">
        {/* Three-zone layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px_380px] min-h-[calc(100vh-120px)]">

          {/* Browse Zone - Left */}
          <section className={cn(
            "border-r border-[#C9A86C]/10 overflow-hidden",
            "hidden lg:block",
            mobileTab === 'browse' && "block"
          )}>
            <div className="h-full flex flex-col">
              {/* FilterBar */}
              <FilterBar
                filters={storage.filters}
                allCategories={allCategories}
                totalSpecimens={allPersonalities.length}
                filteredCount={filteredProfiles.length}
                onSearchChange={handleSearchChange}
                onCategoryToggle={handleCategoryToggle}
                onSpicinessChange={setSpicinessRange}
                onClearFilters={clearFilters}
              />

              {/* Specimen grid */}
              <div className="flex-1 overflow-y-auto p-3">
                <div className="grid grid-cols-2 gap-2">
                  {filteredProfiles.slice(0, 50).map((profile) => (
                    <SpecimenCard
                      key={profile.id}
                      profile={profile}
                      isStaged={stagedProfiles.some(p => p.id === profile.id)}
                      isExtracted={extractProfile?.id === profile.id}
                      onExtract={handleExtract}
                      onStage={handleStage}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Staging Zone - Center */}
          <div className={cn(
            "hidden lg:block",
            mobileTab === 'staging' && "block"
          )}>
            <StagingZone
              stagedProfiles={stagedProfiles}
              onUnstage={handleUnstage}
              onExtract={handleExtract}
              onClearStaging={handleClearStaging}
            />
          </div>

          {/* Extract Zone - Right */}
          <div className={cn(
            "hidden lg:block",
            mobileTab === 'extract' && "block"
          )}>
            <ExtractZone
              extractProfile={extractProfile}
              isStaged={extractProfile ? stagedProfiles.some(p => p.id === extractProfile.id) : false}
              onStage={handleStage}
              onExport={handleExport}
            />
          </div>

        </div>

        {/* Footer */}
        <footer className="border-t border-[#C9A86C]/10 py-8 px-6 md:px-8">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-xs text-[#8B8578] tracking-wide">
                All portraits from Wikimedia Commons - Public Domain
              </p>
              <p className="text-[10px] text-[#5A5850] tracking-widest uppercase mt-1">
                A legacy project - Built for a million years
              </p>
            </div>
            <div className="flex items-center gap-6 text-xs text-[#8B8578]">
              <Link href="/" className="hover:text-[#C9A86C] transition-colors">Idiomark</Link>
              <Link href="/fun-landing" className="hover:text-[#C9A86C] transition-colors">Gallery</Link>
              <Link href="/elements" className="hover:text-[#C9A86C] transition-colors">Ecosystem</Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
