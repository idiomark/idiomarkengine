'use client';

import Link from 'next/link';
import { Bounty } from '@/lib/bounty-types';
import { Button } from '@/components/ui/button';
import { Clock, Trophy, Zap, Users, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BountyCardProps {
  bounty: Bounty;
  compact?: boolean;
}

const priorityStyles = {
  P0: 'border-foreground bg-foreground text-background',
  P1: 'border-foreground bg-secondary text-foreground',
  P2: 'border-border bg-card text-muted-foreground',
  P3: 'border-border bg-card/50 text-muted-foreground',
};

const difficultyStyles = {
  easy: 'text-foreground',
  medium: 'text-foreground',
  hard: 'text-accent font-semibold',
};

const statusStyles = {
  open: 'text-accent',
  claimed: 'text-muted-foreground',
  completed: 'text-foreground',
};

export function BountyCard({ bounty, compact = false }: BountyCardProps) {
  return (
    <div className="brutal-border group relative bg-card hover-lift">
      <div className={cn('p-5', compact && 'p-4')}>
        {/* Header: Platform name and badges */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <span className={cn(
                'font-mono-display text-xs uppercase tracking-wider px-2 py-1 border-2',
                priorityStyles[bounty.priority]
              )}>
                {bounty.priority}
              </span>
              <span className={cn(
                'font-mono-display text-xs uppercase tracking-wider',
                statusStyles[bounty.status]
              )}>
                [{bounty.status}]
              </span>
            </div>

            <h3 className="font-display text-2xl font-bold leading-tight mb-2 group-hover:text-accent transition-colors">
              {bounty.displayName}
            </h3>

            <p className="text-sm text-muted-foreground leading-relaxed">
              {bounty.description || `Build an adapter for ${bounty.displayName}`}
            </p>
          </div>

          {/* Score - Brutalist box */}
          <div className="flex flex-col items-end gap-1 shrink-0">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-accent" />
              <span className="font-display text-4xl font-bold">
                {bounty.points}
              </span>
            </div>
            <span className={cn(
              'font-mono-display text-xs uppercase tracking-wider',
              difficultyStyles[bounty.difficulty]
            )}>
              {bounty.difficulty}
            </span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {bounty.tags.slice(0, 5).map((tag) => (
            <span
              key={tag}
              className="font-mono-display text-xs uppercase tracking-wider px-2 py-1 brutal-border bg-secondary hover:bg-foreground hover:text-background transition-colors cursor-pointer"
            >
              {tag}
            </span>
          ))}
          {bounty.tags.length > 5 && (
            <span className="font-mono-display text-xs px-2 py-1 text-muted-foreground">
              +{bounty.tags.length - 5}
            </span>
          )}
        </div>

        {/* Footer: Metadata and action */}
        <div className="flex items-center justify-between pt-4 border-t-2 border-border">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2 font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{bounty.estimatedHours}h est.</span>
            </div>
            {bounty.claimedBy && (
              <div className="flex items-center gap-2 font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>@{bounty.claimedBy}</span>
              </div>
            )}
          </div>

          <Link href={`/bounties/${bounty.platform}`}>
            <Button
              size="sm"
              className={cn(
                'font-mono-display text-xs uppercase tracking-wider px-6 py-3 brutal-border-thick sharp-shadow hover-lift',
                bounty.status === 'open'
                  ? 'bg-foreground text-background hover:bg-accent hover:text-foreground'
                  : 'bg-secondary text-foreground hover:bg-foreground hover:text-background'
              )}
            >
              {bounty.status === 'open' ? (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  CLAIM
                </>
              ) : (
                'VIEW →'
              )}
            </Button>
          </Link>
        </div>
      </div>

      {/* In Progress indicator */}
      {bounty.claimedBy && (
        <div className="absolute top-0 right-0 bg-accent brutal-border-thick border-l-0 border-t-0 border-r-0 px-3 py-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-foreground animate-pulse rounded-full"></span>
            <span className="font-mono-display text-xs uppercase tracking-wider font-semibold">
              IN_PROGRESS
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
