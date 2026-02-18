# Collection Room Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform /fun page into a three-zone Collection Room experience where guests browse, stage, and extract personality specimens.

**Architecture:** Three-column layout (Browse → Staging → Extract) with localStorage persistence. Specimen cards with filtering, comparison view in staging, full profile extraction with multiple export formats.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS, Framer Motion, Lucide icons, localStorage

---

## Task 1: Foundation - Three-Zone Layout Structure

**Files:**
- Modify: `web/app/fun/page.tsx`
- Modify: `web/app/fun/cabinet-theme.css`

**Step 1: Create the three-zone layout structure**

Replace the current page structure with a three-column grid layout. Keep the header and footer as-is.

```tsx
// In page.tsx, replace the main content section with:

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
</main>
```

**Step 2: Update header to use logo image**

Replace the text logo with the image logo matching fun-landing:

```tsx
// In the header, replace the logo div with:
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
    <span className="hidden md:inline ml-3 text-[10px] text-[#8B8578] tracking-[0.2em] uppercase">Extraction Tool</span>
  </div>
</Link>
```

Add the Image import at top:
```tsx
import Image from 'next/image'
```

**Step 3: Run dev server to verify layout**

Run: `cd web && pnpm dev`
Expected: Three-column layout visible at http://localhost:3001/fun

**Step 4: Commit**

```bash
git add web/app/fun/page.tsx
git commit -m "feat(fun): add three-zone layout structure for Collection Room"
```

---

## Task 2: Specimen Card Component

**Files:**
- Create: `web/app/fun/components/SpecimenCard.tsx`

**Step 1: Create the SpecimenCard component**

```tsx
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
        "group w-full text-left p-3 bg-[#141418] border transition-all duration-300",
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
```

**Step 2: Add relative positioning to card wrapper**

Update the component wrapper div:
```tsx
<button
  type="button"
  onClick={() => onStage(profile)}
  className={cn(
    "group relative w-full text-left p-3 bg-[#141418] border transition-all duration-300",
    // ... rest unchanged
  )}
>
```

**Step 3: Commit**

```bash
git add web/app/fun/components/SpecimenCard.tsx
git commit -m "feat(fun): add SpecimenCard component"
```

---

## Task 3: Browse Zone with Filtering

**Files:**
- Modify: `web/app/fun/page.tsx`
- Create: `web/app/fun/components/FilterBar.tsx`

**Step 1: Create FilterBar component**

```tsx
'use client'

import { cn } from '@/lib/utils'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { PersonalityCategory } from '@/lib/personalities/schema'

interface FilterBarProps {
  categories: PersonalityCategory[]
  selectedCategories: PersonalityCategory[]
  onCategoryToggle: (category: PersonalityCategory) => void
  searchQuery: string
  onSearchChange: (query: string) => void
  spicinessRange: [number, number]
  onSpicinessChange: (range: [number, number]) => void
}

export function FilterBar({
  categories,
  selectedCategories,
  onCategoryToggle,
  searchQuery,
  onSearchChange,
  spicinessRange,
  onSpicinessChange,
}: FilterBarProps) {
  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B8578]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search specimens..."
          className="w-full pl-9 pr-3 py-2 bg-[#141418] border border-[#C9A86C]/15 text-sm text-[#E8E4DC] placeholder:text-[#5A5850] focus:border-[#C9A86C]/30 focus:outline-none transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-3.5 h-3.5 text-[#8B8578] hover:text-[#C9A86C]" />
          </button>
        )}
      </div>

      {/* Category filters */}
      <div className="space-y-2">
        <p className="text-[10px] font-mono text-[#8B8578] tracking-wider uppercase">
          Collections
        </p>
        <div className="flex flex-wrap gap-1.5">
          {categories.slice(0, 8).map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryToggle(category)}
              className={cn(
                "px-2 py-1 text-[10px] font-mono tracking-wide transition-all",
                selectedCategories.includes(category)
                  ? "bg-[#C9A86C]/10 border border-[#C9A86C]/40 text-[#C9A86C]"
                  : "border border-[#C9A86C]/15 text-[#8B8578] hover:border-[#C9A86C]/30"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Spiciness filter */}
      <div className="space-y-2">
        <p className="text-[10px] font-mono text-[#8B8578] tracking-wider uppercase">
          Spiciness: {spicinessRange[0]} - {spicinessRange[1]}
        </p>
        <input
          type="range"
          min="0"
          max="100"
          value={spicinessRange[1]}
          onChange={(e) => onSpicinessChange([0, parseInt(e.target.value)])}
          className="w-full h-1 bg-[#1A1A1E] rounded-none appearance-none cursor-pointer accent-[#C9A86C]"
        />
      </div>
    </div>
  )
}
```

**Step 2: Add state management to page.tsx**

Add these state hooks after the existing state declarations:

```tsx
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
```

Add imports:
```tsx
import { useMemo } from 'react'
import type { PersonalityCategory, PersonalityProfile } from '@/lib/personalities/schema'
```

**Step 3: Implement staging handlers**

```tsx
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
```

Add import:
```tsx
import { useCallback } from 'react'
```

**Step 4: Commit**

```bash
git add web/app/fun/components/FilterBar.tsx web/app/fun/page.tsx
git commit -m "feat(fun): add filtering and staging state management"
```

---

## Task 4: Staging Zone Component

**Files:**
- Create: `web/app/fun/components/StagingZone.tsx`

**Step 1: Create StagingZone component**

```tsx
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
```

**Step 2: Commit**

```bash
git add web/app/fun/components/StagingZone.tsx
git commit -m "feat(fun): add StagingZone component with comparison view"
```

---

## Task 5: Extract Zone Component

**Files:**
- Create: `web/app/fun/components/ExtractZone.tsx`

**Step 1: Create ExtractZone component**

```tsx
'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Download, MessageSquare, Terminal, FileText, Copy, Check,
  Quote, Star, Eye, Share2, ExternalLink
} from 'lucide-react'
import type { PersonalityProfile } from '@/lib/personalities/schema'

type ExportFormat = 'tavern' | 'pcp' | 'prompt' | 'markdown'

interface ExtractZoneProps {
  profile: PersonalityProfile | null
  onExport: (format: ExportFormat) => Promise<void>
  copiedFormat: ExportFormat | null
}

export function ExtractZone({ profile, onExport, copiedFormat }: ExtractZoneProps) {
  const [showPreview, setShowPreview] = useState(false)

  // Get spiciness visualization
  const getSpiciness = (level: number) => {
    if (level < 25) return { label: 'Mild', bars: 1 }
    if (level < 50) return { label: 'Warm', bars: 2 }
    if (level < 75) return { label: 'Spicy', bars: 3 }
    return { label: 'Volcanic', bars: 4 }
  }

  // Export format options
  const exportFormats: { format: ExportFormat; icon: typeof Download; label: string; desc: string }[] = [
    { format: 'tavern', icon: MessageSquare, label: 'SillyTavern', desc: 'AI roleplay card' },
    { format: 'pcp', icon: Download, label: '.pcp.json', desc: 'Protocol format' },
    { format: 'prompt', icon: Terminal, label: 'System Prompt', desc: 'Cursor/VS Code' },
    { format: 'markdown', icon: FileText, label: 'Markdown', desc: 'Documentation' },
  ]

  if (!profile) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-[#C9A86C]/10">
          <p className="cabinet-label text-[#C9A86C]">Extract</p>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <div className="w-16 h-16 border border-[#C9A86C]/20 flex items-center justify-center mb-4">
            <Download className="w-6 h-6 text-[#C9A86C]/40" />
          </div>
          <p className="text-sm text-[#8B8578] mb-1">
            Select a specimen to extract
          </p>
          <p className="text-[10px] text-[#5A5850]">
            Stage specimens, then click Extract
          </p>
        </div>
      </div>
    )
  }

  const spiciness = getSpiciness(profile.fun.spiciness)

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[#C9A86C]/10">
        <p className="cabinet-label text-[#C9A86C]">Extract</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Specimen header */}
        <div className="pb-4 border-b border-[#C9A86C]/10">
          <p className="text-[10px] font-mono text-[#8B8578] tracking-wider uppercase mb-1">
            SPECIMEN #{String(allPersonalities.indexOf(profile) + 1).padStart(3, '0')} · {profile.category}
          </p>
          <h2 className="font-serif text-2xl mb-1" style={{ color: profile.color }}>
            {profile.name}
          </h2>
          <p className="text-sm text-[#8B8578]">{profile.era} · {profile.title}</p>
        </div>

        {/* Spiciness */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono text-[#8B8578] uppercase tracking-wider">
            Spiciness
          </span>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4].map(bar => (
                <div
                  key={bar}
                  className={cn(
                    "w-2 h-4",
                    bar <= spiciness.bars ? "bg-[#C9A86C]" : "bg-[#1A1A1E]"
                  )}
                />
              ))}
            </div>
            <span className="text-xs text-[#C9A86C]">
              {profile.fun.spiciness}% · {spiciness.label}
            </span>
          </div>
        </div>

        {/* Quote */}
        {profile.quote && (
          <div className="relative pl-4 border-l-2 border-[#C9A86C]/30">
            <Quote className="absolute -left-2 -top-1 w-3 h-3 text-[#C9A86C]/50" />
            <p className="text-sm italic text-[#D4D0C8] leading-relaxed">
              {profile.quote}
            </p>
          </div>
        )}

        {/* The Vibe / Roast */}
        <div className="p-3 bg-[#C9A86C]/5 border-l-2 border-[#C9A86C]">
          <p className="text-[10px] font-mono text-[#C9A86C] uppercase tracking-wider mb-2">
            The Vibe
          </p>
          <p className="text-sm text-[#D4D0C8] leading-relaxed italic">
            &ldquo;{profile.fun.roast}&rdquo;
          </p>
        </div>

        {/* Voice Patterns */}
        <div>
          <p className="text-[10px] font-mono text-[#8B8578] uppercase tracking-wider mb-2">
            Voice Patterns
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profile.profile.voice.patterns.map((pattern, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-1 border border-[#C9A86C]/20 text-[#C9A86C]"
              >
                {pattern}
              </span>
            ))}
          </div>
        </div>

        {/* Expertise */}
        <div>
          <p className="text-[10px] font-mono text-[#8B8578] uppercase tracking-wider mb-2">
            Domains of Knowledge
          </p>
          <div className="flex flex-wrap gap-1.5">
            {profile.profile.expertise.map((exp, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-1"
                style={{
                  borderLeft: `2px solid ${profile.color}`,
                  backgroundColor: `${profile.color}10`,
                  color: profile.color
                }}
              >
                {exp}
              </span>
            ))}
          </div>
        </div>

        {/* Export formats */}
        <div className="pt-4 border-t border-[#C9A86C]/10">
          <p className="text-[10px] font-mono text-[#8B8578] uppercase tracking-wider mb-3">
            Export Formats
          </p>
          <div className="grid grid-cols-2 gap-2">
            {exportFormats.map(({ format, icon: Icon, label, desc }) => (
              <button
                key={format}
                type="button"
                onClick={() => onExport(format)}
                className={cn(
                  "p-3 text-left border transition-all group",
                  copiedFormat === format
                    ? "border-[#C9A86C] bg-[#C9A86C]/10"
                    : "border-[#C9A86C]/15 hover:border-[#C9A86C]/30"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  {copiedFormat === format ? (
                    <Check className="w-3.5 h-3.5 text-[#C9A86C]" />
                  ) : (
                    <Icon className="w-3.5 h-3.5 text-[#C9A86C]" />
                  )}
                  <span className="text-[11px] text-[#E8E4DC]">{label}</span>
                </div>
                <p className="text-[9px] text-[#8B8578]">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Preview toggle */}
        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          className="flex items-center gap-2 text-[10px] text-[#8B8578] hover:text-[#C9A86C] transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          {showPreview ? 'Hide' : 'Show'} JSON Preview
        </button>

        {/* JSON Preview */}
        {showPreview && (
          <pre className="text-[9px] font-mono text-[#8B8578] bg-[#0A0A0C] p-3 border border-[#C9A86C]/10 overflow-x-auto whitespace-pre-wrap">
{`{
  "pcp": "1.0.0",
  "id": "pcp_${profile.id}",
  "name": "${profile.name}",
  "voice": {
    "tone": "${profile.profile.voice.tone}",
    "patterns": ${JSON.stringify(profile.profile.voice.patterns)}
  },
  "expertise": ${JSON.stringify(profile.profile.expertise)},
  "fun": {
    "spiciness": ${profile.fun.spiciness}
  }
}`}
          </pre>
        )}
      </div>
    </div>
  )
}

// Add this at the top of the file for the allPersonalities reference
import { allPersonalities } from '@/lib/personalities'
```

**Step 2: Commit**

```bash
git add web/app/fun/components/ExtractZone.tsx
git commit -m "feat(fun): add ExtractZone component with export options"
```

---

## Task 6: localStorage Persistence

**Files:**
- Create: `web/app/fun/hooks/useCollectionStorage.ts`

**Step 1: Create localStorage hook**

```tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import type { PersonalityCategory } from '@/lib/personalities/schema'

interface CollectionStorage {
  stagedIds: string[]
  recentlyViewed: string[]
  filters: {
    categories: PersonalityCategory[]
    spicinessRange: [number, number]
    search: string
  }
}

const STORAGE_KEY = 'pcp-collection-room'

const defaultStorage: CollectionStorage = {
  stagedIds: [],
  recentlyViewed: [],
  filters: {
    categories: [],
    spicinessRange: [0, 100],
    search: ''
  }
}

export function useCollectionStorage() {
  const [storage, setStorage] = useState<CollectionStorage>(defaultStorage)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        setStorage({ ...defaultStorage, ...parsed })
      }
    } catch (e) {
      console.warn('Failed to load collection storage:', e)
    }
    setIsLoaded(true)
  }, [])

  // Save to localStorage on changes
  useEffect(() => {
    if (!isLoaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storage))
    } catch (e) {
      console.warn('Failed to save collection storage:', e)
    }
  }, [storage, isLoaded])

  // Staging actions
  const stageId = useCallback((id: string) => {
    setStorage(prev => ({
      ...prev,
      stagedIds: prev.stagedIds.includes(id)
        ? prev.stagedIds.filter(i => i !== id)
        : prev.stagedIds.length >= 3
          ? [...prev.stagedIds.slice(1), id]
          : [...prev.stagedIds, id]
    }))
  }, [])

  const unstageId = useCallback((id: string) => {
    setStorage(prev => ({
      ...prev,
      stagedIds: prev.stagedIds.filter(i => i !== id)
    }))
  }, [])

  const clearStaging = useCallback(() => {
    setStorage(prev => ({ ...prev, stagedIds: [] }))
  }, [])

  // Recently viewed
  const addRecentlyViewed = useCallback((id: string) => {
    setStorage(prev => ({
      ...prev,
      recentlyViewed: [id, ...prev.recentlyViewed.filter(i => i !== id)].slice(0, 10)
    }))
  }, [])

  // Filter actions
  const setFilterCategories = useCallback((categories: PersonalityCategory[]) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, categories }
    }))
  }, [])

  const setFilterSpiciness = useCallback((range: [number, number]) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, spicinessRange: range }
    }))
  }, [])

  const setFilterSearch = useCallback((search: string) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, search }
    }))
  }, [])

  return {
    storage,
    isLoaded,
    stageId,
    unstageId,
    clearStaging,
    addRecentlyViewed,
    setFilterCategories,
    setFilterSpiciness,
    setFilterSearch
  }
}
```

**Step 2: Commit**

```bash
git add web/app/fun/hooks/useCollectionStorage.ts
git commit -m "feat(fun): add localStorage persistence hook"
```

---

## Task 7: Integrate All Components

**Files:**
- Modify: `web/app/fun/page.tsx`

**Step 1: Assemble the full page**

Replace the entire page with the integrated version:

```tsx
'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { Zap, ArrowRight, Star, Eye, Download, MessageSquare, Terminal, FileText, Check } from 'lucide-react'

import { allPersonalities, getActiveCategories } from '@/lib/personalities'
import type { PersonalityCategory, PersonalityProfile } from '@/lib/personalities/schema'

import { SpecimenCard } from './components/SpecimenCard'
import { FilterBar } from './components/FilterBar'
import { StagingZone } from './components/StagingZone'
import { ExtractZone } from './components/ExtractZone'
import { useCollectionStorage } from './hooks/useCollectionStorage'

import './cabinet-theme.css'

type ExportFormat = 'tavern' | 'pcp' | 'prompt' | 'markdown'

export default function CollectionRoomPage() {
  const [mounted, setMounted] = useState(false)
  const { storage, isLoaded, stageId, unstageId, clearStaging, setFilterCategories, setFilterSpiciness, setFilterSearch } = useCollectionStorage()

  const [stagedProfiles, setStagedProfiles] = useState<PersonalityProfile[]>([])
  const [extractProfile, setExtractProfile] = useState<PersonalityProfile | null>(null)
  const [copiedFormat, setCopiedFormat] = useState<ExportFormat | null>(null)

  const categories = getActiveCategories(allPersonalities)

  // Sync staged IDs to profiles
  useEffect(() => {
    if (isLoaded) {
      const profiles = storage.stagedIds
        .map(id => allPersonalities.find(p => p.id === id))
        .filter(Boolean) as PersonalityProfile[]
      setStagedProfiles(profiles)
    }
  }, [storage.stagedIds, isLoaded])

  // Filtered profiles
  const filteredProfiles = useMemo(() => {
    return allPersonalities.filter(profile => {
      // Search filter
      if (storage.filters.search) {
        const query = storage.filters.search.toLowerCase()
        const matchesSearch =
          profile.name.toLowerCase().includes(query) ||
          profile.shortName.toLowerCase().includes(query) ||
          profile.profile.expertise.some(e => e.toLowerCase().includes(query))
        if (!matchesSearch) return false
      }

      // Category filter
      if (storage.filters.categories.length > 0 && !storage.filters.categories.includes(profile.category)) {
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

  // Handlers
  const handleStage = useCallback((profile: PersonalityProfile) => {
    stageId(profile.id)
  }, [stageId])

  const handleUnstage = useCallback((profileId: string) => {
    unstageId(profileId)
  }, [unstageId])

  const handleExtract = useCallback((profile: PersonalityProfile) => {
    setExtractProfile(profile)
  }, [])

  const handleCategoryToggle = useCallback((category: PersonalityCategory) => {
    const newCategories = storage.filters.categories.includes(category)
      ? storage.filters.categories.filter(c => c !== category)
      : [...storage.filters.categories, category]
    setFilterCategories(newCategories)
  }, [storage.filters.categories, setFilterCategories])

  // Export handler
  const handleExport = useCallback(async (format: ExportFormat) => {
    if (!extractProfile) return

    try {
      const response = await fetch(`http://localhost:3002/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personality: {
            voice: { tone: { primary: extractProfile.profile.voice.tone }, patterns: extractProfile.profile.voice.patterns, quirks: [] },
            expertise: extractProfile.profile.expertise,
            communication: { style: extractProfile.profile.voice.tone, frequency: 'Thoughtful', topics: [] }
          },
          fun: extractProfile.fun,
          username: extractProfile.name,
          platform: 'character'
        }),
      })

      const data = await response.json()
      let content = '', filename = '', mimeType = 'application/json'

      switch (format) {
        case 'tavern':
          content = JSON.stringify(data, null, 2)
          filename = `${extractProfile.id}-tavern-card.json`
          break
        case 'pcp':
          content = JSON.stringify(data, null, 2)
          filename = `${extractProfile.id}.pcp.json`
          break
        case 'prompt':
          content = data.prompt
          filename = `${extractProfile.id}-system-prompt.txt`
          mimeType = 'text/plain'
          break
        case 'markdown':
          content = data.markdown
          filename = `${extractProfile.id}-pcp-profile.md`
          mimeType = 'text/markdown'
          break
      }

      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)

      setCopiedFormat(format)
      setTimeout(() => setCopiedFormat(null), 2000)
    } catch (error) {
      console.error('Export error:', error)
    }
  }, [extractProfile])

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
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
      <header className="relative z-20 flex items-center justify-between px-6 md:px-8 py-4 border-b border-[#C9A86C]/10">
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
              <span className="hidden md:inline ml-3 text-[10px] text-[#8B8578] tracking-[0.2em] uppercase">Extraction Tool</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-5 text-xs text-[#8B8578] tracking-wide">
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
            ← Gallery
          </Link>
        </div>
      </header>

      {/* Main content - Three zones */}
      <main className={cn(
        "relative z-10 transition-opacity duration-500",
        mounted ? "opacity-100" : "opacity-0"
      )}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px_360px] min-h-[calc(100vh-80px)]">

          {/* Browse Zone */}
          <section className="border-r border-[#C9A86C]/10 overflow-hidden">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-[#C9A86C]/10">
                <p className="cabinet-label text-[#C9A86C]">Browse Specimens</p>
                <p className="text-[10px] text-[#8B8578] mt-0.5">
                  {filteredProfiles.length} of {allPersonalities.length} specimens
                </p>
              </div>

              {/* Filters */}
              <div className="p-4 border-b border-[#C9A86C]/10">
                <FilterBar
                  categories={categories}
                  selectedCategories={storage.filters.categories}
                  onCategoryToggle={handleCategoryToggle}
                  searchQuery={storage.filters.search}
                  onSearchChange={setFilterSearch}
                  spicinessRange={storage.filters.spicinessRange}
                  onSpicinessChange={setFilterSpiciness}
                />
              </div>

              {/* Specimen grid */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-2 gap-3">
                  {filteredProfiles.map(profile => (
                    <SpecimenCard
                      key={profile.id}
                      profile={profile}
                      onStage={handleStage}
                      isStaged={storage.stagedIds.includes(profile.id)}
                    />
                  ))}
                </div>

                {filteredProfiles.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-sm text-[#8B8578]">No specimens match your filters</p>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterCategories([])
                        setFilterSearch('')
                        setFilterSpiciness([0, 100])
                      }}
                      className="mt-2 text-xs text-[#C9A86C] hover:underline"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Staging Zone */}
          <StagingZone
            stagedProfiles={stagedProfiles}
            onUnstage={handleUnstage}
            onExtract={handleExtract}
            onClear={clearStaging}
          />

          {/* Extract Zone */}
          <ExtractZone
            profile={extractProfile}
            onExport={handleExport}
            copiedFormat={copiedFormat}
          />

        </div>
      </main>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add web/app/fun/page.tsx
git commit -m "feat(fun): integrate all Collection Room components"
```

---

## Task 8: Mobile Responsive Design

**Files:**
- Modify: `web/app/fun/page.tsx`
- Modify: `web/app/fun/cabinet-theme.css`

**Step 1: Add mobile tab navigation**

Add state for mobile tab:
```tsx
const [mobileTab, setMobileTab] = useState<'browse' | 'staging' | 'extract'>('browse')
```

Add mobile header with tabs after the main header:
```tsx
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
```

Update the grid to show/hide based on mobile tab:
```tsx
<div className="grid grid-cols-1 lg:grid-cols-[1fr_360px_360px] min-h-[calc(100vh-80px)]">

  {/* Browse Zone - hidden on mobile unless active */}
  <section className={cn(
    "border-r border-[#C9A86C]/10 overflow-hidden",
    "hidden lg:block",
    mobileTab === 'browse' && "block"
  )}>
    {/* ... existing content */}
  </section>

  {/* Staging Zone */}
  <div className={cn(
    "hidden lg:block",
    mobileTab === 'staging' && "block"
  )}>
    <StagingZone ... />
  </div>

  {/* Extract Zone */}
  <div className={cn(
    "hidden lg:block",
    mobileTab === 'extract' && "block"
  )}>
    <ExtractZone ... />
  </div>

</div>
```

**Step 2: Commit**

```bash
git add web/app/fun/page.tsx web/app/fun/cabinet-theme.css
git commit -m "feat(fun): add mobile responsive tab navigation"
```

---

## Task 9: Direct Link Support (?character=X)

**Files:**
- Modify: `web/app/fun/page.tsx`

**Step 1: Add URL parameter handling**

```tsx
import { useSearchParams } from 'next/navigation'

// In component:
const searchParams = useSearchParams()

// On mount, check for character parameter
useEffect(() => {
  const characterId = searchParams.get('character')
  if (characterId && isLoaded) {
    const profile = allPersonalities.find(p => p.id === characterId)
    if (profile) {
      // Stage and set for extraction
      if (!storage.stagedIds.includes(characterId)) {
        stageId(characterId)
      }
      setExtractProfile(profile)
    }
  }
}, [searchParams, isLoaded, stageId, storage.stagedIds])
```

**Step 2: Commit**

```bash
git add web/app/fun/page.tsx
git commit -m "feat(fun): support direct linking via ?character param"
```

---

## Task 10: Final Polish

**Files:**
- Modify: `web/app/fun/cabinet-theme.css`

**Step 1: Add animations and transitions**

```css
/* Add to cabinet-theme.css */

/* Zone entrance animations */
.zone-enter {
  animation: zone-slide-up 0.5s var(--ease-elegant) forwards;
}

@keyframes zone-slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Specimen card hover glow */
.specimen-card:hover {
  box-shadow: 0 0 20px rgba(201, 168, 108, 0.1);
}

/* Scrollbar styling */
.zone-scroll::-webkit-scrollbar {
  width: 4px;
}

.zone-scroll::-webkit-scrollbar-track {
  background: var(--void-surface);
}

.zone-scroll::-webkit-scrollbar-thumb {
  background: var(--gold)/20;
}

.zone-scroll::-webkit-scrollbar-thumb:hover {
  background: var(--gold)/40;
}
```

**Step 2: Run full test**

```bash
cd web && pnpm dev
```

Visit http://localhost:3001/fun and verify:
- [ ] Three zones display correctly on desktop
- [ ] Mobile tabs work
- [ ] Filtering works
- [ ] Staging persists after refresh
- [ ] Export downloads work
- [ ] Direct links (?character=X) work

**Step 3: Final commit**

```bash
git add web/app/fun/
git commit -m "feat(fun): complete Collection Room implementation"
```

---

## Summary

This plan transforms `/fun` into **The Collection Room** - a three-zone curatorial experience:

1. **Browse Zone** - Filterable catalog of 300+ specimens
2. **Staging Zone** - Compare up to 3 specimens side-by-side
3. **Extract Zone** - Full profile with export options

**Key features:**
- localStorage persistence for staging and filters
- Mobile-responsive tabbed navigation
- Direct linking via ?character=X
- Archive aesthetic matching fun-landing
- Export to SillyTavern, PCP, Prompt, Markdown
