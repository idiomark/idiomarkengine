/**
 * Audit Store Tests
 *
 * Tests for audit event storage and retrieval
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AuditStore, AuditEvent } from '../lib/audit-store';

describe('Audit Store', () => {
  let store: AuditStore;

  beforeEach(() => {
    store = new AuditStore();
  });

  afterEach(async () => {
    await store.cleanup();
  });

  it('should store and retrieve audit events', async () => {
    const event: AuditEvent = {
      event_id: 'test-event-1',
      timestamp: new Date().toISOString(),
      accessor: {
        type: 'robot',
        id: 'robot-123',
        name: 'TestBot',
        verified: true
      },
      access_details: {
        sections_read: [1, 13],
        bytes_accessed: 1024,
        purpose: 'restaurant_service'
      },
      authentication: {
        method: 'pcp_token',
        token_id: 'token-abc-123'
      }
    };

    await store.storeEvent('test-user-pcp', event);

    const retrieved = await store.getEvents('test-user-pcp', {
      limit: 10,
      offset: 0
    });

    expect(retrieved.events).toHaveLength(1);
    expect(retrieved.events[0].accessor.id).toBe('robot-123');
  });

  it('should filter by time range', async () => {
    const event1: AuditEvent = {
      event_id: 'old-event',
      timestamp: '2026-01-01T00:00:00Z',
      accessor: { type: 'robot', id: 'old-bot', name: 'OldBot', verified: true },
      access_details: { sections_read: [1], bytes_accessed: 100, purpose: 'test' },
      authentication: { method: 'pcp_token' }
    };

    const event2: AuditEvent = {
      event_id: 'new-event',
      timestamp: new Date().toISOString(),
      accessor: { type: 'robot', id: 'new-bot', name: 'NewBot', verified: true },
      access_details: { sections_read: [1], bytes_accessed: 100, purpose: 'test' },
      authentication: { method: 'pcp_token' }
    };

    await store.storeEvent('test-user-pcp', event1);
    await store.storeEvent('test-user-pcp', event2);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const retrieved = await store.getEvents('test-user-pcp', {
      from: yesterday.toISOString(),
      to: new Date().toISOString()
    });

    expect(retrieved.events).toHaveLength(1);
    expect(retrieved.events[0].event_id).toBe('new-event');
  });

  it('should filter by accessor type', async () => {
    const robotEvent: AuditEvent = {
      event_id: 'robot-event',
      timestamp: new Date().toISOString(),
      accessor: { type: 'robot', id: 'r1', name: 'Robot1', verified: true },
      access_details: { sections_read: [1], bytes_accessed: 100, purpose: 'test' },
      authentication: { method: 'pcp_token' }
    };

    const platformEvent: AuditEvent = {
      event_id: 'platform-event',
      timestamp: new Date().toISOString(),
      accessor: { type: 'platform', id: 'p1', name: 'Platform1', verified: true },
      access_details: { sections_read: [1], bytes_accessed: 100, purpose: 'test' },
      authentication: { method: 'pcp_token' }
    };

    await store.storeEvent('test-user-pcp', robotEvent);
    await store.storeEvent('test-user-pcp', platformEvent);

    const retrieved = await store.getEvents('test-user-pcp', {
      accessor_type: 'robot'
    });

    expect(retrieved.events).toHaveLength(1);
    expect(retrieved.events[0].accessor.type).toBe('robot');
  });

  it('should generate summary statistics', async () => {
    const events: AuditEvent[] = [
      {
        event_id: 'event-1',
        timestamp: '2026-02-10T00:00:00Z',
        accessor: { type: 'robot', id: 'robot-a', name: 'RobotA', verified: true },
        access_details: { sections_read: [1, 13], bytes_accessed: 100, purpose: 'test' },
        authentication: { method: 'pcp_token' }
      },
      {
        event_id: 'event-2',
        timestamp: '2026-02-11T00:00:00Z',
        accessor: { type: 'robot', id: 'robot-b', name: 'RobotB', verified: true },
        access_details: { sections_read: [1, 7], bytes_accessed: 100, purpose: 'test' },
        authentication: { method: 'pcp_token' }
      },
      {
        event_id: 'event-3',
        timestamp: '2026-02-12T00:00:00Z',
        accessor: { type: 'platform', id: 'platform-x', name: 'PlatformX', verified: true },
        access_details: { sections_read: [1], bytes_accessed: 100, purpose: 'test' },
        authentication: { method: 'pcp_token' }
      }
    ];

    for (const event of events) {
      await store.storeEvent('test-user-pcp', event);
    }

    const result = await store.getEvents('test-user-pcp');

    expect(result.summary.total_access_events).toBe(3);
    expect(result.summary.unique_robots).toBe(2);
    expect(result.summary.unique_platforms).toBe(1);
    expect(result.summary.most_accessed_sections).toContain(1);
    expect(result.summary.time_range.from).toBe('2026-02-10T00:00:00Z');
    expect(result.summary.time_range.to).toBe('2026-02-12T00:00:00Z');
  });

  it('should support pagination', async () => {
    // Create 15 events
    for (let i = 0; i < 15; i++) {
      const event: AuditEvent = {
        event_id: `event-${i}`,
        timestamp: new Date().toISOString(),
        accessor: { type: 'robot', id: `robot-${i}`, name: `Robot${i}`, verified: true },
        access_details: { sections_read: [1], bytes_accessed: 100, purpose: 'test' },
        authentication: { method: 'pcp_token' }
      };
      await store.storeEvent('test-user-pcp', event);
    }

    // Get first page
    const page1 = await store.getEvents('test-user-pcp', { limit: 5, offset: 0 });
    expect(page1.events).toHaveLength(5);

    // Get second page
    const page2 = await store.getEvents('test-user-pcp', { limit: 5, offset: 5 });
    expect(page2.events).toHaveLength(5);

    // Verify they're different events
    expect(page1.events[0].event_id).not.toBe(page2.events[0].event_id);
  });

  it('should return empty array for non-existent user', async () => {
    const result = await store.getEvents('non-existent-user');

    expect(result.events).toHaveLength(0);
    expect(result.summary.total_access_events).toBe(0);
  });
});
