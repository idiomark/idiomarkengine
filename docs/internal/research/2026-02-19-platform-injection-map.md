# PCP Platform Injection Map

> Research Date: 2026-02-19
> Purpose: Document injection methods for all major AI platforms

---

## Executive Summary

| Platform | Injection Method | Automation | Priority | Status |
|----------|------------------|------------|----------|--------|
| **ChatGPT** | Custom Instructions | ✅ Auto-fill possible | P0 | ✅ Research complete |
| **Claude** | Custom Instructions | ✅ Auto-fill possible | P0 | ✅ Research complete |
| **Gemini** | System Instructions | ⚠️ Guide + copy | P0 | ✅ Research complete |
| **Copilot** | Custom Instructions | ⚠️ Guide + copy | P1 | ✅ Research complete |
| **Perplexity** | Spaces + Profile | ⚠️ Guide + copy | P1 | ✅ Research complete |
| **DeepSeek** | Custom Instructions | ⚠️ Guide + copy | P1 | ✅ Research complete |
| **Grok/xAI** | Custom Instructions | ⚠️ Guide + copy | P1 | ✅ Research complete |
| **Mistral** | Memory + Projects | ❌ Per-conversation | P2 | ✅ Research complete |
| **Kimi** | None | ❌ Per-prompt only | P2 | ✅ Research complete |
| **Character.AI** | Persona definition | ❌ Built-in feature | P3 | ⚠️ N/A (already persona-based) |
| **Midjourney** | `/prefer suffix` | ⚠️ Guide + copy | P2 | ✅ Research complete |
| **DALL-E** | Prompt prepend | ❌ Per-prompt only | P2 | ✅ Research complete |
| **ElevenLabs** | Voice settings | ⚠️ Profile-based | P3 | ✅ Research complete |

---

## Tier 1: Full Custom Instructions Support (P0-P1)

### ChatGPT (OpenAI)

**Injection Method:** Custom Instructions (two fields)

| Field | Limit | PCP Use |
|-------|-------|---------|
| "What would you like ChatGPT to know about you?" | ~1,500 chars | User context, domains, background |
| "How would you like ChatGPT to respond?" | ~1,500 chars | Voice, patterns, behavioral guidelines |

**Access Path:**
1. Go to `chatgpt.com`
2. Click profile icon (top right)
3. Settings → Personalization → Custom Instructions

**Direct URL:** None publicly documented (must navigate UI)

**Automation Potential:**
- ✅ Extension can detect ChatGPT tab
- ✅ Can auto-open settings page
- ⚠️ Auto-fill requires DOM manipulation (fragile)

**PCP Mapping:**
```
PCP Field → ChatGPT Field
─────────────────────────────────────────────────────
domains, knowledge.topics → "About you"
voice, patterns, values → "How to respond"
```

---

### Claude (Anthropic)

**Injection Method:** Custom Instructions (single field)

**Access Path:**
1. Go to `claude.ai`
2. Settings → Profile → Custom Instructions

**Direct URL:** `claude.ai/settings`

**Automation Potential:**
- ✅ Extension can detect Claude tab
- ✅ Can auto-open settings
- ⚠️ Auto-fill requires DOM manipulation

**PCP Mapping:**
```
Full PCP profile → Single Custom Instructions field
(~8,000 char limit)
```

---

### Google Gemini

**Injection Method:** System Instructions (in AI Studio) or Custom Instructions (mobile)

**Access Paths:**
- **AI Studio:** Left panel → "System Instructions"
- **Mobile App:** Settings → Custom Instructions

**Automation Potential:**
- ⚠️ AI Studio is developer-focused
- ⚠️ Mobile app settings harder to automate
- ✅ Best approach: Copy-to-clipboard helper

**PCP Mapping:**
```
Full PCP profile → System Instructions field
```

---

### Microsoft Copilot

**Injection Method:** Custom Instructions (M365) or `.github/copilot-instructions.md` (VS Code)

**Access Paths:**
- **M365 Copilot:** Settings → Personalization → Custom Instructions
- **VS Code:** `.github/copilot-instructions.md` file in workspace

**Automation Potential:**
- ⚠️ M365 requires account-level access
- ✅ VS Code can auto-create instruction file

**PCP Mapping:**
```
PCP Field → Copilot Field
─────────────────────────────────────────────────────
Full profile → Single Custom Instructions field
```

---

### Perplexity AI

**Injection Method:** Profile + Spaces

**Access Paths:**
- **Profile:** Click avatar → Profile
- **Spaces:** Create Space → Add custom instructions

**Automation Potential:**
- ✅ Profile settings accessible
- ⚠️ Spaces are per-collection

**PCP Mapping:**
```
PCP Field → Perplexity Field
─────────────────────────────────────────────────────
domains, knowledge → Profile (background)
voice, patterns, values → Space custom instructions
```

---

### DeepSeek

**Injection Method:** Custom Instructions (two fields, similar to ChatGPT)

**Fields:**
- "About You": Background, expertise, context
- "How AI Should Respond": Tone, format, style

**Automation Potential:**
- ⚠️ UI structure may differ
- ✅ Copy-to-clipboard helper works

---

### Grok (xAI)

**Injection Method:** Custom Instructions + Memory

**Built-in Styles:**
- Concise
- Formal
- Socratic
- Custom (user-defined)

**Access Path:** Homepage → Custom Instructions (moved to main UI May 2025)

**System Prompt Variables:**
- `{{custom_instructions}}`
- `{{custom_personality}}`
- `{{current_time}}`

**Automation Potential:**
- ✅ Custom instructions accessible
- ⚠️ Memory requires opt-in

---

## Tier 2: Limited/Workaround Support (P2)

### Mistral Le Chat

**Injection Method:** Memory + Projects (no explicit Custom Instructions)

**Limitations:**
- No dedicated Custom Instructions feature
- Memory feature remembers across conversations
- Projects can organize context

**Workaround:** Prepend PCP context to each conversation or use Memory

---

### Kimi (月之暗面)

**Injection Method:** NONE - per-prompt only

**Limitations:**
- No Custom Instructions feature
- No persistent profile settings
- Must include PCP context in every prompt

**Workaround:** Clipboard helper for prompt prepending

---

### Midjourney

**Injection Method:** `/prefer suffix` command

**Commands:**
```
/prefer suffix set <text>     # Set persistent suffix
/prefer suffix list           # View current suffix
/prefer option set            # Set custom options
```

**Limitation:** Suffix only (no prefix), limited to style parameters

**PCP Adaptation:** Limited - can only add style suffixes, not personality

---

### DALL-E 3

**Injection Method:** NONE - per-prompt only

**Workaround:** Prepend PCP visual style preferences to each prompt

**Example:**
```
[PCP Style: minimalist, muted colors, geometric shapes]
User's actual prompt here...
```

---

## Tier 3: Specialized Platforms (P3)

### Character.AI

**Injection Method:** Character Definition (create character FROM PCP profile)

**Character Definition Fields:**

| Field | Limit | PCP Mapping |
|-------|-------|-------------|
| `name` | 20 chars | `identity.name` or profile name |
| `personality` | 500 chars | `voice`, `values` combined |
| `description` | 3,200 chars (key) | Full PCP formatted description |
| `definition` | 32,000 chars | Complete PCP profile as JSON |
| `first_mes` | ~500 chars | Generated greeting based on `voice.tone` |
| `mes_example` | Multiple | Generated from `patterns` |

**Character Card V2 Spec:**
```json
{
  "spec": "chara_card_v2",
  "data": {
    "name": "From PCP identity.name",
    "personality": "From PCP voice + values",
    "scenario": "{{user}} is chatting with {{char}}",
    "first_mes": "Generated greeting based on tone",
    "mes_example": "<START>\n{{user}}: Hi!\n{{char}}: [Response matching patterns]",
    "extensions": {
      "pcp_profile": { /* Full PCP JSON */ }
    }
  }
}
```

**PCP → Character.AI Mapping:**

```
PCP Field                    → Character.AI Field
─────────────────────────────────────────────────────
identity.name                → name
voice.tone.primary           → personality (tone)
voice.formality              → personality (formality level)
voice.humor, sarcasm         → personality (style)
voice.enthusiasm             → personality (energy)
domains[]                    → personality (expertise)
values[]                     → personality (beliefs)
patterns.emoji_usage         → mes_example (emoji usage)
patterns.sentence_length     → mes_example (response length)
knowledge.frequent_terms     → mes_example (vocabulary)

Full PCP JSON                → extensions.pcp_profile (preserve original)
```

**Automation Potential:**
- ❌ No public API for character creation
- ✅ Can generate Character Card JSON for manual import
- ✅ Clipboard helper to copy formatted character definition
- ⚠️ User must paste into Character.AI web interface

**Workflow:**
1. User selects PCP profile in extension
2. Extension generates Character.AI formatted JSON
3. User copies to clipboard
4. User creates new character on Character.AI
5. User pastes into definition field

---

### ElevenLabs (Voice)

**Injection Method:** Voice Design + Voice Settings

**Parameters:**
- Age, gender, accent, tone, pitch
- Stability, clarity, similarity
- Style exaggeration

**PCP Adaptation:**
```
PCP voice.tone → Voice Design description
PCP patterns → Stability/clarity settings
```

**Workaround:** Create voice profile matching PCP personality

---

## Injection Method Summary

| Method | Platforms | Automation | Persistence |
|--------|-----------|------------|-------------|
| **Custom Instructions** | ChatGPT, Claude, Gemini, Copilot, DeepSeek, Grok | ✅ High | ✅ Permanent |
| **Profile/Spaces** | Perplexity | ⚠️ Medium | ✅ Permanent |
| **Memory** | Grok, Mistral | ⚠️ Low | ✅ Permanent |
| **Project Instructions** | VS Code Copilot, Perplexity Spaces | ⚠️ Medium | ⚠️ Per-project |
| **Prompt Prepend** | Kimi, DALL-E | ❌ Manual | ❌ Per-prompt |
| **Command Suffix** | Midjourney | ⚠️ Medium | ✅ Persistent |
| **Voice Settings** | ElevenLabs | ⚠️ Medium | ✅ Permanent |

---

## Recommended Extension Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  PCP EXTENSION                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. PLATFORM DETECTION                                       │
│     ├── Auto-detect current AI platform from URL            │
│     └── Map to injection method                              │
│                                                              │
│  2. INJECTION METHODS                                        │
│     ├── Tier 1: Auto-open settings + copy helper            │
│     ├── Tier 2: Copy helper + instructions overlay          │
│     └── Tier 3: Prompt prepend helper                       │
│                                                              │
│  3. USER FLOW                                                │
│     ├── Select profile in extension popup                    │
│     ├── Click "Inject" button                                │
│     ├── Extension opens correct settings page                │
│     ├── PCP prompt copied to clipboard                       │
│     ├── Visual guide shows where to paste                    │
│     └── Confirmation when complete                           │
│                                                              │
│  4. PLATFORM-SPECIFIC ADAPTATIONS                           │
│     ├── ChatGPT: Split PCP into two fields                  │
│     ├── Claude: Single field, full profile                  │
│     ├── Gemini: AI Studio vs Mobile detection               │
│     └── Perplexity: Profile vs Space options                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Next Steps

1. **Build platform detection** - URL pattern matching
2. **Create injection UI** - Per-platform guides
3. **Implement copy helpers** - Clipboard management
4. **Add auto-navigation** - Open correct settings pages
5. **Platform-specific prompt formatting** - Split/combine PCP fields

---

## Research Sources

- ChatGPT: OpenAI documentation, user guides
- Claude: Anthropic documentation, Claude Code settings
- Gemini: Google AI Studio, Firebase docs
- Copilot: Microsoft 365 docs, VS Code release notes
- Perplexity: Platform help docs
- DeepSeek: CSDN tutorials, PHP.cn guides
- Grok: xAI releases, CSDN analysis
- Mistral: Le Chat feature announcements
- Kimi: Moonshot AI releases
- Midjourney: Official documentation
- ElevenLabs: Platform docs
- Character.AI: Platform overview
