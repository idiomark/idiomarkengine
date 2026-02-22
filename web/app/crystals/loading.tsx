/**
 * Crystals Dashboard Loading State
 *
 * Skeleton loading state matching the page layout with shimmer animation.
 * Provides visual feedback while the page fetches initial data.
 */

import './crystals-theme.css'

export default function Loading() {
  return (
    <div className="crystals-page">
      {/* Ethereal background */}
      <div className="crystals-bg" />

      {/* Main content */}
      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <header className="pt-8 pb-6 px-4 md:px-6">
          <div className="max-w-6xl mx-auto text-center">
            <div className="h-10 w-64 mx-auto mb-2 bg-primary/10 rounded animate-pulse" />
            <div className="h-4 w-96 mx-auto bg-primary/5 rounded animate-pulse" />
          </div>
        </header>

        {/* Crystal Gallery Skeleton */}
        <section className="px-4 md:px-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="crystal-card relative flex flex-col items-center justify-between p-6 min-h-[200px] animate-pulse"
              >
                {/* Crystal icon */}
                <div className="w-12 h-12 rounded-lg bg-white/10 mb-4" />

                {/* Crystal name */}
                <div className="h-6 w-20 bg-white/10 rounded mb-2" />

                {/* Multiplier */}
                <div className="h-3 w-24 bg-white/5 rounded mb-4" />

                {/* Balance */}
                <div className="flex flex-col items-center mb-4">
                  <div className="h-3 w-12 bg-white/5 rounded mb-2" />
                  <div className="h-8 w-16 bg-white/10 rounded" />
                </div>

                {/* Rarity badge */}
                <div className="h-5 w-16 bg-white/10 rounded" />
              </div>
            ))}
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-6xl mx-auto px-4 mb-8">
          <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>

        {/* Status Banner Skeleton */}
        <section className="px-4 md:px-6 mb-8">
          <div className="crystal-status-banner max-w-6xl mx-auto animate-pulse">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-white/10" />
              <div className="h-4 w-20 bg-white/10 rounded" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-white/10" />
              <div className="h-4 w-24 bg-white/10 rounded" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-white/10" />
              <div className="h-4 w-16 bg-white/10 rounded" />
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-6xl mx-auto px-4 mb-8">
          <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>

        {/* Two-column layout for Streak and Feed */}
        <div className="max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Streak Widget Skeleton */}
          <section>
            <div className="crystal-card p-6 animate-pulse">
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-white/10" />
                <div>
                  <div className="h-6 w-32 bg-white/10 rounded mb-1" />
                  <div className="h-4 w-48 bg-white/5 rounded" />
                </div>
              </div>

              {/* Button */}
              <div className="h-12 w-full bg-white/10 rounded-lg mb-4" />

              {/* Next reward */}
              <div className="border-t border-white/10 pt-4">
                <div className="h-4 w-full bg-white/5 rounded mb-2" />
                <div className="h-2 w-48 bg-white/5 rounded" />
              </div>
            </div>
          </section>

          {/* Earnings Feed Skeleton */}
          <section>
            <div className="border border-border/50 rounded-xl bg-card/50 backdrop-blur-sm overflow-hidden animate-pulse">
              {/* Header */}
              <div className="border-b border-border/50 px-4 py-3 bg-muted/30">
                <div className="h-4 w-32 bg-white/10 rounded" />
              </div>

              {/* Event items */}
              <div className="divide-y divide-border/50">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-3 p-3">
                    <div className="w-8 h-8 rounded-full bg-white/10" />
                    <div className="flex-1">
                      <div className="h-4 w-24 bg-white/10 rounded mb-1" />
                      <div className="h-3 w-16 bg-white/5 rounded" />
                    </div>
                    <div className="h-4 w-12 bg-white/10 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
