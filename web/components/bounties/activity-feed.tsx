'use client';

import { ActivityItem } from '@/lib/bounty-types';
import { formatDistanceToNow } from 'date-fns';
import { GitPullRequest, Gift, UserPlus, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const activityConfig = {
  claim: {
    icon: UserPlus,
    label: 'CLAIMED',
    bgColor: 'bg-secondary',
    iconColor: 'text-foreground',
  },
  submission: {
    icon: GitPullRequest,
    label: 'SUBMITTED',
    bgColor: 'bg-secondary',
    iconColor: 'text-accent',
  },
  completion: {
    icon: CheckCircle,
    label: 'COMPLETED',
    bgColor: 'bg-accent',
    iconColor: 'text-foreground',
  },
  new_bounty: {
    icon: Gift,
    label: 'NEW_BOUNTY',
    bgColor: 'bg-foreground',
    iconColor: 'text-background',
  },
};

interface ActivityFeedProps {
  activities: ActivityItem[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div className="brutal-border bg-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground">
          [ RECENT_ACTIVITY ]
        </h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-accent animate-pulse"></div>
          <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
            LIVE
          </span>
        </div>
      </div>

      <div className="space-y-0">
        {activities.map((activity, index) => {
          const config = activityConfig[activity.type];
          const Icon = config.icon;

          return (
            <div
              key={activity.id}
              className={cn(
                'flex items-start gap-4 py-4',
                index < activities.length - 1 && 'border-b-2 border-border'
              )}
            >
              {/* Icon */}
              <div className={cn(
                'w-10 h-10 brutal-border flex items-center justify-center shrink-0 sharp-shadow',
                config.bgColor
              )}>
                <Icon className={cn('w-5 h-5', config.iconColor)} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-mono-display text-xs uppercase tracking-wider text-accent">
                    @{activity.actor}
                  </span>
                  <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                    {activity.description}
                  </span>
                </div>
                <p className="font-display text-lg font-semibold text-foreground">
                  {activity.bountyName}
                </p>
                <p className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                  {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                </p>
              </div>

              {/* Type Label */}
              <div className="shrink-0 pt-1">
                <span className={cn(
                  'font-mono-display text-xs uppercase tracking-wider px-2 py-1 brutal-border',
                  config.bgColor === 'bg-foreground' ? 'bg-foreground text-background' : 'bg-secondary text-foreground'
                )}>
                  {config.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
