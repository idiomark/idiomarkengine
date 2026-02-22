# PEP-MCL: Machine Consumer Loop

**Status:** DESIGN | **Type:** Extension | **Date:** 2026-02-14 | **Version:** 1.0.0

**Authors:** PCP Protocol Team

---

## Executive Summary

**PEP-MCL (Machine Consumer Loop)** extends the PCP protocol with a **bidirectional trust protocol** between humans and AI/robotics, enabling:

1. **Robots read human preferences** via PCP containers → Personalize interactions
2. **Robots write interaction feedback** back to PCPA analytics → Closed learning loop
3. **Users control all access** via privacy dashboard + audit logs → Radical transparency
4. **Anticipatory service** → Systems detect life changes and offer solutions proactively
5. **"Cheers without the creepy"** → Seamless personalization through user-controlled consent tokens

**Core Innovation:** Replace surveillance-based tracking with **declared preference tokens** that algorithms read instead of guessing.

---

## Table of Contents

1. [Protocol Architecture](#protocol-architecture)
2. [PCP-R: Robot Persona Profiles](#pcp-r-robot-persona-profiles)
3. [Identity & Proximity Protocol](#identity--proximity-protocol)
4. [Consent TOKEN (Core Innovation)](#consent-token-core-innovation)
5. [Privacy Dashboard + Audit Log](#privacy-dashboard--audit-log)
6. [Behavioral Intelligence Framework](#behavioral-intelligence-framework)
7. [Data Structures](#data-structures)
8. [API Specification](#api-specification)
9. [Security Considerations](#security-considerations)
10. [Implementation Phases](#implementation-phases)
11. [Research Context](#research-context)

---

## Protocol Architecture

### High-Level System Design

PCP-MCL extends the V2 binary format with bidirectional machine-human communication:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         PCP-MCL Architecture                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   HUMAN SIDE                                                      MACHINE SIDE   │
│   ────────────                                                      ─────────────  │
│                                                                             │
│   ┌─────────────────────┐                                        ┌──────────────────┐
│   │ PCP File (.pcpb)     │◄───────────────────────────────────────►│ Robot/Agent       │
│   │ Section 1: Personality│          READ (context)                 │ Reads containers  │
│   │ Section 7: Commerce   │◄───────────────────────────────────────►│ Personalizes      │
│   │ Section 11: Activity  │◄───────────────────────────────────────►│ interaction       │
│   │ Section 13: MCL-Prefs  │◄───────────────────────────────────────►│                  │
│   │ Section 14: Emergency  │◄───────────────────────────────────────►│                  │
│   └─────────────────────┘                                        └──────────────────┘
│          │                                                           │
│          │───────────────────────────────────────────────────────────►│
│          │                        WRITE (feedback)                    │
│          │                                                           │
│          ▼                                                           ▼
│   ┌─────────────────────┐                                        ┌──────────────────┐
│   │ PCPA Analytics       │◄─────────────────────────────────────   │ Feedback Loop     │
│   │ Section 15: MCL-Interaction│          Incoming quality/sentiment    │ closes            │
│   │ Section 16: Robot-Effectiveness│                               │                   │
│   └─────────────────────┘                                        └──────────────────┘
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### How PCP-MCL Relates to Core PCP

| Aspect | Core PCP | PCP-MCL Extension |
|--------|-----------|-------------------|
| **Purpose** | Personality capture | Machine interaction protocol |
| **Data Direction** | Human declares | Bidirectional |
| **Storage** | .pcpb file | .pcpb + PCPA analytics |
| **Access Control** | ReaderType | Extended ReaderType (robot types) |
| **Key Innovation** | Portable personality | Trust loop + feedback |

---

## PCP-R: Robot Persona Profiles

**Purpose:** Robots need their own profiles so humans can read, match, and choose.

### Robot Persona Structure

```typescript
interface PCPRFile {
  pcp: "R-1.0.0",                    // Robot version
  id: string,                         // robot-instance-id
  created: string,
  updated: string,

  metadata: {
    entity: {
      name: string,                   // "BaristaBot v2.4"
      type: "robot",
      manufacturer: string,            // "Boston Robotics"
      model: string,
      capabilities: RobotCapability[]
    }
  },

  robot_persona: {
    // How the robot communicates
    voice: {
      tone: 'formal' | 'casual' | 'friendly' | 'professional' | 'sarcastic',
      verbosity: 'concise' | 'conversational' | 'detailed',
      humor_level: 'none' | 'light' | 'moderate' | 'high',
      empathy_level: number            // 0.0-1.0
    },

    // Robot's knowledge domains
    domains: Domain[],

    // Robot's operational constraints
    constraints: {
      task_types: string[],           // "food_service", "triage", "tutoring"
      interaction_style: 'task_focused' | 'relationship_focused' | 'balanced',
      escalation_triggers: string[]    // When to bring human operator
    },

    // Robot's own "personality" for matching
    personality_traits: {
      efficiency_focus: number,        // 0.0-1.0
      social_initiative: number,       // 0.0-1.0
      adaptability: number,           // 0.0-1.0
      assertiveness: number          // 0.0-1.0
    }
  },

  // Performance history (from PCPA analytics)
  performance_metrics?: {
    total_interactions: number,
    average_effectiveness_score: number,
    human_satisfaction_average: number,
    best_matched_human_traits: string[]
  }
}
```

### Human ↔ Robot Matching

```typescript
interface HumanRobotMatchScore {
  robot_id: string,
  human_pcp_hash: string,

  compatibility_score: number,          // 0.0-1.0

  matching_factors: {
    personality_similarity: number,      // Do they "get" each other?
    communication_style_match: number,
    task_capability_alignment: number,
    shared_domains: string[]
  },

  recommendation: {
    confidence: number,                // How sure are we?
    expected_satisfaction: number,      // Predicted 0.0-1.0
    potential_issues: string[]         // "mismatched_formality", "different_pace"
  }
}
```

**Example Scenario:**
- Human PCP: "sarcastic, quick_service, hates small talk"
- Robot PCP-R: "sarcastic, efficiency-focused, concise"
- **Match score: 0.92** → "You'll love BaristaBot v2.4"

---

## Identity & Proximity Protocol

**Purpose:** How robots recognize you in the physical world.

### Identification Methods (Ranked by User Preference)

| Method | Privacy Level | Accuracy | User Control |
|--------|---------------|----------|---------------|
| **PCP Network Token** | High | Medium | User chooses which robots |
| **Biometric (Face)** | Low | High | User must explicitly enable |
| **Proximity (NFC/BLE)** | High | Low | User must be within range |
| **Voice Print** | Medium | High | User must explicitly enable |

### The "PCP Network Token" (Default)

```typescript
interface PCPNetworkToken {
  // Signed JWT-like token, self-contained
  token: string,

  claims: {
    pcp_id: string,                   // Which PCP profile this is
    pcp_hash: string,                 // Verify data integrity
    permissions: TokenPermission[],
    expires_at: string,
    issuer: "pcp-network"             // No central authority
  },

  signature: string                    // User's private key
}

interface TokenPermission {
  allowed_readers: ReaderType[],
  sections_allowed: SectionNumber[],
  purpose: string,
  expire_after_seconds: number
}
```

**How it works:**
1. User generates token for specific context: "Restaurant robots, 4 hours, allergy access"
2. Token is signed with user's private key
3. User presents token via phone/NFC/QR to robot
4. Robot verifies signature → reads allowed sections → personalizes
5. Token expires → robot forgets everything

### Biometric Integration (Section 10 from Binary Spec)

```typescript
interface BiometricsSection {
  // Face recognition
  face_biometrics: {
    enabled: boolean,                 // MUST be opt-in
    face_hash: string,               // NOT raw image - cryptographic hash only
    confidence_threshold: number,     // 0.0-1.0
    allowed_locations: string[]       // ["trusted_restaurant_chain"]
  },

  // Voice print
  voice_biometrics: {
    enabled: boolean,
    voiceprint_hash: string,         // Cryptographic hash of vocal features
    verification_duration_ms: number  // How long to listen
  },

  // Live biometrics
  live_metrics: {
    enabled: boolean,
    accessible_by: ['MEDICAL_ROBOT', 'EMERGENCY_SERVICE'],
    metrics: {
      heart_rate?: number,            // From wearable
      stress_level?: 'low' | 'medium' | 'high',
      sleep_quality?: 'poor' | 'fair' | 'good',
      last_updated: string           // ISO timestamp
    },
    refresh_interval_seconds: number   // How often robots can check
  }
}
```

### Proximity Handshake Protocol

```typescript
interface ProximityHandshake {
  // Step 1: Robot detects user
  detection: {
    method: 'nfc' | 'ble' | 'qr_code' | 'face_recognition',
    proximity_cm: number,
    confidence: number
  },

  // Step 2: Robot requests identity
  challenge: {
    robot_id: string,
    requested_sections: SectionNumber[],
    purpose: string,
    nonce: string                    // Prevent replay attacks
  },

  // Step 3: User approves
  user_response: {
    token: PCPNetworkToken,
    pcp_data_hash: string
  },

  // Step 4: Robot verifies and personalizes
  verification: {
    signature_valid: boolean,
    sections_authorized: boolean,
    token_not_expired: boolean
  }
}
```

---

## Consent TOKEN (Core Innovation)

**Purpose:** Self-contained preference declaration that replaces all tracking/asking.

### Token Structure

```typescript
interface PCPConsentToken {
  // JWT-like, self-contained
  header: {
    typ: "PCP-Consent",
    alg: "ES256",
    version: "1.0"
  },

  payload: {
    // Identity
    pcp_id: string,
    pcp_hash: string,

    // Permission scope
    permissions: {
      allowed_sections: SectionNumber[],
      allowed_use_cases: string[],
      commercial_use_allowed: boolean,
      data_retention_days: number
    },

    // Preferences (algorithms read this instead of guessing)
    preferences: {
      communication_style: string,
      marketing_categories: string[],
      excluded_categories: string[],
      price_sensitivity: string,
      formality_level: string
    },

    // Timing
    issued_at: string,
    expires_at: string,
    refresh_token?: string
  },

  signature: string
}
```

### How Algorithms Use the Token

**Before PCP-MCL (Current State):**
```
User visits site → Site tracks behavior → Site guesses preferences → Site shows ads
│                                                            │
└─────────────────────────────── CREEPY ──────────────────────────┘
```

**With PCP-MCL Consent Token:**
```
User presents token → Algorithm reads preferences → Algorithm shows relevant offers
│                                                            │
└─────────────────────────────── NOT CREEPY ─────────────────────┘
```

**The Algorithm's Job:**
```typescript
function personalizeWithToken(consentToken: PCPConsentToken, products: Product[]) {
  const { preferences, permissions } = consentToken.payload;

  // Filter by what they WANT
  const wanted = products.filter(p =>
    preferences.marketing_categories.includes(p.category) &&
    !preferences.excluded_categories.includes(p.category)
  );

  // Apply their price sensitivity
  const priced = wanted.filter(p =>
    p.price_range === preferences.price_sensitivity
  );

  return priced;
}
```

### Token Generation UX

**User has pre-made templates:**

| Template Name | Purpose | Sections | Expires |
|--------------|---------|----------|---------|
| Dining Out | Restaurant service | Personality, Commerce, MCL-Preferences | 4 hours |
| Shopping | Retail recommendations | Personality, Commerce | 30 days |
| Medical Emergency | Emergency medical | ALL + Biometrics + Emergency | Never |

---

## Privacy Dashboard + Audit Log

**Purpose:** Users see exactly who accessed what, when, and why.

### Audit Log Structure

```typescript
interface PCPAuditLog {
  user_pcp_id: string,

  // All access events
  events: AuditEvent[],

  // Aggregated stats
  summary: {
    total_access_events: number,
    unique_robots: number,
    unique_platforms: number,
    most_accessed_sections: SectionNumber[],
    time_range: { from: string, to: string }
  }
}

interface AuditEvent {
  event_id: string,
  timestamp: string,

  // Who accessed
  accessor: {
    type: 'robot' | 'platform' | 'emergency_service',
    id: string,
    name: string,
    verified: boolean
  },

  // What they accessed
  access_details: {
    sections_read: SectionNumber[],
    bytes_accessed: number,
    purpose: string
  },

  // How they authenticated
  authentication: {
    method: 'pcp_token' | 'biometric_face' | 'biometric_voice' | 'proximity_nfc',
    token_id?: string,
    biometric_confidence?: number
  },

  // User reaction
  user_feedback?: {
    reported_issue: boolean,
    satisfaction_score?: number,
    revoked_permission: boolean
  }
}
```

### User-Facing Dashboard View

```
┌─────────────────────────────────────────────────────────────────────────┐
│  PRIVACY DASHBOARD                                              [🔔]  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  👁️ Recent Activity (Last 24 Hours)                                  │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ 🤖 BaristaBot v2.4          • 2 min ago    • Restaurant Service │   │
│  │    Read: Personality, MCL-Preferences, Allergies                │   │
│  │    Auth: PCP Token • Purpose: "Menu personalization"           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  📊 This Week                                                           │
│  • 47 access events                                                  │
│  • 8 unique robots/services                                          │
│  • Most accessed: MCL-Preferences (34x)                              │
│                                                                         │
│  ⚙️ Permissions                                                  [+ NEW]│
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ 🍽️ Dining Out Token     • Active • Expires in 2 hours        │   │
│  │    Allows: Restaurants, Food Service                             │   │
│  │    Sections: Personality, Commerce, MCL-Preferences               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Control Panel Features

| Action | What Happens | Use Case |
|--------|---------------|----------|
| View Access Log | See all events with timestamps | Curiosity, security check |
| Revoke Token | Invalidate specific token immediately | Bad experience, concern |
| Disable Reader Type | Block all medical robots temporarily | Medical procedure, privacy |
| Export Data | Download full audit + PCP | GDPR request, backup |
| Emergency Pause | Stop all sharing instantly | Security breach, concern |
| Grant Emergency Access | First responders can read emergency data | Medical alert, accident |
| Configure Live Data | Set refresh intervals per stream | Balance freshness vs privacy |

---

## Behavioral Intelligence Framework

**Purpose:** The LIVE data layer where Internet-connected things observe and report patterns.

### The Core Insight

**Current AI (Timing/Automation):**
```
IF time == 5pm THEN run_vacuum()
```

**Behavioral Intelligence (PCP-MCL):**
```
OBSERVE: User lies down at 7:30pm for 45 min
OBSERVE: User watches ice skating during this time
OBSERVE: User drinks iced tea between 8-9am daily
INFER: Evening relaxation pattern (7:30-8:15pm)
INFER: Morning beverage preference (iced tea)
OFFER: "Would you like iced tea delivered before 8am?"
```

### New V2 Container: Section 17 - Behavioral Stream (LIVE)

```typescript
interface BehavioralStreamSection {
  stream_type: 'live',

  streams: BehavioralStream[],

  last_updated: string,
  refresh_strategy: {
    push_updates: boolean,
    poll_interval_seconds: number
  }
}

interface BehavioralStream {
  stream_id: string,
  stream_name: string,

  source: {
    device_type: 'smart_bed' | 'smart_fridge' | 'smart_car' | 'smart_couch' | 'fitness_tracker',
    device_id: string,
    manufacturer: string,
    connection_type: 'wifi' | 'cellular' | 'ble',
    last_seen: string
  },

  current_state: {
    value: any,
    confidence: number,
    observed_at: string,
    sample_size: number
  },

  detected_patterns: Pattern[],

  permissions: {
    allowed_readers: ReaderType[],
    refresh_interval_seconds: number,
    requires_consent: boolean
  }
}

interface Pattern {
  pattern_type: 'temporal' | 'behavioral' | 'preference' | 'anticipation',

  description: string,

  confidence: number,
  observation_count: number,

  temporal?: {
    trigger_time: string,
    duration_minutes: number,
    variability_minutes: number
  },

  behavioral?: {
    antecedent: string,
    behavior: string,
    consequence: string
  },

  preference?: {
    category: string,
    specific_preferences: string[],
    intensity: number
  },

  anticipation?: {
    predicted_event: string,
    probability: number,
    time_until_event: number
  }
}
```

### Live Stream Examples

**Stream 1: Sleep Rhythm (Smart Bed)**
```typescript
{
  stream_id: "sleep_rhythm_001",
  source: {
    device_type: 'smart_bed',
    device_id: "sleepnumber_500_c2_bed"
  },

  current_state: {
    value: {
      status: 'in_bed',
      time_in_bed_minutes: 23,
      estimated_sleep_stage: 'light_sleep'
    },
    confidence: 0.94
  },

  detected_patterns: [
    {
      pattern_type: 'temporal',
      description: "Evening rest routine",
      confidence: 0.89,

      temporal: {
        trigger_time: "19:30:00",
        duration_minutes: 45
      }
    },
    {
      pattern_type: 'anticipation',
      description: "Will request ice skating entertainment",
      confidence: 0.76,

      anticipation: {
        predicted_event: "watch_ice_skating",
        probability: 0.82,
        time_until_event: 720
      }
    }
  ]
}
```

**Stream 2: Morning Beverage Preference (Smart Fridge)**
```typescript
{
  stream_id: "morning_beverage_001",
  source: {
    device_type: 'smart_fridge',
    device_id: "samsung_family_hub_rf23"
  },

  current_state: {
    value: {
      fridge_door_opened: true,
      beverage_removed: "iced_tea",
      time_of_day: "08:12"
    },
    confidence: 0.91
  },

  detected_patterns: [
    {
      pattern_type: 'preference',
      description: "Prefers iced tea between 8-9am",
      confidence: 0.94,

      preference: {
        category: "morning_beverage",
        specific_preferences: ["iced_tea", "38_f", "no_ice"],
        intensity: 0.87
      }
    }
  ]
}
```

### How Robots Read LIVE Data

```typescript
interface RobotLiveDataReader {
  request: {
    robot_id: string,
    persona_id: string,

    requested_streams: string[],
    purpose: string,

    authentication: {
      token: PCPConsentToken,
      signature: string
    }
  },

  response: {
    streams: BehavioralStream[],
    applicable_patterns: Pattern[],

    fetched_at: string,
    freshness_guarantee: {
      max_age_seconds: number,
      next_update_scheduled: string
    }
  }
}
```

**Example Robot Logic:**
```typescript
function adjustInteraction(liveData: BehavioralStream[], humanPersonality: PersonalitySection) {
  const sleep = liveData.find(s => s.stream_id === "sleep_rhythm_001");
  const stress = liveData.find(s => s.stream_id === "stress_readiness_001");

  if (sleep?.current_state.value.time_in_bed_minutes > 20 &&
      stress?.current_state.value.inferred_state === 'relaxing') {
    return {
      interaction_intensity: 'low',
      conversation_style: 'minimal',
      avoid_complex_decisions: true
    };
  }

  return personalityBasedInteraction(humanPersonality);
}
```

---

## Data Structures

### New V2 Containers (Sections)

| Section | Name | Purpose | Access Control |
|---------|------|---------|------------------|
| 13 | MCL-Preferences | Machine interaction preferences | Service Robot, Medical Robot, Educational Robot |
| 14 | Emergency-Data | First responder access | Emergency Service only |
| 15 | MCL-Interactions | Robot feedback (stored in PCPA) | Platform only |
| 16 | Robot-Effectiveness | Persona matching analytics | Platform only |
| 17 | Behavioral Stream | LIVE pattern data | Per-stream permissions |

### ReaderType Extensions

```typescript
enum ReaderType {
  // Existing
  SELF = 'self',
  FAMILY = 'family',
  FRIEND = 'friend',
  EMPLOYER = 'employer',
  BUSINESS = 'business',
  PLATFORM = 'platform',
  PUBLIC = 'public',

  // NEW: Machine/Robot types
  SERVICE_ROBOT = 'service_robot',
  MEDICAL_ROBOT = 'medical_robot',
  EDUCATIONAL_ROBOT = 'educational_robot',
  EMERGENCY_SERVICE = 'emergency_service',
  SMART_CITY_INFRA = 'smart_city_infra'
}
```

### Container Access Matrix

| Container | Service Robot | Medical Robot | Educational Robot | Emergency Service | Smart City |
|-----------|---------------|---------------|-------------------|-------------------|------------|
| Personality | ✅ | ✅ | ✅ | ❌ | ✅ |
| MCL-Preferences | ✅ | ✅ | ✅ | ❌ | ✅ |
| Emergency-Data | ❌ | ✅ | ❌ | ✅ | ❌ |
| Commerce | ✅ | ❌ | ❌ | ❌ | ✅ |
| Activity Stream | ✅ | ✅ | ✅ | ❌ | ✅ |
| Biometrics | ❌ | ✅ | ❌ | ✅ | ✅ |
| Behavioral Stream (17) | Per-stream | Per-stream | Per-stream | Per-stream | Per-stream |

---

## API Specification

### Guest Session Endpoints

| Endpoint | Method | Auth Required | Purpose |
|----------|--------|---------------|---------|
| `/api/v1/guest-sessions` | POST | No | Create guest session |
| `/api/v1/guest-sessions/:id` | GET | No | Retrieve session |
| `/api/v1/guest-sessions/:id` | PATCH | No | Update session data |
| `/api/v1/guest-sessions/:id` | DELETE | No | Expire session |

### MCL-Specific Endpoints

| Endpoint | Method | Auth Required | Purpose |
|----------|--------|---------------|---------|
| `/api/v1/mcl/tokens` | POST | No | Generate consent token |
| `/api/v1/mcl/tokens/:id` | GET | No | Retrieve token details |
| `/api/v1/mcl/tokens/:id` | DELETE | No | Revoke token |
| `/api/v1/mcl/audit` | GET | Yes | Retrieve access log |
| `/api/v1/mcl/behavioral/:streamId` | GET | Yes | Read live stream |
| `/api/v1/mcl/feedback` | POST | Service Robot | Submit interaction feedback |

---

## Security Considerations

### Threat Model

| Threat | Mitigation |
|--------|------------|
| Unauthorized token use | Cryptographic signatures (ES256), nonce validation |
| Token replay | Nonce + expiration, short-lived tokens |
| Biometric spoofing | Hash-only storage (no raw images), liveness detection |
| Emergency data abuse | Strict reader restrictions, audit logging |
| Behavioral inference attacks | Per-stream consent, local-only processing |
| Robot impersonation | Certificate-based robot authentication |

### Privacy Principles

| Principle | Implementation |
|-----------|----------------|
| **Local First** | All pattern detection on-device, not in cloud |
| **Opt-In Required** | Each stream requires explicit consent |
| **Purpose Bound** | Robots only read streams relevant to purpose |
| **Transparency** | Dashboard shows exactly what's being shared, live |
| **Easily Revocable** | One tap disables any stream |
| **No Surprises** | Push notification when new pattern detected |
| **Data Minimization** | Only patterns shared, never raw data |

---

## Implementation Phases

### Phase 1: Core MCL (Weeks 1-4)
- [ ] Section 13: MCL-Preferences schema
- [ ] Section 14: Emergency-Data schema
- [ ] Consent TOKEN generation/validation
- [ ] Privacy dashboard UI
- [ ] Audit log backend

### Phase 2: Robot Profiles (Weeks 5-8)
- [ ] PCP-R file format specification
- [ ] Robot persona schema
- [ ] Human-Robot matching algorithm
- [ ] Robot discovery API

### Phase 3: Behavioral Intelligence (Weeks 9-12)
- [ ] Section 17: Behavioral Stream schema
- [ ] On-device pattern detection framework
- [ ] Live data sync protocol
- [ ] Robot LIVE data reader

### Phase 4: Advanced Features (Weeks 13-16)
- [ ] Biometric integration (Section 10)
- [ ] Proximity handshake protocol
- [ ] Anticipatory service layer
- [ ] PCPA feedback analytics (Sections 15-16)

### Phase 5: Integration & Testing (Weeks 17-20)
- [ ] End-to-end testing with simulated robots
- [ ] Privacy audit
- [ ] Documentation
- [ ] Example implementations

---

## Research Context

PCP-MCL is informed by existing research across multiple domains:

### Strongly Connected (Multiple Bridges Exist)
- ✅ HRI personalization + Privacy transparency (Cambridge Handbook, 2024)
- ✅ Edge intelligence + Behavioral data + Privacy (IEEE, ACM, 2024-2025)
- ✅ Federated learning + HRI + Privacy (arXiv, ACM, 2023-2025)
- ✅ Biometrics + Privacy + IoT (IACR, ScienceDirect, 2024-2025)

### Innovation Gaps (No Research Found)
- ❌ **Consent tokens** (Self-contained preference declarations)
- ❌ **Bidirectional MCL feedback** (Robots reporting interaction quality back)
- ❌ **Proximity identification** (Physical recognition without biometrics)

**PCP-MCL bridges these gaps** by combining proven research patterns with novel mechanisms.

### Key Researchers to Follow

| Researcher | Institution | Specialization |
|-----------|--------------|------------------|
| Bahar Irfan | KTH Royal Institute | Lifelong HRI personalization |
| Luke Guerdan | Independent | Federated HRI, privacy-sensitive |
| Dakoda Sullivan | Univ. of Freiburg | Privacy-sensitive robot design |

---

## Success Criteria

**PCP-MCL is complete when:**
- [x] All sections defined in TypeScript
- [x] Protocol architecture finalized
- [x] API endpoints specified
- [x] Security considerations documented
- [x] Implementation phases defined
- [x] Research context established
- [ ] Implementation begins
- [ ] Reference implementations built
- [ ] Real-world testing completed

---

**Document Version:** 1.0.0
**Status:** DESIGN - Ready for Implementation Planning
**Last Updated:** 2026-02-14

---

## Appendix: Use Case Examples

### Use Case 1: Restaurant Service
**Robot:** BaristaBot v2.4
**Reads:** Sections 1, 7, 13
**Personalizes:** Menu items, conversation style, service pace
**Feedback:** Writes interaction quality to PCPA Section 15

### Use Case 2: Medical Triage
**Robot:** MediBot Pro
**Reads:** Sections 1, 10, 14
**Personalizes:** Triage questions, urgency assessment, treatment explanations
**Feedback:** Writes diagnostic accuracy to PCPA Section 16

### Use Case 3: Educational Tutoring
**Robot:** TutorBot 3000
**Reads:** Sections 1, 13 (learning profile)
**Personalizes:** Lesson difficulty, teaching style, session duration
**Feedback:** Writes learning outcomes to PCPA Section 15

### Use Case 4: First Responder
**Robot:** EmergencyBot Alpha
**Reads:** Sections 1, 10, 14 (emergency data only)
**Personalizes:** Treatment priority, medication checks, emergency contacts
**Feedback:** Writes treatment outcomes to PCPA (secure)

---

**Sources:**
- [Cambridge Handbook on HRI Privacy](https://www.cambridge.org/core/books/cambridge-handbook-of-the-law-policy-and-regulation-for-humanrobot-interaction/privacy-and-transparency-in-humanrobot-interaction/EC81B3E3C583AEBA6EE7650E7A394077)
- [Protecting User Data Through Privacy-Sensitive Robot Design](https://dakotasullivan.github.io/files/PrivacySensitiveDesign.pdf)
- [Personalised HRI Research](https://www.sciencedirect.com/science/article/pii/S0040162523000616)
- [Privacy-Preserving Edge AI](https://ieeexplore.ieee.org/document/10707429/)
- [MCITY Privacy Frameworks for Smart Cities](https://mcity.umich.edu/wp-content/uploads/2023/03/Privacy-Frameworks-for-Smart-Cities_White-Paper_2023.pdf)
- [IACR Biometric Privacy Research](https://eprint.iacr.org/2024/525.pdf)
