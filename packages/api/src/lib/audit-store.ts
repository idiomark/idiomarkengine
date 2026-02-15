/**
 * Audit Store
 *
 * Stores and retrieves access audit events for the MCL Privacy Dashboard.
 * In-memory implementation for development; would use PostgreSQL in production.
 */

export interface Accessor {
  type: 'robot' | 'platform' | 'emergency_service';
  id: string;
  name: string;
  verified: boolean;
}

export interface AccessDetails {
  sections_read: number[];
  bytes_accessed: number;
  purpose: string;
}

export interface Authentication {
  method: 'pcp_token' | 'biometric_face' | 'biometric_voice' | 'proximity_nfc';
  token_id?: string;
  biometric_confidence?: number;
}

export interface UserFeedback {
  reported_issue: boolean;
  satisfaction_score?: number;
  revoked_permission: boolean;
}

export interface AuditEvent {
  event_id: string;
  timestamp: string;
  accessor: Accessor;
  access_details: AccessDetails;
  authentication: Authentication;
  user_feedback?: UserFeedback;
}

export interface GetEventsOptions {
  limit?: number;
  offset?: number;
  from?: string;
  to?: string;
  accessor_type?: string;
}

export interface AuditSummary {
  total_access_events: number;
  unique_robots: number;
  unique_platforms: number;
  most_accessed_sections: number[];
  time_range: { from: string; to: string };
}

export class AuditStore {
  // In-memory for development, would use PostgreSQL in production
  private events: Map<string, AuditEvent[]> = new Map();

  async storeEvent(userPcpId: string, event: AuditEvent): Promise<void> {
    if (!this.events.has(userPcpId)) {
      this.events.set(userPcpId, []);
    }

    const userEvents = this.events.get(userPcpId)!;
    userEvents.push(event);
  }

  async getEvents(
    userPcpId: string,
    options: GetEventsOptions = {}
  ): Promise<{ events: AuditEvent[]; summary: AuditSummary }> {
    let userEvents = this.events.get(userPcpId) || [];

    // Filter by time range
    if (options.from || options.to) {
      const from = options.from ? new Date(options.from).getTime() : 0;
      const to = options.to ? new Date(options.to).getTime() : Infinity;

      userEvents = userEvents.filter(e => {
        const time = new Date(e.timestamp).getTime();
        return time >= from && time <= to;
      });
    }

    // Filter by accessor type
    if (options.accessor_type) {
      userEvents = userEvents.filter(e => e.accessor.type === options.accessor_type);
    }

    // Generate summary from all filtered events (before pagination)
    const summary = this.generateSummary(userEvents);

    // Pagination
    const offset = options.offset || 0;
    const limit = options.limit ?? 50;
    const paginatedEvents = userEvents.slice(offset, offset + limit);

    return { events: paginatedEvents, summary };
  }

  private generateSummary(events: AuditEvent[]): AuditSummary {
    const uniqueRobots = new Set<string>();
    const uniquePlatforms = new Set<string>();
    const sectionCounts = new Map<number, number>();

    for (const event of events) {
      if (event.accessor.type === 'robot') {
        uniqueRobots.add(event.accessor.id);
      } else if (event.accessor.type === 'platform') {
        uniquePlatforms.add(event.accessor.id);
      }

      for (const section of event.access_details.sections_read) {
        sectionCounts.set(section, (sectionCounts.get(section) || 0) + 1);
      }
    }

    const mostAccessedSections = Array.from(sectionCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(e => e[0]);

    const timestamps = events.map(e => e.timestamp).sort();
    const timeRange = {
      from: timestamps[0] || new Date().toISOString(),
      to: timestamps[timestamps.length - 1] || new Date().toISOString()
    };

    return {
      total_access_events: events.length,
      unique_robots: uniqueRobots.size,
      unique_platforms: uniquePlatforms.size,
      most_accessed_sections: mostAccessedSections,
      time_range: timeRange
    };
  }

  async cleanup(): Promise<void> {
    this.events.clear();
  }
}
