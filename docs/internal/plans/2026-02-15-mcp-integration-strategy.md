# PCP MCP Server Integration Strategy

**Date**: 2026-02-15
**Status**: Draft
**Priority**: HIGH - Immediate execution recommended

---

## Executive Summary

MCP (Model Context Protocol) is the **de facto standard** for AI tool access. Anthropic created it, Linux Foundation now hosts it, and hundreds of companies have built servers. **There is NO personality extraction server in the ecosystem.**

PCP should immediately build `@idiomark/mcp-server` to become the personality layer for every AI agent using MCP.

---

## Market Analysis

### MCP Ecosystem Size
- **Reference servers**: 7 official (Memory, Git, Filesystem, etc.)
- **Official integrations**: 200+ companies (GitHub, Stripe, Okta, Linear, Notion, etc.)
- **Community servers**: 500+ listed
- **Transport**: All Claude Desktop, Cursor, Windsurf, and VS Code Copilot support MCP

### The Gap
| Category | Servers | Example |
|----------|---------|---------|
| Database | 50+ | Postgres, MongoDB, Snowflake |
| API Integration | 100+ | GitHub, Slack, Jira |
| File Operations | 30+ | Filesystem, Git, Obsidian |
| Memory/Context | 10+ | Memory, Qdrant, Pinecone |
| **Personality Extraction** | **0** | **GAP** |

### What Exists (Closest)
- **Memory MCP** - Knowledge graph-based persistent memory
- **Personal Context Technology MCP** - Stores user preferences (manual entry)
- **Obsidian MCP** - Reads markdown notes
- **None extract personality from real user data**

---

## PCP MCP Server: `@idiomark/mcp-server`

### Positioning
```
┌─────────────────────────────────────────────────────┐
│  AI APPLICATION (Claude, Cursor, Windsurf)          │
├─────────────────────────────────────────────────────┤
│  MCP PROTOCOL LAYER                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │ Memory MCP  │ │ GitHub MCP  │ │ PCP MCP     │   │
│  │ (what I do) │ │ (my code)   │ │ (who I am)  │   │
│  └─────────────┘ └─────────────┘ └─────────────┘   │
├─────────────────────────────────────────────────────┤
│  SOURCE LAYER                                       │
│  59 PCP Adapters: GitHub, Discord, Reddit, etc.    │
└─────────────────────────────────────────────────────┘
```

### Core Tools

```typescript
// @idiomark/mcp-server tools

1. pcp_extract_personality
   - Input: platform (github, discord, reddit, etc.), identifier
   - Output: PCP file with personality profile
   - Uses: PCP's 59 adapters for real data extraction

2. pcp_get_profile
   - Input: profile_id or file path
   - Output: personality traits, communication style, interests
   - Uses: PCP file parser

3. pcp_get_communication_style
   - Input: profile_id
   - Output: preferred tone, formality, emoji usage, response length
   - Uses: MCL (Machine-Character Language) for human-robot trust

4. pcp_generate_context
   - Input: profile_id, context_type (code, chat, email)
   - Output: system prompt tailored to user's personality
   - Uses: PCP + MCL interpretation layer

5. pcp_list_platforms
   - Input: none
   - Output: available platforms with extraction capability
   - Uses: PCP adapter registry
```

### Example Usage

```json
// Claude Desktop config
{
  "mcpServers": {
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"]
    },
    "pcp": {
      "command": "npx",
      "args": ["-y", "@idiomark/mcp-server"],
      "env": {
        "PCP_API_KEY": "your-api-key"
      }
    }
  }
}
```

Then in Claude:
```
User: "Help me write an email to my team"

Claude calls:
1. pcp_get_communication_style({ profile_id: "default" })
   → { tone: "professional_casual", emoji_usage: "minimal", length: "concise" }

2. Uses this to tailor the email to the user's actual communication style
```

---

## Implementation Plan

### Phase 1: MVP (2-3 days)
- [ ] Create `packages/mcp-server/` directory
- [ ] Implement stdio transport (standard MCP)
- [ ] Implement 5 core tools
- [ ] Test with Claude Desktop
- [ ] Publish to npm as `@idiomark/mcp-server`

### Phase 2: Enhanced (1 week)
- [ ] Add SSE transport for remote hosting
- [ ] Add caching for profile data
- [ ] Add batch extraction tool
- [ ] Add profile comparison tool
- [ ] Create documentation site

### Phase 3: Ecosystem (2 weeks)
- [ ] Submit to MCP Registry (mcp.run, smithery, etc.)
- [ ] Create landing page with Claude Desktop setup guide
- [ ] Partner with Cursor/Windsurf for built-in integration
- [ ] Create MCP "extension" format for other protocols

---

## Competitive Differentiation

| Feature | Memory MCP | PCT MCP | **PCP MCP** |
|---------|------------|---------|-------------|
| Data Source | Manual entry | Manual entry | **59 adapters** |
| Extraction | None | None | **Automated** |
| Personality | No | Preferences only | **Full profile** |
| Trust/MCL | No | No | **Yes** |
| File Format | JSON | JSON | **PCP (open spec)** |
| Gaming (PCPG) | No | No | **Yes** |
| Developer (PCPD) | No | No | **Yes** |

---

## Revenue Model

### Free Tier
- 5 profile extractions/month
- Basic tools
- Community support

### Pro ($20/month)
- Unlimited extractions
- All 59 platforms
- Priority support
- Advanced tools

### Enterprise (custom)
- Self-hosted option
- Custom adapters
- SLA support
- Integration assistance

---

## Go-to-Market

### Week 1
1. Build MVP
2. Publish to npm
3. Create setup guide
4. Post to r/mcp, r/ClaudeAI

### Week 2
1. Submit to MCP directories (smithery, mcp.run, pulseMCP)
2. Create demo video
3. Write blog post: "Why Your AI Needs a Personality Layer"

### Week 3
1. Partner outreach to Cursor, Windsurf, Replit
2. Create comparison page vs Memory MCP
3. Launch Product Hunt

---

## Technical Architecture

```
packages/mcp-server/
├── src/
│   ├── index.ts          # MCP server entry
│   ├── tools/
│   │   ├── extract.ts    # pcp_extract_personality
│   │   ├── profile.ts    # pcp_get_profile
│   │   ├── style.ts      # pcp_get_communication_style
│   │   ├── context.ts    # pcp_generate_context
│   │   └── platforms.ts  # pcp_list_platforms
│   ├── transport/
│   │   ├── stdio.ts      # Local stdio transport
│   │   └── sse.ts        # Remote SSE transport
│   └── utils/
│       ├── pcp-client.ts # Talk to PCP core
│       └── cache.ts      # Profile caching
├── package.json
└── README.md
```

### Dependencies
- `@modelcontextprotocol/sdk` - Official MCP SDK
- `@idiomark/core` - PCP extraction logic
- `@idiomark/mcl` - MCL interpretation

---

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| MCP changes protocol | Use official SDK, stay updated |
| Competitors emerge | First-mover advantage, 59 adapters moat |
| Platform API changes | Adapter architecture isolates changes |
| User privacy concerns | File-based, user-owned data model |

---

## Success Metrics

- **Week 1**: 100 npm downloads
- **Month 1**: 1,000 npm downloads, 50 GitHub stars
- **Month 3**: Listed in top 10 MCP directories, 5,000 users
- **Month 6**: Default personality layer for major AI tools

---

## Next Steps

1. **TODAY**: Create `packages/mcp-server/` skeleton
2. **TOMORROW**: Implement `pcp_extract_personality` tool
3. **DAY 3**: Test with Claude Desktop, publish to npm

---

## Appendix: Comparison with Existing Solutions

### Memory MCP (Official)
```
User must manually add memories
"Remember that I prefer concise responses"
→ Stores in knowledge graph

PCP MCP:
Automatically extracts from user's actual communication
Analyzes 1000 Discord messages → "User prefers concise, informal responses"
→ Generates profile from real behavior
```

### Personal Context Technology MCP
```
User manually configures preferences
"I like TypeScript, work in EST timezone"
→ Static configuration

PCP MCP:
Extracts from GitHub repos → TypeScript expert, active contributor
Extracts from commit times → EST timezone inferred
→ Dynamic, evidence-based profile
```

### The Key Difference
**Existing solutions**: User tells AI who they are
**PCP MCP**: AI discovers who user actually is

---

## Related Documents

- [Intelligent Interoperability Category](./2026-02-15-intelligent-interoperability-category.md)
- [PCP Protocol Whitepaper](../whitepaper.md)
- [MCL Specification](../../specs/mcl/)

