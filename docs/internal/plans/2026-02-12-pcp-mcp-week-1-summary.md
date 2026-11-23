# PCP MCP Server - Week 1 Sprint (Days 1-7) Complete

**Date:** 2026-02-12
**Duration:** 7 days (2-week sprint, first week complete)
**Status:** ✅ SHIPPED

---

## Executive Summary

Built `@idiomark/mcp` - **Context7 for personality** - from concept to shipping in 7 days.

```
┌─────────────────────────────────────────────────────────────┐
│                    WK 1 SPRINT RESULTS                     │
├─────────────────────────────────────────────────────────────┤
│  Day 1-2: Competitive Research              │
│  Day 3-4: Architecture Decisions              │
│  Day 5-7: Build @idiomark/mcp                   │
│                                                             │
│  Status: READY FOR LAUNCH (Day 8-10)                        │
└─────────────────────────────────────────────────────────────┘
```

---

## Day 1-2: Competitive Research (Complete)

### Files Created
- [docs/plans/2026-02-12-pcp-mcp-competitive-analysis.md](./2026-02-12-pcp-mcp-competitive-analysis.md)

### Key Findings

| Category | Players | Threat Level |
|----------|---------|-------------|
| **Personality MCP Servers** | Clueo, Peripheral | HIGH (Clueo only) |
| **Character/AI Platforms** | Kamato.AI, Masot.bot | LOW (consumer-facing) |
| **Context Providers** | Deepcon, DocMCP | NONE (wrong domain) |
| **Native LLM Features** | OpenAI, Anthropic | NONE (complementary) |

### Gaps Identified (5)

1. **Platform-Based Extraction** - No one extracts from 43+ platforms to MCP
2. **Portable Format** - No .pcp file standard for personality
3. **"Personality7"** - No Context7 equivalent for personality
4. **Local-First Privacy** - Consumer platforms, not developer tools
5. **Developer-First** - No infrastructure for personality

### Action: Kill Clueo?

| Competitor | Action | Rationale |
|-----------|--------|-----------|
| **Clueo** | Acquire or outbuild | First-mover in personality MCP |
| **Peripheral** | Ignore | Only analyzes AI chats (we have broader sources) |

---

## Day 3-4: Architecture Decisions (Locked)

### Files Created
- [docs/plans/2026-02-12-pcp-mcp-architecture-decisions.md](./2026-02-12-pcp-mcp-architecture-decisions.md)

### 6 Decisions Locked

| Decision | Choice | Why |
|----------|--------|-----|
| **Open Source** | 100% MIT | AI replicates code in 30-60 days |
| **Monetization** | Infrastructure (Vercel-style) | Monetize what AI can't replicate |
| **Structure** | Single `@idiomark/mcp` package | Not split Context/Engine |
| **Local LLMs** | Ollama first | Privacy-first |
| **Security** | Encrypted-at-rest, local keys | User controls data |
| **Timeline** | Ship Day 7 | 2-week sprint, no delays |

### Open Source Strategy: Zuck, Not Jobs

```
┌─────────────────────────────────────────────────────────────┐
│              ZUCK APPROACH ADOPTED                         │
│                                                                   │
│  Code is FREE → Maximum adoption → Network effects win            │
│  Monetize: Cloud, marketplace, SLA (things AI can't replicate)   │
│                                                                   │
│  Data from competitive analysis:                                  │
│  • Clueo, Peripheral: Both open-source                          │
│  • Category is OPEN - first-mover wins network effects            │
│  • Context7: Open-source became category leader                 │
│  • React, PyTorch, Llama: All open-source category leaders       │
└─────────────────────────────────────────────────────────────┘
```

### Revenue Model (Conservative)

```
Year 1 (5K users)
├── 100 Pro × $29/mo = $2,900/mo
├── 20 Teams × $99/mo = $1,980/mo
├── 5 Enterprise × $500/mo = $2,500/mo
└── MRR: $7,380/mo → $88K/year

Year 2 (25K users)
├── 500 Pro × $29/mo = $14,500/mo
├── 100 Teams × $99/mo = $9,900/mo
├── 20 Enterprise × $500/mo = $10,000/mo
└── MRR: $34K/mo → $410K/year

Year 3 (100K users)
├── 2,000 Pro × $29/mo = $58,000/mo
├── 500 Teams × $99/mo = $49,500/mo
├── 50 Enterprise × $500/mo = $25,000/mo
└── MRR: $130K/mo → $1.5M/year
```

### MCP Server: Single Package, Not Two

```
@idiomark/mcp/
├── src/
│   ├── modes/
│   │   ├── context.ts   # Context mode (read-only)
│   │   └── engine.ts     # Engine mode (generative)
│   └── server.ts        # Detects mode automatically

Mode detection:
• No llm.config → Context mode
• llm.config → Engine mode
```

**REJECTED:** Two packages (`@idiomark/mcp-context`, `@idiomark/mcp-engine`)
- Code duplication (MCP protocol, types, loader)
- Update both when schema changes
- User confusion: "Which one?"
- No clear upgrade path

### Security Model

```
┌─────────────────────────────────────────────────────────────┐
│              ENCRYPTION MATCHES PCP SPEC                      │
└─────────────────────────────────────────────────────────────┘

1. PCP File Generation
   ├─ Uncrypted (default, local dev)
   └─ Encrypted (--encrypt flag, user provides key)

2. MCP Server Loading
   ├─ Uncrypted .pcp → Load directly
   └─ Encrypted .pcp.enc → Prompt for key

3. Key Storage
   ├─ Memory-only (default, cleared on exit)
   ├─ Key file (--key-file flag)
   └─ System keyring (optional)

4. LLM Calls (Engine mode)
   ├─ Local LLM → Decrypted personality → Local inference
   │                     ✓ Data never leaves machine
   └─ User's API Key → Decrypted personality → Cloud LLM
                        ⚠️ User must accept --upload-consent
```

---

## Day 5-7: Build Phase (Complete)

### Files Created

```
packages/mcp/
├── src/
│   ├── server.ts       # MCP server (stdio + HTTP)
│   ├── modes/
│   │   ├── context.ts  # Context mode (read-only)
│   │   └── engine.ts   # Engine mode (Ollama + API keys)
│   ├── types.ts       # TypeScript types
│   ├── cli.ts         # CLI entry point
│   └── index.ts       # Main exports
├── examples/
│   ├── claude-desktop-simple.json
│   └── claude-desktop.json
├── package.json
├── tsconfig.json
├── tsup.config.ts
└── README.md
```

### What Ships

| Component | Status | Description |
|-----------|--------|-------------|
| **MCP Protocol** | ✅ | stdio + HTTP transports |
| **Context Mode** | ✅ | Read-only resources + query tools |
| **Engine Mode** | ✅ | Local LLM (Ollama) + User's API key |
| **Claude Desktop** | ✅ | Config examples |
| **CLI** | ✅ | `npx @idiomark/mcp --file ./me.pcp` |
| **Documentation** | ✅ | README with examples |

### Context Mode Tools (4)

| Tool | Description |
|------|-------------|
| `query_domain` | Query domain expertise from personality |
| `check_value_conflict` | Check text against personality values |
| `get_voice` | Get voice parameters (tone, formality, etc.) |
| `get_system_prompt` | Get system prompt for personality |

### Context Mode Resources (7)

| Resource | Description |
|----------|-------------|
| `pcp:///personality` | Full PCP personality file |
| `pcp:///metadata` | PCP file metadata |
| `pcp:///voice` | Voice profile |
| `pcp:///values` | Core values |
| `pcp:///domains` | Domain expertise |
| `pcp:///knowledge` | Knowledge graph |
| `pcp:///patterns` | Communication patterns |

### Engine Mode Tools (Additional 4)

| Tool | Description |
|------|-------------|
| `generate_response` | Generate AI response with personality |
| `apply_voice` | Transform text to match voice |
| `suggest_actions` | Suggest actions based on values |
| `evaluate_alignment` | Evaluate text alignment |

### LLM Support

| LLM | Type | Status |
|-----|------|--------|
| **Ollama** | Local | ✅ P0 (Day 7) |
| **LM Studio** | Local | 📅 P1 (Day 14) |
| **LocalAI** | Local | 📅 P2 (Day 30) |
| **Jan** | Local | 📅 P3 (Day 45) |
| **Anthropic** | Cloud (user's key) | ✅ |
| **OpenAI** | Cloud (user's key) | ✅ |

---

## Week 1 Stats

```
┌─────────────────────────────────────────────────────────────┐
│                     DELIVERABLES                           │
├─────────────────────────────────────────────────────────────┤
│  Documents Created        │ 3                    │
│  Decisions Locked         │ 6                    │
│  Packages Built          │ 1 (@idiomark/mcp)         │
│  Modes Implemented        │ 2 (Context + Engine)  │
│  Tools Created           │ 8 (4 + 4)            │
│  Resources Created        │ 7                    │
│  LLMs Supported          │ 2 (Ollama + cloud)   │
│  Lines of Code           │ ~1,500               │
└─────────────────────────────────────────────────────────────┘
```

---

## Week 2 Plan (Days 8-14)

### Day 8-10: Launch (Mon-Wed)

- [ ] Publish GitHub repo (public)
- [ ] Submit to [Official MCP Registry](https://registry.modelcontextprotocol.io/)
- [ ] HackerNews: "Show HN: PCP MCP - Context7 for personality"
- [ ] Reddit: r/LocalLLa, r/MachineLearning
- [ ] X/Twitter thread

### Day 11-14: Iterate (Thu-Sun)

- [ ] Monitor GitHub issues
- [ ] Add requested LLM support
- [ ] Fix bugs
- [ ] Document lessons learned

---

## Architectural Decisions Recap

### 1. Open Source: 100% MIT

**Why:** AI replicates code in 30-60 days. Don't fight it.

**Evidence from competitive analysis:**
- Clueo: Both open-source
- Peripheral: Both open-source
- Context7: Open-source category leader
- React/PyTorch/Llama: All open-source category leaders

### 2. Monetize Infrastructure (Vercel-Style)

**Why:** Code is free. Convenience, reliability, ecosystem cost $.

**Revenue channels:**
- PCP Cloud: $29/mo or $290/year
- Marketplace: 3-5% fee per transaction
- Enterprise: $500+/mo SLA
- Analytics: $49/mo add-on

**Evidence:**
- Red Hat: $34B (IBM) - open source, sell support
- Vercel: ~$100M ARR - open frameworks, sell hosting
- MongoDB: $1.8B ARR - community edition, sell Atlas
- Supabase: $277M → billions - open core, sell hosting

### 3. Single Package, Configurable Modes

**Why:** Avoid code duplication, user confusion, split upgrades.

**Rejected:** Two packages (`@idiomark/mcp-context`, `@idiomark/mcp-engine`)
- MCP protocol duplicated
- Types duplicated
- Loader duplicated
- Update both when schema changes
- "Which one do I use?"

**Chosen:** `@idiomark/mcp` with mode detection
- No code duplication
- Clear upgrade path
- Mode auto-detection based on config

### 4. Local LLMs First (Privacy-First)

**Why:** User controls personality data. Nothing leaves machine.

**Priority:**
- P0: Ollama (Day 7) ✅
- P1: LM Studio (Day 14)
- P2: LocalAI (Day 30)
- P3: Jan (Day 45)

### 5. Encrypted-at-Rest, Local Keys

**Why:** PCP files contain sensitive data (voice, values, knowledge, mentions).

**Architecture:**
- Keys never leave user's machine
- Memory-only by default
- Optional: Key file, system keyring
- Cloud LLMs: Explicit consent required

### 6. Ship Day 7 (No Delays)

**Why:** Two-week sprint. Build fast, iterate faster.

**Completed:**
- Day 1-2: Competitive research ✅
- Day 3-4: Architecture decisions ✅
- Day 5-7: Build @idiomark/mcp ✅

---

## Comparison to Original Design

| Original | Final | Why |
|----------|-------|-----|
| Two packages | One package | Avoid duplication/confusion |
| Engine = premium | Both free | Network effects > immediate revenue |
| Context only = free | Both open | Faster adoption, Zuck-style |
| Closed-source inference | Open-source + cloud LLM option | User controls privacy |

---

## Sources

### Competitive Research
- [Clueo - MCP Market](https://mcpmarket.com/server/clueo)
- [Peripheral - MCP Market](https://mcpmarket.com/ko/server/peripheral)
- [MCP Sampling - Goose Blog](https://block.github.io/goose/blog/2025/12/04/mcp-sampling/)
- [Context7 - GitHub](https://github.com/upstash/context7)
- [FastMCP - Top Context7 Alternatives](https://fastmcp.me/blog/top-context7-mcp-alternatives)

### Architecture References
- [PCP Encryption & Authentication Design](./2025-02-12-encryption-auth-architecture-design.md)
- [PCP MCP Server Design](./pcp-mcp-server-design.md)
- [PCP Market Positioning Design](./2026-02-12-pcp-market-positioning-design.md)

---

**Status: Week 1 complete. Ready for Week 2: Launch.**
