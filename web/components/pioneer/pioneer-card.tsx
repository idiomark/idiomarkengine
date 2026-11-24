'use client'

import { Card } from '@/components/ui/card'
import { PioneerBadge } from './pioneer-badge'
import { Github, Medal, Star, Crown, ExternalLink } from 'lucide-react'
import type { Contributor } from '@/lib/contributor-types'

interface PioneerCardProps {
  contributor: Contributor
  showRank?: boolean
}

const achievementBadges = {
  dualPlatform: { icon: Medal, label: 'Dual Platform' },
  triPlatform: { icon: Star, label: 'Tri Platform' },
  polyglot: { icon: Crown, label: 'Polyglot' },
  legend: { icon: Crown, label: 'Legend' },
}

export function PioneerCard({ contributor, showRank = false }: PioneerCardProps) {
  return (
    <div className="brutal-border bg-card hover:border-primary/50 transition-all duration-300 hover-lift aged-paper">
      {/* Card Content */}
      <div className="p-6">
        {/* Rank Badge */}
        {showRank && (
          <div className="flex items-center justify-center mb-6">
            <div className={`w-14 h-14 flex items-center justify-center font-display text-xl font-bold archive-border-thick sharp-shadow ${
              contributor.rank === 1
                ? 'bg-primary text-background'
                : contributor.rank === 2
                ? 'bg-secondary text-foreground'
                : contributor.rank === 3
                ? 'bg-secondary text-foreground'
                : 'bg-card text-muted-foreground'
            }`}>
              #{contributor.rank}
            </div>
          </div>
        )}

        {/* Profile */}
        <div className="flex flex-col items-center text-center mb-6">
          {contributor.avatar && (
            <div className="relative mb-4">
              <img
                src={contributor.avatar}
                alt={contributor.username}
                className="w-20 h-20 rounded-full archive-border-thick bg-secondary"
              />
              {/* Avatar ring - gold accent */}
              <div className={`absolute inset-0 rounded-full archive-border-thick transition-opacity ${
                contributor.rank <= 3 ? 'border-primary/30' : 'border-transparent'
              }`}></div>
            </div>
          )}

          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-display text-xl font-light text-foreground">{contributor.username}</h3>
            {contributor.earlyAdopter && (
              <span className="font-catalog text-xs bg-accent text-background px-2 py-0.5 archive-border">
                EARLY
              </span>
            )}
          </div>

          {contributor.githubUrl && (
            <a
              href={contributor.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 text-sm group"
            >
              <Github className="w-3 h-3" />
              @{contributor.username}
              <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          )}
        </div>

        {/* Score - Museum Label Style */}
        <div className="text-center mb-6 pb-4 border-b-2 border-border/50">
          <div className="font-catalog text-xs text-primary tracking-[0.2em] mb-2">
            IDIOMARK_SCORE
          </div>
          <p className="font-display text-4xl font-light text-primary">
            {contributor.totalScore.toLocaleString()}
          </p>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 justify-center">
          {contributor.badges.map((badge) => (
            <PioneerBadge
              key={badge.id}
              badge={badge}
            />
          ))}
        </div>

        {/* Achievement Suffixes - Archive Style */}
        {Object.values(contributor.achievements).some(Boolean) && (
          <div className="flex flex-wrap gap-2 justify-center mt-4 pt-4 border-t border-border/30">
            {contributor.achievements.dualPlatform && (
              <span className="text-xs font-mono-display text-foreground bg-card px-2 py-1 archive-border">
                DUAL_PLATFORM
              </span>
            )}
            {contributor.achievements.triPlatform && (
              <span className="text-xs font-mono-display text-foreground bg-card px-2 py-1 archive-border">
                TRI_PLATFORM
              </span>
            )}
            {contributor.achievements.polyglot && (
              <span className="text-xs font-mono-display text-accent bg-primary/10 px-2 py-1 archive-border border-primary">
                POLYGLOT
              </span>
            )}
            {contributor.achievements.legend && (
              <span className="text-xs font-mono-display text-accent bg-primary/10 px-2 py-1 archive-border border-primary flex items-center gap-1">
                <Crown className="w-3 h-3" />
                LEGEND
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Footer - Archival catalog number */}
      <div className="px-6 py-3 bg-primary/5 border-t border-primary/20">
        <div className="font-mono-display text-xs text-muted-foreground tracking-wider">
          PIONEER_ID: {contributor.username.toUpperCase()}_V1.0
        </div>
      </div>
    </div>
  )
}
