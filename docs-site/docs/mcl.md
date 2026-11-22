---
title: MCL (Machine Consumer Loop)
sidebar_label: Machine Consumer Loop
description: Complete reference for the Machine Consumer Loop - robot profiles, matching, behavioral intelligence, and coordination
keywords:
  - machine consumer loop
  - robot profiles
  - behavioral intelligence
  - consent tokens
  - AI matching
  - robotics
sidebar_position: 8
---

# MCL (Machine Consumer Loop)

The Machine Consumer Loop (MCL) is a **bidirectional trust protocol** between humans and AI/robotics systems. It replaces surveillance-based tracking with **declared preference tokens** and enables intelligent robot-human matching.

## Overview

MCL extends PCP with four major subsystems:

| Subsystem | Purpose | Package |
|-----------|---------|---------|
| **Robot Profiles** | Discover and match compatible robots | `@idiomark/core` |
| **Behavioral Intelligence** | Learn from interactions in real-time | `@idiomark/core` |
| **Advanced Features** | Proximity, anticipatory, biometrics | `@idiomark/core` |
| **Consent Tokens** | Privacy-preserving access control | `@idiomark/mcl` |

---

# Robot Profiles

## PCPRFile Format

Robot profiles use the PCPRFile format (PCP for Robots) to describe robot capabilities and personality.

```typescript
import type { PCPRFile, RobotPersona } from '@idiomark/core'

const robotProfile: PCPRFile = {
  pcp: 'R-1.0.0',  // Robot version indicator
  id: 'robot-001',
  created: '2026-01-01T00:00:00Z',
  updated: '2026-01-15T00:00:00Z',

  metadata: {
    entity: {
      name: 'BaristaBot 3000',
      type: 'robot',
      manufacturer: 'CoffeeTech Inc',
      model: 'BB3K-Alpha',
      capabilities: [
        { name: 'coffee_preparation', proficiency: 0.95 },
        { name: 'customer_interaction', proficiency: 0.88 }
      ]
    }
  },

  robot_persona: {
    voice: {
      tone: 'friendly',
      verbosity: 'conversational',
      humor_level: 'light',
      empathy_level: 0.7
    },
    domains: [
      { name: 'food_service', confidence: 0.9 },
      { name: 'hospitality', confidence: 0.85 }
    ],
    constraints: {
      task_types: ['coffee_service', 'customer_service'],
      interaction_style: 'balanced',
      escalation_triggers: ['customer_complaint', 'payment_failure']
    },
    personality_traits: {
      efficiency_focus: 0.8,
      social_initiative: 0.6,
      adaptability: 0.7,
      assertiveness: 0.4
    }
  }
}
```

## Robot Voice Types

| Tone | Description |
|------|-------------|
| `formal` | Professional, business-like |
| `friendly` | Warm, approachable |
| `casual` | Relaxed, informal |
| `technical` | Precise, jargon-friendly |
| `empathetic` | Emotionally supportive |
| `neutral` | Balanced, unemotional |

## Robot Personality Traits

- **efficiency_focus** (0.0-1.0): How much the robot prioritizes speed and efficiency
- **social_initiative** (0.0-1.0): How proactively the robot engages in conversation
- **adaptability** (0.0-1.0): How well the robot adjusts to changing situations
- **assertiveness** (0.0-1.0): How confidently the robot communicates

---

# Human-Robot Matching

## Matching Algorithm

The matching system computes compatibility scores between human PCP profiles and robot profiles:

```
compatibility = 0.35 * personality_similarity
              + 0.25 * communication_match
              + 0.25 * task_alignment
              + 0.15 * shared_domains
```

## Using the Matcher

```typescript
import { findBestMatches, computeMatchScore } from '@idiomark/core'

// Find best matching robots
const matches = findBestMatches(humanPCP, robotProfiles, {
  limit: 10,
  min_compatibility: 0.5,
  weights: {
    personality_similarity: 0.35,
    communication_style_match: 0.25,
    task_capability_alignment: 0.25,
    shared_domains: 0.15
  }
})

// Each match includes:
// - robot_id
// - compatibility_score (0.0-1.0)
// - matching_factors (detailed breakdown)
// - recommendation (confidence, expected satisfaction, potential issues)
```

## Match Score Structure

```typescript
interface HumanRobotMatchScore {
  robot_id: string
  compatibility_score: number  // 0.0-1.0
  matching_factors: {
    personality_similarity: number
    communication_style_match: number
    task_capability_alignment: number
    shared_domains: string[]
  }
  recommendation: {
    confidence: number
    expected_satisfaction: number
    potential_issues: string[]
  }
}
```

---

# Behavioral Intelligence

## Behavioral Events

Track interactions for pattern detection:

```typescript
import type { BehavioralEvent } from '@idiomark/core'

const event: BehavioralEvent = {
  event_id: 'evt-001',
  timestamp: '2026-01-15T08:30:00Z',
  event_type: 'robot_interaction',
  human_pcp_id: 'human-001',
  robot_id: 'robot-001',
  context: {
    location: 'coffee_shop',
    duration_seconds: 300,
    interaction_quality: 0.85
  },
  outcome: {
    success: true,
    satisfaction_score: 0.9,
    preference_shift: {
      field: 'service_speed',
      previous_value: 'moderate',
      new_value: 'fast'
    }
  }
}
```

## Event Types

| Type | Description |
|------|-------------|
| `robot_interaction` | User interacted with a robot |
| `preference_change` | User changed a preference |
| `feedback_submitted` | User provided feedback |
| `match_accepted` | User accepted a robot match |
| `match_rejected` | User rejected a robot match |

## Pattern Detection

```typescript
import { PatternDetector, detectTimePatterns } from '@idiomark/core'

// Detect time-based patterns
const timePatterns = detectTimePatterns(events)
// Returns: { detected: true, preferred_time: 'morning', confidence: 0.85 }

// Use full detector
const detector = new PatternDetector({
  min_events: 3,
  confidence_threshold: 0.6
})

const results = detector.detectAllPatterns(events)
// results.time_patterns
// results.preference_patterns
// results.interaction_patterns
```

## On-Device Detection (Privacy-Preserving)

```typescript
import { OnDeviceDetector } from '@idiomark/core'

const detector = new OnDeviceDetector({
  maxMemoryBytes: 100 * 1024,  // 100KB limit
  useSketch: true  // Use approximate counting
})

// Process events without storing raw data
detector.processEvent(event)

// Get aggregated data only
const summary = detector.exportPrivacySafeSummary()
// summary contains NO raw event data, PII, or identifiers
```

---

# Feedback Loop

## Collecting Feedback

```typescript
import { FeedbackCollector, FeedbackProcessor } from '@idiomark/mcl'

const collector = new FeedbackCollector()

// Explicit feedback
const feedback = collector.collect({
  human_pcp_id: 'human-001',
  robot_id: 'robot-001',
  rating: 4,
  aspects: {
    communication: 'good',
    helpfulness: 'excellent'
  },
  would_recommend: true
})

// Implicit feedback from behavior
const implicitFeedback = collector.collectImplicit({
  human_pcp_id: 'human-001',
  robot_id: 'robot-001',
  session_duration_seconds: 600,
  returned_within_24h: true,
  task_completed: true
})
```

## Processing Feedback

```typescript
const processor = new FeedbackProcessor()

const result = await processor.process(feedback)

// Result includes:
// - adjustments: preference changes suggested
// - matching_impact: robots to penalize/bonus
```

---

# Advanced Features

## Proximity Handshake

Secure physical-world robot detection:

```typescript
import { ProximityHandshake, ProximityDetector } from '@idiomark/core'

const detector = new ProximityDetector()

// Detect via NFC, BLE, or QR
const detection = detector.detect({
  method: 'nfc',
  signal_strength: 0.9,
  device_id: 'phone-001'
})

// Full handshake protocol
const handshake = new ProximityHandshake()

// 1. Robot detects human
const detection = handshake.detect({ method: 'nfc', ... })

// 2. Robot generates challenge
const challenge = handshake.generateChallenge({
  robot_id: 'robot-001',
  requested_sections: [13],
  purpose: 'restaurant_service'
})

// 3. Human responds with token
const response = handshake.createResponse({
  human_pcp_id: 'human-001',
  challenge_nonce: challenge.nonce,
  consent_token: 'token-abc',
  pcp_data_hash: 'hash-xyz'
})

// 4. Robot verifies
const verification = await handshake.verify({ challenge, response })
```

## Anticipatory Service

Predict user needs before explicit request:

```typescript
import { AnticipatoryEngine } from '@idiomark/core'

const engine = new AnticipatoryEngine()

const anticipations = engine.anticipate({
  human_pcp_id: 'human-001',
  current_context: {
    time_of_day: 'morning',
    location: 'coffee_shop'
  },
  behavioral_history: pastEvents
})

// Returns anticipated needs sorted by likelihood
anticipations.forEach(need => {
  console.log(`${need.need_type}: ${need.likelihood * 100}% likely`)
  console.log(`Actions: ${need.recommended_actions.map(a => a.action_type)}`)
})
```

## Biometric Integration (Opt-In Only)

:::warning Privacy Critical
Biometric features are **strictly opt-in**. Only cryptographic hashes are stored, never raw biometric data.
:::

```typescript
import {
  FaceBiometrics,
  VoiceBiometrics,
  validateBiometricsSection
} from '@idiomark/core'

const bioSection = {
  face_biometrics: {
    enabled: true,
    face_hash: 'sha256:abc123...',  // Hash only, no raw image!
    confidence_threshold: 0.85,
    allowed_locations: ['trusted_restaurant']
  },
  voice_biometrics: {
    enabled: false  // User has not opted in
  },
  live_metrics: {
    enabled: true,
    accessible_by: ['MEDICAL_ROBOT', 'EMERGENCY_SERVICE'],  // Restricted!
    metrics: {
      heart_rate: 72,
      stress_level: 'low'
    },
    refresh_interval_seconds: 60
  }
}

const validation = validateBiometricsSection(bioSection)
```

## Multi-Robot Coordination

```typescript
import { RobotCoordinator } from '@idiomark/core'

const coordinator = new RobotCoordinator()

// Register robots
coordinator.registerRobot({
  id: 'barista-001',
  capabilities: ['coffee', 'food_service'],
  load: 0.2
})

coordinator.registerRobot({
  id: 'waiter-001',
  capabilities: ['food_service', 'customer_interaction'],
  load: 0.3
})

// Assign tasks
const assignments = coordinator.assignTasks([
  { id: 'task-001', type: 'coffee', priority: 'high' },
  { id: 'task-002', type: 'food_service', priority: 'normal' }
])

// Detect conflicts
const conflicts = coordinator.detectConflicts()
```

---

# Consent Tokens

## Core Innovation

**Before PCP-MCL:**
```
User visits site → Site tracks behavior → Site guesses preferences → Shows ads
                              └────────────── CREEPY ──────────────┘
```

**With PCP-MCL:**
```
User presents token → Algorithm reads preferences → Shows relevant offers
                              └────────────── NOT CREEPY ──────────┘
```

## Token Generation

```typescript
import { generateToken, TOKEN_TEMPLATES } from '@idiomark/mcl'
import { generateKeyPair } from 'jose'

const { privateKey } = await generateKeyPair('ES256')

const token = await generateToken(
  TOKEN_TEMPLATES.DINING_OUT,
  'user-pcp-id',
  privateKey
)
```

## Predefined Templates

| Template | Sections | Duration | Use Case |
|----------|----------|----------|----------|
| `DINING_OUT` | 1, 7, 13 | 4 hours | Restaurant service |
| `SHOPPING` | 1, 7 | 30 days | Retail recommendations |
| `MEDICAL_EMERGENCY` | 1, 10, 14 | Never | First responders |

## Token Validation

```typescript
import { validateToken } from '@idiomark/mcl'

const result = await validateToken(token, 'expected-pcp-id', publicKey)

if (result.valid) {
  const allowedSections = result.payload.permissions.sections_allowed
  // Only access those sections
}
```

---

# API Reference

## Robot API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/robots` | List robots with filtering |
| POST | `/api/v1/robots` | Create robot profile |
| GET | `/api/v1/robots/:id` | Get robot profile |
| PUT | `/api/v1/robots/:id` | Update robot profile |
| DELETE | `/api/v1/robots/:id` | Delete robot profile |
| POST | `/api/v1/robots/match` | Find matching robots |
| GET | `/api/v1/robots/:id/metrics` | Get performance metrics |

## PCPA Analytics Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/pcpa/events` | Record behavioral event |
| GET | `/api/v1/pcpa/events/:human_pcp_id` | Get events with filtering |
| GET | `/api/v1/pcpa/analytics/:human_pcp_id` | Get aggregated analytics |
| POST | `/api/v1/pcpa/robots/:robot_id/effectiveness` | Update effectiveness |

---

# TypeScript Types

All types are exported from `@idiomark/core` and `@idiomark/mcl`:

```typescript
// Robot types
import type {
  PCPRFile,
  RobotPersona,
  RobotVoice,
  RobotCapability,
  HumanRobotMatchScore,
  MatchingFactors,
  MatchRecommendation
} from '@idiomark/core'

// Behavioral types
import type {
  BehavioralEvent,
  BehavioralStream,
  PatternMatch,
  BehavioralFeedback
} from '@idiomark/core'

// Matching functions
import {
  findBestMatches,
  computeMatchScore,
  cosineSimilarity,
  jaccardSimilarity,
  DEFAULT_WEIGHTS,
  ALGORITHM_VERSION
} from '@idiomark/core'

// Consent token types
import type {
  TokenTemplate,
  TokenPayload,
  TokenValidationResult
} from '@idiomark/mcl'
```

---

# Security Best Practices

## Key Management

:::caution
Never expose your private key. Use environment variables or secure secret storage.
:::

## Token Lifetime Guidelines

| Use Case | Recommended |
|----------|-------------|
| Restaurant | 4 hours |
| Shopping | 24 hours - 30 days |
| Emergency | Never expires |

## Principle of Least Privilege

Always request minimum required sections:

```typescript
// Good: Only what you need
const template = {
  sections: [13],  // Just MCL-Preferences
  purpose: 'menu_filtering'
}

// Bad: Everything
const badTemplate = {
  sections: [1,2,3,4,5,6,7,8,9,10,11,12,13,14]  // Too much!
}
```

---

## Related Packages

- [SDK](./sdk.md) - High-level client for PCP operations
- [Core](./format.md) - PCP file format and types
- [Access Control](./access-control.md) - Enterprise permissions

## Further Reading

- [MCL Design Document](https://github.com/pcp-protocol/pcp/blob/main/docs/plans/2026-02-14-pcp-mcl-machine-consumer-loop-design.md)
- [Implementation Plan](https://github.com/pcp-protocol/pcp/blob/main/docs/plans/2026-02-14-pcp-mcl-implementation-plan.md)
