---
title: Getting Started | PCP Protocol
description: Learn how to install and use PCP Protocol to create, store, and sync AI personality profiles across platforms and devices.
keywords: [pcp, getting started, installation, personality profile, ai personality, tutorial, setup]
sidebar_position: 2
---

# PCP Protocol - Getting Started Guide

Welcome to PCP Protocol! This guide will help you get up and running with personality-carrying profiles for AI applications.

---

## What is PCP Protocol?

PCP (Personality-Carrying Protocol) is a universal standard for storing, syncing, and using AI personality profiles. A PCP file contains:

- **Voice** - How someone speaks (tone, style)
- **Patterns** - Communication habits (emoji use, sentence length, punctuation)
- **Domains** - Areas of expertise (programming, design, etc.)
- **Values** - Beliefs and associations
- **Knowledge** - Frequent topics and mentions

### Why Use PCP?

| Use Case | Benefit |
|----------|---------|
| **AI Chatbots** | Consistent brand voice across all channels |
| **Gaming NPCs** | Memorable characters with unique dialogue styles |
| **Virtual Assistants** | Personalized AI that knows your preferences |
| **Content Creation** | Generate articles, posts, emails in your voice |
| **Digital Twins** | Preserve and interact with personality profiles |

---

## Installation

:::note Prerequisites
Before installing PCP, ensure you have:
- **Node.js 18+** installed (check with `node --version`)
- **pnpm 9+** or npm (check with `pnpm --version`)
- An **OpenAI API key** or compatible LLM provider for generation features
:::

### Option 1: Using the CLI (Recommended for First Time)

:::tip Recommended for Beginners
The CLI is the easiest way to explore PCP. It provides interactive commands for extracting, viewing, and using personality profiles without writing any code.
:::

```bash
# Install PCP CLI globally
npm install -g @idiomark/cli

# Or using pnpm
pnpm add -g @idiomark/cli

# Verify installation
pcp --version
```

### Option 2: Using in Your Project

```bash
# Install core package
npm install @idiomark/core

# Or with pnpm
pnpm add @idiomark/core
```

---

## Your First PCP File

Let's create your first personality profile!

### Step 1: Extract a Personality

```bash
# Extract from Twitter/X
pcp extract twitter --handle @yourhandle --output your-profile.pcp

# Extract from GitHub
pcp extract github --username yourusername --output your-profile.pcp

# Extract from raw text
pcp extract text --input "your-text-here" --output your-profile.pcp
```

### Step 2: View Your PCP File

```bash
pcp view your-profile.pcp
```

This will display your personality profile in a readable format:

```
╔═══════════════════════════════════════════════════════════════╗
║                   Personality Profile                             ║
╠═══════════════════════════════════════════════════════════════╣
║ ID: abc-123-def-456                                              ║
║ Entity: human                                                     ║
║ Sources: twitter, github                                         ║
║ Sample Size: 150 posts                                            ║
║ Extracted: 2024-01-15T10:30:00Z                                 ║
╠═══════════════════════════════════════════════════════════════╣
║ Voice                                                            ║
║   Primary Tone: friendly (confidence: 0.92)                        ║
║   Secondary: enthusiastic                                         ║
╠═══════════════════════════════════════════════════════════════╣
║ Patterns                                                         ║
║   Sentence Length: 14.2 words avg                               ║
║   Emoji Usage: high (👍, 🎉, 🚀)                                  ║
║   Punctuation: Exclamation frequent                             ║
╠═══════════════════════════════════════════════════════════════╣
║ Domains (Expertise)                                             ║
║   • TypeScript (0.95)                                            ║
║   • React (0.88)                                                 ║
║   • Web Development (0.82)                                      ║
╠═══════════════════════════════════════════════════════════════╣
║ Values                                                           ║
║   • open-source (positive, 0.91)                                 ║
║   • innovation (positive, 0.85)                                  ║
║   • clean code (positive, 0.78)                                  ║
╠═══════════════════════════════════════════════════════════════╣
║ Knowledge                                                        ║
║   Frequent Terms: typescript, react, component, interface       ║
║   Primary Topics: web development, frontend, UI/UX                ║
╚═══════════════════════════════════════════════════════════════╝
```

---

## Using Your Personality

### Generate Responses

```bash
# Interactive chat mode
pcp chat your-profile.pcp

# Single prompt
pcp ask your-profile.pcp "What's your opinion on React vs Vue?"
```

### In Your Code

```typescript
import { loadIdiomarkFile, generateResponse } from '@idiomark/core'

// Load personality
const personality = await loadIdiomarkFile('./your-profile.pcp')

// Generate response
const response = await generateResponse(personality, {
  message: "Hello! How are you today?"
})

console.log(response.content)
```

---

## Cloud Storage & Sync

### Store in the Cloud

```bash
# Configure API
pcp config set apiKey your-api-key
pcp config set baseURL https://api.pcp.protocol

# Upload your personality
pcp push your-profile.pcp
```

### Sync Across Devices

```bash
# Enable sync
pcp sync enable

# Pull latest changes
pcp pull

# Push your changes
pcp push
```

---

## Mobile Integration

### iOS App

```swift
import IdiomarkSDK

// Load personality
let file = try await IdiomarkSDK.shared.load(id: "your-profile-id")

// Generate response
let response = try await IdiomarkSDK.shared.respond(
    message: "Hello!",
    personalityId: "your-profile-id"
)
```

### Android App

```kotlin
import xyz.pcp.sdk.IdiomarkSDK

// Load personality
val file = IdiomarkSDK.load("your-profile-id")

// Generate response
val response = IdiomarkSDK.respond(
    message = "Hello!",
    personalityId = "your-profile-id"
)
```

---

## Next Steps

### Learn More

- 📖 [Full Documentation](./intro.md)
- 🔌 [API Reference](./api-reference.md)
- 📱 [SDK Guide](./sdk.md)

### Explore

- 🔗 **Examples**: Browse [examples/](examples/) directory
- 🌐 **Community**: Join our [Discord](https://discord.gg/pcp-protocol)
- 🐦 **Twitter**: Follow [@pcp_protocol](https://twitter.com/pcp_protocol)

### Build

- 🏗️ **Platform Adapters**: Create adapters for your favorite platforms
- 🔌 **Integrations**: Add PCP to your existing tools
- 🎮 **Applications**: Build PCP-powered apps and games

---

## Common Workflows

### Workflow 1: Create and Use a Personality

```bash
# 1. Extract personality
pcp extract twitter --handle @user --output user.pcp

# 2. Upload to cloud
pcp push user.pcp

# 3. Use in your app
pcp ask user.pcp "Introduce yourself"
```

### Workflow 2: Team Collaboration

```bash
# 1. Create a team
pcp teams create "My Team" --tier pro

# 2. Invite members
pcp teams invite user@example.com --role admin

# 3. Share personality
pcp teams share user.pcp --scope team

# 4. Members can now use it
pcp ask user.pcp "Hello!" --as-team "My Team"
```

### Workflow 3: Verify Identity

```bash
# 1. Generate identity keys
pcp identity generate

# 2. Issue ownership claim
pcp identity claim twitter --handle @user

# 3. Verify claim
pcp identity verify claim-id

# 4. Check trust score
pcp identity trust your-did
```

---

## Troubleshooting

:::warning Common Issues and Solutions
Most installation problems are caused by PATH configuration or missing dependencies. If you encounter errors, try these steps in order:
1. Verify Node.js and pnpm are correctly installed
2. Use `npx @idiomark/cli` as an alternative to global installation
3. Check that your API keys are set correctly with `pcp config get apiKey`
:::

### "Command not found: pcp"

```bash
# Install CLI globally
npm install -g @idiomark/cli

# Or use npx
npx @idiomark/cli --help
```

### "Invalid API key"

```bash
# Set your API key
pcp config set apiKey YOUR_API_KEY

# Verify
pcp config get apiKey
```

### "Personality not found"

```bash
# Check available personalities
pcp list

# Make sure you're using the correct ID
pcp view personality-id
```

---

## Getting Help

- 📖 [Documentation](./intro.md)
- 💬 [Discord Community](https://discord.gg/pcp-protocol)
- 🐛 [GitHub Issues](https://github.com/pcp-protocol/pcp/issues)
- 📧 [Email Support](mailto:support@pcp.protocol)

---

**Happy personality building! 🎉**
