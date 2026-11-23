# PCP MCP Server - IMPLEMENTED ✅

**Status:** BUILT (2026-02-12, Day 7)
**Package:** `@idiomark/mcp` (Single package, configurable modes)
**License:** MIT (100% open source)

---

## Vision (What We Built)

**Context7 for personality** - Single MCP server with configurable modes.

| | Context7 Analogy | PCP Context Mode | PCP Engine Mode |
|--|------------------|------------------|----------------|
| **Purpose** | Code documentation | Personality "docs" | Behavior engine |
| **Type** | Read-only | Read-only | Generative |
| **Input** | API query | Personality query | Message + context |
| **Output** | Documentation | PCP data | Personality response |
| **Prevents** | API hallucinations | Inconsistent persona | Drift from core values |
| **Use Case** | Coding automation | Context injection | AI automation |
| **Tier** | Open | **FREE** (MIT) | **FREE** (MIT) |

**KEY CHANGE FROM ORIGINAL DESIGN:**
- Original: Two separate packages (`@idiomark/mcp-context`, `@idiomark/mcp-engine`)
- Built: Single package (`@idiomark/mcp`) with auto-detected modes
- Reason: Avoid code duplication, user confusion, split upgrades

## 🔗 Implementation Links

**Original Design:** This document (proposed two-package architecture)
**Built:** Single package with modes
- [packages/mcp/](../../packages/mcp/) - Actual implementation
- [2026-02-12-pcp-mcp-week-1-summary.md](./2026-02-12-pcp-mcp-week-1-summary.md) - What was built in 7 days

## Architecture

```
                    ┌─────────────────┐
                    │    PCP File      │
                    │  (personality)   │
                    └────────┬─────────┘
                             │
              ┌──────────────┴──────────────┐
              ▼                             ▼
┌─────────────────────────┐    ┌─────────────────────────┐
│   PCP Context MCP      │    │   PCP Engine MCP        │
│   (Free, MIT)         │    │   (Premium, OpenCore)   │
│                       │    │                         │
│ • Resources           │    │ • generate_response     │
│ • Query Tools         │    │ • apply_voice          │
│ • System Prompts      │    │ • automation_rules      │
│ • Value Checking      │    │ • analytics            │
└─────────────────────────┘    └─────────────────────────┘
              │                             │
              ▼                             ▼
     ┌────────────────────────────────────────────────┐
     │            AI Systems / Agents                │
     │  (Claude Code, IDE plugins, automation)      │
     └────────────────────────────────────────────────┘
```

## PCP Context MCP (Free)

### Concept
Like Context7 serves code documentation, this serves personality "documentation" - raw PCP data as MCP resources and query tools.

### Tools

```typescript
{
  // Query tools
  name: "query_domain",
  description: "Query domain expertise from personality",
  input: { domain: string }

  name: "check_value_conflict",
  description: "Check if text conflicts with personality values",
  input: { text: string }

  name: "get_voice_parameters",
  description: "Get voice parameters (tone, formality, etc.)",
  input: {}

  name: "get_system_prompt",
  description: "Get system prompt for this personality",
  input: { mode: "strict" | "balanced" | "subtle" }
}
```

### Resources

```
pcp:///personality      - Full PCP file (JSON)
pcp:///voice           - Voice profile
pcp:///values          - Core values array
pcp:///domains         - Domain expertise
pcp:///knowledge       - Knowledge graph
pcp:///system_prompt   - System prompt template
```

### Use Cases

1. **Context Injection** - Add personality context to AI prompts
2. **Value Checking** - Validate content against personality values
3. **Query Reference** - Look up personality traits/params
4. **Template Building** - Get system prompts for custom use

### Claude Desktop Config

```json
{
  "mcpServers": {
    "my-personality": {
      "command": "npx",
      "args": ["-y", "@idiomark/mcp-context", "--file", "./me.pcp"]
    }
  }
}
```

## PCP Engine MCP (Premium)

### Concept
Generative behavior engine that actually DOES things with the personality - generates responses, transforms text, suggests actions, runs automations.

### Tools

```typescript
{
  // Generative tools
  name: "generate_response",
  description: "Generate AI response with personality applied",
  input: {
    message: string,
    context?: ConversationMessage[],
    mode: "strict" | "balanced" | "subtle"
  }

  name: "apply_voice",
  description: "Transform text to match personality voice",
  input: {
    text: string,
    strength: number  // 0-1, how strongly to apply
  }

  name: "suggest_actions",
  description: "Suggest actions based on personality values",
  input: {
    situation: string,
    options?: string[]
  }

  name: "evaluate_alignment",
  description: "Evaluate how well text aligns with personality",
  input: {
    text: string,
    aspect: "voice" | "values" | "overall"
  }

  // Automation tools
  name: "create_automation_rule",
  description: "Create conditional response behavior",
  input: {
    trigger: string | RegExp,
    response_template: string,
    mode: "strict" | "balanced" | "subtle"
  }

  name: "list_automations",
  description: "List active automation rules",
  input: {}

  name: "run_automation",
  description: "Execute automation with input",
  input: {
    rule_id: string,
    input: Record<string, unknown>
  }
}
```

### Resources

Everything from Context MCP, plus:

```
pcp:///automations        - Active automation rules
pcp:///analytics/usage    - Usage statistics
pcp:///analytics/trending - Trending patterns
pcp:///templates        - Custom response templates
```

### Features

1. **Response Generation** - Full LLM-powered response generation
2. **Voice Transformation** - Rewrite text to match personality
3. **Value-Based Actions** - Suggest actions based on values
4. **Automation Engine** - Conditional response rules
5. **Multi-Personality** - Blend/switch between personalities
6. **Analytics** - Track usage, patterns, effectiveness

### Use Cases

1. **AI Agents** - Personality-driven agent responses
2. **Content Generation** - Generate on-brand content
3. **Customer Service** - Consistent brand responses
4. **Social Media** - Personality-matched posts
5. **Automated Workflows** - Personality-aware automations

### Claude Desktop Config

```json
{
  "mcpServers": {
    "my-personality-engine": {
      "command": "npx",
      "args": ["-y", "@idiomark/mcp-engine", "--file", "./me.pcp", "--api-key", "$ANTHROPIC_API_KEY"]
    }
  }
}
```

## OpenCore Strategy

### Free Tier (Context MCP)

```json
// package.json
{
  "name": "@idiomark/mcp-context",
  "license": "MIT",
  "version": "1.0.0",
  "keywords": ["mcp", "pcp", "personality", "context"],
  "repository": {
    "type": "git",
    "url": "https://github.com/pcp-protocol/mcp-context"
  }
}
```

**What's Included:**
- ✓ All MCP resources
- ✓ Query tools (domain, values, voice)
- ✓ System prompt generation
- ✓ Value conflict checking
- ✓ Full documentation
- ✓ Community support

**What's NOT:**
- ✗ LLM API calls (generation)
- ✗ Voice transformation
- ✗ Automation engine
- ✗ Analytics
- ✗ Multi-personality

### Premium Tier (Engine MCP)

```json
// package.json
{
  "name": "@idiomark/mcp-engine",
  "license": "SEE LICENSE IN LICENSE.md",  // Commercial dual-license
  "version": "1.0.0"
}
```

**License Options:**

1. **Commercial License** - For closed-source products
   - Per-seat or revenue-based pricing
   - Priority support
   - SLA guarantees
   - Custom integrations

2. **OpenCore License** - For open-source projects
   - Free for qualifying OSS projects
   - Requires attribution
   - Community support only
   - Must share improvements

3. **Self-Hosted License** - One-time purchase
   - Run anywhere, no limits
   - Self-managed
   - Community support

**Premium Features:**
- ✓ All Context MCP features
- ✓ LLM integration (Anthropic, OpenAI, etc.)
- ✓ Response generation
- ✓ Voice transformation
- ✓ Automation engine
- ✓ Analytics dashboard
- ✓ Multi-personality blending
- ✓ Priority support
- ✓ Early access to features

## Package Structure (BUILT 2026-02-12)

```
packages/mcp/
├── src/
│   ├── server.ts              # Main MCPServer class (stdio + HTTP)
│   ├── modes/
│   │   ├── context.ts        # Context mode (read-only)
│   │   └── engine.ts         # Engine mode (generative, LLM calls)
│   ├── types.ts              # TypeScript types
│   ├── cli.ts                # CLI entry point
│   └── index.ts              # Main exports
├── examples/
│   ├── claude-desktop-simple.json
│   └── claude-desktop.json
├── package.json            # MIT license
├── tsconfig.json
├── tsup.config.ts
└── README.md
```

**KEY CHANGES FROM ORIGINAL DESIGN:**
- Single package, not two (avoids duplication)
- `modes/` directory (not separate packages)
- Shared server class with mode detection
- All tools in one place (not split across packages)

## Implementation Roadmap

### Phase 1: Context MCP (Free) - 2 weeks
- [ ] Core MCP server implementation
- [ ] Resource providers (personality, voice, values, domains)
- [ ] Query tools (domain, values, voice, prompt)
- [ ] CLI (`pcp mcp-context start --file me.pcp`)
- [ ] Documentation and examples
- [ ] Publish to npm as MIT

### Phase 2: Engine MCP (MVP) - 4 weeks
- [ ] LLM integration (Anthropic, OpenAI)
- [ ] Response generation
- [ ] Voice transformation
- [ ] Basic automation rules
- [ ] License infrastructure
- [ ] Beta testing

### Phase 3: Engine MCP (Full) - 4 weeks
- [ ] Advanced automation engine
- [ ] Analytics and telemetry
- [ ] Multi-personality support
- [ ] Dashboard
- [ ] Commercial launch

## Success Metrics

**Context MCP (Free)**
- npm downloads per week
- GitHub stars
- Community contributions
- Adoption in Claude Desktop configs

**Engine MCP (Premium)**
- Trial signups
- Conversion rate (trial → paid)
- Revenue per customer
- Enterprise deals

## Next Steps

1. **Validate demand** - GitHub issue/discussion gauging interest
2. **Build Context MCP** - Start with free tier to build user base
3. **Gather feedback** - What features do users want?
4. **Build Engine MCP** - Premium features based on demand
5. **Launch** - Dual release with clear upgrade path

Sources:
- [Context7 - GitHub](https://github.com/upstash/context7)
- [Meku.dev - Best MCP Servers 2026](https://meku.dev/blog/best-mcp-servers)
- [Intuition Labs - MCP Updates 2026](https://intuitionlabs.ai/articles/mcp-servers-claude-code-internet-search)
- [Medium - MCP Deep Dive](https://medium.com/wix-engineering/mcp-explained-deep-dive-and-comparison-of-popular-code-search-mcps-context7-github-official-mcp-43f547f12501)
