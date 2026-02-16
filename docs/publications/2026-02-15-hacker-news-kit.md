# Hacker News Submission Kit

**Show HN materials and engagement strategy**

---

## Primary Submission

### Title
**Show HN: PCP – Portable personality protocol for AI (github.com/pcp-protocol)**

### Comment (First Post)

Hi HN,

I've been working on a protocol for portable personality in AI systems.

The problem: Every AI assistant treats you as a blank slate. Your ChatGPT doesn't know your writing style. Your Copilot doesn't know your coding preferences. Your Claude doesn't know your communication patterns.

But your GitHub, Twitter, and other platforms have years of data about how you communicate.

PCP (Personality Characterization Protocol) extracts your personality from your existing content and packages it into a portable .pcp file that works with any AI.

**Technical details:**

- 43+ platform adapters (GitHub, Twitter, Reddit, LinkedIn, etc.)
- LLM-based extraction with structured prompts
- Versioned JSON schema (v1.0 stable, v2 experimental with Big Five)
- CLI tool for extraction and injection
- MCP server for Claude integration

**Example output:**

```json
{
  "pcp": "1.0.0",
  "personality": {
    "voice": { "formality": 0.6, "technical_depth": 0.8 },
    "patterns": { "hedging": "low", "absolutist_language": "high" },
    "domains": ["distributed_systems", "cryptography"],
    "values": ["privacy", "open_source"]
  }
}
```

**Use cases:**

1. AI code assistants that match your style
2. ChatGPT that responds in your voice
3. Gaming identity that's cross-platform
4. Professional communication AI

**Architecture:**

```
Platform Data → Extraction Engine → .pcp File → AI Systems
     ↑                                      ↓
     └──────── Re-extract to update ←───────┘
```

**Privacy:**

- Local-first (can run entirely offline)
- User owns the file
- No platform lock-in
- Optional ZK proofs for verification

**License:** MIT

**Status:** Core protocol complete, building in the open

GitHub: https://github.com/pcp-protocol

I'd love feedback on:
1. Is this a problem you've experienced?
2. What platforms would be most valuable?
3. Technical critique of the approach?

Happy to discuss the architecture, extraction methodology, or anything else.

---

## Alternative Titles (A/B test)

1. **Show HN: I built a portable personality format for AI assistants**
2. **Show HN: PCP – Extract your personality, inject into any AI**
3. **Show HN: What if AI knew your writing style? (open source)**

---

## Response Templates

### "How is this different from custom instructions?"

Custom instructions are manual and platform-specific. You describe yourself in a few sentences, and it only works in one AI.

PCP is extracted from your actual content and portable everywhere.

| Custom Instructions | PCP |
|---------------------|-----|
| Manual entry | AI-extracted from your content |
| One platform | Portable to any AI |
| Static | Re-extract to update |
| ~500 chars | Full personality profile |
| Platform-owned | User-owned file |

Think: "tell AI about yourself" vs "AI reads everything you've written and learns."

### "What about privacy? You're scraping all my data."

Two important clarifications:

1. **We don't store your data.** You connect platforms, we extract, you download a .pcp file. The file is yours.

2. **Local-first by design.** The CLI can run entirely on your machine. No cloud required.

The extraction happens once (or when you want to update), and the output is a file you control.

For sensitive content, you can:
- Run extraction locally
- Select which platforms to include
- Review the .pcp file before using it
- Delete and re-extract anytime

### "LLM extraction seems unreliable. How accurate is this?"

Fair concern. A few thoughts:

1. **It's not perfect.** Personality extraction is inherently lossy. We capture patterns, not exact replicas.

2. **Transparency.** The .pcp file shows exactly what was extracted. You can edit it directly.

3. **Iterative.** Re-extract with more/different content. The file evolves as you do.

4. **Better than nothing.** Current state: AI knows nothing about you. PCP: AI has a reasonable approximation.

We're actively improving extraction accuracy. The prompts are tuned based on user feedback.

### "Why JSON? Why not [format]?"

JSON for a few reasons:

1. **Ubiquitous.** Every language can parse it.

2. **Human-readable.** You can inspect and edit your file.

3. **Versionable.** Schema versioning is straightforward.

4. **Extensible.** The `extensions` field allows for custom data.

We considered Protocol Buffers, MessagePack, etc. but JSON's accessibility won for v1.

Future versions might support binary formats for size efficiency.

### "What's the business model if it's open source?"

A few revenue streams:

1. **Cloud services** - Sync, storage, API access
2. **Enterprise** - Brand voice extraction, team profiles, SSO
3. **Platform integrations** - Custom adapters for specific platforms
4. **Support/consulting** - Implementation help for companies

Core protocol stays open. Paid features are convenience and services.

### "43+ adapters seems like a lot. How do you maintain them?"

Good question. Three strategies:

1. **Adapter framework** - Standardized interface, minimal per-adapter code
2. **Community contributions** - Open to PRs, documented contribution process
3. **Bounty system** - Rewards for new adapters

Most adapters follow the same pattern: auth → fetch content → normalize format → return.

The heavy lifting (extraction) is in the core engine, not adapters.

---

## Timing Strategy

**Best times to post:**
- Tuesday-Thursday
- 8-10am PST (when East Coast arrives at work)
- Avoid: Weekends, Monday mornings, Friday afternoons

**Engagement:**
- Reply to every comment in first 2 hours
- Be technical and substantive
- Accept criticism gracefully
- Don't be defensive

---

## Success Metrics

| Metric | Good | Great | Amazing |
|--------|------|-------|---------|
| Points | 50+ | 150+ | 300+ |
| Comments | 30+ | 75+ | 150+ |
| Front page | Top 30 | Top 10 | Top 3 |
| GitHub stars | 100+ | 500+ | 1000+ |

---

## If It Gets Flagged/Buried

**Common reasons:**
- Too promotional (solution: more technical, less marketing)
- Self-promotion without history (solution: engage with community first)
- Not interesting to HN audience (solution: reframe for technical angle)

**Recovery:**
- Wait 2-3 weeks before reposting
- Adjust title and framing
- Get initial upvotes from engaged community members
- Focus on technical merit over product pitch

---

## Follow-up Post (1 Week Later)

If the launch goes well, consider a follow-up:

**Title: "What I learned from launching an open-source AI project"**

Cover:
- Technical decisions that paid off
- Community feedback and what changed
- Usage patterns from early adopters
- What's next

HN loves retrospective content from builders.

---

*Prepared: 2026-02-15*
