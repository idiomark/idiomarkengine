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
