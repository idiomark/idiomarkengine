# @idiomark/browser-extension-injector

> Inject your personality into every AI platform

A browser extension that enables you to apply Idiomark (Personality & Character Protocol) profiles across ChatGPT, Claude, and Gemini. Transform how AI assistants respond by injecting custom personalities, voices, and behavioral patterns.

## Features

- **Multi-Platform Support**: Works with ChatGPT, Claude, and Gemini
- **Profile Management**: Import, store, and switch between multiple Idiomark profiles
- **Smart Detection**: Automatically detects the active AI platform
- **One-Click Injection**: Copy instructions and open settings with a single click
- **Persistent Storage**: Profiles and selections persist across browser sessions
- **Type-Safe**: Built with TypeScript for reliability

## Supported Platforms

| Platform | URL | Status |
|----------|-----|--------|
| ChatGPT | `chatgpt.com`, `chat.openai.com` | ✅ Supported |
| Claude | `claude.ai` | ✅ Supported |
| Gemini | `gemini.google.com`, `aistudio.google.com` | ✅ Supported |

## Installation

### From Source

1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/idiomark.git
   cd idiomark/packages/browser-extension-injector
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Build the extension:
   ```bash
   pnpm build
   ```

4. Load in browser (see below)

### Load for Testing

#### Chrome/Edge

1. Navigate to `chrome://extensions/` (or `edge://extensions/`)
2. Enable "Developer mode" (top-right toggle)
3. Click "Load unpacked"
4. Select the `dist/` directory

#### Firefox

> Firefox support is planned but not yet implemented due to Manifest V3 differences.

## Usage

### Basic Workflow

1. **Import a Profile**
   - Click the extension icon in your browser toolbar
   - Click the "Import" button
   - Select a `.idiomark.json`, `.json`, or `.idiomark` persona file

2. **Select a Platform**
   - Navigate to ChatGPT, Claude, or Gemini
   - The extension will auto-detect the platform

3. **Inject Personality**
   - Click the extension icon
   - Select a profile from the list
   - Click "Inject Profile"
   - The extension will:
     - Copy formatted instructions to your clipboard
     - Open the platform's settings page
     - Guide you to paste the instructions

### Using the Sample Profile

A sample "Tech Mentor" profile is included for testing:

```bash
# Load the sample profile via the extension UI
# Or find it at: public/sample-profile.idiomark.json
```

### Profile Structure

Idiomark profiles follow the [Idiomark Schema](https://schemas.idiomark.fun/v1/profile). A minimal profile includes:

```json
{
  "identity": {
    "id": "unique-id",
    "name": "Profile Name"
  },
  "metadata": {
    "tags": ["tag1", "tag2"]
  },
  "personality": {
    "domains": [...],
    "voice": {...},
    "values": [...]
  }
}
```

See `src/types/profile.ts` for the complete type definition.

## Development

### Project Structure

```
browser-extension-injector/
├── src/
│   ├── background/          # Service worker (background.ts)
│   ├── content-scripts/     # Platform-specific injectors
│   ├── converters/          # Idiomark → platform format converters
│   ├── detectors/           # Platform detection logic
│   ├── popup/               # Extension popup UI
│   └── types/               # TypeScript type definitions
├── public/
│   ├── icons/               # Extension icons
│   └── sample-profile.idiomark.json  # Sample profile for testing
├── scripts/
│   └── generate-icons.js    # Icon generation script
├── manifest.json            # Extension manifest
├── vite.config.ts           # Build configuration
└── package.json
```

### Commands

```bash
# Development build with watch mode
pnpm dev

# Production build
pnpm build

# Run tests
pnpm test

# Generate icons (requires sharp)
node scripts/generate-icons.js
```

### Adding Support for a New Platform

1. **Add platform configuration** in `src/types/platform.ts`:
   ```typescript
   export const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
     // ... existing platforms
     newplatform: {
       name: 'New Platform',
       settingsUrl: 'https://platform.com/settings',
       maxPromptLength: 5000,
       color: '#FFFFFF'
     }
   }
   ```

2. **Create content script** at `src/content-scripts/newplatform.ts`:
   ```typescript
   // Follow the pattern of chatgpt.ts or claude.ts
   chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
     if (message.type === 'IDIOMARK_INJECT') {
       handleInject(message.profile)
         .then(result => sendResponse({ success: true, result }))
         .catch(error => sendResponse({ success: false, error }))
       return true
     }
   })
   ```

3. **Update manifest.json** with content script entry:
   ```json
   {
     "matches": ["https://platform.com/*"],
     "js": ["src/content-scripts/newplatform.ts"]
   }
   ```

4. **Update converter** (if needed) in `src/converters/custom-instructions.ts`

5. **Build and test**

### Platform Detection

The extension uses URL pattern matching to detect the active platform:

```typescript
// src/detectors/platform-detector.ts
export function detectPlatform(url: string): Platform {
  if (url.match(/chatgpt\.com|chat\.openai\.com/)) return 'chatgpt'
  if (url.match(/claude\.ai/)) return 'claude'
  if (url.match(/gemini\.google\.com|aistudio\.google\.com/)) return 'gemini'
  return 'unknown'
}
```

## Testing

See [MANUAL_TESTING.md](./MANUAL_TESTING.md) for comprehensive testing instructions.

### Quick Test

1. Build the extension: `pnpm build`
2. Load in Chrome: `chrome://extensions/` → "Load unpacked" → select `dist/`
3. Import the sample profile
4. Navigate to `https://claude.ai`
5. Click the extension icon and click "Inject Profile"
6. Verify the settings page opens and content is copied

## Technical Details

### Architecture

- **Manifest V3**: Uses Chrome's modern extension format
- **Content Scripts**: Injected into AI platform pages for DOM manipulation
- **Service Worker**: Background task for storage and message handling
- **Storage API**: Chrome storage for persistent profile data
- **Clipboard API**: For copying formatted instructions

### Message Flow

```
Popup UI → Background Service Worker → Content Script → Platform Settings
     ↓              ↓                         ↓
  User Action    Storage/Validation      Platform Injection
```

### Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 88+     | ✅ Full Support |
| Edge    | 88+     | ✅ Full Support |
| Firefox | -       | ❌ Planned |
| Safari  | -       | ❌ Not Planned |

## Troubleshooting

### Extension won't load

- Verify `pnpm build` completed without errors
- Check `dist/` directory exists
- Look for errors in `chrome://extensions/`

### Injection not working

- Open DevTools (F12) and check console for errors
- Verify content script loaded (look for `[Idiomark Injector]` logs)
- Check that you're on a supported platform URL

### Platform detection shows "Unknown"

- Verify URL matches supported patterns
- Check browser console for detection logs
- Ensure you're using HTTPS (required for content scripts)

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

### Areas for Contribution

- Firefox support (Manifest V2 → V3 migration)
- Additional AI platforms (Perplexity, Copilot, etc.)
- Profile editor UI
- Auto-inject on page load (currently manual-only)
- Cloud profile sync

## License

MIT © Idiomark Team

## Links

- [Idiomark Schema](https://schemas.idiomark.fun)
- [Main Repository](https://github.com/your-org/idiomark)
- [Issue Tracker](https://github.com/your-org/idiomark/issues)
- [Documentation](https://docs.idiomark.fun)

## Changelog

### v0.1.0 (2025-02-21)

- Initial release
- Support for ChatGPT, Claude, and Gemini
- Profile import and management
- One-click injection flow
- Platform auto-detection
- TypeScript implementation
