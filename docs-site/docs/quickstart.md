---
title: Quick Start | PCP Protocol
description: Get up and running with PCP Protocol in 5 minutes. Extract, create, and use AI personality profiles with our CLI and SDK.
keywords: [pcp, quickstart, quick start, tutorial, cli, sdk, personality extraction, ai]
sidebar_position: 3
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# PCP Quick Start

Get up and running with PCP in 5 minutes.

## Prerequisites

:::note Before You Start
Make sure you have the following installed:
- **Node.js 18+** (LTS recommended)
- **pnpm 9+** (or npm equivalent)

You can verify with: `node --version && pnpm --version`
:::

## Installation

```bash
# Install the CLI globally
npm install -g @idiomark/cli

# Or use with pnpm
pnpm add -g @idiomark/cli
```

## Your First PCP File

<Tabs>
  <TabItem value="demo" label="Use Demo File" default>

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

  </TabItem>
  <TabItem value="extract" label="Extract Your Own">

```bash
# Extract from your platforms
pcp extract --twitter --github --output me.pcp

# View your personality
pcp info me.pcp
```

  </TabItem>
  <TabItem value="extension" label="Browser Extension ⭐">

:::tip No Code Required!
The browser extension is the fastest way to try PCP. Inject personalities directly into ChatGPT and Claude without writing any code - perfect for quick experimentation!
:::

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

  </TabItem>
</Tabs>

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
- Learn how to [Build Adapters](./adapters-guide.md)

## Troubleshooting

:::warning Quick Fixes for Common Errors
If something goes wrong, here are the most likely solutions:
- **Command not found**: Install globally with `npm install -g @idiomark/cli` or use `npx @idiomark/cli`
- **Module errors**: Run `pnpm install` from the monorepo root to link workspaces
- **Validation failures**: Use `pcp validate --strict` for detailed error messages
- **Port conflicts**: If port 3000 is in use, specify another: `pcp serve demo.pcp -p 3001`
:::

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
