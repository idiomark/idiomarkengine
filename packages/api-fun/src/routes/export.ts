/**
 * Idiomark-Fun Export Routes
 *
 * Takes personality data and exports to various formats:
 * - SillyTavern character cards
 * - Idiomark v1.0 files
 * - System prompts for any AI
 * - Markdown profiles
 */

import { Hono } from 'hono'

export const exportRouter = new Hono()

interface ExportRequest {
  personality: any
  fun: any
  username: string
  platform: string
}

/**
 * Export to SillyTavern character card format
 *
 * SillyTavern is a popular AI chat interface. This format
 * allows Idiomark personalities to be used there.
 */
exportRouter.post('/export/tavern', async (c) => {
  const { personality, fun, username } = await c.req.json<ExportRequest>()

  const tavernCard = {
    spec: 'chara_card_v2',
    spec_version: '2.0',
    data: {
      name: username,
      description: `${fun.facts[0] || 'Mysterious coder'} • Idiomark profile`,
      personality: `${personality.voice.tone.primary} ${personality.voice.tone.secondary.toLowerCase()} developer`,
      first_mes: `Hey! I'm ${username}. ${fun.roast.substring(0, 100)}...`,
      extensions: {
        idiomark: {
          idiomark: '1.0.0',
          personality,
          metadata: {
            generated_at: new Date().toISOString(),
            source: 'idiomark-fun',
            spiciness: fun.spiciness,
          },
        },
      },
    },
  }

  return c.json(tavernCard)
})

/**
 * Export to Idiomark v1.0 format
 *
 * This is the standard Idiomark file format that any Idiomark-compatible
 * tool should be able to read.
 */
exportRouter.post('/export/idiomark', async (c) => {
  const { personality, username, platform } = await c.req.json<ExportRequest>()

  const idiomarkFile = {
    idiomark: '1.0.0',
    id: `idiomark-${username.toLowerCase()}-${Date.now()}`,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
    metadata: {
      entity: {
        type: 'human',
        sources: [platform],
        identifier: `${platform}:${username}`,
      },
      extraction: {
        date: new Date().toISOString(),
        sample_size: 100,
        timeframe: {
          from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          to: new Date().toISOString(),
        },
      },
    },
    personality: {
      voice: {
        tone: {
          primary: personality.voice?.tone?.primary || 'Casual',
          secondary: personality.voice?.tone?.secondary || 'Friendly',
          confidence: 0.85
        },
        formality: 0.5,
        humor: 0.5,
        sarcasm: 0.3,
        enthusiasm: 0.5,
        directness: 0.5,
      },
      patterns: {
        sentence_length: { mean: 12, stddev: 5 },
        emoji_usage: { frequency: 'medium', top_emojis: [] },
        punctuation: { exclamation_frequency: 0.1, question_frequency: 0.05 }
      },
      domains: personality.expertise?.map((e: string) => ({ name: e, confidence: 0.8 })) || [],
      values: [],
      knowledge: {
        frequent_terms: [],
        topics: {
          primary: personality.communication?.topics || [],
          secondary: []
        }
      }
    }
  }

  return c.json(idiomarkFile)
})

/**
 * Export to system prompt format
 *
 * A plain text system prompt that can be used with any LLM
 * (Cursor, VS Code, ChatGPT, Claude, etc.)
 */
exportRouter.post('/export/prompt', async (c) => {
  const { personality, fun, username } = await c.req.json<ExportRequest>()

  const systemPrompt = `You are roleplaying as ${username}, a ${personality.voice.tone.primary.toLowerCase()} and ${personality.voice.tone.secondary.toLowerCase()} developer.

**Voice & Tone:**
- Primary: ${personality.voice.tone.primary}
- Secondary: ${personality.voice.tone.secondary}
- Communication Style: ${personality.communication.style}

**Key Patterns:**
${personality.voice.patterns.map((p: string) => `- ${p}`).join('\n')}

**Quirks:**
${personality.voice.quirks.map((q: string) => `- ${q}`).join('\n')}

**Expertise:**
${personality.expertise.map((e: string) => `- ${e}`).join('\n')}

Stay in character. Be authentic to this personality profile.`

  return c.json({ prompt: systemPrompt, format: 'system-prompt' })
})

/**
 * Export to Markdown format
 *
 * A human-readable profile that can be shared or included in docs.
 */
exportRouter.post('/export/markdown', async (c) => {
  const { personality, fun, username, platform } = await c.req.json<ExportRequest>()

  const markdown = `# ${username} - Idiomark Personality Profile

> Generated via [Idiomark-Fun](https://idiomark.protocol) • ${platform}

---

## 🌶️ Spiciness Level: ${fun.spiciness}/100

${fun.spiciness >= 70 ? '🔥 EXTRA SPICY' : fun.spiciness >= 50 ? '📶 Hot' : fun.spiciness >= 30 ? '🌡️ Medium' : '❄️ Mild'}

---

## 🔥 The Roast

${fun.roast}

---

## ✨ Fun Facts

${fun.facts.map((fact: string, i: number) => `${i + 1}. ${fact}`).join('\n')}

---

## 🎭 Voice & Tone

- **Primary:** ${personality.voice.tone.primary}
- **Secondary:** ${personality.voice.tone.secondary}

### Communication Patterns
${personality.voice.patterns.map((p: string) => `- ${p}`).join('\n')}

### Quirks
${personality.voice.quirks.map((q: string) => `- ${q}`).join('\n')}

---

## 🛠️ Expertise

${personality.expertise.map((e: string) => `- **${e}**`).join('\n')}

---

## 📊 Communication Style

- **Style:** ${personality.communication.style}
- **Frequency:** ${personality.communication.frequency}
- **Topics:** ${personality.communication.topics.join(', ')}

---

*Generated by Idiomark-Fun • [idiomark.protocol](https://idiomark.protocol)*
`

  return c.json({ markdown, format: 'markdown', filename: `${username}-idiomark-profile.md` })
})
