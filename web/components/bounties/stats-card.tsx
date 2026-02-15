'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  delay?: number;
  className?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, delay = 0, className }: StatsCardProps) {
  const delayClass = delay === 0 ? '' : `animate-entry-${Math.floor(delay * 10)}`;

  return (
    <div
      className={cn(
        'brutal-border-thick bg-secondary p-6 hover-lift animate-entry',
        delayClass,
        className
      )}
    >
      {/* Icon Badge */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 brutal-border bg-accent flex items-center justify-center sharp-shadow">
          <Icon className="w-6 h-6 text-foreground" />
        </div>
        <span className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground">
          {title}
        </span>
      </div>

      {/* Value */}
      <div className="font-display text-5xl md:text-6xl font-bold leading-none mb-2">
        {value}
      </div>

      {/* Trend */}
      {trend && (
        <div className="flex items-center gap-2">
          <div className={cn(
            'w-2 h-2',
            trend.positive ? 'bg-accent' : 'bg-muted-foreground'
          )}></div>
          <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
            {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}
