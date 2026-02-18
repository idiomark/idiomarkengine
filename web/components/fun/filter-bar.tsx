'use client'

import { cn } from '@/lib/utils'
import type { PersonalityCategory } from '@/lib/personalities/schema'
import type { CollectionFilters } from '@/hooks/useCollectionStorage'

export interface FilterBarProps {
  filters: CollectionFilters
  allCategories: PersonalityCategory[]
  totalSpecimens: number
  filteredCount: number
  onSearchChange: (query: string) => void
  onCategoryToggle: (category: PersonalityCategory) => void
  onSpicinessChange: (range: [number, number]) => void
  onClearFilters: () => void
}

export function FilterBar({
  filters,
  allCategories,
  totalSpecimens,
  filteredCount,
  onSearchChange,
  onCategoryToggle,
  onClearFilters,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.searchQuery !== '' ||
    filters.selectedCategories.length > 0 ||
    filters.spicinessRange[0] !== 0 ||
    filters.spicinessRange[1] !== 100

  return (
    <div className="p-4 border-b border-[#C9A86C]/10 space-y-3">
      <div className="flex items-center justify-between">
        <p className="cabinet-label text-[#C9A86C]">Browse Specimens</p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-[10px] text-[#8B8578] hover:text-[#C9A86C] transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Search */}
      <input
        type="text"
        value={filters.searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search specimens..."
        className="w-full bg-[#0A0A0C] border border-[#C9A86C]/20 px-3 py-2 text-sm text-[#E8E4DC] placeholder-[#8B8578] focus:outline-none focus:border-[#C9A86C]/40"
      />

      {/* Category pills */}
      <div className="flex flex-wrap gap-1.5">
        {allCategories.slice(0, 8).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onCategoryToggle(cat)}
            className={cn(
              "px-2 py-0.5 text-[10px] tracking-wide transition-colors",
              filters.selectedCategories.includes(cat)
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
        {filteredCount} of {totalSpecimens} specimens
      </p>
    </div>
  )
}
