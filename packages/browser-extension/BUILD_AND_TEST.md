# PCP Browser Extension - Quick Start Guide

## Build and Load Extension

### 1. Build the Extension
```bash
cd packages/browser-extension
pnpm install
pnpm run build
```

### 2. Load in Chrome/Edge
1. Navigate to `chrome://extensions/`
2. Toggle **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `packages/browser-extension/dist` folder

### 3. Load in Firefox
1. Navigate to `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on**
3. Select the `packages/browser-extension/dist/manifest.json` file

---

## Testing the Injection Demo

### Test on ChatGPT
1. Go to [chat.openai.com](https://chat.openai.com) or [chatgpt.com](https://chatgpt.com)
2. Click the PCP extension icon
3. Select "Sarcastic Developer" or "Enthusiastic Mentor"
4. Look for the green indicator in the top-right corner
5. Send a message like "What do you think about microservices?"
6. The response should reflect the selected personality!

### Test on Claude
1. Go to [claude.ai](https://claude.ai)
2. Click the PCP extension icon
3. Select a personality profile
4. Look for the brown/orange indicator in the top-right
5. Send a message and observe the personality in the response

---

## Importing Custom Profiles

You can import any `.pcp` file:

1. Click the extension icon
2. Click "Import .pcp File"
3. Select a `.pcp` or `.pcp.json` file
4. The profile will appear in your list
5. Click "Inject Personality" to activate it

---

## How the Injection Works

### ChatGPT
- The extension intercepts the `fetch()` call to OpenAI's API
- It injects a system message with the personality context
- The AI responds with the personality applied

### Claude
- The extension uses message interception
- User messages are modified to include personality context
- The AI responds with the personality applied

---

## Troubleshooting

### Extension doesn't load
- Make sure you built with `pnpm run build`
- Check the `dist` folder exists and has all files

### Injection not working
- Refresh the page after selecting a profile
- Check browser console for errors (F12)
- Make sure you're on a supported page (chat.openai.com, chatgpt.com, or claude.ai)

### Profile indicator not showing
- The content script may not be loaded
- Try refreshing the page
- Check that the extension has permission for the site

---

## Sample Profiles Included

1. **Sarcastic Developer**
   - Tone: Sarcastic, casual
   - Uses programming humor
   - Knowledge: Software dev, system design

2. **Enthusiastic Mentor**
   - Tone: Encouraging, upbeat
   - Uses lots of positive reinforcement
   - Knowledge: Teaching, motivation

---

## Roadmap

### v0.2.0 (Planned)
- Perplexity AI support
- Cloud sync (PCP Connect)
- Profile editor UI
- Real-time personality sliders

### v0.3.0 (Future)
- More AI platforms (Copilot, etc.)
- Profile sharing/export
- Usage analytics

---

## Development Notes

- The extension uses Manifest V3
- Built with Vite and CRXJS
- TypeScript for type safety
- Content scripts run in isolated contexts
- Page context script (`injected.js`) can access page's fetch

---

## Next Steps to Enhance

1. Add support for more AI platforms
2. Create a profile editor UI
3. Add personality strength sliders
4. Implement profile sharing
5. Add usage analytics
