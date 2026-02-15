---
title: MCL (Machine Consumer Loop)
sidebar_label: Machine Consumer Loop
description: Consent-based machine interaction protocol for privacy-preserving AI and robotics personalization
keywords:
  - machine consumer loop
  - consent tokens
  - privacy
  - AI personalization
  - robotics
  - ES256
  - JWT
sidebar_position: 8
---

# MCL (Machine Consumer Loop)

`@pcp/mcl` provides consent token generation and validation for the Machine Consumer Loop, enabling privacy-preserving interactions between AI systems and PCP personality profiles.

## Overview

The Machine Consumer Loop (MCL) is a **bidirectional trust protocol** between humans and AI/robotics systems. It replaces surveillance-based tracking with **declared preference tokens** that algorithms read instead of guessing user behavior.

### Core Innovation

**Before PCP-MCL (Current State):**
```
User visits site -> Site tracks behavior -> Site guesses preferences -> Site shows ads
                             |
                             +-------- CREEPY ---------+
```

**With PCP-MCL Consent Token:**
```
User presents token -> Algorithm reads preferences -> Algorithm shows relevant offers
                             |
                             +-------- NOT CREEPY ----+
```

### Key Features

- **Consent Tokens**: Self-contained, cryptographically signed tokens that grant time-limited access to specific PCP sections
- **ES256 Signatures**: Industry-standard elliptic curve signatures for tamper-proof tokens
- **Template System**: Pre-built templates for common use cases (dining, shopping, emergency)
- **Privacy-First**: Users control exactly what data is shared and for how long

## Why Consent Tokens Matter

### Privacy Benefits

| Traditional Tracking | PCP Consent Tokens |
|---------------------|-------------------|
| Behavioral surveillance | User-declared preferences |
| Opaque data collection | Transparent scope |
| Indefinite retention | Time-limited access |
| No user control | Full user control |
| Cross-site tracking | Purpose-bound access |

### Compliance Benefits

- **GDPR**: Explicit consent with clear purpose and duration
- **CCPA**: User-controlled data sharing
- **HIPAA**: Granular access controls for medical data
- **SOC 2**: Audit trail of all access

### Use Case Benefits

:::tip Restaurant Service
A user presents a "Dining Out" token that grants access to allergies, dietary restrictions, and service style preferences. The restaurant personalizes the menu and service without tracking the user's behavior.
:::

:::info Medical Emergency
First responders can access emergency medical data (blood type, conditions, medications) through a pre-configured emergency token that never expires.
:::

## Installation

```bash
npm install @pcp/mcl
# or
pnpm add @pcp/mcl
# or
yarn add @pcp/mcl
```

### Peer Dependencies

The MCL package requires `jose` for cryptographic operations:

```bash
npm install jose
```

### Requirements

- Node.js >= 18.0.0
- TypeScript >= 5.0 (optional, for type safety)

## Token Generation API

### `generateToken()`

Generates a consent token from a template.

```typescript
import { generateToken, TokenTemplate } from '@pcp/mcl'
import { generateKeyPair, KeyLike } from 'jose'

const { privateKey } = await generateKeyPair('ES256')

const template: TokenTemplate = {
  name: 'Custom Token',
  sections: [1, 7, 13],
  purpose: 'custom_service',
  expiresAfterSeconds: 3600 // 1 hour
}

const token = await generateToken(template, 'user-pcp-id', privateKey)
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `template` | `TokenTemplate` | The token template defining access scope |
| `pcpId` | `string` | The PCP identifier this token is associated with |
| `privateKey` | `KeyLike \| JWK \| Uint8Array` | ES256 private key for signing |

#### Returns

`Promise<string>` - A signed JWT token string

### `TokenTemplate` Interface

```typescript
interface TokenTemplate {
  /** Human-readable name for the token template */
  name: string
  /** PCP sections this template grants access to */
  sections: number[]
  /** Purpose identifier for this token */
  purpose: string
  /** Time in seconds until token expires (-1 for never) */
  expiresAfterSeconds: number
  /** Whether this token can be refreshed */
  refreshable?: boolean
}
```

### Token Payload Structure

```typescript
interface TokenPayload {
  /** PCP identifier this token is associated with */
  pcp_id: string
  /** Hash of the PCP data for integrity verification */
  pcp_hash: string
  /** Permissions granted by this token */
  permissions: TokenPermission
  /** Optional user preferences */
  preferences?: {
    communication_style?: string
    marketing_categories?: string[]
    excluded_categories?: string[]
    price_sensitivity?: string
    formality_level?: string
  }
  /** Unix timestamp when token was issued */
  issued_at: string
  /** Unix timestamp when token expires */
  expires_at: string
}
```

## Token Validation API

### `validateToken()`

Validates a consent token and returns the decoded payload.

```typescript
import { validateToken } from '@pcp/mcl'
import { KeyLike } from 'jose'

const result = await validateToken(token, 'expected-pcp-id', publicKey)

if (result.valid) {
  console.log('Token payload:', result.payload)
} else {
  console.log('Validation failed:', result.error)
}
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `token` | `string` | The JWT token string to validate |
| `expectedPcpId` | `string` | The expected PCP identifier |
| `publicKey` | `KeyLike \| JWK \| Uint8Array` | ES256 public key for verification |

#### Returns

`Promise<TokenValidationResult>` - Validation result object

```typescript
interface TokenValidationResult {
  /** Whether the token is valid */
  valid: boolean
  /** Decoded payload if token is valid */
  payload?: TokenPayload
  /** Error message if token is invalid */
  error?: string
}
```

### Validation Errors

| Error | Cause |
|-------|-------|
| `Token expired` | Token has passed its expiration time |
| `Invalid signature` | Token signature verification failed |
| `PCP ID mismatch` | Token's PCP ID doesn't match expected value |
| `JWT error` | General JWT parsing or verification error |

## Predefined Templates

The package includes predefined templates for common use cases:

### `TOKEN_TEMPLATES.DINING_OUT`

```typescript
{
  name: 'Dining Out',
  sections: [1, 7, 13],  // Personality, Commerce, MCL-Preferences
  purpose: 'restaurant_service',
  expiresAfterSeconds: 14400,  // 4 hours
  refreshable: false
}
```

Grants access to personality traits, commerce preferences, and MCL preferences for restaurant service interactions.

### `TOKEN_TEMPLATES.SHOPPING`

```typescript
{
  name: 'Shopping',
  sections: [1, 7],  // Personality, Commerce
  purpose: 'retail_recommendations',
  expiresAfterSeconds: 2592000,  // 30 days
  refreshable: true
}
```

Grants access to personality traits and commerce preferences for retail recommendations.

### `TOKEN_TEMPLATES.MEDICAL_EMERGENCY`

```typescript
{
  name: 'Medical Emergency',
  sections: [1, 10, 14],  // Personality, Biometrics, Emergency-Data
  purpose: 'emergency_medical',
  expiresAfterSeconds: -1,  // Never expires
  refreshable: false
}
```

Grants access to personality traits, biometrics, and emergency data for first responders.

## Usage Examples

### Basic Token Generation

```typescript
import { generateToken, TOKEN_TEMPLATES } from '@pcp/mcl'
import { generateKeyPair } from 'jose'

async function createDiningToken(pcpId: string) {
  // Generate or load your ES256 keypair
  const { privateKey } = await generateKeyPair('ES256')

  // Generate token using predefined template
  const token = await generateToken(
    TOKEN_TEMPLATES.DINING_OUT,
    pcpId,
    privateKey
  )

  return token
}
```

### Token Validation in Service

```typescript
import { validateToken } from '@pcp/mcl'
import { importJWK } from 'jose'

async function handleServiceRequest(
  token: string,
  pcpId: string,
  publicKeyJwk: object
) {
  // Import the public key
  const publicKey = await importJWK(publicKeyJwk, 'ES256')

  // Validate the token
  const result = await validateToken(token, pcpId, publicKey)

  if (!result.valid) {
    throw new Error(`Invalid token: ${result.error}`)
  }

  // Check if the token grants access to required sections
  const payload = result.payload!
  const requiredSections = [1, 13]

  const hasAccess = requiredSections.every(
    section => payload.permissions.sections_allowed.includes(section)
  )

  if (!hasAccess) {
    throw new Error('Token does not grant access to required sections')
  }

  return payload
}
```

### Custom Token Template

```typescript
import { generateToken, TokenTemplate } from '@pcp/mcl'

const customTemplate: TokenTemplate = {
  name: 'Learning Session',
  sections: [1, 13],  // Personality, MCL-Preferences
  purpose: 'educational_tutoring',
  expiresAfterSeconds: 7200,  // 2 hours
  refreshable: true
}

const token = await generateToken(customTemplate, 'student-pcp-id', privateKey)
```

### Express Middleware for Token Validation

```typescript
import { Request, Response, NextFunction } from 'express'
import { validateToken } from '@pcp/mcl'

// Store your public key securely
let publicKey: CryptoKey

export async function tokenMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing authorization token' })
  }

  const token = authHeader.slice(7)
  const pcpId = req.headers['x-pcp-id'] as string

  if (!pcpId) {
    return res.status(400).json({ error: 'Missing PCP ID' })
  }

  const result = await validateToken(token, pcpId, publicKey)

  if (!result.valid) {
    return res.status(401).json({ error: result.error })
  }

  // Attach token payload to request for use in handlers
  req.tokenPayload = result.payload
  next()
}
```

### Key Management

```typescript
import { generateKeyPair, exportJWK, importJWK } from 'jose'
import { writeFile, readFile } from 'fs/promises'

// Generate and save a new keypair
async function generateAndSaveKeys() {
  const { privateKey, publicKey } = await generateKeyPair('ES256')

  const privateJwk = await exportJWK(privateKey)
  const publicJwk = await exportJWK(publicKey)

  await writeFile('private-key.json', JSON.stringify(privateJwk, null, 2))
  await writeFile('public-key.json', JSON.stringify(publicJwk, null, 2))

  return { privateKey, publicKey }
}

// Load existing keys
async function loadKeys() {
  const privateJwk = JSON.parse(await readFile('private-key.json', 'utf-8'))
  const publicJwk = JSON.parse(await readFile('public-key.json', 'utf-8'))

  const privateKey = await importJWK(privateJwk, 'ES256')
  const publicKey = await importJWK(publicJwk, 'ES256')

  return { privateKey, publicKey }
}
```

## Security Best Practices

### Key Management

:::caution Private Key Security
Never expose your private key. Store it securely using environment variables, secret management services, or hardware security modules (HSMs).
:::

```typescript
// Good: Load from environment or secure storage
const privateKey = await loadPrivateKeyFromSecureStorage()

// Bad: Hardcoded in source code
const privateKey = { kty: 'EC', crv: 'P-256', ... }  // NEVER do this
```

### Token Lifetime

| Use Case | Recommended Lifetime |
|----------|---------------------|
| Restaurant interaction | 4 hours |
| Shopping session | 24 hours |
| Service subscription | 30 days |
| Emergency access | Never expires |

```typescript
// Short-lived tokens for sensitive operations
const sensitiveTemplate: TokenTemplate = {
  name: 'Sensitive Operation',
  sections: [10],  // Biometrics
  purpose: 'identity_verification',
  expiresAfterSeconds: 300,  // 5 minutes
  refreshable: false
}
```

### Token Scope

:::tip Principle of Least Privilege
Always request the minimum sections necessary for the operation.
:::

```typescript
// Good: Only request what you need
const minimalTemplate: TokenTemplate = {
  name: 'Menu Personalization',
  sections: [13],  // Only MCL-Preferences for dietary info
  purpose: 'menu_filtering',
  expiresAfterSeconds: 3600
}

// Avoid: Requesting everything
const overlyPermissiveTemplate: TokenTemplate = {
  name: 'Full Access',
  sections: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],  // Too much!
  purpose: 'unknown',
  expiresAfterSeconds: 999999999
}
```

### Validation Checklist

- [ ] Always validate token signature
- [ ] Check token expiration
- [ ] Verify PCP ID matches expected value
- [ ] Validate purpose matches your service
- [ ] Check sections_allowed covers your needs
- [ ] Log all access attempts for audit trail

## Integration Patterns

### With PCP Core

```typescript
import { PCPLoader } from '@pcp/core'
import { generateToken, TOKEN_TEMPLATES } from '@pcp/mcl'

async function createTokenForProfile(pcpPath: string, privateKey: CryptoKey) {
  // Load the PCP file
  const loader = new PCPLoader()
  const profile = await loader.load(pcpPath)

  // Generate token for this profile
  const token = await generateToken(
    TOKEN_TEMPLATES.DINING_OUT,
    profile.id,
    privateKey
  )

  return { profile, token }
}
```

### With PCP API

```typescript
import { validateToken } from '@pcp/mcl'

// In your API route handler
app.get('/api/v1/profile/:id', async (req, res) => {
  const token = req.headers.authorization?.slice(7)
  const profileId = req.params.id

  const result = await validateToken(token, profileId, publicKey)

  if (!result.valid) {
    return res.status(401).json({ error: result.error })
  }

  // Return only sections the token allows
  const allowedSections = result.payload!.permissions.sections_allowed
  const filteredProfile = filterProfileSections(profile, allowedSections)

  res.json(filteredProfile)
})
```

### With Robot/AI Service

```typescript
import { validateToken } from '@pcp/mcl'

class RobotService {
  async personalizeInteraction(token: string, pcpId: string) {
    // Validate the consent token
    const result = await validateToken(token, pcpId, this.publicKey)

    if (!result.valid) {
      throw new Error(`Token validation failed: ${result.error}`)
    }

    const payload = result.payload!

    // Read allowed sections
    const sections = payload.permissions.sections_allowed

    // Fetch PCP data for allowed sections only
    const personalityData = await this.fetchSections(pcpId, sections)

    // Personalize interaction based on preferences
    return {
      communicationStyle: payload.preferences?.communication_style || 'neutral',
      formalityLevel: payload.preferences?.formality_level || 'neutral',
      personalityContext: personalityData
    }
  }
}
```

## PCP Section Reference

| Section | Name | Description |
|---------|------|-------------|
| 1 | Personality | Core personality traits and patterns |
| 7 | Commerce | Shopping preferences and buying behavior |
| 10 | Biometrics | Health and biometric data |
| 13 | MCL-Preferences | Machine interaction preferences |
| 14 | Emergency-Data | Emergency medical and contact information |

## Error Handling

```typescript
import { validateToken } from '@pcp/mcl'

async function safeValidate(token: string, pcpId: string, publicKey: CryptoKey) {
  try {
    const result = await validateToken(token, pcpId, publicKey)

    if (!result.valid) {
      // Handle specific error types
      if (result.error?.includes('expired')) {
        console.log('Token expired, requesting refresh')
        // Prompt user to refresh token
      } else if (result.error?.includes('signature')) {
        console.warn('Invalid signature detected, possible tampering')
        // Log security event
      } else if (result.error?.includes('mismatch')) {
        console.warn('PCP ID mismatch, possible token reuse')
        // Reject request
      }

      return null
    }

    return result.payload
  } catch (error) {
    console.error('Token validation error:', error)
    return null
  }
}
```

## TypeScript Support

All types are exported for TypeScript users:

```typescript
import type {
  TokenTemplate,
  TokenPayload,
  TokenPermission,
  TokenValidationResult
} from '@pcp/mcl'
```

## Related Packages

- [SDK](./sdk.md) - High-level client for PCP operations
- [Core](./format.md) - PCP file format and types
- [Access Control](./access-control.md) - Enterprise permissions and SSO

## Further Reading

- [MCL Design Document](https://github.com/pcp-protocol/pcp/blob/main/docs/plans/2026-02-14-pcp-mcl-machine-consumer-loop-design.md)
- [Consent Token Specification](https://github.com/pcp-protocol/pcp/blob/main/docs/plans/2026-02-14-pcp-mcl-implementation-plan.md)
- [ES256 JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc7518#section-3.4)
