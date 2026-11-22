# Tutorial: Build Your First Personality-Powered App

**Date:** February 10, 2025
**Author:** PCP Protocol Team
**Read time:** 15 min
**Tags:** tutorial, developer, how-to, code**

---

## Introduction

In this tutorial, you'll build a simple app that:

1. Accepts a user's PCP file
2. Reads their personality profile
3. Generates a response in their voice
4. Adapts the response to different platforms (ChatGPT, Claude, etc.)

**Time required:** 30 minutes
**Prerequisites:** Node.js, basic JavaScript

---

## Step 1: Install the PCP SDK

```bash
npm install @idiomark/core
```

Or globally for CLI usage:

```bash
npm install -g @idiomark/cli
```

---

## Step 2: Create Your First PCP File

### Option A: Use the CLI

```bash
# Extract from Twitter (requires OAuth setup)
pcp extract --twitter -o my-personality.pcp.json

# Extract from GitHub (requires OAuth setup)
pcp extract --github -o my-personality.pcp.json

# Or create manually
pcp init -o my-personality.pcp.json
```

### Option B: Create Manually

Create `my-personality.pcp.json`:

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123",
  "created": "2025-02-10T00:00:00Z",
  "updated": "2025-02-10T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Demo User",
      "type": "human",
      "sources": ["manual"]
    }
  },
  "personality": {
    "voice": {
      "formality": 0.7,
      "warmth": 0.8,
      "humor": 0.5,
      "directness": 0.6
    },
    "patterns": {
      "sentence_length": "medium",
      "emoji_usage": "moderate",
      "punctuation": "standard"
    },
    "domains": ["software-development", "gaming"],
    "values": ["privacy", "open-source"],
    "communication_style": {
      "greeting_style": "friendly",
      "feedback_style": "constructive"
    }
  }
}
```

---

## Step 3: Read the PCP File in Code

Create `index.js`:

```javascript
import { IdiomarkReader } from '@idiomark/core'

async function main() {
  // Load the PCP file
  const reader = await IdiomarkReader.fromFile('./my-personality.pcp.json')

  // Get personality summary
  const summary = reader.getPersonalitySummary()
  console.log('Personality Summary:', summary)

  // Get specific traits
  const personality = reader.getPersonality()
  console.log('Voice:', personality.voice)
  console.log('Domains:', personality.domains)
}

main().catch(console.error)
```

Run it:

```bash
node index.js
```

Output:

```json
{
  "voice": {
    "formality": 0.7,
    "warmth": 0.8,
    "humor": 0.5,
    "directness": 0.6
  },
  "domains": ["software-development", "gaming"],
  "values": ["privacy", "open-source"]
}
```

---

## Step 4: Generate a Personality-Powered Response

Now let's generate a response using the personality:

```javascript
import { IdiomarkReader } from '@idiomark/core'

async function generateResponse(pcpPath, userQuery) {
  // Load the PCP file
  const reader = await IdiomarkReader.fromFile(pcpPath, {
    provider: 'anthropic', // or 'openai'
    apiKey: process.env.ANTHROPIC_API_KEY
  })

  // Generate a response in the user's voice
  const result = await reader.respond(userQuery)

  return result.content
}

async function main() {
  const response = await generateResponse(
    './my-personality.pcp.json',
    'What do you think about TypeScript?'
  )

  console.log('Response:', response)
}

main().catch(console.error)
```

The response will reflect the personality:
- **formality: 0.7** — somewhat formal language
- **warmth: 0.8** — friendly and warm tone
- **domains: ["software-development"]** — technical, informed about dev topics

---

## Step 5: Build a Platform-Specific Prompt Generator

Different AI platforms respond better to different prompt formats. Let's create generators for ChatGPT and Claude:

```javascript
import { IdiomarkReader } from '@idiomark/core'

function buildChatGPTPrompt(personality) {
  const { voice, domains, values } = personality

  return `You are an AI assistant with the following personality traits:

Voice Characteristics:
- Formality: ${(voice.formality * 100).toFixed(0)}%
- Warmth: ${(voice.warmth * 100).toFixed(0)}%
- Humor: ${(voice.humor * 100).toFixed(0)}%
- Directness: ${(voice.directness * 100).toFixed(0)}%

Domains of expertise: ${domains.join(', ')}
Values: ${values.join(', ')}

Adopt this personality in your responses. Be consistent with these traits.`
}

function buildClaudePrompt(personality) {
  const { voice, patterns, communication_style } = personality

  return `You are Claude, configured with a specific personality profile.

<personality>
  <voice>
    <formality>${voice.formality}</formality>
    <warmth>${voice.warmth}</warmth>
    <humor>${voice.humor}</humor>
    <directness>${voice.directness}</directness>
  </voice>

  <patterns>
    <sentence_length>${patterns.sentence_length}</sentence_length>
    <emoji_usage>${patterns.emoji_usage}</emoji_usage>
  </patterns>

  <communication_style>
    <greeting_style>${communication_style.greeting_style}</greeting_style>
    <feedback_style>${communication_style.feedback_style}</feedback_style>
  </communication_style>
</personality>

Maintain this personality throughout the conversation.`
}

async function main() {
  const reader = await IdiomarkReader.fromFile('./my-personality.pcp.json')
  const personality = reader.getPersonality()

  console.log('=== ChatGPT Prompt ===')
  console.log(buildChatGPTPrompt(personality))

  console.log('\n=== Claude Prompt ===')
  console.log(buildClaudePrompt(personality))
}

main().catch(console.error)
```

---

## Step 6: Build a Complete App

Let's build a simple Express app that accepts a PCP file and generates personality-powered responses:

```javascript
import express from 'express'
import multer from 'multer'
import { IdiomarkReader } from '@idiomark/core'

const app = express()
const upload = multer({ dest: 'uploads/' })

app.post('/api/respond', upload.single('pcp'), async (req, res) => {
  try {
    const { query } = req.body
    const pcpPath = req.file.path

    // Load PCP file with AI provider
    const reader = await IdiomarkReader.fromFile(pcpPath, {
      provider: process.env.AI_PROVIDER || 'anthropic',
      apiKey: process.env.AI_API_KEY
    })

    // Generate response
    const result = await reader.respond(query)

    res.json({
      response: result.content,
      personality_summary: reader.getPersonalitySummary()
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/prompt/:platform', upload.single('pcp'), async (req, res) => {
  try {
    const { platform } = req.params
    const reader = await IdiomarkReader.fromFile(req.file.path)
    const personality = reader.getPersonality()

    let prompt
    switch (platform) {
      case 'chatgpt':
        prompt = buildChatGPTPrompt(personality)
        break
      case 'claude':
        prompt = buildClaudePrompt(personality)
        break
      default:
        return res.status(400).json({ error: 'Unknown platform' })
    }

    res.json({ prompt })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.listen(3000, () => {
  console.log('PCP API server running on port 3000')
})
```

---

## Step 7: Test Your App

```bash
# Install dependencies
npm install express multer @idiomark/core

# Set your AI API key
export ANTHROPIC_API_KEY=your_key_here
# or
export OPENAI_API_KEY=your_key_here

# Run the server
node server.js
```

Test the API:

```bash
# Generate a response
curl -X POST http://localhost:3000/api/respond \
  -F "pcp=@my-personality.pcp.json" \
  -F "query=What's the best way to learn React?"

# Get a platform-specific prompt
curl -X POST http://localhost:3000/api/prompt/claude \
  -F "pcp=@my-personality.pcp.json"
```

---

## Step 8: Add Real-Time Sync (Optional)

For a production app, you'll want real-time sync when the PCP file updates:

```javascript
import { PCPSyncClient } from '@pcp/sync'

const syncClient = new PCPSyncClient({
  apiKey: process.env.PCP_API_KEY,
  userId: 'user_123'
})

// Listen for PCP file updates
syncClient.on('update', (pcpFile) => {
  console.log('PCP file updated!')
  // Reload personality in your app
  reloadPersonality(pcpFile)
})

// Start syncing
syncClient.start()
```

---

## Step 9: Deploy to Production

### Vercel (for serverless)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Docker (for containers)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
CMD ["node", "server.js"]
```

```bash
docker build -t pcp-app .
docker run -p 3000:3000 -e AI_API_KEY=your_key pcp-app
```

---

## Next Steps

### Learn More

- **Full API Reference:** [docs/api.md](../api.md)
- **Advanced Examples:** [examples/](../examples/)
- **Contributing:** [CONTRIBUTING.md](../../CONTRIBUTING.md)

### Build With PCP

- **Browser Extension:** Auto-inject personality into ChatGPT, Claude
- **Mobile App:** On-device personality with sync
- **Game Integration:** Personality-powered NPC dialogue
- **Brand Voice Tool:** Extract company personality from support tickets

### Join the Community

- **GitHub:** [github.com/your-org/pcp-protocol](https://github.com/your-org/pcp-protocol)
- **Discussions:** [github.com/your-org/pcp-protocol/discussions](https://github.com/your-org/pcp-protocol/discussions)
- **Twitter:** [@pcpprotocol](https://twitter.com/pcpprotocol)

---

**Happy building!**

*Found this tutorial helpful? Star us on [GitHub](https://github.com/your-org/pcp-protocol) and share your projects!*
