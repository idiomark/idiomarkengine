# PCP MCP Server - Architecture Decisions (LOCKED IN)

**Date:** 2026-02-12
**Status:** Day 2 of 2-week sprint | DECISIONS FINAL
**Purpose:** Lock architecture choices before building

---

## Executive Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| **Open Source** | 100% MIT (Zuck-style) | Max adoption, network effects, AI replicates code anyway |
| **Monetization** | Infrastructure (Vercel-style) | Cloud, marketplace, enterprise SLA - things AI can't replicate |
| **MCP Server** | Single package, modes | One codebase, clear upgrade path |
| **Local LLMs** | Ollama, LM Studio first | Privacy-first, no API cost |
| **Security** | Encrypted-at-rest, local default | User controls personality data |
| **Timeline** | Ship Day 7 | Two-week sprint, no delays |

---

## Decision 1: Open Source Strategy

### Choice
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│              100% OPEN SOURCE (MIT LICENSE)                           │
│                                                                   │
│  All code is open. Monetize infrastructure, not IP.                 │
└─────────────────────────────────────────────────────────────────┘
```

### What's Open
- ✓ `@idiomark/mcp` - Full MCP server (Context + Engine modes)
- ✓ All adapters (43+ platforms)
- ✓ All extraction, validation, inference code
- ✓ Documentation, examples, tutorials
- ✓ CI/CD pipelines
- ✓ Roadmap public (GitHub issues/milestones)

### What's NOT Open (Nothing)
- ✗ No "premium" features behind closed source
- ✗ No dual-licensing (MongoDB model)
- ✗ No "enterprise only" code

### Rationale (Why Zuck, Not Jobs)

| Consideration | Open Source (Zuck) | Closed (Jobs) | Hybrid (Musk) |
|---------------|-------------------|------------|----------------|
| **AI replicates code** | Accept, lean into it | Try to fight it | Open protocol, closed execution |
| **Network effects** | Maximum adoption | Niche premium product | Split adoption |
| **Time to standard** | Fastest (6-12 mo) | Never becomes standard | Medium |
| **Monetization** | Infrastructure only | Product premium | Infrastructure + premium |
| **Risk** | Fork risk | Copycat risk (but slower) | Medium |
| **Winner** | ✓ | ✗ | ~ |

**Data from competitive analysis:**
- Clueo, Peripheral: Both open-source personality MCP servers
- Category is OPEN - first-mover wins network effects
- Context7: Open-source became category leader for code context
- React, PyTorch, Llama: All open-source, all category leaders

### The "AI Can Write Code" Reality

```
┌─────────────────────────────────────────────────────────────────┐
│              2026 REALITY CHECK                                    │
└─────────────────────────────────────────────────────────────────┘

If we close-source @idiomark/mcp:
• Cursor: "Replicate PCP's inference engine" → 80% similar in 35 days
• Competitor: Adds LLM support we "protected" → Feature parity in 60 days
• Community: "Why pay when X works and is free?" → Fork kills moat

Timeline to irrelevance: 3-6 months
```

---

## Decision 2: Monetization Strategy

### Choice
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│         MONETIZE INFRASTRUCTURE (VERCEL-STYLE)                      │
│                                                                   │
│  Code is free. Convenience, reliability, ecosystem cost $.         │
└─────────────────────────────────────────────────────────────────┘
```

### Monetization Channels

| Channel | What We Sell | Price | Timeline |
|----------|---------------|-------|----------|
| **PCP Cloud** | Hosted extraction, storage, inference | $29/mo or $290/year | Launch Day 30 |
| **Marketplace** | Personality trading fees | 3-5% per transaction | Launch Day 60 |
| **Enterprise** | SLA, dedicated support, on-prem | $500+/mo | Launch Day 90 |
| **Analytics** | Usage insights, personality dashboards | $49/mo add-on | Launch Day 45 |

### What People Pay For (NOT Code)

```
┌─────────────────────────────────────────────────────────────────┐
│              VALUE PROPOSITION (AI CAN'T REPLICATE)          │
└─────────────────────────────────────────────────────────────────┘

✓ "I don't want to manage servers"           → PCP Cloud
✓ "I need help when it breaks"              → Support/SLA
✗ "I need features others don't have"         → Enterprise (RBAC, SSO, audit logs)
✗ "I need to sell/buy personalities"           → Marketplace
✗ "I need this to work FAST"                  → Priority API
✗ "I need analytics/data"                     → Dashboard

✗ "I want the code"                            → FREE (MIT)
```

### Revenue Model (Conservative)

```
┌─────────────────────────────────────────────────────────────────┐
│              YEAR 1-3 PROJECTIONS (Conservative)              │
└─────────────────────────────────────────────────────────────────┘

Year 1 (5K users)
├── 100 Pro × $29/mo = $2,900/mo
├── 20 Teams × $99/mo = $1,980/mo
├── 5 Enterprise × $500/mo = $2,500/mo
├── Marketplace (50 trades/mo) = Variable
└──────────────────────────────────
MRR: $7,380/mo → $88K/year

Year 2 (25K users)
├── 500 Pro × $29/mo = $14,500/mo
├── 100 Teams × $99/mo = $9,900/mo
├── 20 Enterprise × $500/mo = $10,000/mo
├── Marketplace (200 trades/mo) = Growing
└──────────────────────────────────
MRR: $34K/mo → $410K/year

Year 3 (100K users)
├── 2,000 Pro × $29/mo = $58,000/mo
├── 500 Teams × $99/mo = $49,500/mo
├── 50 Enterprise × $500/mo = $25,000/mo
├── Marketplace (1K trades/mo) = Substantial
└──────────────────────────────────
MRR: $130K/mo → $1.5M/year
```

### Comparison: Models That Work

| Company | Open Strategy | Monetization | Sold For |
|---------|---------------|---------------|-----------|
| **Red Hat** | 100% open | Support contracts, enterprise SLA | $34B (IBM) |
| **Vercel** | Frameworks open | Hosting (Vercel), edge network | ~$100M ARR |
| **MongoDB** | Community edition | Atlas (hosted), enterprise features | $1.8B ARR |
| **Supabase** | Core platform | Hosted Supabase | $277M → Billions |
| **WordPress** | 100% open core | Marketplace, Akismet, hosting | ~$600M/year |

**Pattern:** Open source for adoption → Monetize what AI can't replicate (infrastructure).

---

## Decision 3: MCP Server Structure

### Choice
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│      SINGLE PACKAGE (@idiomark/mcp) WITH CONFIGURABLE MODES                 │
│                                                                   │
│  Not "Context" vs "Engine" packages. ONE package, behavior changes.      │
└─────────────────────────────────────────────────────────────────┘
```

### Package Structure

```
@idiomark/mcp/
├── src/
│   ├── server.ts              # Main MCPServer class (mode-aware)
│   ├── modes/
│   │   ├── context.ts        # Context mode (read-only resources/queries)
│   │   ├── engine.ts         # Engine mode (generative LLM calls)
│   │   └── index.ts          # Mode factory
│   ├── tools/
│   │   ├── context-tools.ts  # Tools for context mode
│   │   ├── engine-tools.ts   # Tools for engine mode
│   │   └── index.ts
│   ├── resources/
│   │   ├── personality.ts    # All resources
│   │   └── index.ts
│   ├── llm/
│   │   ├── local.ts          # Local LLM integration (Ollama)
│   │   ├── providers.ts       # Provider abstractions
│   │   └── index.ts
│   ├── security/
│   │   ├── encryption.ts     # PCP file decryption
│   │   └── index.ts
│   └── index.ts
├── package.json (MIT license)
├── README.md
└── examples/
    ├── claude-desktop.json # Example Claude Desktop config
    ├── basic-usage.ts
    └── advanced-usage.ts
```

### Mode Detection (Automatic)

```typescript
import { PCPMCPServer } from '@idiomark/mcp'

// CONTEXT MODE (Automatic)
// No API key = read-only
const contextServer = new PCPMCPServer({
  pcpFile: './me.pcp',
  // No llm.config → Context mode
})
// Exposes: pcp:///personality, query_domain, get_voice, etc.

// ENGINE MODE (Local LLM)
const localServer = new PCPMCPServer({
  pcpFile: './me.pcp',
  llm: {
    type: 'ollama',
    model: 'llama3.2'
  }
})
// Exposes: generate_response, apply_voice, suggest_actions, etc.

// ENGINE MODE (User's API Key)
const apiServer = new PCPMCPServer({
  pcpFile: './me.pcp',
  llm: {
    type: 'anthropic',
    apiKey: process.env.ANTHROPIC_API_KEY
  }
})
// Exposes: Same as local, but uses cloud LLM
```

### Tools by Mode

| Tool | Context Mode | Engine Mode | Rationale |
|-------|-------------|------------|-----------|
| `query_domain` | ✓ | ✓ | Both need domain data |
| `get_voice` | ✓ | ✓ | Both need voice profile |
| `get_system_prompt` | ✓ | ✓ | Both generate prompts |
| `generate_response` | ✗ | ✓ | Requires LLM |
| `apply_voice` | ✗ | ✓ | Requires LLM |
| `suggest_actions` | ✗ | ✓ | Requires LLM |
| `check_value_conflict` | ✓ | ✓ | Can do without LLM (basic matching) |

### Rationale (Single Package)

```
┌─────────────────────────────────────────────────────────────────┐
│              TWO PACKAGES (ALTERNATIVE CONSIDERED)              │
└─────────────────────────────────────────────────────────────────┘

@idiomark/mcp-context (Free, MIT)
└── Read-only resources
└── Query tools
└── ~200 LOC

@idiomark/mcp-engine (Premium, Commercial)
└── LLM integration
└── Generative tools
└── ~2000 LOC

REJECTED BECAUSE:
• Code duplication (MCP protocol, types, loader)
• "Which one do I use?" confusion
• Update both when schema changes
• No clear upgrade path (context → engine = reinstall)
• Testing overhead (two test suites)
```

---

## Decision 4: Local LLM Support

### Choice
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│           LOCAL LLMS FIRST (OLLAMA, LM STUDIO)                     │
│                                                                   │
│  Default to privacy. User's data stays on their machine.          │
└─────────────────────────────────────────────────────────────────┘
```

### Supported Local LLMs

| LLM | Priority | Support Date | Rationale |
|-----|----------|---------------|-----------|
| **Ollama** | P0 | Day 7 | Most popular local LLM, CLI-first |
| **LM Studio** | P1 | Day 14 | Great UI, popular with non-developers |
| **LocalAI** | P2 | Day 30 | Growing adoption |
| **Jan** | P3 | Day 45 | API-first, Python-heavy |

### Local-First Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│              LOCAL LLM DEFAULT FLOW                              │
└─────────────────────────────────────────────────────────────────┘

1. User runs: npx @idiomark/mcp --file ./me.pcp
2. @idiomark/mcp detects:
   • No llm.config → Context mode (read-only)
   • llm.config = { type: 'ollama' } → Check if Ollama running
3. If Ollama detected:
   • Test connection: ollama list
   • Get model: ollama llama3.2
   ✓ Engine mode enabled (local)
4. If Ollama not detected:
   • Warning: "Ollama not found. Context mode enabled."
   • Context mode only (read-only)
```

### Why Local First

| Concern | Local LLM | Cloud LLM | Decision |
|---------|-----------|-----------|----------|
| **Privacy** | ✓ Data stays local | ✗ Sent to third party | ✓ Local wins |
| **Cost** | ✓ Free (hardware cost) | ✗ Per-token | ✓ Local wins |
| **Reliability** | ~ No internet needed | ~ API rate limits | ✓ Local wins |
| **Quality** | ~ Smaller models | ✓ GPT-4/Claude-4 | Trade-off |
| **Speed** | ✓ No network latency | ~ API latency | ✓ Local wins |

### User's API Key Support

```
┌─────────────────────────────────────────────────────────────────┐
│              BRING YOUR OWN API KEY (OPTIONAL)                   │
└─────────────────────────────────────────────────────────────────┘

User wants GPT-4/Claude-4 quality?
→ Provide their own API key
→ We warn: "Your personality data will be sent to Anthropic/OpenAI"
→ User accepts with --accept-data-upload flag

Rationale:
• Some users prioritize quality over privacy
• Better than us hosting PCP Cloud (user controls key)
• Clear consent (not hidden in fine print)
```

---

## Decision 5: Security Model

### Choice
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│        ENCRYPTED AT REST, LOCAL KEY DEFAULT (USER CONTROLS)         │
│                                                                   │
│  PCP files can be encrypted. Keys stay local. Data never leaves.       │
└─────────────────────────────────────────────────────────────────┘
```

### Encryption Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│              ENCRYPTION FLOW (MATCHES PCP SPEC)                  │
└─────────────────────────────────────────────────────────────────┘

1. PCP File Generation (Extraction)
   ├─ Uncrypted (default, local dev)
   └─ Encrypted (--encrypt flag, user provides key)

2. PCP File Storage
   ├─ Local filesystem (default)
   ├─ PCP Cloud (optional, paid)
   └─ User's S3/GCS (via adapter)

3. MCP Server Loading
   ├─ Uncrypted .pcp file → Load directly
   └─ Encrypted .pcp.enc file → Prompt for key

4. Key Storage
   ├─ Memory-only (default, cleared on exit)
   ├─ Key file (--key-file flag)
   └─ System keyring (macOS/Linux, optional)

5. LLM Calls (Engine mode)
   ├─ Local LLM → Decrypted personality → Local inference
   │                     ✓ Data never leaves machine
   └─ User's API key → Decrypted personality → Cloud LLM
                          ⚠️ User must accept --upload-consent
```

### Security by Mode

| Mode | Data Flow | Privacy | Consent Required |
|------|-----------|---------|-----------------|
| **Context (read-only)** | PCP file → MCP resources | ✓ Maximum | No |
| **Engine (local LLM)** | PCP file → Decrypt → Local inference | ✓ Maximum | No |
| **Engine (user's API key)** | PCP file → Decrypt → Upload to LLM | ⚠️ Reduced | ✓ Explicit |

### Why This Security Model

```
┌─────────────────────────────────────────────────────────────────┐
│              ALTERNATIVES CONSIDERED                              │
└─────────────────────────────────────────────────────────────────┘

REJECTED: Server-managed keys (PCP Cloud only)
• User doesn't control personality after upload
• Requires internet connection
• Goes against "local-first" philosophy
• PCP Cloud becomes honey pot (hack us = get all personalities)

REJECTED: No encryption support
• PCP files contain sensitive data (voice, values, knowledge)
• Extraction from social platforms is PII
• GitHub: private repos, commit patterns
• Twitter: DMs, private mentions
• Reddit: deleted posts, private subs

CHOSEN: Encrypted at rest, local key control
• User always controls personality data
• Works offline (air-gapped systems)
• No honey pot risk (no central key server)
• Matches PCP encryption spec from docs/plans/2025-02-12-encryption-auth-architecture-design.md
```

### Claude Desktop Config Security

```json
{
  "mcpServers": {
    "my-personality": {
      "command": "npx",
      "args": [
        "-y",
        "@idiomark/mcp",
        "--file",
        "~/.pcp/me.pcp.enc",
        "--key-prompt",  // Prompts for key on startup
        "--mode",
        "engine",
        "--llm-type",
        "ollama"
      ]
    }
  }
}
```

---

## Decision 6: Timeline & Shipping

### Choice
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                   │
│                   SHIP BY DAY 7 (NO SLIP)                       │
└─────────────────────────────────────────────────────────────────┘
```

### Day 3-4: Architecture (TODAY)
- [x] Lock open source strategy (100% MIT)
- [x] Lock monetization model (Vercel-style infrastructure)
- [x] Lock MCP server structure (single package, modes)
- [x] Lock local LLM support (Ollama first)
- [x] Lock security model (encrypted-at-rest, local keys)

### Day 5-7: Build (BLOCKING)
- [ ] Initialize `@idiomark/mcp` package structure
- [ ] Implement MCP protocol layer
- [ ] Build Context mode (read-only resources + query tools)
- [ ] Build Engine mode scaffold (local LLM integration)
- [ ] Create Claude Desktop config example
- [ ] Write README with quick start
- [ ] Add tests (Context mode, basic Engine mode)
- [ ] Publish to npm (unlisted, no announcement yet)

### Day 8-10: Launch (NEXT WEEK)
- [ ] Publish GitHub repo (public)
- [ ] Submit to Official MCP Registry
- [ ] HackerNews: "Show HN: PCP MCP - Context7 for personality"
- [ ] Reddit: r/LocalLLa, r/MachineLearning
- [ ] X / Twitter thread

### Day 11-14: Iterate
- [ ] Monitor GitHub issues
- [ ] Add requested LLM support
- [ ] Fix bugs
- [ ] Document lessons learned

---

## Decision Checklist

| Decision | Status | Owner |
|----------|--------|-------|
| Open source % | ✓ LOCKED | @jrnew |
| Monetization strategy | ✓ LOCKED | @jrnew |
| MCP server structure | ✓ LOCKED | @jrnew |
| Local LLM support | ✓ LOCKED | @jrnew |
| Security model | ✓ LOCKED | @jrnew |
| Timeline | ✓ LOCKED | @jrnew |

---

## Appendix: References

### External Research
- [Context7 - GitHub](https://github.com/upstash/context7) - Category leader for code context
- [MCP Market - Clueo](https://mcpmarket.com/server/clueo) - Personality MCP competitor
- [FastMCP Blog - Context7 Alternatives](https://fastmcp.me/blog/top-context7-mcp-alternatives) - Context category analysis

### Internal Documents
- [PCP Encryption & Authentication Architecture](../2025-02-12-encryption-auth-architecture-design.md) - Security model alignment
- [PCP MCP Competitive Analysis](../2026-02-12-pcp-mcp-competitive-analysis.md) - Day 1 research
- [PCP MCP Server Design](../pcp-mcp-server-design.md) - Original two-tier proposal (SUPERSEDED)

---

**Status: Architecture decisions locked. Ready for Day 5-7: Build phase.**
