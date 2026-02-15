# PCP Browser Extension

Inject personality profiles into ChatGPT, Claude, and other AI assistants.

## MVP Features

### ✅ Implemented
- **ChatGPT Injection** - Inject PCP personalities into chat.openai.com and chatgpt.com
- **Claude Injection** - Inject PCP personalities into claude.ai
- **Perplexity Injection** - Inject PCP personalities into perplexity.ai
- **Profile Management** - Import, store, and switch between personality profiles
- **Visual Indicators** - See which personality is currently active
- **Sample Profiles** - Pre-loaded with example personalities
- **Profile Editor UI** - Full-featured editor for creating custom personalities
  - Real-time personality trait sliders (tone, formality, humor, sarcasm, etc.)
  - Emoji picker with 80+ emojis across 10 categories
  - Knowledge domain editor with 70+ domains
  - Values editor with sentiment weighting (negative/neutral/positive)
  - Live preview of generated system prompts

### 🔧 How It Works

1. **System Prompt Injection** - For ChatGPT, the extension intercepts API calls and injects a system prompt with the personality context
2. **Message Interception** - For Claude, messages are modified to include personality context
3. **Visual Feedback** - An indicator shows when a personality is active

### 📦 Building

```bash
# Install dependencies
pnpm install

# Build for development
pnpm run dev

# Build for production
pnpm run build
```

### 🚀 Installation (Development)

1. Build the extension: `pnpm run build`
2. Open Chrome/Edge and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `packages/browser-extension/dist` folder

### 💬 Injection Demo

The MVP includes a working injection demo:

1. Open [chat.openai.com](https://chat.openai.com) or [claude.ai](https://claude.ai)
2. Click the extension icon
3. Select a sample profile (e.g., "Sarcastic Developer" or "Enthusiastic Mentor")
4. Start chatting - the AI will respond with that personality!

### 🎭 Sample Profiles

The extension comes with two demo personalities:

1. **Sarcastic Developer**
   - High sarcasm (90%), low formality
   - Uses programming humor and mild cynicism
   - Knowledge: software development, system design

2. **Enthusiastic Mentor**
   - High enthusiasm (95%), very encouraging
   - Uses lots of emojis and positive reinforcement
   - Knowledge: teaching, motivation

### 📁 File Structure

```
packages/browser-extension/
├── src/
│   ├── manifest.json          # Extension manifest
│   ├── background.ts          # Service worker
│   ├── popup.ts/html/css      # Extension popup UI
│   ├── injected.ts            # Page context script
│   ├── content-scripts/
│   │   ├── chatgpt.ts        # ChatGPT specific logic
│   │   ├── claude.ts         # Claude specific logic
│   │   └── perplexity.ts     # Perplexity specific logic
│   ├── components/
│   │   ├── TraitSlider.ts     # Range slider for personality traits
│   │   ├── EmojiPicker.ts     # Emoji selection component
│   │   ├── LivePreview.ts      # Real-time prompt preview
│   │   ├── KnowledgeDomainEditor.ts  # Expertise domain selector
│   │   ├── ValuesEditor.ts    # Values with sentiment weighting
│   │   ├── ProfileEditor.ts   # Main profile editor (integrates all)
│   │   └── index.ts          # Component exports
│   ├── types/
│   │   └── extension.ts       # TypeScript types
│   └── services/
│       ├── prompt-builder.ts  # Generates personality prompts
│       └── cloud-api.ts       # PCP.cloud API client
├── scripts/
│   └── copy-assets.js       # Post-build asset copying
├── vite.config.ts            # Build config
└── package.json
```

### 🧩 Profile Editor Components

#### TraitSlider
Range slider component for adjusting personality traits (0-1 scale).
- **Traits**: tone, formality, humor, sarcasm, enthusiasm, directness, emoji frequency, sentence length, punctuation
- **Features**: Live value display, preset buttons (+/-), min/max controls
- **Events**: Dispatches `trait-change` on value update

#### EmojiPicker
Grid-based emoji selector for personality avatar.
- **Categories**: smileys, people, animals, food, activities, travel, objects, symbols, flags
- **Features**: Search, category tabs, multi-select (max 5)
- **Events**: Dispatches `emoji-selected` on change

#### KnowledgeDomainEditor
Multi-select editor for expertise domains.
- **Domains**: 70+ across 12 categories (tech, business, creative, etc.)
- **Features**: Category filtering, search, multi-select
- **Events**: Dispatches `domains-change` on selection

#### ValuesEditor
Value selector with sentiment weighting.
- **Values**: 50+ values (growth, honesty, creativity, etc.)
- **Features**: Negative/neutral/positive sentiment per value
- **Events**: Dispatches `values-change` on selection

#### LivePreview
Real-time preview of generated system prompts.
- **Platforms**: ChatGPT, Claude, Perplexity
- **Features**: Platform-specific prompt formatting
- **Events**: Updates as other components change

#### ProfileEditor
Main editor integrating all components.
- **UI**: Tabbed interface (Voice, Patterns, Knowledge, Values, Preview)
- **Features**: Create/edit profiles, validation, save/cancel
- **Events**: `profile-save`, `profile-cancel`

### 🔮 Next Steps

- [ ] Add support for more platforms (Copilot, Gemini, etc.)
- [ ] Profile sharing/export to .pcp files
- [ ] Import profiles from PCP.cloud
- [ ] Streaming injection for better UX
- [ ] Analytics and usage tracking
- [ ] Add extension icons (create src/icons/*.png)
