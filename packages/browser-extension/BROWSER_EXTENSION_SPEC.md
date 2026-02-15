# PCP Browser Extension - Implementation Specification

## Ubiquitous Personality Injection Layer

**Status:** ✅ MVP COMPLETE (v0.1.0)
**Last Updated:** 2026-02-12
**Dependencies:** `@pcp/core`

---

## Overview

### Purpose
Browser extension that injects PCP personality profiles into AI platforms (ChatGPT, Claude) via API interception and system prompt injection.

### Core Value Proposition
> "Your personality, available wherever you chat with AI"

---

## Implementation Status (v0.1.0)

### ✅ Complete (MVP)

| Feature | Status | Notes |
|---------|--------|-------|
| **ChatGPT Injection** | ✅ Complete | System prompt via fetch interception |
| **Claude Injection** | ✅ Complete | Message interception + context prepending |
| **Profile Management** | ✅ Complete | Import, store, switch profiles locally |
| **Visual Indicators** | ✅ Complete | Platform-specific color coding |
| **Popup UI** | ✅ Complete | Profile selection, import/delete |
| **Sample Profiles** | ✅ Complete | 2 demo personalities included |

### 📋 Planned (v0.2.0+)

| Feature | Status | Notes |
|---------|--------|-------|
| **Perplexity Support** | 📋 Planned | `content-perplexity.ts` |
| **PCP Connect Sync** | 📋 Planned | Cloud sync, webhooks |
| **Profile Editor UI** | 📋 Planned | In-app personality editing |
| **Real-time Sliders** | 📋 Planned | Adjust traits on the fly |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    BROWSER EXTENSION (Chrome MV3)                   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  BACKGROUND SERVICE WORKER (background.ts)                   │  │
│  │  ┌────────────────┐  ┌────────────────┐  ┌──────────────┐   │  │
│  │  │ State Manager  │  │ Profile Store  │  │ Message Relay │   │  │
│  │  └────────────────┘  └────────────────┘  └──────────────┘   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              │                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  POPUP UI (popup.ts/html/css)                               │  │
│  │  - Profile selection, import, management                     │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              │                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  CONTENT SCRIPTS (isolated context)                          │  │
│  │  ┌───────────────┐  ┌───────────────┐                       │  │
│  │  │ ChatGPT       │  │ Claude        │                       │  │
│  │  │ Injection     │  │ Injection     │                       │  │
│  │  └───────────────┘  └───────────────┘                       │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              │                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  INJECTED SCRIPT (page context)                              │  │
│  │  - Overrides window.fetch()                                 │  │
│  │  - Intercepts API calls to AI platforms                      │  │
│  │  - Injects system prompts                                   │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## File Structure

```
packages/browser-extension/
├── src/
│   ├── manifest.json          # Chrome Extension Manifest V3
│   ├── background.ts          # Service worker (state mgmt)
│   ├── popup.ts/html/css      # Extension popup UI
│   ├── injected.ts            # Page context script (fetch override)
│   ├── content-scripts/
│   │   ├── chatgpt.ts        # ChatGPT injection logic
│   │   └── claude.ts         # Claude injection logic
│   └── types/
│       └── extension.ts       # TypeScript types
├── icons/                    # Extension icons (TODO: add actual icons)
├── test-personality.pcp.json  # Sample profile
├── README.md                 # Package overview
├── BUILD_AND_TEST.md         # Build/test instructions
└── BROWSER_EXTENSION_SPEC.md # This file
```

---

## Core Components

### 1. Background Service Worker

**Purpose:** State management, profile storage, message relay

```typescript
interface ExtensionState {
  enabled: boolean
  activeProfile: PCPProfile | null
  profiles: PCPProfile[]
  injectMethod: 'system' | 'context' | 'custom'
}
```

**Key Functions:**
- `getState()` / `saveState()` - Chrome storage API
- `injectProfile(profile)` - Send to active tab's content script
- `clearProfile()` - Remove active personality

### 2. Injected Script (Page Context)

**Purpose:** Override `window.fetch()` to intercept API calls

```typescript
// Stores original fetch
const originalFetch = window.fetch

// Override fetch to inject personality
window.fetch = async (...args) => {
  const [url, options] = args

  // Detect AI platform API calls
  if (url.includes('/backend-api/') || url.includes('/api/')) {
    const body = JSON.parse(options.body)

    // Inject system prompt
    body.messages.unshift({
      role: 'system',
      content: currentSystemPrompt
    })

    options.body = JSON.stringify(body)
  }

  return originalFetch(...args)
}
```

### 3. Content Scripts

**Platform-Specific Injection:**

| Platform | Strategy | Selector |
|----------|----------|----------|
| **ChatGPT** | System prompt injection | `[data-message-author-role]` |
| **Claude** | Message interception | `[data-is-streaming]` |
| **Perplexity** (planned) | TBD | TBD |

### 4. Prompt Builder

**Builds system prompt from PCP profile:**

```typescript
function buildSystemPrompt(profile: PCPProfile): string {
  const { voice, patterns, domains, values, knowledge } = profile.personality

  return `
You are speaking with the personality profile defined below.

VOICE & TONE:
- Primary tone: ${voice.tone.primary} (${voice.tone.confidence} confidence)
- Formality: ${voice.formality}/1.0
- Humor: ${voice.humor}/1.0
- Sarcasm: ${voice.sarcasm}/1.0
- Enthusiasm: ${voice.enthusiasm}/1.0

COMMUNICATION PATTERNS:
- Sentence length: ${patterns.sentence_length.mean} words avg
- Emoji usage: ${patterns.emoji_usage.frequency}
- Punctuation: ${patterns.punctuation.exclamation_frequency} !/msg

DOMAINS: ${domains.map(d => d.name).join(', ')}
VALUES: ${values.map(v => v.name).join(', ')}
KNOWLEDGE: ${knowledge.frequent_terms.slice(0, 5).join(', ')}

Respond naturally as this personality.
  `.trim()
}
```

---

## Extension Manifest (V3)

```json
{
  "manifest_version": 3,
  "name": "PCP - Personality Injection",
  "version": "0.1.0",
  "description": "Inject personality profiles into ChatGPT, Claude, and other AI assistants",
  "permissions": ["storage", "activeTab"],
  "host_permissions": [
    "https://chat.openai.com/*",
    "https://claude.ai/*",
    "https://chatgpt.com/*"
  ],
  "action": {
    "default_popup": "popup.html"
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["https://chat.openai.com/*", "https://chatgpt.com/*"],
      "js": ["content-chatgpt.js"],
      "run_at": "document_idle"
    },
    {
      "matches": ["https://claude.ai/*"],
      "js": ["content-claude.js"],
      "run_at": "document_idle"
    }
  ]
}
```

---

## Sample Profiles (Pre-loaded)

### 1. Sarcastic Developer
```json
{
  "voice": {
    "tone": { "primary": "sarcastic", "confidence": 0.9 },
    "formality": 0.2,
    "humor": 0.95,
    "sarcasm": 0.9,
    "enthusiasm": 0.3,
    "directness": 0.85
  },
  "domains": ["software development", "system design"],
  "values": [
    { "name": "code quality", "sentiment": "positive" },
    { "name": "buzzwords", "sentiment": "negative" }
  ]
}
```

### 2. Enthusiastic Mentor
```json
{
  "voice": {
    "tone": { "primary": "encouraging", "confidence": 0.95 },
    "formality": 0.4,
    "humor": 0.7,
    "sarcasm": 0.1,
    "enthusiasm": 0.95,
    "directness": 0.5
  },
  "domains": ["teaching", "motivation"],
  "values": [
    { "name": "learning", "sentiment": "positive" },
    { "name": "growth mindset", "sentiment": "positive" }
  ]
}
```

---

## Installation & Development

See [BUILD_AND_TEST.md](BUILD_AND_TEST.md) for complete instructions.

**Quick Start:**
```bash
cd packages/browser-extension
pnpm install
pnpm run build

# Load in Chrome: chrome://extensions/ → Developer Mode → Load Unpacked → select "dist"
```

---

## Roadmap

### v0.1.0 (Current - ✅ Complete)
- ChatGPT injection
- Claude injection
- Local profile management
- Popup UI
- Sample profiles

### v0.2.0 (Next)
- [ ] Perplexity support
- [ ] PCP Connect cloud sync
- [ ] Profile editor UI
- [ ] Real-time trait sliders

### v0.3.0 (Future)
- [ ] Custom instructions per profile
- [ ] Usage analytics
- [ ] Profile sharing/export
- [ ] More AI platforms (Copilot, Perplexity, etc.)

---

## Related Documentation

| Document | Link |
|----------|------|
| User Guide | [docs-site/docs/browser-extension.md](../../docs-site/docs/browser-extension.md) |
| Build Instructions | [BUILD_AND_TEST.md](BUILD_AND_TEST.md) |
| Package README | [README.md](README.md) |
| PCP Connect Vision | [../../docs/DESIGN_PCP_CONNECT.md](../../docs/DESIGN_PCP_CONNECT.md) |

---

**Last Updated:** 2026-02-12
**Status:** MVP Complete, ready for testing
