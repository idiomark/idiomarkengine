/**
 * MCL API Client
 *
 * Client library for interacting with the Machine Consumer Loop (MCL) API.
 * Provides functions for fetching audit events and related utilities for
 * the Privacy Dashboard.
 */

// Type definitions matching the backend AuditStore types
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
  method: 'idiomark_token' | 'biometric_face' | 'biometric_voice' | 'proximity_nfc';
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

export interface AuditSummary {
  total_access_events: number;
  unique_robots: number;
  unique_platforms: number;
  most_accessed_sections: number[];
  time_range: {
    from: string;
    to: string;
  };
}

export interface AuditEventsResponse {
  events: AuditEvent[];
  summary: AuditSummary;
}

export interface FetchAuditEventsOptions {
  limit?: number;
  offset?: number;
  from?: string;
  to?: string;
  accessorType?: 'robot' | 'platform' | 'emergency_service';
}

/**
 * Get the API base URL based on environment
 */
function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    // Browser: use relative path or configured API URL
    return process.env.NEXT_PUBLIC_API_URL || '';
  }
  // Server: use internal URL
  return process.env.API_URL || 'http://localhost:3001';
}

/**
 * Fetch audit events from the MCL API
 */
export async function fetchAuditEvents(
  idiomarkId: string,
  options: FetchAuditEventsOptions = {}
): Promise<AuditEventsResponse> {
  const baseUrl = getApiBaseUrl();
  const params = new URLSearchParams({ idiomark_id: idiomarkId });

  if (options.limit !== undefined) {
    params.append('limit', options.limit.toString());
  }
  if (options.offset !== undefined) {
    params.append('offset', options.offset.toString());
  }
  if (options.from) {
    params.append('from', options.from);
  }
  if (options.to) {
    params.append('to', options.to);
  }
  if (options.accessorType) {
    params.append('accessor_type', options.accessorType);
  }

  const response = await fetch(`${baseUrl}/api/v1/mcl/audit?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch audit events: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch audit summary only (without events)
 */
export async function fetchAuditSummary(
  idiomarkId: string,
  options: { from?: string; to?: string } = {}
): Promise<AuditSummary> {
  const baseUrl = getApiBaseUrl();
  const params = new URLSearchParams({ idiomark_id: idiomarkId });

  if (options.from) {
    params.append('from', options.from);
  }
  if (options.to) {
    params.append('to', options.to);
  }

  const response = await fetch(`${baseUrl}/api/v1/mcl/audit/summary?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch audit summary: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Idiomark Section names mapping
 * Based on the Idiomark specification section numbering
 */
const SECTION_NAMES: Record<number, string> = {
  1: 'Core Identity',
  2: 'Demographics',
  3: 'Personality Traits',
  4: 'Values & Beliefs',
  5: 'Communication Style',
  6: 'Interests & Hobbies',
  7: 'Skills & Expertise',
  8: 'Emotional Patterns',
  9: 'Social Preferences',
  10: 'Decision Making',
  11: 'Learning Style',
  12: 'Creativity Profile',
  13: 'Preferences',
  14: 'Goals & Aspirations',
  15: 'Humor Style',
  16: 'Language Patterns',
};

/**
 * Get a human-readable name for a Idiomark section number
 */
export function getSectionName(sectionNumber: number): string {
  return SECTION_NAMES[sectionNumber] || 'Unknown Section';
}

/**
 * Format a timestamp as a relative time string (e.g., "5 min ago")
 */
export function formatTimeAgo(timestamp: string): string {
  const now = new Date();
  const past = new Date(timestamp);
  const diffMs = now.getTime() - past.getTime();

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days === 1 ? '' : 's'} ago`;
  }
  if (hours > 0) {
    return `${hours} hr${hours === 1 ? '' : 's'} ago`;
  }
  if (minutes > 0) {
    return `${minutes} min${minutes === 1 ? '' : 's'} ago`;
  }
  return 'Just now';
}

/**
 * Get an emoji icon for an accessor type
 */
export function getAccessorIcon(type: Accessor['type']): string {
  switch (type) {
    case 'robot':
      return '\u{1F916}'; // Robot emoji
    case 'platform':
      return '\u{1F310}'; // Globe emoji
    case 'emergency_service':
      return '\u{1F691}'; // Ambulance emoji
    default:
      return '\u{2753}'; // Question mark emoji
  }
}

/**
 * Get a human-readable label for an accessor type
 */
export function getAccessorLabel(type: Accessor['type']): string {
  switch (type) {
    case 'robot':
      return 'AI/Robot';
    case 'platform':
      return 'Platform';
    case 'emergency_service':
      return 'Emergency Service';
    default:
      return 'Unknown';
  }
}

/**
 * Get a human-readable label for an authentication method
 */
export function getAuthMethodLabel(method: Authentication['method']): string {
  switch (method) {
    case 'idiomark_token':
      return 'Idiomark Token';
    case 'biometric_face':
      return 'Face Recognition';
    case 'biometric_voice':
      return 'Voice Recognition';
    case 'proximity_nfc':
      return 'NFC Proximity';
    default:
      return 'Unknown';
  }
}

/**
 * Format purpose string to be more readable
 */
export function formatPurpose(purpose: string): string {
  return purpose
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
