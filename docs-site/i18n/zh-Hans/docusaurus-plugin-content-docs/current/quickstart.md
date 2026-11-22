# PCP Quick Start

Get up and running with PCP in 5 minutes.

## Prerequisites

- Node.js 18+
- pnpm 9+

## Installation

```bash
# Install the CLI globally
npm install -g @idiomark/cli

# Or use with pnpm
pnpm add -g @idiomark/cli
```

## Your First PCP File

### Option 1: Use the Demo

```bash
# Clone the repo (or download demo.pcp)
git clone https://github.com/pcp-protocol/pcp-protocol.git
cd pcp-protocol

# Validate the demo file
pcp validate examples/demo.pcp

# View personality info
pcp info examples/demo.pcp

# Start the inference server
pcp serve examples/demo.pcp
```

### Option 2: Extract Your Own

```bash
# Extract from your platforms
pcp extract --twitter --github --output me.pcp

# View your personality
pcp info me.pcp
```

## Option 3: Browser Extension (Easiest!)

The browser extension lets you inject personalities directly into ChatGPT and Claude without any code.

```bash
# Build the extension
cd packages/browser-extension
pnpm install
pnpm run build

# Load in Chrome: chrome://extensions/ → Developer Mode → Load Unpacked → select "dist"
# Load in Firefox: about:debugging → Load Temporary Add-on → select "dist/manifest.json"
```

Then:
1. Go to [chat.openai.com](https://chat.openai.com) or [claude.ai](https://claude.ai)
2. Click the PCP extension icon
3. Select a personality (or import your .pcp file)
4. Start chatting - your AI responses now have personality!

See [Browser Extension Guide](browser-extension.md) for full documentation.

## Test the Inference Server

```bash
# Start the server
pcp serve examples/demo.pcp

# In another terminal, test it
curl -X POST http://localhost:3000/generate \
  -H "Content-Type: application/json" \
  -d '{"message": "What is PCP?"}'

# Check health
curl http://localhost:3000/health

# View loaded personality
curl http://localhost:3000/personality
```

## SDK Usage

```bash
# Create a new project
mkdir my-pcp-app && cd my-pcp-app
pnpm init

# Install the SDK
pnpm add @idiomark/sdk

# Create index.js
cat > index.js << 'EOF'
import { PCPClient } from '@idiomark/sdk'

const client = new PCPClient()

const result = await client.generate({
  message: "Hello, world!",
  personality: require('./demo.pcp')
})

console.log(result.response)
EOF

# Run it
node index.js
```

## Next Steps

- Read the [CLI Reference](cli.md)
- Check out the [SDK Guide](sdk.md)
- Understand the [PCP File Format](format.md)
- Learn how to [Build Adapters](adapters.md)

## Troubleshooting

### "pcp: command not found"
- Make sure you installed globally: `npm install -g @idiomark/cli`
- Check your PATH is set up correctly
- Try `npx pcp` instead

### "Cannot find module '@idiomark/core'"
- Make sure you're in the monorepo root
- Run `pnpm install` to link workspaces

### Validation errors
- Run `pcp validate --strict` for detailed error messages
- Check your .pcp file matches the [spec](spec.md)
