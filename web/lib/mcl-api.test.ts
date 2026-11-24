/**
 * MCL API Client Tests
 *
 * Tests for the Privacy Dashboard API client functionality.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchAuditEvents, fetchAuditSummary, getSectionName, formatTimeAgo, getAccessorIcon, getAccessorLabel } from './mcl-api';

describe('MCL API Client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetchAuditEvents', () => {
    it('should fetch audit events from API', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          events: [
            {
              event_id: 'test-1',
              timestamp: '2026-02-14T12:00:00Z',
              accessor: {
                type: 'robot',
                id: 'robot-123',
                name: 'BaristaBot v2.4',
                verified: true
              },
              access_details: {
                sections_read: [1, 13],
                bytes_accessed: 2048,
                purpose: 'restaurant_service'
              },
              authentication: {
                method: 'idiomark_token',
                token_id: 'token-abc'
              }
            }
          ],
          summary: {
            total_access_events: 1,
            unique_robots: 1,
            unique_platforms: 0,
            most_accessed_sections: [13, 1],
            time_range: {
              from: '2026-02-14T12:00:00Z',
              to: '2026-02-14T12:00:00Z'
            }
          }
        })
      });

      const result = await fetchAuditEvents('test-idiomark-id');
      expect(result.events).toHaveLength(1);
      expect(result.events[0].accessor.name).toBe('BaristaBot v2.4');
      expect(result.summary.total_access_events).toBe(1);
    });

    it('should throw error when fetch fails', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        statusText: 'Not Found'
      });

      await expect(fetchAuditEvents('invalid-id')).rejects.toThrow('Failed to fetch audit events');
    });

    it('should pass query parameters correctly', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ events: [], summary: {} })
      });
      global.fetch = mockFetch;

      await fetchAuditEvents('test-id', { limit: 10, offset: 5, accessorType: 'robot' });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('idiomark_id=test-id')
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('limit=10')
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('offset=5')
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('accessor_type=robot')
      );
    });
  });

  describe('fetchAuditSummary', () => {
    it('should fetch summary only from API', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          total_access_events: 42,
          unique_robots: 5,
          unique_platforms: 3,
          most_accessed_sections: [1, 13, 5],
          time_range: {
            from: '2026-02-01T00:00:00Z',
            to: '2026-02-14T23:59:59Z'
          }
        })
      });

      const result = await fetchAuditSummary('test-idiomark-id');
      expect(result.total_access_events).toBe(42);
      expect(result.unique_robots).toBe(5);
    });
  });

  describe('getSectionName', () => {
    it('should return correct section names', () => {
      expect(getSectionName(1)).toBe('Core Identity');
      expect(getSectionName(13)).toBe('Preferences');
      expect(getSectionName(5)).toBe('Communication Style');
      expect(getSectionName(99)).toBe('Unknown Section');
    });
  });

  describe('formatTimeAgo', () => {
    it('should format recent times correctly', () => {
      const now = new Date();
      const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
      expect(formatTimeAgo(fiveMinutesAgo.toISOString())).toMatch(/5 min/);
    });

    it('should format hours correctly', () => {
      const now = new Date();
      const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
      expect(formatTimeAgo(twoHoursAgo.toISOString())).toMatch(/2 hr/);
    });

    it('should format days correctly', () => {
      const now = new Date();
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      expect(formatTimeAgo(threeDaysAgo.toISOString())).toMatch(/3 day/);
    });
  });

  describe('getAccessorIcon', () => {
    it('should return correct emoji for each accessor type', () => {
      expect(getAccessorIcon('robot')).toBe('\u{1F916}');
      expect(getAccessorIcon('platform')).toBe('\u{1F310}');
      expect(getAccessorIcon('emergency_service')).toBe('\u{1F691}');
    });
  });

  describe('getAccessorLabel', () => {
    it('should return human-readable accessor type labels', () => {
      expect(getAccessorLabel('robot')).toBe('AI/Robot');
      expect(getAccessorLabel('platform')).toBe('Platform');
      expect(getAccessorLabel('emergency_service')).toBe('Emergency Service');
    });
  });
});
