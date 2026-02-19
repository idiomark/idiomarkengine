# PCP Cloud - Design Document

**Date:** 2026-02-17
**Status:** Design Complete - Ready for Implementation Planning
**Version:** 1.0

---

## Executive Summary

**PCP Cloud** is the commercial layer on top of the PCP Protocol - a hosted platform for storing, syncing, and deploying user personality profiles across AI infrastructure.

### Core Value Proposition

> **"Your personality, everywhere. Set it and forget it."**

PCP Cloud enables users to store their PCP profile in the cloud, where it automatically syncs to all their AI tools via the browser extension. One-time setup, persistent everywhere.

### Four Pillars

| Pillar | Principle |
|--------|-----------|
| **Leading** | Self-sovereign identity, cryptographic authentication |
| **Compliant** | GDPR/CCPA/SOC2 by design, not by effort |
| **Frictionless** | One-tap signup, zero passwords, instant access |
| **User Friendly** | Simple UI, clear choices, accessible to all |

---

## Product Vision

### The Problem

```
Current State:
┌─────────────────────────────────────────────────────────────┐
│ User has personality data scattered everywhere:             │
│                                                             │
│ • GitHub commits → GitHub owns it                           │
│ • Twitter posts → X owns it                                 │
│ • Reddit comments → Reddit owns it                          │
│ • ChatGPT history → OpenAI owns it                          │
│                                                             │
│ User has NO unified personality, NO portability, NO control │
└─────────────────────────────────────────────────────────────┘
```

### The Solution

```
With PCP Cloud:
┌─────────────────────────────────────────────────────────────┐
│ User extracts personality from any source                   │
│                    ↓                                        │
│ PCP Cloud stores it (user owns it)                          │
│                    ↓                                        │
│ Browser extension syncs it everywhere                       │
│                    ↓                                        │
│ All AI tools now sound like the user                        │
│                                                             │
│ One-time setup. Persistent everywhere. User controlled.     │
└─────────────────────────────────────────────────────────────┘
```

### Market Position

```
┌─────────────────────────────────────────────────────────────┐
│                    PCP ECOSYSTEM                            │
│                                                             │
│  LAYER 1: PROTOCOL (Open Source, MIT)                       │
│  ├── PCP file format spec                                   │
│  ├── Core libraries                                         │
│  ├── Adapters (GitHub, Twitter, etc.)                       │
│  └── CLI tools                                              │
│           ↓ enables                                         │
│  LAYER 2: CLOUD (Commercial)                                │
│  ├── Hosted profile storage                                 │
│  ├── Sync across devices                                    │
│  ├── Browser extension integration                          │
│  └── API for third-party apps                               │
│           ↓ enables                                         │
│  LAYER 3: EXPANSION (Future)                                │
│  ├── GoData (data donation marketplace)                     │
│  ├── PCP Analytics                                          │
│  └── Enterprise features                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Authentication System

### Philosophy: Self-Sovereign Identity

**The user's PCP profile IS their identity.** There is no separate "account."

```
Traditional Auth:
User → Email/Password → Account → Profile

PCP Auth:
User → Profile (with cryptographic key) → Access
```

### How It Works

#### PCP Profile Structure (Extended)

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123",
  "identity": {
    "publicKey": "0x7f3a9b2c...",
    "method": "did:pcp:abc123",
    "created": "2026-02-17T00:00:00Z",
    "sources": ["github:user123", "twitter:user123"]
  },
  "personality": {
    "voice": { ... },
    "patterns": { ... },
    "domains": [ ... ],
    "values": [ ... ]
  }
}
```

Every profile has a **cryptographic identity** baked in.

#### Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│ NEW USER SIGNUP                                             │
│                                                             │
│  1. User visits cloud.pcp.dev                               │
│  2. User selects adapter (GitHub, Twitter, etc.)            │
│  3. OAuth flow extracts personality                         │
│  4. Profile created WITH cryptographic key pair             │
│  5. Private key stored in browser extension (encrypted)     │
│  6. User is logged in                                       │
│                                                             │
│  Total clicks: 1-2                                          │
│  Total time: 30-60 seconds                                  │
│  Passwords required: 0                                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ RETURNING USER (Same Browser)                               │
│                                                             │
│  1. User visits cloud.pcp.dev                               │
│  2. Extension auto-authenticates via stored key             │
│  3. User lands directly on dashboard                        │
│                                                             │
│  Total clicks: 0                                            │
│  Total time: Instant                                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ RETURNING USER (New Browser / Lost Access)                  │
│                                                             │
│  1. User visits cloud.pcp.dev                               │
│  2. User clicks any previously-connected source             │
│  3. OAuth verifies identity                                 │
│  4. New browser gets new key pair                           │
│  5. User is logged in                                       │
│                                                             │
│  Total clicks: 1                                            │
│  Total time: 10-15 seconds                                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Login UI

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│          Create Your PCP Cloud Account                      │
│                                                             │
│     Sign up via any service:                                │
│                                                             │
│     ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│     │   GitHub    │  │   Twitter   │  │   Reddit    │      │
│     │             │  │             │  │             │      │
│     └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                             │
│     ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│     │  Discord    │  │   YouTube   │  │  LinkedIn   │      │
│     │             │  │             │  │             │      │
│     └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                             │
│     ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│     │  Bluesky    │  │  Mastodon   │  │   More...   │      │
│     │             │  │             │  │             │      │
│     └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                             │
│     Or upload your own data: [Upload File]                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Returning User UI

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│     Welcome Back to PCP Cloud                               │
│                                                             │
│     ┌─────────────────────────────────────────────────┐    │
│     │                                                  │    │
│     │     🔐 Continue with your PCP Identity          │    │
│     │                                                  │    │
│     │     Your browser already knows who you are.     │    │
│     │                                                  │    │
│     │     [Continue Now]                              │    │
│     │                                                  │    │
│     └─────────────────────────────────────────────────┘    │
│                                                             │
│     ─── First time here or lost access? ───                 │
│                                                             │
│     Connect a source you've used before:                    │
│                                                             │
│     ┌────────┐  ┌────────┐  ┌────────┐                    │
│     │GitHub ✓│  │Twitter │  │Reddit  │                    │
│     └────────┘  └────────┘  └────────┘                    │
│                                                             │
│     (✓ = you've connected this before)                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Compliance by Design

| Regulation | Requirement | PCP Approach |
|------------|-------------|--------------|
| **GDPR** | Right to be forgotten | Delete profile = identity gone. Clean. |
| **GDPR** | Right to access | Profile IS the data. Already portable. |
| **GDPR** | Data minimization | Only store the profile. Nothing else. |
| **CCPA** | Right to delete | Profile deleted = done |
| **CCPA** | Do not sell | Can't sell what user owns |
| **SOC2** | Access controls | Cryptographic identity = strongest auth |
| **SOC2** | Encryption | Keys encrypted, user-controlled |

### Data Storage

| Data | Stored? | Encrypted? |
|------|---------|------------|
| PCP Profile | ✅ Yes | ✅ Yes (libsodium) |
| Public Key | ✅ Yes | ❌ No (public) |
| Private Key | ❌ No | N/A (stays in user's browser) |
| OAuth Tokens | ⚠️ Temporary | ✅ Yes |
| Email | ❌ No | N/A |
| Password | ❌ No | N/A |
| Phone | ❌ No | N/A |

---

## User Experience

### Onboarding Flow

```
STEP 1: ADAPTER SELECTION
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│          Create Your PCP Cloud Account                      │
│                                                             │
│     Sign up via any service:                                │
│                                                             │
│     [GitHub] [Twitter] [Reddit] [Discord] [YouTube] ...    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
         │
         ▼ User clicks GitHub

STEP 2: OAUTH & EXTRACTION
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│     Creating your personality profile...                    │
│                                                             │
│     Analyzing your GitHub activity...                       │
│     ████████████████████░░░░░░  78%                         │
│                                                             │
│     ✓ Found 847 commits                                     │
│     ✓ Found 23 repositories                                 │
│     ✓ Found 156 code reviews                                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
         │
         ▼ Extraction complete

STEP 3: PROFILE REVEAL
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│     Your Personality Profile is Ready!                      │
│                                                             │
│     ┌─────────────────────────────────────────────────┐    │
│     │                                                  │    │
│     │  🎯 Voice: Direct, technical, occasional humor   │    │
│     │  📝 Writing: Concise sentences, code-heavy       │    │
│     │  🧠 Domains: TypeScript, React, System Design    │    │
│     │  💭 Values: Clean code, developer experience     │    │
│     │                                                  │    │
│     │  [View Full Profile]                            │    │
│     │                                                  │    │
│     └─────────────────────────────────────────────────┘    │
│                                                             │
│     Now your AI tools can sound like YOU.                   │
│                                                             │
│     [Add More Sources]        [Install Extension]          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
         │
         ▼ User clicks Install Extension

STEP 4: EXTENSION INSTALL
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│     Almost done! One more step:                             │
│                                                             │
│     Install the browser extension to make                   │
│     ChatGPT, Claude, and other AIs sound like you.          │
│                                                             │
│     [Install PCP Extension for Chrome]                      │
│                                                             │
│     ✓ Works on ChatGPT, Claude, Gemini, Perplexity         │
│     ✓ Runs in background, no configuration needed          │
│     ✓ Your personality syncs automatically                 │
│                                                             │
│     [Skip for now →]                                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
         │
         ▼ Extension installed or skipped

STEP 5: DASHBOARD
┌─────────────────────────────────────────────────────────────┐
│  PCP Cloud                              [Profile] [Account] │
│                                                             │
│  Welcome back, [Name]                                       │
│                                                             │
│  ┌─────────────────────┐  ┌─────────────────────┐          │
│  │ YOUR PROFILE        │  │ EXTENSION           │          │
│  │                     │  │                     │          │
│  │ Casual Coder        │  │ ✓ Connected         │          │
│  │ Last updated: 2h ago│  │ Active on 3 sites   │          │
│  │                     │  │                     │          │
│  │ [View] [Edit]       │  │ [Manage Sites]      │          │
│  └─────────────────────┘  └─────────────────────┘          │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ADD MORE DATA                                       │   │
│  │                                                     │   │
│  │ Connect more sources to improve your profile:       │   │
│  │                                                     │   │
│  │ [Connect Twitter]  [Connect Reddit]  [More...]      │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Onboarding Principles

| Principle | Implementation |
|-----------|----------------|
| **Frictionless entry** | Adapter IS signup. One click creates account + extracts personality |
| **Immediate value** | Auto-extract on signup, show results immediately |
| **Magical moment** | "This is who I am" - emotional connection |
| **Clear activation** | Extension install = the payoff |
| **Always a next step** | Dashboard shows what to do next |
| **Skip everything** | Never trap users in flows |

---

## Dashboard Features

### V1 Scope

```
├── Profiles
│   ├── View current profile
│   ├── Edit profile details
│   ├── Create new profile (Pro tier)
│   ├── Switch active profile (Pro tier)
│   └── Delete profile
│
├── Sources
│   ├── View connected sources
│   ├── Connect new sources
│   ├── Re-extract from sources
│   └── Disconnect sources
│
├── Extension
│   ├── Connection status
│   ├── Sites where active
│   └── Re-link extension
│
├── Account
│   ├── View account details
│   ├── Download all data
│   └── Delete account
```

### Dashboard Wireframe

```
┌─────────────────────────────────────────────────────────────┐
│  [PCP Logo] Cloud                     [Profile ▼] [Account] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Welcome back, Alex                                         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ YOUR PROFILE                                         │   │
│  │                                                      │   │
│  │  Name: Casual Coder                                  │   │
│  │  Last synced: 2 hours ago                            │   │
│  │  Sources: GitHub, Twitter                            │   │
│  │                                                      │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │ 🎯 Voice: Casual, direct, occasional humor   │    │   │
│  │  │ 📝 Writing: Concise, code examples common    │    │   │
│  │  │ 🧠 Domains: TypeScript, React, Node.js       │    │   │
│  │  │ 💭 Values: Clean code, DX, open source       │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  │                                                      │   │
│  │  [View Full Profile]  [Edit]  [Re-extract]          │   │
│  │                                                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────┐  ┌─────────────────────┐          │
│  │ CONNECTED SOURCES   │  │ EXTENSION           │          │
│  │                     │  │                     │          │
│  │ ✓ GitHub            │  │ ✓ Connected         │          │
│  │ ✓ Twitter           │  │                     │          │
│  │                     │  │ Active on:          │          │
│  │ [+ Add Source]      │  │ • ChatGPT           │          │
│  │                     │  │ • Claude            │          │
│  │                     │  │ • Gemini            │          │
│  │                     │  │                     │          │
│  │                     │  │ [Manage]            │          │
│  └─────────────────────┘  └─────────────────────┘          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Browser Extension

### Philosophy: Silent Worker

**The extension has NO settings UI.** All configuration happens in the web dashboard.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  EXTENSION RESPONSIBILITIES:                                │
│                                                             │
│  • Read user's active profile from PCP Cloud                │
│  • Inject personality into AI sites automatically           │
│  • Sync updates in real-time                                │
│  • Store cryptographic key for authentication               │
│                                                             │
│  EXTENSION DOES NOT:                                        │
│                                                             │
│  • Have a popup UI                                          │
│  • Have a settings page                                     │
│  • Require any configuration                                │
│  • Show notifications (unless error)                        │
│                                                             │
│  USER EXPERIENCE:                                           │
│                                                             │
│  Install → Icon turns green (connected) → That's it        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Supported Sites (V1)

| Site | Injection Method |
|------|------------------|
| ChatGPT | System prompt injection |
| Claude | System prompt injection |
| Gemini | System prompt injection |
| Perplexity | System prompt injection |
| Cursor | Settings file sync |
| VS Code (Copilot) | Settings file sync |

### Extension States

| State | Icon | Meaning |
|-------|------|---------|
| Connected | 🟢 Green | Profile active and syncing |
| Disconnected | 🔴 Red | Not logged in |
| Active | 🔵 Blue with dot | Currently injecting on a page |
| Error | ⚠️ Yellow | Something wrong, click for info |

---

## API Design

### V1 API (Minimal)

```
Authentication: Bearer token (from extension or OAuth)

GET /api/v1/profile
→ Returns user's active PCP profile

GET /api/v1/profile/:id
→ Returns specific profile (if owned by user)

PUT /api/v1/profile
→ Updates user's active profile

GET /api/v1/sources
→ Returns list of connected sources

POST /api/v1/sync
→ Triggers re-extraction from all sources
```

### Future API (V2+)

```
POST /api/v1/profiles
→ Create additional profile (Pro tier)

GET /api/v1/profiles
→ List all profiles

POST /api/v1/share
→ Generate share token for profile

GET /api/v1/shared/:token
→ Access shared profile (public)
```

---

## Pricing

### Tier Structure

| Feature | Free | Pro ($9/mo) | Enterprise (Custom) |
|---------|------|-------------|---------------------|
| Profiles | 1 | Unlimited | Unlimited |
| Sources | 3 | Unlimited | Unlimited |
| Sync | Daily | Real-time | Real-time |
| API Access | Read only | Full | Full + SLA |
| Version History | ❌ | 30 days | Unlimited |
| Team Profiles | ❌ | ❌ | ✅ |
| SSO | ❌ | ❌ | ✅ |
| Support | Community | Email | Dedicated |

### Free Tier Philosophy

**Free tier = full experience, limited scale.**

Users can:
- Create a complete personality profile
- Connect up to 3 sources
- Use the extension everywhere
- Access their data anytime

They can't:
- Have multiple profiles (work/personal)
- Connect many sources
- Access version history

**Goal: Get them hooked, then upsell power users.**

---

## Technical Architecture

### High-Level

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│                                                             │
│  ┌─────────────────┐  ┌─────────────────┐                 │
│  │  Web Dashboard  │  │ Browser Ext.    │                 │
│  │  (Next.js)      │  │ (TypeScript)    │                 │
│  └────────┬────────┘  └────────┬────────┘                 │
│           │                    │                            │
└───────────┼────────────────────┼───────────────────────────┘
            │                    │
            ▼                    ▼
┌─────────────────────────────────────────────────────────────┐
│                         API LAYER                            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  PCP Cloud API (Fastify)                            │   │
│  │                                                      │   │
│  │  • OAuth flows                                       │   │
│  │  • Profile CRUD                                      │   │
│  │  • Extraction orchestration                          │   │
│  │  • Authentication                                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────┐
│                        DATA LAYER                            │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ PostgreSQL  │  │    Redis    │  │   Libsodium │         │
│  │ (Profiles)  │  │   (Cache)   │  │ (Encryption)│         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Database Schema

```sql
-- Users (minimal - no PII)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Identities (OAuth connections)
CREATE TABLE identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL,  -- github, twitter, etc.
  provider_id VARCHAR(255) NOT NULL,
  provider_data JSONB,            -- Encrypted OAuth data
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(provider, provider_id)
);

-- Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  pcp_version VARCHAR(20) NOT NULL,
  personality_data TEXT NOT NULL,  -- Encrypted JSON
  public_key TEXT NOT NULL,        -- For authentication
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Extension Sessions
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);
```

---

## Success Metrics

### V1 Launch Targets

| Metric | Target | Why |
|--------|--------|-----|
| Signups (first 30 days) | 1,000 | Validate demand |
| Extension installs | 70% of signups | Validate activation |
| Weekly active users | 30% of signups | Validate retention |
| Paid conversions | 5% | Validate monetization |

### Long-term Targets (12 months)

| Metric | Target |
|--------|--------|
| Total users | 50,000 |
| Paid users | 2,500 |
| MRR | $22,500 |
| Extension DAU | 10,000 |

---

## Risks & Mitigations

### Risk: Users Don't Understand Value

**Mitigation:**
- PCP-Fun as viral on-ramp (already built)
- Show personality immediately after extraction
- Clear "before/after" in marketing

### Risk: Extension Friction

**Mitigation:**
- One-click install from dashboard
- No configuration required
- Works immediately, no setup

### Risk: Authentication Confusion

**Mitigation:**
- Clear UI: "Your sources ARE your login"
- Helpful recovery: "Connect any source you've used before"
- No "forgot password" dead end

### Risk: Privacy Concerns

**Mitigation:**
- Clear messaging: "You own your data"
- Easy download/delete
- No PII stored (no email, phone, etc.)

---

## Launch Checklist

### Pre-Launch

- [ ] API deployed to production
- [ ] Web dashboard deployed
- [ ] Browser extension submitted to Chrome/Firefox stores
- [ ] Landing page on pcp.dev/cloud
- [ ] Documentation complete
- [ ] Terms of service
- [ ] Privacy policy

### Launch Day

- [ ] Enable public registration
- [ ] Announce on social media
- [ ] Update PCP-Fun with "Save to Cloud" button
- [ ] Monitor error rates

### Post-Launch

- [ ] Collect user feedback
- [ ] Monitor conversion funnel
- [ ] Iterate on onboarding
- [ ] Plan V2 features based on data

---

## Summary

PCP Cloud is the commercial foundation of the PCP ecosystem:

1. **Self-sovereign identity** - User's profile IS their account
2. **Adapter-based auth** - No email, no password, just connect sources
3. **Silent extension** - Works in background, configured via web
4. **Frictionless UX** - One-tap signup, instant access everywhere
5. **Compliant by design** - GDPR/CCPA/SOC2 built in

**This is the "Vercel moment" for PCP Protocol.**

---

**Author:** PCP Protocol Team
**Date:** 2026-02-17
**Status:** Design Complete - Ready for Implementation Planning
