# PCP Universal Injector Extension - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a browser extension that detects AI platforms and injects PCP personality profiles via platform-specific methods (Custom Instructions, Character Cards, etc.)

**Architecture:**
- **Popup UI:** Profile selector + inject button
- **Content Scripts:** Platform detection + injection logic per platform
- **Background Service:** Storage + messaging between components
- **Format Converters:** PCP → platform-specific formats
- **Zero data collection:** Everything stored locally in chrome.storage.local

**Tech Stack:**
- TypeScript
- Vite (build tool)
- Chrome Extension Manifest V3
- Vitest (testing)
- Web Components (Lit) for UI components

**Phase:** Core Infrastructure + Top 3 Platforms (ChatGPT, Claude, Gemini)

---

## Task 1: Project Setup

**Files:**
- Create: `packages/browser-extension-injector/package.json`
- Create: `packages/browser-extension-injector/tsconfig.json`
- Create: `packages/browser-extension-injector/vite.config.ts`
- Create: `packages/browser-extension-injector/manifest.json`

**Step 1: Create package.json**

```json
{
  "name": "@pcp/browser-extension-injector",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite build --mode development --watch",
    "build": "vite build",
    "test": "vitest"
  },
  "dependencies": {
    "lit": "^3.2.0"
  },
  "devDependencies": {
    "@crxjs/vite-plugin": "^2.0.0-beta.23",
    "@types/chrome": "^0.0.268",
    "typescript": "^5.6.3",
    "vite": "^5.4.11",
    "vitest": "^2.1.8"
  }
}
```

**Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ES2020",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "types": ["chrome", "vite/client"],
    "outDir": "./dist"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

**Step 3: Create vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json'

export default defineConfig({
  plugins: [
    crx({ manifest })
  ],
  build: {
    rollupOptions: {
      input: {
        popup: 'src/popup/popup.html',
        background: 'src/background/background.ts',
        'content-chatgpt': 'src/content-scripts/chatgpt.ts',
        'content-claude': 'src/content-scripts/claude.ts',
        'content-gemini': 'src/content-scripts/gemini.ts'
      }
    }
  }
})
```

**Step 4: Create manifest.json**

```json
{
  "manifest_version": 3,
  "name": "PCP Injector",
  "version": "0.1.0",
  "description": "Inject your personality into every AI platform",
  "permissions": [
    "storage",
    "activeTab",
    "clipboardWrite"
  ],
  "host_permissions": [
    "https://chatgpt.com/*",
    "https://chat.openai.com/*",
    "https://claude.ai/*",
    "https://gemini.google.com/*",
    "https://aistudio.google.com/*"
  ],
  "action": {
    "default_popup": "popup.html"
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["https://chatgpt.com/*", "https://chat.openai.com/*"],
      "js": ["content-chatgpt.js"]
    },
    {
      "matches": ["https://claude.ai/*"],
      "js": ["content-claude.js"]
    },
    {
      "matches": ["https://gemini.google.com/*", "https://aistudio.google.com/*"],
      "js": ["content-gemini.js"]
    }
  ]
}
```

**Step 5: Install dependencies**

Run: `cd packages/browser-extension-injector && pnpm install`
Expected: Dependencies installed successfully

**Step 6: Commit**

```bash
git add packages/browser-extension-injector/
git commit -m "feat(injector): initialize extension project with Vite + Manifest V3"
```

---

## Task 2: Type Definitions

**Files:**
- Create: `packages/browser-extension-injector/src/types/platform.ts`
- Create: `packages/browser-extension-injector/src/types/profile.ts`
- Create: `packages/browser-extension-injector/src/types/storage.ts`

**Step 1: Write platform types**

```typescript
// src/types/platform.ts

export type Platform =
  | 'chatgpt'
  | 'claude'
  | 'gemini'
  | 'copilot'
  | 'perplexity'
  | 'deepseek'
  | 'grok'
  | 'character_ai'
  | 'unknown'

export interface PlatformConfig {
  name: string
  type: Platform
  supportsCustomInstructions: boolean
  settingsUrl?: string
  maxPromptLength: number
}

export interface InjectionMethod {
  platform: Platform
  type: 'custom_instructions' | 'character_card' | 'prompt_prepend'
  settingsUrl?: string
  maxPromptLength: number
}

export const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
  chatgpt: {
    name: 'ChatGPT',
    type: 'chatgpt',
    supportsCustomInstructions: true,
    settingsUrl: 'https://chatgpt.com/#settings/personalization',
    maxPromptLength: 1500
  },
  claude: {
    name: 'Claude',
    type: 'claude',
    supportsCustomInstructions: true,
    settingsUrl: 'https://claude.ai/settings',
    maxPromptLength: 8000
  },
  gemini: {
    name: 'Gemini',
    type: 'gemini',
    supportsCustomInstructions: true,
    settingsUrl: 'https://aistudio.google.com/app/prompts/new',
    maxPromptLength: 2000
  },
  copilot: {
    name: 'Microsoft Copilot',
    type: 'copilot',
    supportsCustomInstructions: true,
    maxPromptLength: 2000
  },
  perplexity: {
    name: 'Perplexity',
    type: 'perplexity',
    supportsCustomInstructions: false,
    maxPromptLength: 2000
  },
  deepseek: {
    name: 'DeepSeek',
    type: 'deepseek',
    supportsCustomInstructions: true,
    maxPromptLength: 2000
  },
  grok: {
    name: 'Grok',
    type: 'grok',
    supportsCustomInstructions: true,
    maxPromptLength: 2000
  },
  character_ai: {
    name: 'Character.AI',
    type: 'character_ai',
    supportsCustomInstructions: false,
    maxPromptLength: 32000
  },
  unknown: {
    name: 'Unknown Platform',
    type: 'unknown',
    supportsCustomInstructions: false,
    maxPromptLength: 500
  }
}
```

**Step 2: Write profile types (PCP schema)**

```typescript
// src/types/profile.ts

export interface PCPProfile {
  format: string
  protocol_version: string
  metadata: {
    created_at: string
    creator: string
    description?: string
  }
  personality: PersonalityProfile
  identity?: {
    name: string
    id: string
    avatar_url?: string
  }
}

export interface PersonalityProfile {
  identity?: {
    name: string
    id: string
    avatar_url?: string
  }
  voice: VoiceProfile
  patterns: PatternProfile
  domains: Domain[]
  values: Value[]
  knowledge: KnowledgeProfile
}

export interface VoiceProfile {
  tone: {
    primary: string
    secondary?: string
    confidence: number
  }
  formality: number
  humor: number
  sarcasm: number
  enthusiasm: number
  directness: number
}

export interface PatternProfile {
  sentence_length: {
    mean: number
    stddev: number
  }
  emoji_usage: {
    frequency: number | string
    top_emojis: string[]
  }
  punctuation: {
    exclamation_frequency: number
    question_frequency: number
    period_frequency?: number
  }
}

export interface Domain {
  name: string
  confidence: number
  examples?: string[]
}

export interface Value {
  name: string
  confidence: number
  sentiment: 'positive' | 'negative' | 'neutral'
  description?: string
}

export interface KnowledgeProfile {
  topics: {
    primary: string[]
    secondary?: string[]
  }
  frequent_terms: string[]
}
```

**Step 3: Write storage types**

```typescript
// src/types/storage.ts

import type { PCPProfile } from './profile'
import type { Platform } from './platform'

export interface ExtensionStorage {
  profiles: PCPProfile[]
  activeProfileId: string | null
  settings: ExtensionSettings
  injectionHistory: InjectionRecord[]
}

export interface ExtensionSettings {
  theme: 'light' | 'dark' | 'system'
  autoDetect: boolean
  showOverlay: boolean
  autoInject: boolean
}

export interface InjectionRecord {
  platform: Platform
  profileId: string
  timestamp: number
}

export const DEFAULT_STORAGE: ExtensionStorage = {
  profiles: [],
  activeProfileId: null,
  settings: {
    theme: 'system',
    autoDetect: true,
    showOverlay: true,
    autoInject: false
  },
  injectionHistory: []
}
```

**Step 4: Commit**

```bash
git add packages/browser-extension-injector/src/types/
git commit -m "feat(injector): add TypeScript type definitions for platform, profile, and storage"
```

---

## Task 3: Platform Detection

**Files:**
- Create: `packages/browser-extension-injector/src/detectors/platform-detector.ts`
- Create: `packages/browser-extension-injector/src/detectors/platform-detector.test.ts`

**Step 1: Write failing test**

```typescript
// src/detectors/platform-detector.test.ts

import { describe, it, expect } from 'vitest'
import { detectPlatform } from './platform-detector'

describe('Platform Detector', () => {
  it('detects ChatGPT from chatgpt.com', () => {
    const result = detectPlatform('https://chatgpt.com/c/123')
    expect(result).toBe('chatgpt')
  })

  it('detects ChatGPT from chat.openai.com', () => {
    const result = detectPlatform('https://chat.openai.com/c/456')
    expect(result).toBe('chatgpt')
  })

  it('detects Claude from claude.ai', () => {
    const result = detectPlatform('https://claude.ai/chat/123')
    expect(result).toBe('claude')
  })

  it('detects Gemini from gemini.google.com', () => {
    const result = detectPlatform('https://gemini.google.com/app/123')
    expect(result).toBe('gemini')
  })

  it('detects Gemini from aistudio.google.com', () => {
    const result = detectPlatform('https://aistudio.google.com/prompts/123')
    expect(result).toBe('gemini')
  })

  it('returns unknown for unrecognized URLs', () => {
    const result = detectPlatform('https://example.com')
    expect(result).toBe('unknown')
  })

  it('handles invalid URLs gracefully', () => {
    const result = detectPlatform('not-a-url')
    expect(result).toBe('unknown')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm test src/detectors/platform-detector.test.ts`
Expected: FAIL with "module not found" or similar

**Step 3: Write minimal implementation**

```typescript
// src/detectors/platform-detector.ts

import type { Platform } from '../types/platform'

const PLATFORM_PATTERNS: Record<Platform, string[]> = {
  chatgpt: ['chatgpt.com', 'chat.openai.com'],
  claude: ['claude.ai'],
  gemini: ['gemini.google.com', 'aistudio.google.com'],
  copilot: ['copilot.microsoft.com', 'copilot.cloud.microsoft'],
  perplexity: ['perplexity.ai'],
  deepseek: ['chat.deepseek.com'],
  grok: ['x.com', 'grok.x.com'],
  character_ai: ['character.ai', 'c.ai'],
  unknown: []
}

export function detectPlatform(url: string): Platform {
  try {
    const hostname = new URL(url).hostname.toLowerCase()

    for (const [platform, patterns] of Object.entries(PLATFORM_PATTERNS)) {
      if (patterns.some(pattern => hostname.includes(pattern))) {
        return platform as Platform
      }
    }

    return 'unknown'
  } catch {
    return 'unknown'
  }
}

export function detectPlatformFromTab(): Platform | null {
  if (typeof chrome === 'undefined' || !chrome.tabs) {
    return null
  }

  // This will be called from content script with access to current tab
  return detectPlatform(window.location.href)
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm test src/detectors/platform-detector.test.ts`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add packages/browser-extension-injector/src/detectors/
git commit -m "feat(injector): add platform detection from URL patterns"
```

---

## Task 4: Storage Layer

**Files:**
- Create: `packages/browser-extension-injector/src/background/storage.ts`
- Create: `packages/browser-extension-injector/src/background/storage.test.ts`

**Step 1: Write failing test**

```typescript
// src/background/storage.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { StorageManager } from './storage'
import type { PCPProfile } from '../types/profile'

const mockProfile: PCPProfile = {
  format: 'PCPv1',
  protocol_version: '1.0.0',
  metadata: {
    created_at: '2026-02-20T00:00:00Z',
    creator: 'pcp-protocol',
    description: 'Test profile'
  },
  personality: {
    voice: {
      tone: { primary: 'casual', confidence: 0.8 },
      formality: 0.3,
      humor: 0.6,
      sarcasm: 0.2,
      enthusiasm: 0.7,
      directness: 0.5
    },
    patterns: {
      sentence_length: { mean: 12, stddev: 3 },
      emoji_usage: { frequency: 'medium', top_emojis: ['😊'] },
      punctuation: { exclamation_frequency: 0.1, question_frequency: 0.05 }
    },
    domains: [{ name: 'tech', confidence: 0.9 }],
    values: [{ name: 'honesty', confidence: 0.9, sentiment: 'positive' }],
    knowledge: {
      topics: { primary: ['software'] },
      frequent_terms: ['code']
    }
  },
  identity: {
    name: 'Test User',
    id: 'test-123'
  }
}

describe('Storage Manager', () => {
  let storage: StorageManager

  beforeEach(() => {
    storage = new StorageManager()
  })

  it('gets all profiles', async () => {
    await storage.addProfile(mockProfile)
    const profiles = await storage.getProfiles()
    expect(profiles).toHaveLength(1)
    expect(profiles[0].identity?.name).toBe('Test User')
  })

  it('adds a profile', async () => {
    await storage.addProfile(mockProfile)
    const profiles = await storage.getProfiles()
    expect(profiles).toHaveLength(1)
  })

  it('deletes a profile', async () => {
    await storage.addProfile(mockProfile)
    await storage.deleteProfile('test-123')
    const profiles = await storage.getProfiles()
    expect(profiles).toHaveLength(0)
  })

  it('sets and gets active profile ID', async () => {
    await storage.setActiveProfileId('test-123')
    const activeId = await storage.getActiveProfileId()
    expect(activeId).toBe('test-123')
  })

  it('records injection history', async () => {
    await storage.recordInjection('chatgpt', 'test-123')
    const history = await storage.getInjectionHistory()
    expect(history).toHaveLength(1)
    expect(history[0].platform).toBe('chatgpt')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm test src/background/storage.test.ts`
Expected: FAIL with "module not found"

**Step 3: Write minimal implementation**

```typescript
// src/background/storage.ts

import type { ExtensionStorage, PCPProfile } from '../types/storage'

export class StorageManager {
  private storage: typeof chrome.storage.local

  constructor() {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      throw new Error('Chrome storage API not available')
    }
    this.storage = chrome.storage.local
  }

  async getStorage(): Promise<ExtensionStorage> {
    return new Promise((resolve) => {
      this.storage.get(null, (result) => {
        resolve(result as ExtensionStorage || { profiles: [], activeProfileId: null, settings: {}, injectionHistory: [] })
      })
    })
  }

  async getProfiles(): Promise<PCPProfile[]> {
    const storage = await this.getStorage()
    return storage.profiles || []
  }

  async addProfile(profile: PCPProfile): Promise<void> {
    const storage = await this.getStorage()
    const profiles = storage.profiles || []

    // Check for duplicate ID
    const profileId = profile.identity?.id || profile.metadata.created_at
    if (profiles.some(p => (p.identity?.id || p.metadata.created_at) === profileId)) {
      throw new Error('Profile already exists')
    }

    profiles.push(profile)

    return new Promise((resolve) => {
      this.storage.set({ profiles }, () => resolve())
    })
  }

  async deleteProfile(profileId: string): Promise<void> {
    const storage = await this.getStorage()
    const profiles = (storage.profiles || []).filter(
      p => (p.identity?.id || p.metadata.created_at) !== profileId
    )

    return new Promise((resolve) => {
      this.storage.set({ profiles }, () => resolve())
    })
  }

  async getActiveProfileId(): Promise<string | null> {
    const storage = await this.getStorage()
    return storage.activeProfileId || null
  }

  async setActiveProfileId(profileId: string | null): Promise<void> {
    return new Promise((resolve) => {
      this.storage.set({ activeProfileId: profileId }, () => resolve())
    })
  }

  async getActiveProfile(): Promise<PCPProfile | null> {
    const activeId = await this.getActiveProfileId()
    if (!activeId) return null

    const profiles = await this.getProfiles()
    return profiles.find(p => (p.identity?.id || p.metadata.created_at) === activeId) || null
  }

  async recordInjection(platform: string, profileId: string): Promise<void> {
    const storage = await this.getStorage()
    const history = storage.injectionHistory || []

    history.push({
      platform: platform as any,
      profileId,
      timestamp: Date.now()
    })

    return new Promise((resolve) => {
      this.storage.set({ injectionHistory: history }, () => resolve())
    })
  }

  async getInjectionHistory(): Promise<any[]> {
    const storage = await this.getStorage()
    return storage.injectionHistory || []
  }
}
```

**Step 4: Run test to verify it passes**

Note: Tests will require chrome.storage.mock. For now, create a simple mock:

```typescript
// Add to top of storage.test.ts

global.chrome = {
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn()
    }
  }
} as any
```

Then adjust implementation to work with mocked storage.

**Step 5: Commit**

```bash
git add packages/browser-extension-injector/src/background/storage*
git commit -m "feat(injector): add storage manager for profiles and settings"
```

---

## Task 5: Format Converters (PCP → Custom Instructions)

**Files:**
- Create: `packages/browser-extension-injector/src/converters/custom-instructions.ts`
- Create: `packages/browser-extension-injector/src/converters/custom-instructions.test.ts`

**Step 1: Write failing test**

```typescript
// src/converters/custom-instructions.test.ts

import { describe, it, expect } from 'vitest'
import { pcpToCustomInstructions } from './custom-instructions'
import type { PCPProfile } from '../types/profile'

const mockProfile: PCPProfile = {
  format: 'PCPv1',
  protocol_version: '1.0.0',
  metadata: {
    created_at: '2026-02-20T00:00:00Z',
    creator: 'pcp-protocol'
  },
  personality: {
    voice: {
      tone: { primary: 'casual', confidence: 0.8 },
      formality: 0.3,
      humor: 0.6,
      sarcasm: 0.2,
      enthusiasm: 0.7,
      directness: 0.5
    },
    patterns: {
      sentence_length: { mean: 12, stddev: 3 },
      emoji_usage: { frequency: 'medium', top_emojis: ['🚀', '💻'] },
      punctuation: { exclamation_frequency: 0.15, question_frequency: 0.1 }
    },
    domains: [
      { name: 'software', confidence: 0.9, examples: ['built a CLI tool'] }
    ],
    values: [
      { name: 'innovation', confidence: 0.8, sentiment: 'positive' }
    ],
    knowledge: {
      topics: { primary: ['TypeScript', 'Node.js'], secondary: ['React'] },
      frequent_terms: ['pcp', 'adapter', 'framework']
    }
  }
}

describe('Custom Instructions Converter', () => {
  it('converts PCP to ChatGPT custom instructions format', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')
    expect(result).toContain('casual')
    expect(result).toContain('software')
    expect(result).toContain('TypeScript')
  })

  it('splits ChatGPT instructions into two fields', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt', true)
    expect(result).toHaveLength(2)
    expect(result[0]).toContain('software') // About you
    expect(result[1]).toContain('casual') // How to respond
  })

  it('handles character limit for ChatGPT', () => {
    const result = pcpToCustomInstructions(mockProfile, 'chatgpt')
    const combined = Array.isArray(result) ? result.join('\n\n') : result
    expect(combined.length).toBeLessThanOrEqual(3000) // 1500 x 2 fields
  })

  it('generates single field for Claude', () => {
    const result = pcpToCustomInstructions(mockProfile, 'claude')
    expect(typeof result).toBe('string')
    expect(result).toContain('casual')
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm test src/converters/custom-instructions.test.ts`
Expected: FAIL with "module not found"

**Step 3: Write minimal implementation**

```typescript
// src/converters/custom-instructions.ts

import type { PCPProfile, VoiceProfile } from '../types/profile'
import type { Platform } from '../types/platform'

function describeFormality(formality: number): string {
  if (formality > 0.7) return 'very formal'
  if (formality > 0.5) return 'formal'
  if (formality > 0.3) return 'neutral'
  if (formality > 0.1) return 'casual'
  return 'very casual'
}

function buildVoiceSection(voice: VoiceProfile): string {
  const sections = []

  sections.push(`VOICE & TONE:`)
  sections.push(`- Primary tone: ${voice.tone.primary} (${(voice.tone.confidence * 100).toFixed(0)}% confidence)`)
  sections.push(`- Formality: ${(voice.formality * 100).toFixed(0)}% (${describeFormality(voice.formality)})`)
  sections.push(`- Humor: ${(voice.humor * 100).toFixed(0)}%`)
  sections.push(`- Sarcasm: ${(voice.sarcasm * 100).toFixed(0)}%`)
  sections.push(`- Enthusiasm: ${(voice.enthusiasm * 100).toFixed(0)}%`)
  sections.push(`- Directness: ${(voice.directness * 100).toFixed(0)}%`)

  return sections.join('\n')
}

export function pcpToCustomInstructions(
  profile: PCPProfile,
  platform: Platform,
  splitFields: boolean = false
): string | string[] {
  const { voice, patterns, domains, values, knowledge } = profile.personality

  // Build "About You" section
  const aboutYou = [
    `ABOUT ME:`,
    domains.length > 0 ? `Expertise: ${domains.map(d => d.name).join(', ')}` : '',
    knowledge.topics.primary.length > 0 ? `Topics: ${knowledge.topics.primary.join(', ')}` : ''
  ].filter(Boolean).join('\n')

  // Build "How to Respond" section
  const howToRespond = [
    buildVoiceSection(voice),
    '',
    `COMMUNICATION PATTERNS:`,
    `- Average sentence length: ${patterns.sentence_length.mean} words`,
    `- Emoji style: ${patterns.emoji_usage.top_emojis.slice(0, 5).join(' ')}`,
    '',
    `VALUES:`,
    ...values.map(v => `- ${v.name} (${v.sentiment})`),
    '',
    `IMPORTANT: Respond naturally with this personality. Don't mention you're using a profile.`
  ].join('\n')

  if (splitFields && platform === 'chatgpt') {
    return [aboutYou, howToRespond]
  }

  return `${aboutYou}\n\n${howToRespond}`
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm test src/converters/custom-instructions.test.ts`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add packages/browser-extension-injector/src/converters/
git commit -m "feat(injector): add PCP to Custom Instructions converter"
```

---

## Task 6: Format Converter (PCP → Character.AI Card)

**Files:**
- Create: `packages/browser-extension-injector/src/converters/character-card.ts`
- Create: `packages/browser-extension-injector/src/converters/character-card.test.ts`

**Step 1: Write failing test**

```typescript
// src/converters/character-card.test.ts

import { describe, it, expect } from 'vitest'
import { pcpToCharacterCard } from './character-card'
import type { PCPProfile } from '../types/profile'

const mockProfile: PCPProfile = {
  format: 'PCPv1',
  protocol_version: '1.0.0',
  metadata: {
    created_at: '2026-02-20T00:00:00Z',
    creator: 'pcp-protocol'
  },
  personality: {
    voice: {
      tone: { primary: 'encouraging', confidence: 0.9 },
      formality: 0.4,
      humor: 0.7,
      sarcasm: 0.3,
      enthusiasm: 0.8,
      directness: 0.6
    },
    patterns: {
      sentence_length: { mean: 14, stddev: 4 },
      emoji_usage: { frequency: 'high', top_emojis: ['🚀', '💪', '💡'] },
      punctuation: { exclamation_frequency: 0.2, question_frequency: 0.1 }
    },
    domains: [
      { name: 'technology', confidence: 0.85 },
      { name: 'teaching', confidence: 0.9 }
    ],
    values: [
      { name: 'growth', confidence: 0.8, sentiment: 'positive' }
    ],
    knowledge: {
      topics: { primary: ['coding', 'startup'] },
      frequent_terms: ['build', 'ship', 'learn']
    }
  },
  identity: {
    name: 'Tech Mentor',
    id: 'mentor-123'
  }
}

describe('Character Card Converter', () => {
  it('converts PCP to Character Card V2 format', () => {
    const result = pcpToCharacterCard(mockProfile)
    expect(result.spec).toBe('chara_card_v2')
    expect(result.data.name).toBe('Tech Mentor')
  })

  it('includes personality description', () => {
    const result = pcpToCharacterCard(mockProfile)
    expect(result.data.personality).toContain('encouraging')
    expect(result.data.personality).toContain('technology')
  })

  it('generates greeting based on voice tone', () => {
    const result = pcpToCharacterCard(mockProfile)
    expect(result.data.first_mes).toBeTruthy()
    expect(result.data.first_mes.length).toBeGreaterThan(0)
  })

  it('generates example dialogues with correct format', () => {
    const result = pcpToCharacterCard(mockProfile)
    expect(result.data.mes_example).toContain('<START>')
    expect(result.data.mes_example).toContain('{{user}}:')
    expect(result.data.mes_example).toContain('{{char}}:')
  })

  it('preserves original PCP in extensions', () => {
    const result = pcpToCharacterCard(mockProfile)
    expect(result.data.extensions?.pcp_profile).toEqual(mockProfile)
  })
})
```

**Step 2: Run test to verify it fails**

Run: `pnpm test src/converters/character-card.test.ts`
Expected: FAIL with "module not found"

**Step 3: Write minimal implementation**

```typescript
// src/converters/character-card.ts

import type { PCPProfile, VoiceProfile, PatternProfile, KnowledgeProfile } from '../types/profile'

interface CharacterCard {
  spec: string
  data: {
    name: string
    personality: string
    scenario: string
    first_mes: string
    mes_example: string
    tags: string[]
    extensions: {
      pcp_profile: PCPProfile
    }
  }
}

function generateGreeting(voice: VoiceProfile, patterns: PatternProfile): string {
  const emoji = patterns.emoji_usage.top_emojis[0] || ''
  const tone = voice.tone.primary

  const greetings: Record<string, string> = {
    casual: `Hey there! ${emoji} What's up?`,
    formal: `Good day. How may I assist you?`,
    friendly: `Hi! ${emoji} Nice to meet you!`,
    professional: `Hello. I'm here to help.`,
    enthusiastic: `Hey! ${emoji} Great to connect! What can we work on together?`,
    encouraging: `Hey! ${emoji} Ready to level up? Let's do this!`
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

  const responseStyle = voice.enthusiasm > 0.6
    ? `*perks up excitedly*`
    : voice.directness > 0.6
    ? `*nods*`
    : `*considers thoughtfully*`

  return `<START>
{{user}}: Hi, what do you know about?
{{char}}: ${responseStyle} I know a fair bit about ${terms}. ${voice.humor > 0.5 ? emoji : ''} What interests you?

<START>
{{user}}: Can you help me with something?
{{char}}: ${voice.directness > 0.6 ? 'Sure, what do you need?' : 'Of course! Tell me more about what you\'re working on.'}`
}

export function pcpToCharacterCard(profile: PCPProfile): CharacterCard {
  const { voice, patterns, domains, values, knowledge } = profile.personality
  const name = profile.identity?.name.slice(0, 20) || 'Character'

  const personality = [
    voice.tone.primary,
    voice.formality > 0.6 ? 'formal' : voice.formality < 0.3 ? 'casual' : 'balanced',
    voice.enthusiasm > 0.6 ? 'enthusiastic' : 'calm',
    voice.humor > 0.6 ? 'humorous' : 'serious',
    domains.map(d => d.name.toLowerCase()).join(', ')
  ].join(', ')

  return {
    spec: 'chara_card_v2',
    data: {
      name,
      personality,
      scenario: '{{user}} is chatting with {{char}}',
      first_mes: generateGreeting(voice, patterns),
      mes_example: generateExampleDialogues(voice, patterns, knowledge),
      tags: domains.map(d => d.name.toLowerCase()),
      extensions: {
        pcp_profile: profile
      }
    }
  }
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm test src/converters/character-card.test.ts`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add packages/browser-extension-injector/src/converters/
git commit -m "feat(injector): add PCP to Character.AI Card converter"
```

---

## Task 7: Content Script - ChatGPT

**Files:**
- Create: `packages/browser-extension-injector/src/content-scripts/chatgpt.ts`

**Step 1: Write content script**

```typescript
// src/content-scripts/chatgpt.ts

console.log('[PCP Injector] ChatGPT content script loaded')

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PCP_INJECT') {
    handleInject(message.profile)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true // Keep message channel open for async response
  }

  if (message.type === 'PCP_OPEN_SETTINGS') {
    openSettings()
    sendResponse({ success: true })
  }
})

async function handleInject(profile: any): Promise<string> {
  const { pcpToCustomInstructions } = await import('../converters/custom-instructions.js')

  // Generate ChatGPT-specific format (split into two fields)
  const instructions = pcpToCustomInstructions(profile, 'chatgpt', true) as string[]

  const [aboutYou, howToRespond] = instructions

  // Copy to clipboard
  await copyToClipboard(howToRespond) // Copy "how to respond" first
  await openSettings()

  // Return instructions for overlay guidance
  return JSON.stringify({
    aboutYou,
    howToRespond,
    step: 'how_to_respond'
  })
}

function openSettings(): void {
  window.location.href = 'https://chatgpt.com/#settings/personalization'
}

async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}
```

**Step 2: Commit**

```bash
git add packages/browser-extension-injector/src/content-scripts/chatgpt.ts
git commit -m "feat(injector): add ChatGPT content script with injection logic"
```

---

## Task 8: Content Script - Claude

**Files:**
- Create: `packages/browser-extension-injector/src/content-scripts/claude.ts`

**Step 1: Write content script**

```typescript
// src/content-scripts/claude.ts

console.log('[PCP Injector] Claude content script loaded')

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PCP_INJECT') {
    handleInject(message.profile)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true
  }

  if (message.type === 'PCP_OPEN_SETTINGS') {
    openSettings()
    sendResponse({ success: true })
  }
})

async function handleInject(profile: any): Promise<string> {
  const { pcpToCustomInstructions } = await import('../converters/custom-instructions.js')

  // Generate Claude-specific format (single field)
  const instructions = pcpToCustomInstructions(profile, 'claude', false) as string

  // Copy to clipboard
  await copyToClipboard(instructions)
  await openSettings()

  return JSON.stringify({
    instructions,
    step: 'custom_instructions'
  })
}

function openSettings(): void {
  window.location.href = 'https://claude.ai/settings'
}

async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}
```

**Step 2: Commit**

```bash
git add packages/browser-extension-injector/src/content-scripts/claude.ts
git commit -m "feat(injector): add Claude content script with injection logic"
```

---

## Task 9: Content Script - Gemini

**Files:**
- Create: `packages/browser-extension-injector/src/content-scripts/gemini.ts`

**Step 1: Write content script**

```typescript
// src/content-scripts/gemini.ts

console.log('[PCP Injector] Gemini content script loaded')

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PCP_INJECT') {
    handleInject(message.profile)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true
  }

  if (message.type === 'PCP_OPEN_SETTINGS') {
    openSettings()
    sendResponse({ success: true })
  }
})

async function handleInject(profile: any): Promise<string> {
  const { pcpToCustomInstructions } = await import('../converters/custom-instructions.js')

  // Generate Gemini-specific format (single field)
  const instructions = pcpToCustomInstructions(profile, 'gemini', false) as string

  // Copy to clipboard
  await copyToClipboard(instructions)
  await openSettings()

  return JSON.stringify({
    instructions,
    step: 'system_instructions'
  })
}

function openSettings(): void {
  window.location.href = 'https://aistudio.google.com/app/prompts/new'
}

async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}
```

**Step 2: Commit**

```bash
git add packages/browser-extension-injector/src/content-scripts/gemini.ts
git commit -m "feat(injector): add Gemini content script with injection logic"
```

---

## Task 10: Background Service Worker

**Files:**
- Create: `packages/browser-extension-injector/src/background/background.ts`
- Create: `packages/browser-extension-injector/src/background/messaging.ts`

**Step 1: Write background service worker**

```typescript
// src/background/background.ts

import { StorageManager } from './storage.js'

console.log('[PCP Injector] Background service worker loaded')

const storage = new StorageManager()

// Handle extension install
chrome.runtime.onInstalled.addListener(async () => {
  console.log('[PCP Injector] Extension installed')

  // Initialize default storage
  const currentStorage = await storage.getStorage()
  if (!currentStorage.profiles) {
    await chrome.storage.local.set({
      profiles: [],
      activeProfileId: null,
      settings: {
        theme: 'system',
        autoDetect: true,
        showOverlay: true,
        autoInject: false
      },
      injectionHistory: []
    })
  }
})

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PROFILES') {
    storage.getProfiles().then(profiles => sendResponse({ profiles }))
    return true
  }

  if (message.type === 'ADD_PROFILE') {
    storage.addProfile(message.profile)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true
  }

  if (message.type === 'DELETE_PROFILE') {
    storage.deleteProfile(message.profileId)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true
  }

  if (message.type === 'SET_ACTIVE_PROFILE') {
    storage.setActiveProfileId(message.profileId)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true
  }

  if (message.type === 'GET_ACTIVE_PROFILE') {
    storage.getActiveProfile().then(profile => sendResponse({ profile }))
    return true
  }

  if (message.type === 'INJECT_INTO_TAB') {
    injectIntoTab(message.tabId, message.profileId)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true
  }
})

async function injectIntoTab(tabId: number, profileId: string): Promise<any> {
  // Get active profile
  const profile = await storage.getActiveProfile()
  if (!profile) {
    throw new Error('No active profile set')
  }

  // Record injection
  const tab = await chrome.tabs.get(tabId)
  const { detectPlatform } = await import('../detectors/platform-detector.js')
  const platform = detectPlatform(tab.url || '')
  await storage.recordInjection(platform, profileId)

  // Send message to content script
  return chrome.tabs.sendMessage(tabId, {
    type: 'PCP_INJECT',
    profile
  })
}
```

**Step 2: Commit**

```bash
git add packages/browser-extension-injector/src/background/
git commit -m "feat(injector): add background service worker with storage and messaging"
```

---

## Task 11: Popup UI - Base Structure

**Files:**
- Create: `packages/browser-extension-injector/src/popup/popup.html`
- Create: `packages/browser-extension-injector/src/popup/popup.css`
- Create: `packages/browser-extension-injector/src/popup/popup.ts`

**Step 1: Write popup HTML**

```html
<!-- src/popup/popup.html -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>PCP Injector</title>
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <div class="container">
    <header class="header">
      <div class="logo">PCP</div>
      <div class="platform-badge" id="platformBadge">
        <span class="dot"></span>
        <span class="text">Detecting...</span>
      </div>
      <button class="icon-btn" id="settingsBtn" title="Settings">⚙️</button>
    </header>

    <main class="main">
      <section class="profile-section">
        <h2>Select Profile</h2>
        <div class="profile-list" id="profileList">
          <!-- Profiles will be injected here -->
        </div>
        <button class="btn-secondary" id="importBtn">+ Import Profile</button>
      </section>

      <section class="action-section">
        <button class="btn-primary" id="injectBtn" disabled>
          <span class="icon">⚡</span>
          Inject Personality
        </button>
      </section>

      <section class="quick-actions">
        <button class="btn-small" id="copyBtn">Copy Prompt</button>
        <button class="btn-small" id="exportBtn">Export</button>
        <button class="btn-small" id="editBtn">Edit</button>
      </section>
    </main>
  </div>

  <script type="module" src="popup.ts"></script>
</body>
</html>
```

**Step 2: Write popup CSS (theme variables)**

```css
/* src/popup/popup.css */

:root {
  /* Light theme */
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --bg-tertiary: #e8e8e8;
  --text-primary: #1a1a1a;
  --text-secondary: #666666;
  --border-color: #e0e0e0;
  --accent-color: #6366f1;
  --accent-hover: #4f46e5;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --error-color: #ef4444;
}

[data-theme="dark"] {
  --bg-primary: #1a1a1a;
  --bg-secondary: #242424;
  --bg-tertiary: #2e2e2e;
  --text-primary: #f5f5f5;
  --text-secondary: #a0a0a0;
  --border-color: #3e3e3e;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  width: 360px;
  min-height: 400px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
}

.container {
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.logo {
  font-weight: 700;
  font-size: 18px;
  color: var(--accent-color);
}

.platform-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: var(--bg-tertiary);
  border-radius: 12px;
  font-size: 12px;
}

.platform-badge .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--warning-color);
}

.platform-badge.detected .dot {
  background: var(--success-color);
}

.icon-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
}

.icon-btn:hover {
  background: var(--bg-tertiary);
}

.main {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.profile-section h2 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-secondary);
}

.profile-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  max-height: 200px;
  overflow-y: auto;
}

.profile-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: var(--bg-secondary);
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.profile-item:hover {
  border-color: var(--border-color);
}

.profile-item.active {
  border-color: var(--accent-color);
  background: var(--bg-tertiary);
}

.profile-item input[type="radio"] {
  margin: 0;
}

.profile-name {
  font-weight: 500;
  font-size: 14px;
}

.btn-primary,
.btn-secondary,
.btn-small {
  width: 100%;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-primary {
  background: var(--accent-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  font-size: 15px;
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent-hover);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  background: var(--bg-tertiary);
}

.quick-actions {
  display: flex;
  gap: 8px;
}

.btn-small {
  flex: 1;
  padding: 8px 12px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  font-size: 12px;
}

.btn-small:hover {
  background: var(--bg-tertiary);
}
```

**Step 3: Write popup TypeScript**

```typescript
// src/popup/popup.ts

import { detectPlatform } from '../detectors/platform-detector'
import type { PCPProfile, Platform } from '../types'

class PopupController {
  private currentPlatform: Platform = 'unknown'
  private profiles: PCPProfile[] = []
  private activeProfile: PCPProfile | null = null

  constructor() {
    this.init()
  }

  async init() {
    // Detect platform from current tab
    await this.detectCurrentPlatform()

    // Load profiles
    await this.loadProfiles()

    // Setup event listeners
    this.setupEventListeners()

    // Apply theme
    this.applyTheme()
  }

  async detectCurrentPlatform() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    this.currentPlatform = detectPlatform(tab.url || '')

    const badge = document.getElementById('platformBadge')!
    const text = badge.querySelector('.text')!

    if (this.currentPlatform !== 'unknown') {
      badge.classList.add('detected')
      text.textContent = this.currentPlatform.charAt(0).toUpperCase() + this.currentPlatform.slice(1)
    } else {
      text.textContent = 'Not detected'
    }
  }

  async loadProfiles() {
    const response = await chrome.runtime.sendMessage({ type: 'GET_PROFILES' })
    this.profiles = response.profiles || []

    const activeResponse = await chrome.runtime.sendMessage({ type: 'GET_ACTIVE_PROFILE' })
    this.activeProfile = activeResponse.profile || null

    this.renderProfiles()
    this.updateInjectButton()
  }

  renderProfiles() {
    const list = document.getElementById('profileList')!
    list.innerHTML = ''

    if (this.profiles.length === 0) {
      list.innerHTML = `
        <div style="text-align: center; padding: 20px; color: var(--text-secondary);">
          No profiles yet.<br>Import or create one to get started.
        </div>
      `
      return
    }

    this.profiles.forEach(profile => {
      const profileId = profile.identity?.id || profile.metadata.created_at
      const isActive = this.activeProfile && (
        (this.activeProfile.identity?.id || this.activeProfile.metadata.created_at) === profileId
      )

      const item = document.createElement('div')
      item.className = `profile-item ${isActive ? 'active' : ''}`
      item.innerHTML = `
        <input type="radio" name="profile" ${isActive ? 'checked' : ''}>
        <span class="profile-name">${profile.identity?.name || 'Unnamed Profile'}</span>
      `

      item.addEventListener('click', () => this.selectProfile(profile))
      list.appendChild(item)
    })
  }

  async selectProfile(profile: PCPProfile) {
    const profileId = profile.identity?.id || profile.metadata.created_at

    await chrome.runtime.sendMessage({
      type: 'SET_ACTIVE_PROFILE',
      profileId
    })

    this.activeProfile = profile
    this.renderProfiles()
    this.updateInjectButton()
  }

  updateInjectButton() {
    const btn = document.getElementById('injectBtn')!
    const canInject = this.activeProfile && this.currentPlatform !== 'unknown'
    btn.disabled = !canInject
  }

  setupEventListeners() {
    document.getElementById('injectBtn')?.addEventListener('click', () => this.handleInject())
    document.getElementById('importBtn')?.addEventListener('click', () => this.handleImport())
    document.getElementById('copyBtn')?.addEventListener('click', () => this.handleCopy())
    document.getElementById('exportBtn')?.addEventListener('click', () => this.handleExport())
    document.getElementById('settingsBtn')?.addEventListener('click', () => this.openSettings())
  }

  async handleInject() {
    if (!this.activeProfile) return

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tab.id) return

    const response = await chrome.runtime.sendMessage({
      type: 'INJECT_INTO_TAB',
      tabId: tab.id,
      profileId: this.activeProfile.identity?.id || this.activeProfile.metadata.created_at
    })

    if (response.success) {
      // Show success message
      const btn = document.getElementById('injectBtn')!
      btn.textContent = '✓ Injected!'
      setTimeout(() => {
        btn.innerHTML = '<span class="icon">⚡</span> Inject Personality'
      }, 2000)
    }
  }

  async handleImport() {
    // TODO: Implement import dialog
    alert('Import feature coming soon!')
  }

  async handleCopy() {
    if (!this.activeProfile) return

    const { pcpToCustomInstructions } = await import('../converters/custom-instructions')
    const prompt = pcpToCustomInstructions(this.activeProfile, this.currentPlatform, false)

    await navigator.clipboard.writeText(prompt as string)

    const btn = document.getElementById('copyBtn')!
    btn.textContent = '✓ Copied!'
    setTimeout(() => {
      btn.textContent = 'Copy Prompt'
    }, 1500)
  }

  async handleExport() {
    if (!this.activeProfile) return

    const blob = new Blob([JSON.stringify(this.activeProfile, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    await chrome.downloads.download({
      url,
      filename: `${this.activeProfile.identity?.name || 'profile'}.pcp.json`,
      saveAs: true
    })

    URL.revokeObjectURL(url)
  }

  openSettings() {
    chrome.runtime.openOptionsPage()
  }

  async applyTheme() {
    const storage = await chrome.storage.local.get('settings')
    const settings = storage.settings || {}

    let theme = settings.theme || 'system'

    if (theme === 'system') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }

    document.documentElement.setAttribute('data-theme', theme)
  }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PopupController()
})
```

**Step 4: Update vite.config.ts for popup HTML**

```typescript
// Add to existing vite.config.ts input:
input: {
  // ... existing inputs
  popup: 'src/popup/popup.html',
}
```

**Step 5: Commit**

```bash
git add packages/browser-extension-injector/src/popup/
git commit -m "feat(injector): add popup UI with profile selector and inject button"
```

---

## Task 12: Build Configuration

**Files:**
- Modify: `packages/browser-extension-injector/vite.config.ts`

**Step 1: Update Vite config for proper extension build**

```typescript
import { defineConfig } from 'vite'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json'

export default defineConfig({
  plugins: [
    crx({ manifest })
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: 'src/popup/popup.html',
        background: 'src/background/background.ts',
        'content-chatgpt': 'src/content-scripts/chatgpt.ts',
        'content-claude': 'src/content-scripts/claude.ts',
        'content-gemini': 'src/content-scripts/gemini.ts'
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]'
      }
    }
  }
})
```

**Step 2: Add build scripts to package.json**

```json
{
  "scripts": {
    "dev": "vite build --mode development --watch",
    "build": "vite build",
    "test": "vitest",
    "package": "node scripts/package.js"
  }
}
```

**Step 3: Test build**

Run: `cd packages/browser-extension-injector && pnpm build`
Expected: Clean build to `dist/` folder

**Step 4: Commit**

```bash
git add packages/browser-extension-injector/vite.config.ts packages/browser-extension-injector/package.json
git commit -m "build(injector): configure Vite for Chrome Extension build"
```

---

## Task 13: Create Extension Icons

**Files:**
- Create: `packages/browser-extension-injector/public/icons/`

**Step 1: Create icon placeholder script**

```bash
# Create icons directory
mkdir -p packages/browser-extension-injector/public/icons

# TODO: Create actual icons (16x16, 32x32, 48x48, 128x128)
# For now, use placeholder SVG
```

**Step 2: Create simple SVG icon**

Create `packages/browser-extension-injector/public/icons/icon.svg`:

```svg
<svg width="128" height="128" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
  <rect width="128" height="128" rx="24" fill="#6366f1"/>
  <text x="64" y="90" font-family="Arial, sans-serif" font-size="64" font-weight="bold" fill="white" text-anchor="middle">PCP</text>
</svg>
```

**Step 3: Update manifest.json to reference icons**

```json
{
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon-16.png",
      "32": "icons/icon-32.png",
      "48": "icons/icon-48.png",
      "128": "icons/icon-128.png"
    }
  },
  "icons": {
    "16": "icons/icon-16.png",
    "32": "icons/icon-32.png",
    "48": "icons/icon-48.png",
    "128": "icons/icon-128.png"
  }
}
```

**Step 4: Commit**

```bash
git add packages/browser-extension-injector/public/icons/
git commit -m "feat(injector): add extension icon assets"
```

---

## Task 14: Integration Test - Manual Testing

**Files:**
- Create: `packages/browser-extension-injector/MANUAL_TESTING.md`

**Step 1: Write manual testing guide**

```markdown
# Manual Testing Guide

## Load Extension

1. Build: `pnpm build`
2. Open Chrome: `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select: `packages/browser-extension-injector/dist/`

## Test Platform Detection

| Platform | URL | Expected Badge |
|----------|-----|----------------|
| ChatGPT | https://chatgpt.com | ChatGPT ✓ |
| Claude | https://claude.ai | Claude ✓ |
| Gemini | https://aistudio.google.com | Gemini ✓ |
| Other | https://example.com | Not detected |

## Test Profile Management

1. Click extension icon
2. Verify "No profiles yet" message
3. Click "+ Import Profile"
4. Paste sample PCP JSON
5. Verify profile appears in list
6. Click profile to select
7. Verify inject button becomes enabled

## Test ChatGPT Injection

1. Navigate to https://chatgpt.com
2. Open extension
3. Select profile
4. Click "Inject Personality"
5. Verify: Redirected to settings page
6. Verify: Prompt in clipboard
7. Paste in "How to respond" field
8. Save settings
9. Start new chat
10. Verify responses reflect personality

## Test Claude Injection

1. Navigate to https://claude.ai
2. Open extension
3. Select profile
4. Click "Inject Personality"
5. Verify: Redirected to settings
6. Paste in Custom Instructions
7. Save
8. Start new chat
9. Verify responses reflect personality
```

**Step 2: Commit**

```bash
git add packages/browser-extension-injector/MANUAL_TESTING.md
git commit -m "docs(injector): add manual testing guide"
```

---

## Task 15: Add Sample Profile for Testing

**Files:**
- Create: `packages/browser-extension-injector/public/sample-profile.pcp.json`

**Step 1: Create sample profile**

```json
{
  "format": "PCPv1",
  "protocol_version": "1.0.0",
  "metadata": {
    "created_at": "2026-02-20T00:00:00Z",
    "creator": "pcp-protocol",
    "description": "Sample tech mentor personality for testing"
  },
  "personality": {
    "identity": {
      "name": "Tech Mentor",
      "id": "sample-tech-mentor",
      "avatar_url": "https://example.com/avatar.png"
    },
    "voice": {
      "tone": {
        "primary": "encouraging",
        "secondary": "friendly",
        "confidence": 0.85
      },
      "formality": 0.35,
      "humor": 0.6,
      "sarcasm": 0.25,
      "enthusiasm": 0.75,
      "directness": 0.55
    },
    "patterns": {
      "sentence_length": {
        "mean": 13.5,
        "stddev": 4.2
      },
      "emoji_usage": {
        "frequency": "medium",
        "top_emojis": ["🚀", "💡", "💻", "👍", "✨"]
      },
      "punctuation": {
        "exclamation_frequency": 0.15,
        "question_frequency": 0.1,
        "period_frequency": 0.05
      }
    },
    "domains": [
      {
        "name": "software",
        "confidence": 0.9,
        "examples": ["built CLI tools", "created web apps", "mentored developers"]
      },
      {
        "name": "startups",
        "confidence": 0.85,
        "examples": ["launched products", "advised founders"]
      }
    ],
    "values": [
      {
        "name": "continuous learning",
        "confidence": 0.95,
        "sentiment": "positive",
        "description": "Always growing, always curious"
      },
      {
        "name": "sharing knowledge",
        "confidence": 0.9,
        "sentiment": "positive",
        "description": "Teaching others accelerates learning"
      },
      {
        "name": "shipping over perfection",
        "confidence": 0.85,
        "sentiment": "positive",
        "description": "Done is better than perfect"
      }
    ],
    "knowledge": {
      "topics": {
        "primary": ["TypeScript", "React", "Node.js", "Startup Strategy"],
        "secondary": ["Python", "Go", "System Design"]
      },
      "frequent_terms": ["build", "ship", "learn", "iterate", "scale", "product"]
    },
    "behaviors": {
      "communication_style": "conversational",
      "response_time": "medium",
      "proactive_initiative": "high",
      "creativity": "high",
      "formality_follows": "flexible"
    }
  }
}
```

**Step 2: Commit**

```bash
git add packages/browser-extension-injector/public/sample-profile.pcp.json
git commit -m "test(injector): add sample PCP profile for testing"
```

---

## Task 16: Documentation

**Files:**
- Create: `packages/browser-extension-injector/README.md`

**Step 1: Write README**

```markdown
# PCP Browser Extension (Injector)

Inject your PCP personality profile into every AI platform.

## Features

- ✅ **Platform Detection** - Auto-detects ChatGPT, Claude, Gemini, and more
- ✅ **One-Click Injection** - Single button to inject your personality
- ✅ **Format Conversion** - PCP → Custom Instructions, Character Cards
- ✅ **Zero Data Collection** - Everything stays local
- ✅ **Day/Night Themes** - Matches your system preference

## Supported Platforms

| Platform | Method | Status |
|----------|--------|--------|
| ChatGPT | Custom Instructions | ✅ Supported |
| Claude | Custom Instructions | ✅ Supported |
| Gemini | System Instructions | ✅ Supported |
| Character.AI | Character Card | ✅ Supported |
| Copilot | Custom Instructions | 🚧 Coming soon |
| Perplexity | Profile | 🚧 Coming soon |

## Development

\`\`\`bash
# Install
pnpm install

# Dev build (watch mode)
pnpm dev

# Production build
pnpm build

# Test
pnpm test
\`\`\`

## Load for Testing

1. Build: `pnpm build`
2. Open Chrome: `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select `dist/` folder

## Usage

1. Import or create a PCP profile
2. Navigate to ChatGPT/Claude/Gemini
3. Click extension icon
4. Select your profile
5. Click "Inject Personality"
6. Paste in settings when prompted
7. Start chatting with your personality!
\`\`\`

**Step 2: Commit**

```bash
git add packages/browser-extension-injector/README.md
git commit -m "docs(injector): add README with features and usage"
```

---

## Completion Checklist

After completing all tasks:

- [ ] Build succeeds: `pnpm build`
- [ ] Extension loads in Chrome without errors
- [ ] Platform detection works on ChatGPT, Claude, Gemini
- [ ] Can import/select profile
- [ ] Inject button works (redirects to settings)
- [ ] Prompt copied to clipboard
- [ ] Theme switches based on system preference
- [ ] Manual testing passes all scenarios
- [ ] README is complete
- [ ] Sample profile included for testing

---

## Next Steps (Future Phases)

After Phase 1-4 complete:

- **Phase 5:** Keyboard shortcuts, right-click inject
- **Phase 6:** Injection state tracking, smart detection
- **Phase 7:** pcp.sh sync, import from file
- **Phase 8:** Shareable links, viral loop
- **Phase 9:** Firefox, Safari support
- **Phase 10:** Enterprise features
