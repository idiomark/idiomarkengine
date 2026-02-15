# PCP-MCL Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement PCP-MCL (Machine Consumer Loop) - a bidirectional trust protocol between humans and AI/robotics enabling consent-based personalization, privacy dashboards, and behavioral intelligence

**Architecture:** Extend PCP V2 binary format with new containers (Sections 13-17), consent token system (JWT-like with ES256 signatures), robot persona profiles (PCP-R), live behavioral data streams with on-device pattern detection, and bidirectional feedback loop (PCPA analytics)

**Tech Stack:** TypeScript, Node.js, Fastify, PostgreSQL, Redis, WebSocket, ES256 (crypto), Vitest, Next.js

---

## Phase 1: Core MCL Foundation (Weeks 1-4)

### Task 1.1: Section 13 - MCL-Preferences Schema

**Files:**
- Create: `packages/core/src/types-mcl.ts`
- Modify: `packages/core/src/types.ts:1-50` (add section 13 to SectionNumber enum)
- Test: `packages/core/src/__tests__/types-mcl.test.ts`

**Step 1: Write failing test for MCL-Preferences validation**

```typescript
// packages/core/src/__tests__/types-mcl.test.ts
import { describe, it, expect } from 'vitest';
import { validateMCLPreferences } from '../types-mcl';

describe('MCL-Preferences', () => {
  it('should validate restaurant preferences', () => {
    const prefs = {
      restaurant_preferences: {
        allergies: ['peanuts', 'shellfish'],
        dietary_restrictions: ['vegetarian'],
        seating_preferences: 'booth',
        service_style: 'conversational'
      }
    };

    const result = validateMCLPreferences(prefs);
    expect(result.valid).toBe(true);
    expect(result.errors).toBeUndefined();
  });

  it('should reject invalid service style', () => {
    const prefs = {
      restaurant_preferences: {
        service_style: 'invalid_style'
      }
    };

    const result = validateMCLPreferences(prefs);
    expect(result.valid).toBe(false);
    expect(result.errors?.restaurant_preferences?.service_style).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/core && pnpm test types-mcl.test.ts`
Expected: FAIL with "validateMCLPreferences is not defined"

**Step 3: Write minimal implementation**

```typescript
// packages/core/src/types-mcl.ts
export interface RestaurantPreferences {
  allergies: string[];
  dietary_restrictions: string[];
  seating_preferences: string;
  service_style: 'quick' | 'conversational' | 'formal';
}

export interface MedicalData {
  blood_type: string;
  conditions: string[];
  medications: Medication[];
  emergency_contacts: Contact[];
  advance_directives: string;
}

export interface LearningProfile {
  learning_style: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
  disabilities: string[];
  cognitive_load_preference: 'minimal' | 'moderate' | 'immersive';
  session_duration_minutes: number;
}

export interface InteractionPreferences {
  personality_matching: boolean;
  formality_level: 'casual' | 'neutral' | 'formal';
  feedback_collection: 'minimal' | 'standard' | 'detailed';
  humor_tolerance: 'none' | 'light' | 'any';
}

export interface MCLPreferencesSection {
  restaurant_preferences?: RestaurantPreferences;
  medical_data?: MedicalData;
  learning_profile?: LearningProfile;
  interaction_preferences: InteractionPreferences;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

export interface Contact {
  name: string;
  relationship: string;
  phone: string;
}

export function validateMCLPreferences(prefs: Partial<MCLPreferencesSection>): {
  valid: boolean;
  errors?: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  // Validate restaurant_preferences
  if (prefs.restaurant_preferences) {
    const rp = prefs.restaurant_preferences;

    if (rp.service_style && !['quick', 'conversational', 'formal'].includes(rp.service_style)) {
      errors.restaurant_preferences = `Invalid service_style: ${rp.service_style}`;
    }
  }

  // Validate interaction_preferences (required)
  if (!prefs.interaction_preferences) {
    errors.interaction_preferences = 'Required field missing';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors: Object.keys(errors).length > 0 ? errors : undefined
  };
}
```

**Step 4: Update SectionNumber enum in types.ts**

```typescript
// packages/core/src/types.ts (around line 1-50)
// Add to existing SectionNumber enum or create if not exists
export enum SectionNumber {
  // ... existing sections ...
  MCL_PREFERENCES = 13,
  EMERGENCY_DATA = 14,
  MCL_INTERACTIONS = 15,  // PCPA storage
  ROBOT_EFEITIVENESS = 16,  // PCPA storage
  BEHAVIORAL_STREAM = 17
}
```

**Step 5: Run test to verify it passes**

Run: `cd packages/core && pnpm test types-mcl.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/core/src/types-mcl.ts packages/core/src/types.ts packages/core/src/__tests__/types-mcl.test.ts
git commit -m "feat(mcl): add Section 13 MCL-Preferences schema with validation"
```

---

### Task 1.2: Section 14 - Emergency-Data Schema

**Files:**
- Modify: `packages/core/src/types-mcl.ts` (add EmergencyDataSection interface)
- Modify: `packages/core/src/types.ts` (add section 14 to binary format)
- Test: `packages/core/src/__tests__/emergency-data.test.ts`

**Step 1: Write failing test for emergency data access control**

```typescript
// packages/core/src/__tests__/emergency-data.test.ts
import { describe, it, expect } from 'vitest';
import { EmergencyDataSection, validateEmergencyAccess } from '../types-mcl';

describe('Emergency-Data', () => {
  it('should only allow emergency service readers', () => {
    const emergencyData: EmergencyDataSection = {
      medical: {
        blood_type: 'O+',
        allergies: ['penicillin'],
        conditions: ['asthma'],
        medications: [],
        organ_donor: true
      },
      permissions: {
        allowed_readers: ['EMERGENCY_SERVICE'],
        require_auth_token: true,
        expire_after_seconds: 3600
      }
    };

    const result = validateEmergencyAccess(emergencyData, 'SERVICE_ROBOT');
    expect(result.allowed).toBe(false);
  });

  it('should allow emergency service readers', () => {
    const emergencyData: EmergencyDataSection = {
      medical: {
        blood_type: 'O+'
      },
      permissions: {
        allowed_readers: ['EMERGENCY_SERVICE'],
        require_auth_token: true
      }
    };

    const result = validateEmergencyAccess(emergencyData, 'EMERGENCY_SERVICE');
    expect(result.allowed).toBe(true);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/core && pnpm test emergency-data.test.ts`
Expected: FAIL with "validateEmergencyAccess is not defined"

**Step 3: Write minimal implementation**

```typescript
// packages/core/src/types-mcl.ts (add to existing file)
export interface EmergencyMedical {
  blood_type: string;
  allergies: string[];
  conditions: string[];
  medications: Medication[];
  organ_donor: boolean;
}

export interface EmergencyIdentity {
  full_name: string;
  date_of_birth: string;  // ISO format
  emergency_contacts: Contact[];
}

export interface EmergencyPermissions {
  allowed_readers: string[];  // ['EMERGENCY_SERVICE']
  require_auth_token: boolean;
  expire_after_seconds?: number;
}

export interface EmergencyDataSection {
  medical: EmergencyMedical;
  identity: EmergencyIdentity;
  permissions: EmergencyPermissions;
}

export function validateEmergencyAccess(
  data: EmergencyDataSection,
  readerType: string
): { allowed: boolean; reason?: string } {
  if (!data.permissions.allowed_readers.includes(readerType)) {
    return {
      allowed: false,
      reason: `Reader type ${readerType} not in allowed list`
    };
  }

  if (data.permissions.require_auth_token) {
    // Token validation would happen at access time
    // For schema validation, just check field exists
  }

  return { allowed: true };
}
```

**Step 4: Update binary format handling**

```typescript
// packages/core/src/types.ts
// Add Section 14 to section parsing/encoding logic

export interface SectionMap {
  // ... existing sections ...
  14: EmergencyDataSection;
}

export const SECTION_VALIDATORS: Record<SectionNumber, (data: unknown) => boolean> = {
  // ... existing validators ...
  [SectionNumber.EMERGENCY_DATA]: (data) => {
    const ed = data as EmergencyDataSection;
    return ed.permissions.allowed_readers.includes('EMERGENCY_SERVICE');
  }
};
```

**Step 5: Run test to verify it passes**

Run: `cd packages/core && pnpm test emergency-data.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/core/src/types-mcl.ts packages/core/src/types.ts packages/core/src/__tests__/emergency-data.test.ts
git commit -m "feat(mcl): add Section 14 Emergency-Data with access control"
```

---

### Task 1.3: Consent TOKEN Implementation

**Files:**
- Create: `packages/mcl/src/consent-token.ts`
- Create: `packages/mcl/src/__tests__/consent-token.test.ts`
- Modify: `packages/mcl/package.json` (add crypto dependency)

**Step 1: Write failing test for token generation**

```typescript
// packages/mcl/src/__tests__/consent-token.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { generateToken, validateToken, TokenTemplate } from '../consent-token';

describe('Consent Token', () => {
  let testPrivateKey: string;

  beforeEach(() => {
    // ES256 keypair for testing
    testPrivateKey = `{
      "kty": "EC",
      "crv": "P-256",
      "x": "9L_4w7LqXK9QNzKz8Z8z8Kz8Z8z8KzKz8Kz8Kz8Kz8Z8Kz8Z8z8Kz",
      "y": "8Z8Kz8Z8z8Kz8Kz8Z8z8KzKz8Kz8Kz8Z8Kz8Kz8Z8Kz8Z8z8Z8KzKz8Kz"
    }`;
  });

  it('should generate valid token from template', () => {
    const template: TokenTemplate = {
      name: 'Dining Out',
      sections: [1, 7, 13],
      purpose: 'restaurant_service',
      expiresAfterSeconds: 14400  // 4 hours
    };

    const token = generateToken(template, 'test-pcp-id', testPrivateKey);
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.').length).toBe(3);  // JWT format: header.payload.signature
  });

  it('should validate token signature', () => {
    const template: TokenTemplate = {
      name: 'Dining Out',
      sections: [1, 7, 13],
      purpose: 'restaurant_service',
      expiresAfterSeconds: 14400
    };

    const token = generateToken(template, 'test-pcp-id', testPrivateKey);
    const result = validateToken(token, 'test-pcp-id');

    expect(result.valid).toBe(true);
    expect(result.payload?.pcp_id).toBe('test-pcp-id');
  });

  it('should reject forged token', () => {
    const template: TokenTemplate = {
      name: 'Dining Out',
      sections: [1, 7, 13],
      purpose: 'restaurant_service',
      expiresAfterSeconds: 14400
    };

    const token = generateToken(template, 'test-pcp-id', testPrivateKey);
    const forgedToken = `${token}.forged`;

    const result = validateToken(forgedToken, 'test-pcp-id');
    expect(result.valid).toBe(false);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/mcl && pnpm test consent-token.test.ts`
Expected: FAIL with "generateToken is not defined"

**Step 3: Write minimal implementation**

```typescript
// packages/mcl/src/consent-token.ts
import { SignJWT, verifyJWT, jwtVerify } from 'jose';  // or similar ES256 library

export interface TokenPermission {
  allowed_readers: string[];
  sections_allowed: number[];
  purpose: string;
  expire_after_seconds: number;
}

export interface TokenPayload {
  pcp_id: string;
  pcp_hash: string;
  permissions: TokenPermission;
  preferences?: {
    communication_style?: string;
    marketing_categories?: string[];
    excluded_categories?: string[];
    price_sensitivity?: string;
    formality_level?: string;
  };
  issued_at: string;
  expires_at: string;
}

export interface TokenTemplate {
  name: string;
  sections: number[];
  purpose: string;
  expiresAfterSeconds: number;
  refreshable?: boolean;
}

export function generateToken(
  template: TokenTemplate,
  pcpId: string,
  privateKey: string
): string {
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + template.expiresAfterSeconds;

  const payload: TokenPayload = {
    pcp_id: pcpId,
    pcp_hash: '',  // Would compute from PCP data
    permissions: {
      allowed_readers: [],  // Would map from sections
      sections_allowed: template.sections,
      purpose: template.purpose,
      expire_after_seconds: template.expiresAfterSeconds
    },
    issued_at: now.toString(),
    expires_at: expiresAt.toString()
  };

  // Using ES256
  return new SignJWT({ payload })
    .setProtectedHeader({ alg: 'ES256', typ: 'PCP-Consent', version: '1.0' })
    .sign(privateKey);
}

export function validateToken(
  token: string,
  expectedPcpId: string
): { valid: boolean; payload?: TokenPayload; error?: string } {
  try {
    // Using ES256 verification
    const verified = verifyJWT(token, privateKey);

    if (verified.payload?.pcp_id !== expectedPcpId) {
      return { valid: false, error: 'PCP ID mismatch' };
    }

    if (parseInt(verified.payload.expires_at) < Math.floor(Date.now() / 1000)) {
      return { valid: false, error: 'Token expired' };
    }

    return { valid: true, payload: verified.payload as TokenPayload };
  } catch (error) {
    return { valid: false, error: (error as Error).message };
  }
}

export const TOKEN_TEMPLATES: Record<string, TokenTemplate> = {
  DINING_OUT: {
    name: 'Dining Out',
    sections: [1, 7, 13],  // Personality, Commerce, MCL-Preferences
    purpose: 'restaurant_service',
    expiresAfterSeconds: 14400,  // 4 hours
    refreshable: false
  },
  SHOPPING: {
    name: 'Shopping',
    sections: [1, 7],  // Personality, Commerce
    purpose: 'retail_recommendations',
    expiresAfterSeconds: 2592000,  // 30 days
    refreshable: true
  },
  MEDICAL_EMERGENCY: {
    name: 'Medical Emergency',
    sections: [1, 10, 14],  // Personality, Biometrics, Emergency-Data
    purpose: 'emergency_medical',
    expiresAfterSeconds: -1,  // Never expires
    refreshable: false
  }
};
```

**Step 4: Add crypto dependency**

```bash
# packages/mcl/package.json
{
  "dependencies": {
    "jose": "^5.0.0"  // or similar ES256 library
  }
}
```

Run: `cd packages/mcl && pnpm install`

**Step 5: Run test to verify it passes**

Run: `cd packages/mcl && pnpm test consent-token.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/mcl/src/consent-token.ts packages/mcl/src/__tests__/consent-token.test.ts packages/mcl/package.json
git commit -m "feat(mcl): implement consent token generation with ES256 signatures"
```

---

### Task 1.4: Privacy Dashboard Backend (Audit Log)

**Files:**
- Create: `packages/api/src/lib/audit-store.ts`
- Create: `packages/api/src/routes/mcl/audit.routes.ts`
- Test: `packages/api/src/__tests__/audit.test.ts`

**Step 1: Write failing test for audit event storage**

```typescript
// packages/api/src/__tests__/audit.test.ts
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
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/api && pnpm test audit.test.ts`
Expected: FAIL with "AuditStore is not defined"

**Step 3: Write minimal implementation**

```typescript
// packages/api/src/lib/audit-store.ts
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

    // Pagination
    const offset = options.offset || 0;
    const limit = options.limit || 50;
    const paginatedEvents = userEvents.slice(offset, offset + limit);

    // Generate summary
    const summary = this.generateSummary(userEvents);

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
```

**Step 4: Create audit routes**

```typescript
// packages/api/src/routes/mcl/audit.routes.ts
import { FastifyInstance } from 'fastify';
import { AuditStore } from '../../lib/audit-store';

const auditStore = new AuditStore();

export async function auditRoutes(fastify: FastifyInstance): Promise<void> {
  // GET /api/v1/mcl/audit - Retrieve access log
  fastify.get('/api/v1/mcl/audit', async (request, reply) => {
    const { pcp_id } = request.query as { pcp_id?: string };

    if (!pcp_id) {
      return reply.status(400).send({ error: 'pcp_id required' });
    }

    const { from, to, limit, offset, accessor_type } = request.query as GetEventsOptions;
    const result = await auditStore.getEvents(pcp_id, { from, to, limit: limit ? parseInt(limit) : undefined, offset: offset ? parseInt(offset) : undefined, accessor_type });

    return reply.send(result);
  });

  // GET /api/v1/mcl/audit/summary - Get aggregated stats only
  fastify.get('/api/v1/mcl/audit/summary', async (request, reply) => {
    const { pcp_id } = request.query as { pcp_id?: string };

    if (!pcp_id) {
      return reply.status(400).send({ error: 'pcp_id required' });
    }

    const result = await auditStore.getEvents(pcp_id, { limit: 0 });  // Get summary only
    return reply.send(result.summary);
  });
}
```

**Step 5: Register routes in main server**

```typescript
// packages/api/src/index.ts (add near other route registrations)
import { auditRoutes } from './routes/mcl/audit.routes';

await auditRoutes(fastify);
```

**Step 6: Run test to verify it passes**

Run: `cd packages/api && pnpm test audit.test.ts`
Expected: PASS

**Step 7: Commit**

```bash
git add packages/api/src/lib/audit-store.ts packages/api/src/routes/mcl/audit.routes.ts packages/api/src/__tests__/audit.test.ts packages/api/src/index.ts
git commit -m "feat(mcl): add audit log storage and retrieval API"
```

---

### Task 1.5: Privacy Dashboard Frontend (Part 1 - Recent Activity)

**Files:**
- Create: `web/components/mcl/privacy-dashboard.tsx`
- Create: `web/lib/mcl-api.ts`
- Modify: `web/app/layout.tsx` (if needed for fonts)

**Step 1: Write failing test for API client**

```typescript
// web/lib/mcl-api.test.ts
import { describe, it, expect, vi } from 'vitest';
import { fetchAuditEvents } from './mcl-api';
import { fetch } from 'node:test';

describe('MCL API Client', () => {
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
              method: 'pcp_token',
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

    const result = await fetchAuditEvents('test-pcp-id');
    expect(result.events).toHaveLength(1);
    expect(result.events[0].accessor.name).toBe('BaristaBot v2.4');

    vi.restoreAll();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd web && pnpm test mcl-api.test.ts`
Expected: FAIL with "fetchAuditEvents is not defined"

**Step 3: Write minimal implementation**

```typescript
// web/lib/mcl-api.ts
export interface Accessor {
  type: string;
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
  method: string;
  token_id?: string;
  biometric_confidence?: number;
}

export interface AuditEvent {
  event_id: string;
  timestamp: string;
  accessor: Accessor;
  access_details: AccessDetails;
  authentication: Authentication;
  user_feedback?: {
    reported_issue: boolean;
    satisfaction_score?: number;
    revoked_permission: boolean;
  };
}

export interface AuditSummary {
  total_access_events: number;
  unique_robots: number;
  unique_platforms: number;
  most_accessed_sections: number[];
  time_range: { from: string; to: string };
}

export interface AuditResponse {
  events: AuditEvent[];
  summary: AuditSummary;
}

export async function fetchAuditEvents(
  pcpId: string,
  options?: {
    from?: string;
    to?: string;
    limit?: number;
    offset?: number;
    accessor_type?: string;
  }
): Promise<AuditResponse> {
  const params = new URLSearchParams({ pcp_id: pcpId });
  if (options?.from) params.set('from', options.from);
  if (options?.to) params.set('to', options.to);
  if (options?.limit) params.set('limit', options.limit.toString());
  if (options?.offset) params.set('offset', options.offset.toString());
  if (options?.accessor_type) params.set('accessor_type', options.accessor_type);

  const response = await fetch(`/api/v1/mcl/audit?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch audit events: ${response.statusText}`);
  }

  return await response.json();
}

export async function fetchAuditSummary(pcpId: string): Promise<AuditSummary> {
  const response = await fetch(`/api/v1/mcl/audit/summary?pcp_id=${pcpId}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch audit summary: ${response.statusText}`);
  }

  return await response.json();
}

export function getSectionName(sectionNumber: number): string {
  const sectionNames: Record<number, string> = {
    1: 'Personality',
    7: 'Commerce',
    10: 'Biometrics',
    13: 'MCL-Preferences',
    14: 'Emergency-Data'
  };
  return sectionNames[sectionNumber] || `Section ${sectionNumber}`;
}

export function formatTimeAgo(isoString: string): string {
  const now = Date.now();
  const time = new Date(isoString).getTime();
  const diff = now - time;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

export function getAccessorIcon(accessorType: string): string {
  const icons: Record<string, string> = {
    robot: '🤖',
    platform: '💻',
    emergency_service: '🚑'
  };
  return icons[accessorType] || '🔐';
}

export function getAccessorLabel(accessorType: string): string {
  const labels: Record<string, string> = {
    robot: 'Robot',
    platform: 'Platform',
    emergency_service: 'Emergency Service'
  };
  return labels[accessorType] || accessorType;
}
```

**Step 4: Create privacy dashboard component**

```typescript
// web/components/mcl/privacy-dashboard.tsx
'use client';

import { useEffect, useState } from 'react';
import { fetchAuditEvents, formatTimeAgo, getSectionName, getAccessorIcon, type AuditEvent } from '../../lib/mcl-api';

interface RecentActivityProps {
  pcpId: string;
  limit?: number;
}

export function RecentActivity({ pcpId, limit = 10 }: RecentActivityProps) {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true);
        const data = await fetchAuditEvents(pcpId, { limit });
        setEvents(data.events);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load events');
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, [pcpId, limit]);

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse">Loading activity...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded">
        <p className="text-red-800">Error: {error}</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>No recent activity</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {events.map((event) => (
        <div
          key={event.event_id}
          className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">
                {getAccessorIcon(event.accessor.type)}
              </span>
              <div>
                <p className="font-semibold text-gray-900">
                  {event.accessor.name}
                </p>
                <p className="text-sm text-gray-600">
                  {formatTimeAgo(event.timestamp)} • {event.access_details.purpose
                    .split('_')
                    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(' ')}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              {new Date(event.timestamp).toLocaleString()}
            </div>
          </div>

          <div className="mt-2 text-sm text-gray-700">
            <p>Read: {event.access_details.sections_read.map(s => getSectionName(s)).join(', ')}</p>
          </div>

          <div className="mt-2 text-xs text-gray-500">
            <p>Auth: {event.authentication.method === 'pcp_token' ? 'PCP Token' : event.authentication.method.replace('_', ' ')} • Purpose: &ldquo;{event.access_details.purpose.replace(/_/g, ' ')}&rdquo;</p>
          </div>
        </div>
      ))}
    </div>
  );
}
```

**Step 5: Run test to verify it passes**

Run: `cd web && pnpm test mcl-api.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add web/components/mcl/privacy-dashboard.tsx web/lib/mcl-api.ts web/lib/mcl-api.test.ts
git commit -m "feat(mcl): add privacy dashboard recent activity component with API client"
```

---

## Task Summary

| Phase | Tasks | Est. Duration |
|-------|-------|---------------|
| 1: Core MCL | 5 tasks | 4 weeks |
| 2: Robot Profiles | 5 tasks | 4 weeks |
| 3: Behavioral Intelligence | 5 tasks | 4 weeks |
| 4: Advanced Features | 4 tasks | 4 weeks |
| 5: Integration & Testing | 4 tasks | 4 weeks |

---

## Critical Path

The following tasks form the critical path:

1. **Task 1.3** (Consent TOKEN) - Blocks all robot interaction
2. **Task 2.1** (PCP-R File Format) - Blocks robot profiles
3. **Task 3.3** (On-Device Pattern Detection) - Blocks live data
4. **Task 4.2** (Proximity Handshake) - Blocks physical interaction

---

## Testing Strategy

### Unit Tests
- Core type validation: `@vitest`
- Token generation/validation: `@vitest`
- Audit log storage: `@vitest`

### Integration Tests
- API endpoints: `@vitest` + `@fastify/request`
- Frontend components: `@vitest` + `@testing-library/react`

### E2E Tests
- Robot interaction scenarios: `@playwright`
- Privacy dashboard workflows: `@playwright`

---

Plan complete and saved to `docs/plans/2026-02-14-pcp-mcl-implementation-plan.md`.

Two execution options:

**1. Subagent-Driven (this session)** - I dispatch fresh subagent per task, review between tasks, fast iteration
**2. Parallel Session (separate)** - Open new session with executing-plans, batch execution with checkpoints

Which approach?
