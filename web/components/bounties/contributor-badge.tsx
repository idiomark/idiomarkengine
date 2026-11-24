'use client';

import type { Contributor } from '@/lib/contributor-types';
import { Medal, Trophy, Award, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ContributorBadgeProps {
  contributor: Contributor;
  showRank?: boolean;
  rank?: number;
  compact?: boolean;
}

// Determine badge tier based on contributor's highest tier
function getContributorTier(contributor: Contributor): 'champion' | 'gold' | 'silver' | 'bronze' {
  const counts = contributor.tierCounts;
  if (counts.diamond >= 5) return 'champion';
  if (counts.diamond >= 1) return 'gold';
  if (counts.gold >= 2) return 'gold';
  if (counts.gold >= 1 || counts.silver >= 3) return 'silver';
  return 'bronze';
}

const badgeConfig = {
  champion: {
    icon: Trophy,
    label: 'CHAMPION',
    bgClass: 'bg-accent text-foreground',
  },
  gold: {
    icon: Medal,
    label: 'GOLD',
    bgClass: 'bg-foreground text-background',
  },
  silver: {
    icon: Award,
    label: 'SILVER',
    bgClass: 'bg-secondary text-foreground',
  },
  bronze: {
    icon: Star,
    label: 'BRONZE',
    bgClass: 'bg-card text-foreground',
  },
};

const rankStyles = [
  'bg-accent text-foreground border-foreground',
  'bg-foreground text-background border-foreground',
  'bg-secondary text-foreground border-foreground',
];

export function ContributorBadge({ contributor, showRank, rank, compact = false }: ContributorBadgeProps) {
  const tier = getContributorTier(contributor);
  const config = badgeConfig[tier];
  const Icon = config.icon;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {contributor.avatar ? (
          <img
            src={contributor.avatar}
            alt={contributor.username}
            className="w-8 h-8 rounded-full brutal-border bg-foreground"
          />
        ) : (
          <div className="w-8 h-8 brutal-border bg-foreground text-background flex items-center justify-center font-display font-bold">
            {contributor.username.charAt(0).toUpperCase()}
          </div>
        )}
        <span className="font-mono-display text-sm uppercase tracking-wider">@{contributor.username}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 p-4 brutal-border bg-card hover-lift">
      {/* Rank */}
      {showRank && rank !== undefined && (
        <div className={cn(
          'flex items-center justify-center w-10 h-10 brutal-border font-mono-display text-lg font-bold',
          rank <= 3 ? rankStyles[rank - 1] : 'bg-secondary text-muted-foreground border-border'
        )}>
          {String(rank).padStart(2, '0')}
        </div>
      )}

      {/* Avatar */}
      <div className="relative">
        {contributor.avatar ? (
          <img
            src={contributor.avatar}
            alt={contributor.username}
            className="w-12 h-12 rounded-full brutal-border-thick bg-foreground sharp-shadow"
          />
        ) : (
          <div className="w-12 h-12 brutal-border-thick bg-foreground text-background flex items-center justify-center font-display font-bold text-lg sharp-shadow">
            {contributor.username.charAt(0).toUpperCase()}
          </div>
        )}
        <div className={`absolute -bottom-1 -right-1 p-1 border-2 border-background ${config.bgClass}`}>
          <Icon className="w-3 h-3" />
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-display text-lg font-semibold truncate">@{contributor.username}</p>
        <p className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
          {config.label}
        </p>
      </div>

      {/* Stats - using Idiomark Score instead of USD */}
      <div className="flex items-center gap-6 text-right">
        <div>
          <p className="font-display text-xl font-bold">{contributor.badgeCount}</p>
          <p className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">BADGES</p>
        </div>
        <div>
          <p className="font-display text-xl font-bold text-accent">{contributor.totalScore.toLocaleString()}</p>
          <p className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">Idiomark SCORE</p>
        </div>
      </div>
    </div>
  );
}

// Streak Badge Component
export function StreakBadge({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <div className="flex items-center gap-2 brutal-border bg-accent px-3 py-1.5">
      <div className="w-2 h-2 bg-foreground animate-pulse"></div>
      <span className="font-mono-display text-xs uppercase tracking-wider font-bold">
        {count} STREAK
      </span>
    </div>
  );
}

// Speed Bonus Badge
export function SpeedBonusBadge() {
  return (
    <div className="flex items-center gap-2 brutal-border bg-secondary px-3 py-1.5">
      <span className="text-sm">⚡</span>
      <span className="font-mono-display text-xs uppercase tracking-wider">
        SPEED_BONUS
      </span>
    </div>
  );
}

// Quality Bonus Badge
export function QualityBadge({ coverage }: { coverage: number }) {
  if (coverage < 100) return null;

  return (
    <div className="flex items-center gap-2 brutal-border bg-foreground text-background px-3 py-1.5">
      <span className="text-sm">💎</span>
      <span className="font-mono-display text-xs uppercase tracking-wider">
        100% COVERAGE
      </span>
    </div>
  );
}
