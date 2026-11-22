# PCP Connect Design Document

**Date:** 2026-02-12
**Status:** Vision / Design Exploration
**Author:** PCP Protocol Team

## Executive Summary

PCP Connect is a "personality sync" protocol - update your digital personality once, propagate everywhere. Think of it as "OAuth for personalities" - infrastructure-level technology that becomes a standard for how AI represents and portably manages personality profiles.

## The Problem

### For Developers
- You deploy 10 agents across different platforms
- Each needs personality configuration
- You want to update the brand voice ONCE and have it propagate everywhere

### For Humans
- Your personality evolves
- Your knowledge updates
- Your preferences change
- Why manually update 50 different AI services?

## The Solution

```
┌─────────────────────────────────────────────────────────────────────┐
│                     BEFORE                                         │
├─────────────────────────────────────────────────────────────────────┤
│  ChatGPT Settings  →  Cursor Settings  →  Midjourney               │
│  (your style)       (your style)         (your style)              │
│      │                  │                    │                     │
│      └─── separate configs, manual updates everywhere ─────────────┘
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                     WITH PCP                                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                             │
│    Your .pcp file ──┬──► ChatGPT (via plugin)                      │
│       ↑             ├──► Cursor (via extension)                     │
│       │             ├──► Midjourney (via API)                       │
│       │             └──► Your custom agent                          │
│       │
│    Update once, all connected services reflect the change           │
└─────────────────────────────────────────────────────────────────────┘
```

## Product Architecture

### Three Layers

```
┌─────────────────────────────────────────────────────────────────────┐
│                    LAYER 3: APPLICATION                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │ChatGPT   │  │Cursor    │  │Games     │  │Your Apps │          │
│  │Plugin    │  │Extension │  │NPCs      │  │Agents    │          │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘          │
└───────┼────────────┼────────────┼────────────┼──────────────────┘
        │            │            │            │
┌───────┴────────────┴────────────┴────────────┴──────────────────┐
│                    LAYER 2: PCP CONNECT                         │
│  ┌────────────────┐  ┌────────────────┐  ┌─────────────────┐   │
│  │ PCP Registry  │  │ PCP Sync       │  │ PCP SDKs        │   │
│  │ (host/sharing)│  │ (live updates) │  │ (easy integrate) │   │
│  └────────────────┘  └────────────────┘  └─────────────────┘   │
└───────┬────────────────────────────────────┬───────────────────┘
        │                                    │
┌───────┴────────────┐          ┌────────────┴───────────────────┐
│   LAYER 1: PCP     │          │   YOUR .pcp FILE               │
│   Protocol (OSS)    │          │   (stored where you want)      │
│  - Extraction       │          │   - Local                       │
│  - Validation       │          │   - Private cloud               │
│  - File format     │          │   - Encrypted                   │
└─────────────────────┘          └─────────────────────────────────┘
```

### Core Components

**1. PCP Registry** (The "GitHub of Personalities")
- Host .pcp files publicly or privately
- Version history (personality_v1, personality_v2...)
- Discoverability (search, browse, categories)
- Webhooks notify connected apps when personality updates

**2. PCP Sync** (The "Dropbox for Personalities")
- Real-time push to all connected apps when you update your .pcp
- Optional - not required for core protocol
- Simple API: `POST /sync` → all subscribers get update

**3. PCP Connect SDKs**
- 5-minute integration for any app
- JavaScript, Python, Go, Rust
- Hooks into popular AI frameworks (LangChain, Vercel AI SDK, etc.)

## The "Use Me, Here's My Money" Feature

### PCP Connect - Live Personality Sync

**Before:**
```
1. Find 5 different repos
2. Update 5 different prompts
3. Redeploy 5 different services
4. Pray nothing breaks
```

**After:**
```
1. Update your .pcp file
2. Push to PCP Registry
3. All agents auto-update via webhook
4. Done
```

### Developer Integration (5 minutes)

```javascript
// Your AI agent
import { PCPConnect } from '@idiomark/sdk'

const pcp = new PCPConnect({
  url: 'https://pcp.io/u/your-brand.pcp',
  onUpdate: (newPersonality) => {
    // Auto-update your prompt
    systemPrompt = generatePrompt(newPersonality)
  }
})
```

## Social Layer - PCP Social (Free, Viral Growth Engine)

The social features serve as the free tier that drives adoption.

### Circles & Permissions

```
Your PCP File
├── 🌐 Public (anyone can see basics)
├── 👥 Friends (gift ideas, interests)
├── 👨‍👩‍👧 Family (deep preferences, life events)
├── 💼 Professional (work style, collaboration preferences)
└── 🔒 Private (only you - full personality)
```

### Use Cases

**Gift Giving**
- See what your friends actually want based on their evolving preferences
- Avoid gifts that don't match their values
- Know their current interests (not from 3 years ago)

**Life Event Registries**
- Baby registries that match your lifestyle and values
- Wedding registries that aren't generic
- Graduation registries for actual career goals

**Event Planning**
- Plan birthday parties that match their vibe
- Travel together without asking 100 questions
- Collaboration prep before project kickoffs

## Monetization Strategy

**Approach:** Elon-style - build something useful, charge directly. No ads. No data selling.

| Tier | Price | Features |
|------|-------|----------|
| **Free** | $0 | Manual .pcp files, CLI only, social features |
| **Connect** | $20/mo | Sync, webhooks, registry, versioning |
| **Teams** | $99/mo | Multiple profiles, analytics, team collaboration |
| **Enterprise** | Custom | SSO, SLA, self-hosted options |

## Target Markets

### Primary: Developers
- Agent builders
- Game developers (NPC personalities)
- AI application developers
- Brand teams managing AI presence

### Secondary: Authors & Creators
- Fiction writers building consistent character voices
- Game devs designing NPCs
- Content creators managing brand voice

### Tertiary: Social Users
- Gift givers who want to be thoughtful
- Event planners
- People who care about personalization

## Technical Requirements

### For PCP Protocol (Already Exists)
- ✅ File format (.pcp)
- ✅ Extraction from social media
- ✅ Validation
- ✅ Adapter framework

### For PCP Connect (To Build)
- Registry service (hosting, versioning)
- Sync service (webhooks, real-time updates)
- SDKs (JS, Python, Go, Rust)
- Authentication & permissions

### For PCP Social (To Build)
- Social graph (circles, permissions)
- Discovery features (search, browse)
- Registry integrations (gifts, events)

## Success Metrics

- Developer adoption (SDK installs)
- .pcp files in the wild (registry count)
- Connected applications (integrations)
- Social engagement (circles, shares)
- Revenue (Connect subscriptions)

## Next Steps

1. **MVP**: Registry + basic sync + JS SDK
2. **Integrations**: 2-3 flagship apps (Cursor, ChatGPT plugin, game engine)
3. **Social layer**: Circles, permissions, gift suggestions
4. **Enterprise features**: SSO, self-hosted, SLAs

## Vision Statement

> "We're building a piece of infrastructure that will outlast us - a protocol that becomes the standard for how AI represents and manages personality. Like TCP/IP for identity, PCP becomes the foundational layer that all AI applications assume exists."

---

*This document captures the initial vision and design exploration for PCP Connect. Implementation details will be refined as the project progresses.*
