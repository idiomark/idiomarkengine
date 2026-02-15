# Profile Editor Components

Comprehensive documentation for the PCP Profile Editor UI components used in the browser extension.

## Table of Contents

- [TraitSlider](#traitslider)
- [EmojiPicker](#emojipicker)
- [KnowledgeDomainEditor](#knowledgedomaineditor)
- [ValuesEditor](#valueseditor)
- [LivePreview](#livepreview)
- [ProfileEditor](#profileeditor)

---

## TraitSlider

A range slider component for adjusting personality traits on a 0-1 scale.

### Usage

```html
<pcp-trait-slider
  trait="tone"
  value="0.5"
  min="0"
  max="1"
  step="0.01"
  label="Tone">
</pcp-trait-slider>
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `config.trait` | `string` | Required | Trait identifier |
| `config.min` | `number` | `0` | Minimum value |
| `config.max` | `number` | `1` | Maximum value |
| `config.step` | `number` | `0.01` | Step increment |
| `config.value` | `number` | `0.5` | Current value |
| `config.unit` | `string` | `''` | Unit suffix for label |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `trait-change` | `{ trait: string, value: number, formatted: string }` | Fired when value changes |

### Presets

```typescript
import { TRAIT_PRESETS, TRAIT_NAMES } from './components/TraitSlider.js'

// Get default config for a trait
const toneConfig = TRAIT_PRESETS.tone  // { min: 0, max: 1, step: 0.01, value: 0.5 }

// Get display name for a trait
const displayName = TRAIT_NAMES.tone  // 'Primary Tone'
```

---

## EmojiPicker

Grid-based emoji selector with search and category filtering.

### Usage

```html
<pcp-emoji-picker max="5"></pcp-emoji-picker>
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `max` | `number` | `5` | Maximum emojis selectable |
| `selectedEmojis` | `Set<string>` | `new Set()` | Currently selected emojis |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `emoji-selected` | `{ emojis: string[] }` | Fired when selection changes |

### Categories

- **Smileys**: 😀 😃 😄 😁 😆 😅 🤣 😂 🙃 🙂 🙃 ☺️ 😊 😇 🥰 😉 🤗 🤩 🥲 ☹️ 😮 😯 🥹 😶 🥳 🥺
- **People**: 👶 👧 🧒 🧑 👦 🧓 🧔 👱 👨 🧳 🧲 🤱 👤 🤰 👣 🤦 👮 🤱 👶 🤵
- **Animals**: 🐶 🐱 🐈 🐯 🐅 🐆 🐇 🐴 🐾 🐸 🐔 🐑 🦁 🐯 🐘 🦒 🦊 🐙 🐬 🦛
- **Food**: 🍔 🍕 🍦 🍎 🍏 🍐 🍑 🥤 🥦 🥨 🥧 🥥 🥢 🍝 🍖 🍠 🍡 🍢 🍣 🥮 🥟 🧀
- **Activities**: ⚽ 🏳 🏊 🎿 🏑 🏐 🏓 🎯 🎱 🏊 🎳 🏄 🏅 🏆 🏇 🎽 🎾 🏉 🎼 🎮
- **Travel**: ✈ 🚗 🚘 🚙 🚄 🚅 🚂 🚆 🚇 🚈 🚉 🛳 🚀 🛥 🚝 🚞 🚟 🚠 🚡 🛶
- **Objects**: 💻 📱 📲 💾 📷 💿 📺 📻 📼 📹 📸 🔌 🔋 🔌 💡 🕯 🕹 🛢 🛠 🛺 🛟
- **Symbols**: ❤️ 🧡 💛 💜 💕 💝 🖤 💯 💫 🎉 🎊 ⚓ ✂ ✓ ✔ ✕ ❌ ❎ ‼ ‼
- **Flags**: 🏁 🏳 🏴 🇺 🇷 🇩 🇳 🇸 🇺 🇨 🇰 🇦 🇿 🇪 🇫 🇬 🇪 🇭 🇮 🇯 🇰 🇱 🇲 🇴 🇵 🇶

---

## KnowledgeDomainEditor

Multi-select editor for expertise domains with category filtering.

### Usage

```html
<pcp-domain-editor></pcp-domain-editor>
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `selectedDomains` | `Set<string>` | `new Set()` | Currently selected domain IDs |

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `domains-change` | `{ domains: Set<string> }` | Fired when selection changes |

### Categories

| Category | Domains (examples) |
|----------|-------------------|
| Technology | software-dev, web-dev, devops, cybersecurity, data-science |
| Business | management, marketing, sales, entrepreneurship, finance |
| Creative | design, photography, music-production, writing, art |
| Science | physics, chemistry, biology, astronomy, mathematics |
| Academic | research, teaching, history, philosophy, literature |
| Health | fitness, nutrition, mental-health, medicine, psychology |
| Lifestyle | cooking, travel, fashion, home-improvement |
| Sports | football, basketball, tennis, fitness, outdoor-activities |
| Entertainment | gaming, movies, music, tv-shows, books |
| Social | relationships, parenting, community-building, activism |
| Arts | painting, sculpture, dance, theater, film-making |

---

## ValuesEditor

Value selector with negative/neutral/positive sentiment weighting per value.

### Usage

```html
<pcp-values-editor></pcp-values-editor>
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `selectedValues` | `Set<ValueItem>` | `new Set()` | Currently selected values with sentiment |

```typescript
interface ValueItem {
  id: string      // Value identifier
  sentiment: -1 | 0 | 1  // -1=negative, 0=neutral, 1=positive
}
```

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `values-change` | `{ values: Set<ValueItem> }` | Fired when selection changes |

### Sample Values

| Category | Values |
|----------|--------|
| Personal Growth | growth, learning, resilience, ambition |
| Ethics | honesty, integrity, fairness, compassion |
| Social | community, diversity, inclusion, empathy |
| Professional | excellence, innovation, leadership, teamwork |
| Creative | creativity, curiosity, imagination, exploration |
| Emotional | joy, peace, courage, gratitude |

---

## LivePreview

Real-time preview of generated system prompts for different platforms.

### Usage

```html
<pcp-live-preview platform="chatgpt"></pcp-live-preview>
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `platform` | `'chatgpt' \| 'claude' \| 'perplexity'` | `'chatgpt'` | Target platform for prompt formatting |

### Platform Formats

#### ChatGPT
```
You are a helpful assistant with the following personality:

[Voice & Tone]
Primary Tone: professional/casual
Formality: 85%
Humor: 30%
...
```

#### Claude
```
You are Claude, an AI assistant. Please respond with the following personality characteristics:

Voice: Professional, 85% formal
Tone: [traits]
...
```

#### Perplexity
```
// Personality: [name]
Voice: [traits]
Knowledge: [domains]
...
```

---

## ProfileEditor

Main profile editor integrating all components with tabbed interface.

### Usage

```html
<pcp-profile-editor></pcp-profile-editor>
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `profile` | `PCPProfile \| null` | `null` | Profile to edit (null = create new) |

```typescript
interface PCPProfile {
  id: string
  name: string
  pcp: string  // PCP version
  personality: {
    voice: {
      tone: { primary: string }
      formality: number
      humor: number
      sarcasm: number
      enthusiasm: number
      directness: number
    }
    patterns: {
      emojiFrequency: number
      sentenceLength: number
      punctuation: number
    }
    domains: string[]
    values: Array<{ id: string, sentiment: number }>
    emojis: string[]
  }
}
```

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `profile-save` | `{ profile: PCPProfile }` | Fired when user clicks Save |
| `profile-cancel` | `{ }` | Fired when user clicks Cancel |

### Tabs

1. **Voice**: Primary tone selector, formality, humor, sarcasm, enthusiasm, directness
2. **Patterns**: Emoji frequency, sentence length, punctuation
3. **Knowledge**: Domain multi-select
4. **Values**: Values with sentiment weighting
5. **Preview**: Live system prompt preview with platform toggle

---

## Development

### Building

```bash
cd packages/browser-extension
pnpm run build
```

### Testing Components

Open `test/load-components.html` in a browser to test components without the full extension.

### Adding New Components

1. Create component file in `src/components/`
2. Extend `LitElement` and use `@customElement` decorator
3. Export from `src/components/index.ts`
4. Import in `src/popup.html` if used in popup
5. Add to CRXJS build inputs in `vite.config.ts`

### Styling

All components use shadow DOM with scoped CSS. Styles are defined in the `static styles` property of each component class.

To customize component styles, use CSS custom properties:

```css
:root {
  --slider-color: #10a37f;
  --slider-fill: #1a7f64;
  --emoji-bg: #f5f5f5;
  --domain-bg: #0369a4;
  --values-bg: #074774;
  --profile-bg: #10a37f;
  --editor-bg: #e2e8f0;
}
```
