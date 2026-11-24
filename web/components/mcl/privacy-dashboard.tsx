'use client';

/**
 * Privacy Dashboard - Recent Activity Component
 *
 * Displays recent access events for a user's Idiomark data.
 * Part of the Machine Consumer Loop (MCL) privacy controls.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  fetchAuditEvents,
  AuditEvent,
  AuditEventsResponse,
  getSectionName,
  formatTimeAgo,
  getAccessorIcon,
  getAccessorLabel,
  getAuthMethodLabel,
  formatPurpose,
} from '@/lib/mcl-api';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface RecentActivityProps {
  idiomarkId: string;
  limit?: number;
  className?: string;
}

type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export function RecentActivity({ idiomarkId, limit = 10, className }: RecentActivityProps) {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setLoadingState('loading');
    setError(null);

    try {
      const response: AuditEventsResponse = await fetchAuditEvents(idiomarkId, { limit });
      setEvents(response.events);
      setLoadingState('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load activity');
      setLoadingState('error');
    }
  }, [idiomarkId, limit]);

  useEffect(() => {
    if (idiomarkId) {
      loadEvents();
    }
  }, [idiomarkId, limit, loadEvents]);

  // Loading state
  if (loadingState === 'loading') {
    return (
      <Card className={cn('w-full', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="animate-pulse">Loading...</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex gap-4">
                <div className="w-12 h-12 bg-muted rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/3" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (loadingState === 'error') {
    return (
      <Card className={cn('w-full', className)}>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={loadEvents}
              className="text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (events.length === 0) {
    return (
      <Card className={cn('w-full', className)}>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            View who has accessed your Idiomark data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-4xl mb-4">{'\u{1F512}'}</p>
            <p>No recent activity</p>
            <p className="text-sm mt-2">
              When AI systems or platforms access your Idiomark, it will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Success state with events
  return (
    <Card className={cn('w-full', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              {events.length} access event{events.length !== 1 ? 's' : ''} recorded
            </CardDescription>
          </div>
          <button
            onClick={loadEvents}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Refresh activity"
          >
            Refresh
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {events.map((event) => (
            <EventCard key={event.event_id} event={event} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface EventCardProps {
  event: AuditEvent;
}

function EventCard({ event }: EventCardProps) {
  const [expanded, setExpanded] = useState(false);

  const accessorIcon = getAccessorIcon(event.accessor.type);
  const accessorLabel = getAccessorLabel(event.accessor.type);
  const timeAgo = formatTimeAgo(event.timestamp);
  const purpose = formatPurpose(event.access_details.purpose);
  const authLabel = getAuthMethodLabel(event.authentication.method);

  return (
    <div
      className="border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer"
      onClick={() => setExpanded(!expanded)}
      onKeyDown={(e) => e.key === 'Enter' && setExpanded(!expanded)}
      tabIndex={0}
      role="button"
      aria-expanded={expanded}
    >
      {/* Main row */}
      <div className="flex items-start gap-3">
        {/* Accessor icon */}
        <div className="text-2xl shrink-0" role="img" aria-label={accessorLabel}>
          {accessorIcon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Name and verified badge */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium truncate">
              {event.accessor.name}
            </span>
            {event.accessor.verified && (
              <Badge variant="secondary" className="text-xs">
                Verified
              </Badge>
            )}
          </div>

          {/* Time and purpose */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <span>{timeAgo}</span>
            <span aria-hidden="true">&#8226;</span>
            <span className="truncate">{purpose}</span>
          </div>

          {/* Sections read (compact) */}
          <div className="flex items-center gap-1 mt-2 flex-wrap">
            <span className="text-xs text-muted-foreground">Read:</span>
            {event.access_details.sections_read.slice(0, 3).map((section) => (
              <Badge key={section} variant="outline" className="text-xs">
                {getSectionName(section)}
              </Badge>
            ))}
            {event.access_details.sections_read.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{event.access_details.sections_read.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Expand indicator */}
        <div className="text-muted-foreground shrink-0">
          {expanded ? '\u25B2' : '\u25BC'}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="mt-4 pt-4 border-t space-y-3">
          {/* Authentication method */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Authentication:</span>
            <Badge variant="outline">{authLabel}</Badge>
            {event.authentication.biometric_confidence && (
              <span className="text-xs text-muted-foreground">
                ({Math.round(event.authentication.biometric_confidence * 100)}% confidence)
              </span>
            )}
          </div>

          {/* All sections */}
          <div className="text-sm">
            <span className="text-muted-foreground">All sections accessed:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {event.access_details.sections_read.map((section) => (
                <Badge key={section} variant="outline" className="text-xs">
                  {getSectionName(section)}
                </Badge>
              ))}
            </div>
          </div>

          {/* Bytes accessed */}
          <div className="text-sm text-muted-foreground">
            Data accessed: {formatBytes(event.access_details.bytes_accessed)}
          </div>

          {/* Event ID */}
          <div className="text-xs text-muted-foreground font-mono">
            Event ID: {event.event_id}
          </div>

          {/* User feedback if exists */}
          {event.user_feedback && (
            <div className="text-sm border-t pt-3 mt-3">
              <span className="text-muted-foreground">Your feedback:</span>
              {event.user_feedback.reported_issue && (
                <Badge variant="destructive" className="ml-2">Issue Reported</Badge>
              )}
              {event.user_feedback.revoked_permission && (
                <Badge variant="destructive" className="ml-2">Permission Revoked</Badge>
              )}
              {event.user_feedback.satisfaction_score !== undefined && (
                <span className="ml-2">Rating: {event.user_feedback.satisfaction_score}/5</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 bytes';
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default RecentActivity;
