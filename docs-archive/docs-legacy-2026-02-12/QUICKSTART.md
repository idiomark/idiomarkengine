# PCP Quick Start

Get up and running with PCP in 5 minutes.

## Prerequisites

- Node.js 18+
- pnpm 9+

## Installation

```bash
# Install the CLI globally
npm install -g @pcp/cli

# Or use with pnpm
pnpm add -g @pcp/cli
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
pnpm add @pcp/sdk

# Create index.js
cat > index.js << 'EOF'
import { PCPClient } from '@pcp/sdk'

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

- Read the [CLI Reference](CLI.md)
- Check out the [SDK Guide](SDK.md)
- Understand the [PCP File Format](FORMAT.md)
- Learn how to [Build Adapters](ADAPTERS.md)

## Troubleshooting

### "pcp: command not found"
- Make sure you installed globally: `npm install -g @pcp/cli`
- Check your PATH is set up correctly
- Try `npx pcp` instead

### "Cannot find module '@pcp/core'"
- Make sure you're in the monorepo root
- Run `pnpm install` to link workspaces

### Validation errors
- Run `pcp validate --strict` for detailed error messages
- Check your .pcp file matches the [spec](SPEC.md)
