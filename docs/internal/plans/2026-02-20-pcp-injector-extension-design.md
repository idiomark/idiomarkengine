# PCP Universal Injector Extension - Design Document

> Created: 2026-02-20
> Status: Design Phase
> Dependencies: [Platform Injection Map](../research/2026-02-19-platform-injection-map.md)

---

## Product Vision

**One PCP profile, every AI platform.**

A browser extension that detects which AI platform you're using and seamlessly injects your personality profile - making every AI respond in your voice.

---

## Core Principles

1. **Seamless** - Zero friction, one-click injection
2. **Universal** - Works on every major AI platform
3. **Private** - Zero data collection, everything local
4. **Beautiful** - Matches pcp.sh branding, day/night modes
5. **Smart** - Auto-detects platform, knows the best method

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    PCP INJECTOR EXTENSION                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   POPUP UI   │    │   CONTENT    │    │  BACKGROUND  │  │
│  │              │    │   SCRIPTS    │    │   SERVICE    │  │
│  │  - Profile   │    │              │    │              │  │
│  │    Selector  │───▶│ - Platform   │◀──▶│ - Storage    │  │
│  │  - Inject    │    │   Detection  │    │ - Sync       │  │
│  │    Button    │    │ - Injection  │    │ - Messaging  │  │
│  │  - Settings  │    │   Logic      │    │              │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│         │                   │                               │
│         ▼                   ▼                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              PLATFORM ADAPTERS                        │  │
│  │                                                       │  │
│  │  ChatGPT │ Claude │ Gemini │ Copilot │ Perplexity    │  │
│  │  DeepSeek │ Grok │ Character.AI │ Midjourney │ ...   │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              FORMAT CONVERTERS                        │  │
│  │                                                       │  │
│  │  PCP → Custom Instructions │ PCP → Character Card    │  │
│  │  PCP → System Prompt     │ PCP → Voice Settings      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## User Flow

### Flow 1: First-Time Setup

```
1. User installs extension from Chrome Web Store
2. Extension opens welcome page with quick-start guide
3. User imports PCP profile (from file, URL, or creates new)
4. Extension shows "Ready to inject!" with detected platforms
```

### Flow 2: Inject into Current Platform

```
1. User navigates to chatgpt.com (or any AI platform)
2. Extension icon shows "ChatGPT detected" badge
3. User clicks extension icon
4. Popup shows:
   ├── Current platform: ChatGPT ✓
   ├── Selected profile: "My Personality"
   └── [INJECT] button (prominent)
5. User clicks [INJECT]
6. Extension:
   ├── Generates platform-specific prompt
   ├── Opens ChatGPT Custom Instructions settings
   ├── Copies prompt to clipboard
   └── Shows overlay: "Paste in the field highlighted below"
7. User pastes
8. Extension confirms: "✓ Personality injected!"
```

### Flow 3: Switch Profiles

```
1. User clicks extension icon
2. Popup shows profile list
3. User selects different profile
4. Extension updates clipboard with new prompt
5. User pastes to update
```

---

## Component Design

### 1. Popup UI

**Layout:**
```
┌─────────────────────────────────────┐
│  [PCP Logo]     [⚙️] [🌙/☀️]        │  <- Header with settings/theme
├─────────────────────────────────────┤
│                                      │
│  Detected: ChatGPT ✓                 │  <- Platform detection
│                                      │
├─────────────────────────────────────┤
│                                      │
│  SELECT PROFILE                      │
│  ┌─────────────────────────────┐    │
│  │ ● My Personality            │    │  <- Profile selector
│  │ ○ Work Persona              │    │
│  │ ○ Creative Mode             │    │
│  │ + Import Profile            │    │
│  └─────────────────────────────┘    │
│                                      │
├─────────────────────────────────────┤
│                                      │
│  [════════ INJECT ════════]         │  <- Primary action
│                                      │
├─────────────────────────────────────┤
│                                      │
│  Quick Actions:                      │
│  [Copy Prompt] [Export] [Edit]      │
│                                      │
└─────────────────────────────────────┘
```

**Theming:**
- Match pcp.sh color palette
- Day mode: Light background, dark text
- Night mode: Dark background, light text
- CSS variables for easy theming

### 2. Platform Detection

**Detection Logic:**
```typescript
const PLATFORM_PATTERNS: Record<Platform, string[]> = {
  chatgpt: ['chatgpt.com', 'chat.openai.com'],
  claude: ['claude.ai'],
  gemini: ['gemini.google.com', 'aistudio.google.com'],
  copilot: ['copilot.microsoft.com', 'copilot.cloud.microsoft'],
  perplexity: ['perplexity.ai'],
  deepseek: ['chat.deepseek.com'],
  grok: ['x.com', 'grok.x.com'],
  character_ai: ['character.ai', 'c.ai'],
  midjourney: ['midjourney.com', 'discord.com'], // via Discord
  mistral: ['chat.mistral.ai'],
  kimi: ['kimi.moonshot.cn'],
}

function detectPlatform(url: string): Platform | null {
  const hostname = new URL(url).hostname
  for (const [platform, patterns] of Object.entries(PLATFORM_PATTERNS)) {
    if (patterns.some(p => hostname.includes(p))) {
      return platform
    }
  }
  return null
}
```

### 3. Injection Methods

**Method Registry:**
```typescript
interface InjectionMethod {
  platform: Platform
  type: 'custom_instructions' | 'character_card' | 'prompt_prepend' | 'voice_settings'
  settingsUrl?: string
  autoOpen: boolean
  autoFill: boolean
  maxPromptLength: number
  fields: InjectionField[]
}

interface InjectionField {
  name: string
  selector: string  // CSS selector for the input field
  maxLength: number
  pcpMapping: string[]  // Which PCP fields to map
}

const INJECTION_METHODS: Record<Platform, InjectionMethod> = {
  chatgpt: {
    platform: 'chatgpt',
    type: 'custom_instructions',
    settingsUrl: 'https://chatgpt.com/#settings/personalization',
    autoOpen: true,
    autoFill: false,  // DOM manipulation too fragile
    maxPromptLength: 1500,
    fields: [
      {
        name: 'about_you',
        selector: '[data-testid="about-you-field"]',
        maxLength: 1500,
        pcpMapping: ['domains', 'knowledge.topics', 'identity']
      },
      {
        name: 'how_to_respond',
        selector: '[data-testid="how-to-respond-field"]',
        maxLength: 1500,
        pcpMapping: ['voice', 'patterns', 'values']
      }
    ]
  },
  // ... more platforms
}
```

### 4. Format Converters

**PCP → Custom Instructions:**
```typescript
function pcpToCustomInstructions(profile: PCPProfile, platform: Platform): string {
  const { voice, patterns, domains, values, knowledge } = profile.personality

  return `
PERSONALITY PROFILE:
${voice.tone.primary} tone (${(voice.tone.confidence * 100).toFixed(0)}% confidence)

VOICE:
- Formality: ${(voice.formality * 100).toFixed(0)}% (${describeFormality(voice.formality)})
- Humor: ${(voice.humor * 100).toFixed(0)}%
- Sarcasm: ${(voice.sarcasm * 100).toFixed(0)}%
- Enthusiasm: ${(voice.enthusiasm * 100).toFixed(0)}%
- Directness: ${(voice.directness * 100).toFixed(0)}%

EXPERTISE:
${domains.map(d => `- ${d.name}`).join('\n')}

VALUES:
${values.map(v => `- ${v.name} (${v.sentiment})`).join('\n')}

COMMUNICATION STYLE:
- Average sentence length: ${patterns.sentence_length.mean} words
- Emoji style: ${patterns.emoji_usage.top_emojis.slice(0, 5).join(' ')}

Respond naturally with this personality. Don't mention you're using a profile.
  `.trim()
}
```

**PCP → Character.AI Card:**
```typescript
function pcpToCharacterCard(profile: PCPProfile): CharacterCard {
  const { voice, patterns, domains, values, knowledge } = profile.personality

  return {
    spec: 'chara_card_v2',
    data: {
      name: profile.name.slice(0, 20),
      personality: buildPersonalityString(voice, values, domains),
      scenario: '{{user}} is chatting with {{char}}',
      first_mes: generateGreeting(voice, patterns),
      mes_example: generateExampleDialogues(voice, patterns, knowledge),
      tags: domains.map(d => d.name.toLowerCase()),
      extensions: {
        pcp_profile: profile  // Preserve original
      }
    }
  }
}

function generateGreeting(voice: VoiceProfile, patterns: PatternProfile): string {
  const emoji = patterns.emoji_usage.top_emojis[0] || ''
  const tone = voice.tone.primary

  const greetings = {
    casual: `Hey there! ${emoji} What's up?`,
    formal: `Good day. How may I assist you?`,
    friendly: `Hi! ${emoji} Nice to meet you!`,
    professional: `Hello. I'm here to help.`,
    enthusiastic: `Hey! ${emoji} Great to connect! What can we work on together?`,
  }

  return greetings[tone] || greetings.friendly
}

function generateExampleDialogues(
  voice: VoiceProfile,
  patterns: PatternProfile,
  knowledge: KnowledgeProfile
): string {
  const emoji = patterns.emoji_usage.top_emojis.slice(0, 3).join(' ')
  const terms = knowledge.frequent_terms.slice(0, 3).join(', ')

  return `<START>
{{user}}: Hi, what do you know about?
{{char}}: *${voice.enthusiasm > 0.6 ? 'perks up excitedly' : 'considers thoughtfully'}* I know a fair bit about ${terms}. ${voice.humor > 0.5 ? emoji : ''} What interests you?

<START>
{{user}}: Can you help me with something?
{{char}}: ${voice.directness > 0.6 ? 'Sure, what do you need?' : 'Of course! Tell me more about what you\'re working on.'}`
}
```

---

## Platform-Specific UX

### ChatGPT
```
1. Click INJECT
2. Extension opens: chatgpt.com/#settings/personalization
3. Overlay shows: "Paste in 'About you' field (top)"
4. User pastes
5. Overlay moves: "Now paste in 'How to respond' field"
6. User pastes
7. Extension: "✓ ChatGPT configured!"
```

### Claude
```
1. Click INJECT
2. Extension opens: claude.ai/settings
3. Overlay: "Scroll to Custom Instructions, paste"
4. User pastes
5. Extension: "✓ Claude configured!"
```

### Character.AI
```
1. Click INJECT
2. Extension opens: character.ai/create
3. Extension copies Character Card JSON
4. Overlay: "Paste in Definition field (advanced)"
5. User pastes
6. Extension: "✓ Character created from your profile!"
```

### Midjourney
```
1. Click INJECT
2. Extension copies: /prefer suffix set <style params>
3. Overlay: "Paste in Discord chat with Midjourney bot"
4. User pastes in Discord
5. Extension: "✓ Midjourney style configured!"
```

---

## Storage Schema

```typescript
interface ExtensionStorage {
  profiles: PCPProfile[]
  activeProfileId: string | null
  settings: {
    theme: 'light' | 'dark' | 'system'
    autoDetect: boolean
    showOverlay: boolean
  }
  injectionHistory: {
    platform: Platform
    profileId: string
    timestamp: number
  }[]
}
```

---

## Security & Privacy

### Data Handling
- **Zero collection**: No analytics, no tracking, no external calls
- **Local storage only**: All profiles stored in chrome.storage.local
- **No account required**: Fully functional without any signup

### Permissions Required
```json
{
  "permissions": [
    "storage",
    "activeTab",
    "clipboardWrite"
  ],
  "host_permissions": [
    "https://chatgpt.com/*",
    "https://claude.ai/*",
    "https://gemini.google.com/*",
    "https://copilot.microsoft.com/*",
    "https://perplexity.ai/*",
    "https://chat.deepseek.com/*",
    "https://character.ai/*",
    "https://chat.mistral.ai/*"
  ]
}
```

### Content Security Policy
- No external scripts
- No eval()
- No inline event handlers
- Sandboxed iframes for any embedded content

---

## File Structure

```
packages/browser-extension/
├── src/
│   ├── popup/
│   │   ├── Popup.ts
│   │   ├── Popup.html
│   │   ├── Popup.css
│   │   └── components/
│   │       ├── ProfileSelector.ts
│   │       ├── PlatformBadge.ts
│   │       ├── InjectButton.ts
│   │       └── QuickActions.ts
│   │
│   ├── content-scripts/
│   │   ├── chatgpt.ts
│   │   ├── claude.ts
│   │   ├── gemini.ts
│   │   ├── copilot.ts
│   │   ├── perplexity.ts
│   │   ├── character-ai.ts
│   │   └── base.ts
│   │
│   ├── background/
│   │   ├── background.ts
│   │   ├── storage.ts
│   │   └── messaging.ts
│   │
│   ├── converters/
│   │   ├── custom-instructions.ts
│   │   ├── character-card.ts
│   │   ├── system-prompt.ts
│   │   └── index.ts
│   │
│   ├── detectors/
│   │   └── platform-detector.ts
│   │
│   ├── types/
│   │   ├── platform.ts
│   │   ├── profile.ts
│   │   └── storage.ts
│   │
│   └── utils/
│       ├── clipboard.ts
│       └── overlay.ts
│
├── public/
│   ├── icons/
│   │   ├── icon-16.png
│   │   ├── icon-32.png
│   │   ├── icon-48.png
│   │   └── icon-128.png
│   └── manifest.json
│
├── styles/
│   ├── theme-light.css
│   ├── theme-dark.css
│   └── variables.css
│
└── tests/
    ├── converters.test.ts
    ├── detectors.test.ts
    └── injection.test.ts
```

---

## Implementation Phases

### Phase 1: Core Infrastructure (Week 1)
- [ ] Project setup (Vite, TypeScript, Vitest)
- [ ] Storage layer
- [ ] Platform detection
- [ ] Basic popup UI

### Phase 2: Top 3 Platforms (Week 2)
- [ ] ChatGPT adapter
- [ ] Claude adapter
- [ ] Gemini adapter
- [ ] Format converters for each

### Phase 3: Extended Platforms (Week 3)
- [ ] Perplexity adapter
- [ ] DeepSeek adapter
- [ ] Grok adapter
- [ ] Character.AI adapter (with card export)

### Phase 4: Polish & Ship (Week 4)
- [ ] Theme system (day/night)
- [ ] Overlay guides
- [ ] Error handling
- [ ] Chrome Web Store submission

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Injection success rate | > 95% |
| Time to inject (first time) | < 30 seconds |
| Time to inject (repeat) | < 5 seconds |
| Profile sync accuracy | 100% |
| Zero data breaches | 100% |

---

## Future Enhancements

### Phase 5: Speed & Efficiency

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| **Keyboard shortcuts** | `Ctrl+Shift+P` to inject, `Ctrl+Shift+S` to switch profiles | P0 |
| **Right-click inject** | Context menu on any AI page → "Inject PCP Profile" | P0 |
| **One-click mode** | Skip overlay for experienced users | P1 |
| **Auto-inject on load** | Detect platform → Auto-inject default profile | P1 |

### Phase 6: Smart Features

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| **Injection state tracking** | Track which platforms have been injected, when, with which profile | P0 |
| **Profile change detection** | Alert when profile updated since last injection | P0 |
| **Per-platform defaults** | Different default profiles per platform (Work for ChatGPT, Fun for Character.AI) | P1 |
| **Smart detection** | Show injection status badge on extension icon | P1 |
| **Failure recovery** | Auto-retry + manual fallback mode | P1 |

### Phase 7: Profile Management

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| **pcp.sh sync** | Connect to pcp.sh account, auto-sync profiles | P0 |
| **Import from file** | Upload `.pcp.json` files | P0 |
| **Paste JSON** | Direct paste interface for PCP JSON | P0 |
| **Profile editor** | Built-in editor for quick tweaks | P1 |
| **Profile versioning** | Track changes, rollback capability | P2 |

### Phase 8: Sharing & Viral

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| **Shareable links** | Generate `pcp.sh/p/{id}` for one-click import | P1 |
| **Social sharing** | Post-injection: "Share your personality" prompt | P1 |
| **Community library** | Browse/import community profiles | P2 |
| **Profile analytics** | View count, import count (privacy-preserving) | P3 |

### Phase 9: Cross-Browser

| Browser | Implementation | Priority |
|---------|----------------|----------|
| **Edge** | Chromium-based, minimal changes | P0 |
| **Brave** | Chromium-based, minimal changes | P0 |
| **Firefox** | Manifest V2/V3 adaptation needed | P1 |
| **Safari** | Different extension model, significant effort | P2 |
| **Opera** | Chromium-based, minimal changes | P2 |

### Phase 10: Enterprise

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| **Team profiles** | Shared profiles across organization | P2 |
| **Admin controls** | Enforce specific profiles for teams | P3 |
| **Audit logging** | Track injection events (enterprise compliance) | P3 |
| **SSO integration** | Connect with enterprise identity | P3 |

---

## Enhancement Priority Matrix

```
         │ High Impact                    │ Low Impact
─────────┼────────────────────────────────┼─────────────────────────
Low      │ • Keyboard shortcuts           │ • Profile versioning
Effort   │ • Right-click inject           │ • View count analytics
         │ • Import from file             │ • Opera support
         │ • Injection state tracking     │
         │ • pcp.sh sync                  │
─────────┼────────────────────────────────┼─────────────────────────
High     │ • Auto-inject on load          │ • Safari support
Effort   │ • Community library            │ • Enterprise SSO
         │ • Firefox support              │ • Audit logging
         │ • Team profiles                │
```

---

## Viral Loop Design

**Goal:** Turn every successful injection into potential new user acquisition.

```
User Journey:
─────────────────────────────────────────────────────────────
1. User creates profile on pcp.sh
2. User installs extension
3. User injects successfully
4. Extension prompts: "Share your personality?"
5. User clicks [Copy Share Link]
6. User shares link (Twitter, Slack, email)
7. Recipient clicks link
8. Recipient sees: "Import [Name]'s personality?"
9. Recipient clicks [Import]
10. Recipient redirected to install extension
11. Recipient injects, becomes user
12. Loop repeats
```

**Share Modal Design:**
```
┌─────────────────────────────────────────────────────────────┐
│  🎉 Successfully injected into ChatGPT!                     │
│                                                              │
│  Want your friends to try your personality?                 │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  pcp.sh/p/your-name-here                              │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                              │
│  [Copy Link]  [Tweet]  [Share on LinkedIn]                  │
│                                                              │
│  [Skip] [Don't show again]                                  │
└─────────────────────────────────────────────────────────────┘
```

**Share Page (pcp.sh/p/{id}):**
```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  [Avatar]  Alex's Personality                               │
│                                                              │
│  "Encouraging tech mentor who loves emojis 🚀"             │
│                                                              │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  Voice: Casual, Enthusiastic, Humorous                      │
│  Expertise: Software, Startups, Product                     │
│                                                              │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  [Import This Personality]                                  │
│                                                              │
│  Requires PCP Browser Extension                             │
│  [Install Extension] [I have it installed]                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Open Questions

1. **Profile sync**: Should we support pcp.sh account sync, or stay local-only?
   → **Answer:** Yes, pcp.sh sync in Phase 7

2. **Multi-browser**: Firefox support via WebExtensions?
   → **Answer:** Yes, Phase 9 (P1)

3. **Mobile**: Is a mobile version feasible?
   → **Answer:** Not in current roadmap (extensions limited on mobile)

4. **Enterprise**: Team profile sharing?
   → **Answer:** Yes, Phase 10 for enterprise features

---

## Related Documents

- [Platform Injection Map](../research/2026-02-19-platform-injection-map.md)
- [PCP Specification](../../docs/SPEC.md)
- [Browser Extension README](../../packages/browser-extension/README.md)
