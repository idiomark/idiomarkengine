# PCP Binary Format Specification

**Status:** DESIGN SPECIFICATION
**Date:** 2026-02-13
**Version:** 1.0.0
**Authors:** PCP Protocol Team

---

## Executive Summary

This specification defines the binary format for PCP (Personality Characterization Protocol) files, enabling efficient storage, fast parsing, and extensible data capture for:

- Personality profiling (voice, patterns, domains, values, knowledge)
- Temporal patterns (activity rhythms, peak hours)
- Life events (birthdays, milestones, celebrations)
- Organizational fit (work style, culture affinity)
- Deep interest graphs (connections, participation depth)
- Commerce intelligence (gift preferences, purchase history)
- Activity streams (raw events + aggregated metrics)
- Identity claims (platform attestations)
- Biometric data (iris, fingerprint, face)
- Agent definitions (PCPA/PCPA+ capabilities)

**Three Key Design Decisions:**
1. **Activity Stream:** Both raw events AND aggregated metrics stored (developer chooses which to read)
2. **Privacy Model:** Granular section-level permissions with user-controlled dashboard
3. **Storage Architecture:** Build all three storage models (unified, hybrid, sectional) for testing

---

## Table of Contents

1. [File Structure](#file-structure)
2. [Binary Header](#binary-header)
3. [Section Index](#section-index)
4. [Section Definitions](#section-definitions)
   - [Personality](#section-personality)
   - [Temporal Patterns](#section-temporal-patterns)
   - [Life Events](#section-life-events)
   - [Organizational Fit](#section-organizational-fit)
   - [Interest Graph](#section-interest-graph)
   - [Commerce Intelligence](#section-commerce-intelligence)
   - [Activity Stream](#section-activity-stream)
   - [Identity Claims](#section-identity-claims)
   - [Biometrics](#section-biometrics)
   - [Agent Definition](#section-agent-definition)
5. [Privacy & Permissions](#privacy-and-permissions)
6. [Compression & Encryption](#compression-and-encryption)
7. [Validation & Checksums](#validation-and-checksums)
8. [Versioning Strategy](#versioning-strategy)
9. [Storage Models](#storage-models)
10. [Implementation Tasks](#implementation-tasks)

---

## File Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PCP BINARY FILE (.pcpb)                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                             │
│   HEADER (32 bytes)                                          │
│   ├─ Magic: "PCP\0"                                      │
│   ├─ Version: 2.0.0                                       │
│   ├─ Flags: Section bitmask                                │
│   ├─ Header length: 28 bytes                              │
│   └─ Header checksum: CRC32                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                             │
│   SECTION INDEX (variable length)                             │
│   └─ Array of {section_id, offset, length, checksum}     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                             │
│   SECTIONS (each independent)                           │
│   └─ See [Section Definitions](#section-definitions)    │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Key Design Principle:** Sections are independently verifiable. If one section is corrupted, it doesn't affect others.

---

## Binary Header

**Size:** 32 bytes (fixed)

```typescript
interface PCPBinaryHeader {
  // File identification (4 bytes)
  magic: [4] Uint8,              // "PCP\0"

  // Version (3 bytes)
  version: {
    major: Uint8,                 // 2 for binary v1
    minor: Uint8,                 // 0
    patch: Uint8                  // 0
  },

  // Feature flags (4 bytes)
  flags: Uint32,                  // Bitmask of section presence

  // Reserved (1 byte)
  reserved: Uint8 = 0,

  // Header integrity (4 bytes)
  header_checksum: Uint32            // CRC32 of header (excluding checksum field)

  // Total: 32 bytes
}
```

### Magic Number

`0x50 43 50 30` → "PCP\0" (ASCII: "PCP", null byte)

**Purpose:** Parser can quickly identify file type and reject non-PCP files.

---

## Section Flags

**Bitmask indicating which sections exist in file:**

```typescript
const SECTION_FLAGS = {
  // Core sections (usually present)
  HAS_PERSONALITY:           0x00000001,    // Section 1
  HAS_TEMPORAL_PATTERNS:   0x00000002,    // Section 5
  HAS_LIFE_EVENTS:           0x00000004,    // Section 4
  HAS_ORG_FIT:              0x00000005,    // Section 6
  HAS_INTEREST_GRAPH:         0x00000006,    // Section 7
  HAS_COMMERCE:              0x00000007,    // Section 8

  // Identity sections (PCPH)
  HAS_IDENTITY_CLAIMS:       0x00000008,    // Section 9
  HAS_BIOMETRICS:            0x00000010,    // Section 10

  // Activity & interaction data
  HAS_ACTIVITY_STREAM:        0x00000020,    // Section 11 (NEW)

  // Agent definitions (PCPA/PCPA+)
  HAS_AGENT_DEF:              0x00000040,    // Section 12 (FUTURE)

  // Global flags
  IS_ENCRYPTED:               0x80000000,    // Any section uses encryption
  IS_COMPRESSED:              0x40000000,    // Any section uses compression
}
```

---

## Section Index

**Variable-length array following header. Each entry points to a section.**

```typescript
interface SectionIndexEntry {
  section_id: Uint8,          // Section type (1-12)
  offset: Uint32,               // Byte offset from file start
  length: Uint32,               // Section length in bytes
  checksum: Uint32               // CRC32 of section data
}
```

**Purpose:** Parser can quickly locate sections without scanning entire file. Enables partial reads.

---

## Section Definitions

All sections share this common structure:

```typescript
interface PCPSection {
  // Metadata (8 bytes)
  compression: Uint8,             // 0=none, 1=zstd, 2=lz4, 3=custom
  encryption: Uint8,             // 0=none, 1=aes256-gcm, 2=chacha20-poly1305
  schema_version: Uint8,         // Schema version for this section

  // Privacy & permissions (8 bytes)
  sharing_permissions: {
    allowed_readers: ReaderType,   // See [Privacy](#privacy-and-permissions)
    commercial_use_allowed: boolean,
    encryption_level: Uint8            // 0=none, 1=standard, 2=high
  },

  // The data (variable length)
  data: Uint8Array
}
```

---

### Section 1: Personality

**Required:** Always present in v1.0

**Contains:** Voice, writing patterns, domains, values, knowledge

**Estimated size:** 10-50 KB (uncompressed)

```typescript
interface PersonalitySection {
  voice: Voice,
  patterns: WritingPatterns,
  domains: Domain[],
  values: Value[],
  knowledge: Knowledge
}

// These types match your current JSON types.ts design
```

---

### Section 5: Temporal Patterns

**Required:** Optional

**Contains:** Activity rhythms, peak hours, seasonal preferences, weekly patterns

**Estimated size:** 2-5 KB (uncompressed)

```typescript
interface TemporalPatternsSection {
  peak_activity_hours: {
    day_of_week: number[],      // 0-6, when most active
    confidence: number             // 0.0-1.0
  },

  seasonal_preferences: {
    summer_person: string,        // "Outdoor person", "Traveler"
    winter_person: string,
    holiday_preferences: string[]
  },

  weekly_rhythm: {
    weekday_focuses: number[],    // Which days for what
    weekend_style: string,           // "Social", "Productive", "Relaxed"
    time_availability: string[]      // When they're free
  }
}
```

---

### Section 7: Commerce Intelligence

**Required:** Optional

**Contains:** Gift preferences, purchase history, brand affinities

**Estimated size:** 2-10 KB (uncompressed)

```typescript
interface CommerceIntelligenceSection {
  gift_preferences: {
    price_sensitivity: 'budget' | 'mid_range' | 'premium' | 'flexible',
    preferred_brands: string[],
    specific_wants: SpecificWant[]
  },

  purchase_history?: {
    recent_purchases: Purchase[],
    predicted_categories: string[],
    last_updated: string            // ISO timestamp
  },

  loyalty_affiliation?: {
    programs: string[],
    engagement_level: number
  }
}
```

---

### Section 11: Activity Stream

**Required:** Optional

**Decision:** BOTH raw events and aggregated metrics stored

**Contains:** Time-series behavioral data with optional aggregated insights

**Estimated size:** 5-500 KB (varies hugely based on activity)

```typescript
interface ActivityStreamSection {
  storage_mode: 'raw_events' | 'aggregated_metrics' | 'both',

  // Raw events (time-series)
  raw_events?: RawActivityEvent[],

  // Aggregated metrics (computed insights)
  metrics?: AggregatedMetrics[],

  time_range: {
    from: string,
    to: string
  },

  // Metadata
  generated_at: string              // When metrics calculated from raw
}
```

---

## Privacy & Permissions

### Reader Types

```typescript
enum ReaderType {
  SELF = 'self',                    // The person themselves
  FAMILY = 'family',                // Family members
  FRIEND = 'friend',                // Social connections
  EMPLOYER = 'employer',             // Workplace
  BUSINESS = 'business',             // Commercial partners
  PLATFORM = 'platform',              // PCP services
  PUBLIC = 'public'                 // Anyone
}
```

### Section-Level Permissions

**Each section has its own permission block:**

```typescript
interface SectionPermissions {
  // Who can read this section
  allowed_readers: ReaderType[],

  // Commercial use allowed?
  commercial_use_allowed: boolean,

  // Encryption level
  encryption_level: Uint8,        // 0=none, 1=standard, 2=high

  // Granular controls (optional)
  require_purpose?: string,
  expire_after_seconds?: number
}
```

### User Privacy Dashboard (Centralized Control)

**NOT stored in file** - this is how users manage permissions globally:

```typescript
interface UserPrivacySettings {
  default_visibility: 'public' | 'friends_only' | 'private',

  sections: {
    personality: SectionPermissions,
    life_events: SectionPermissions,
    organizational_fit: SectionPermissions,
    interest_graph: SectionPermissions,
    commerce_intelligence: SectionPermissions,
    activity_stream: SectionPermissions
    identity_claims: SectionPermissions,
    biometrics: SectionPermissions
  }

  // Platform-specific overrides (better than cookies)
  platform_overrides: {
    [platform: string]: {
      allow_behavioral_tracking: boolean,
      allow_biometric_data_use: boolean,
      retention_days: number
    }
  }
}
```

---

## Compression & Encryption

### Compression Types

```typescript
enum CompressionType {
  NONE = 0,
  ZSTD = 1,
  LZ4 = 2,
  CUSTOM = 3
}
```

**Recommendation:** Use ZSTD by default for sections > 10 KB

### Encryption Types

```typescript
enum EncryptionType {
  NONE = 0,
  AES256_GCM = 1,
  CHACHA20_POLY1305 = 2
}
```

**Recommendation:** Use AES-256-GCM for biometric and identity sections

---

## Validation & Checksums

**Header checksum:** CRC-32 of first 28 bytes

**Section checksum:** CRC-32 of section data (independent per section)

**Algorithm:** CRC-32C (ISO 3309)

---

## Versioning Strategy

| Version | Breaking Change | Description |
|---------|----------------|-------------|
| **1.x.x** | JSON only | Current state |
| **2.0.0** | Binary format introduced | **BREAKING** - new file format |
| **2.1.x** | Biometric sections added | Backward compatible |
| **2.2.x** | Life events, temporal, org fit | Backward compatible |
| **2.3.x** | Interest graph, commerce | Backward compatible |
| **3.0.0** | Activity stream, agent defs | **BREAKING** - major features |

**Backward Compatibility:** New sections are optional. Old parsers skip unknown sections.

---

## Storage Models

### Model A: Unified (All-in-One File)

**Structure:** All sections in single binary file

```
my-profile.pcpb (245,600 bytes total)
├─ Header + Section Index + Personality + All Optional Sections
```

**Pros:** Simple, one file to manage
**Cons:** Large file size, slow to load partial data

### Model B: Hybrid (Core + Separate)

**Structure:** Personality + metadata bundled with manifest, heavy sections separate

```
user-pcp-profile/
├─ manifest.pcpb (2-5 KB)           # Points to sections
├─ personality.pcpb (15-20 KB)     # Always needed, bundled
├─ life_events.pcpb (3 KB)          # Separate if needed
├─ interests.pcpb (15 KB)             # Separate if needed
├─ commerce.pcpb (8 KB)             # Separate if needed
└─ biometrics.pcpb (200-500 KB)     # Separate if needed
```

**Pros:** Fast partial access, smaller transfers for optional sections
**Cons:** More complex file management

### Model C: Sectional (All Separate)

**Structure:** Manifest + all sections as independent files

```
user-pcp-profile/
├─ manifest.pcpb
├─ personality.pcpb
├─ life_events.pcpb
├─ temporal_patterns.pcpb
├─ organizational_fit.pcpb
├─ interest_graph.pcpb
├─ commerce_intelligence.pcpb
├─ activity_stream.pcpb
├─ identity_claims.pcpb
└─ biometrics.pcpb
```

**Pros:** Maximum flexibility for partial access
**Cons:** Most complex, must test all three models

---

## Implementation Tasks

### Phase 1: Core Specification (Weeks 1-2)

- [ ] Finalize binary header format
- [ ] Define all section schemas (Typescript)
- [ ] Specify compression algorithm
- [ ] Specify encryption algorithm
- [ ] Document validation rules
- [ ] Write example files (hex dumps)

### Phase 2: Parser Implementation (Weeks 3-4)

- [ ] Implement header parser
- [ ] Implement section index parser
- [ ] Implement personality section parser
- [ ] Implement temporal patterns section parser
- [ ] Implement life events section parser
- [ ] Implement organizational fit section parser
- [ ] Implement interest graph section parser
- [ ] Implement commerce intelligence section parser
- [ ] Implement activity stream parser
- [ ] Implement identity claims parser
- [ ] Implement biometrics section parser

### Phase 3: Writer Implementation (Weeks 5-6)

- [ ] Implement header writer
- [ ] Implement all section writers
- [ ] Implement compression (zstd)
- [ ] Implement encryption (AES-256-GCM)
- [ ] Implement checksum calculation

### Phase 4: CLI & SDK Updates (Weeks 7-8)

- [ ] Update `@idiomark/core` to support binary format
- [ ] Update `@idiomark/cli` to support binary format
- [ ] Add `loadBinary()` and `saveBinary()` methods
- [ ] Backward compatibility layer (JSON import/export)

### Phase 5: Testing Framework (Weeks 9-10)

- [ ] Build Model A (unified file)
- [ ] Build Model B (hybrid storage)
- [ ] Build Model C (sectional storage)
- [ ] Measure performance across all three
- [ ] Run developer usability tests
- [ ] Decide winner based on metrics

### Phase 6: Documentation (Weeks 11-12)

- [ ] Write binary format spec docs
- [ ] Create migration guide (JSON → binary)
- [ ] Write parser implementation guide
- [ ] Example files and test vectors

---

## Success Criteria

**Binary format specification is complete when:**
- [x] All section schemas defined in Typescript
- [x] Header format finalized (32 bytes)
- [x] Section index format defined
- [x] Compression specified (zstd default)
- [x] Encryption specified (AES-256-GCM)
- [x] Validation rules defined
- [x] All three storage models documented
- [x] Implementation tasks breakdown created
- [x] Migration strategy from JSON defined

**Next step:** Implementation begins

---

**Document Version:** 1.0.0
**Status:** Ready for Implementation
**Last Updated:** 2026-02-13
