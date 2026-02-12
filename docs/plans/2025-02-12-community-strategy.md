# PCP Community & Platform Strategy

**Date:** 2025-02-12
**Status:** Draft
**Owner:** PCP Protocol Team

---

## Core Principle: Infrastructure, Not Social Club

PCP Protocol is **infrastructure**. Developers integrate it, build on it, and ship. We are not building a community for the sake of community - we're building a protocol that works.

**Signal over noise. Code over chat.**

---

## Platform Strategy: Async First

We meet developers where they already are. We do not create new places for them to be.

| Platform | Purpose | Commitment | Strategy |
|----------|---------|-----------|----------|
| **GitHub** | Code, bugs, features, discussions | 2-3 hrs/week | Primary home for all technical interaction |
| **YouTube** | Education, awareness | 3-5 hrs/week | One-way communication, scale via video |
| **Twitter/X** | Announcements, quick conversations | 15 min/day | Signal amplification, not support |
| **Discord** | **None. Not yet.** | 0 hrs | Launch only when community demands it |

**Total weekly commitment: 6-9 hours maximum**

---

## The Discord Question: Why We Don't Have One (Yet)

### The Honest Truth

Most infrastructure projects don't need Discord. Anthropic doesn't run a Discord. Vercel doesn't run a Discord. The Postgres team doesn't run a Discord.

They don't need to because they treat their products as **infrastructure**, not communities.

### What Discord Is Good For
- Consumer products (games, apps, social platforms)
- Early-stage startups building *with* users
- Real-time collaboration on active projects
- Discord-native audiences (web3, gaming)

### What Discord Is NOT Good For
- Infrastructure protocols
- Solo founders with limited time
- Projects where expectations outscale capacity
- B2B developer tools

### The Tax Problem

Every Discord channel creates:
- An expectation of real-time response
- A compulsion to "check in" constantly
- Noise that drowns out signal
- Guilt when ignored

As a solo operator building multiple products, you cannot afford this tax.

---

## Our Async-First Approach

### GitHub: The Single Source of Truth

**Issues** - Bugs, feature requests, breaking changes
- Tag responses: `bug`, `enhancement`, `question`
- Triage weekly, not daily
- Let community help each other

**Discussions** - Architecture, show-and-tell, ideas
- "Show Your Adapter" category
- Design proposals
- Community showcases

**Pull Requests** - Where real collaboration happens
- Code review is our "chat"
- Contributions are our "engagement"

**Docs** - Self-serve support (invest once, benefit forever)
- Comprehensive guides
- FAQ for common questions
- Code examples

### YouTube: One-Way Communication

- Educational content that scales
- Comments provide engagement (reply when you want)
- No expectation of real-time interaction
- Video serves 1,000 viewers as easily as 10

### Twitter/X: Signal Amplification

- Announce releases
- Share interesting use cases
- Highlight community work
- Quick conversations (DMs or replies)

---

## When We WILL Launch Discord

Launch Discord **only when** community demands it. The signal will be obvious.

### Trigger Metrics (All must be true)

- ✅ 500+ GitHub stars
- ✅ People repeatedly asking for a chat space
- ✅ 5+ active community adapters
- ✅ Multiple regular contributors
- ✅ You have bandwidth to commit 3+ hrs/week

### Why These Thresholds?

**500 stars** = Enough users that some will organically help each other
**Repeated asks** = Genuine need, not assumed need
**5+ adapters** = Enough ecosystem for meaningful collaboration
**Multiple contributors** = Community can sustain itself without you
**Bandwidth** = You can actually be present

---

## Discord-Lite Config (When We Launch)

When we do launch Discord, it will be **minimal by design**.

### Structure

```
PCP Protocol
├── 📢 announcements      (read-only, you only)
├── 💻 show-your-work     (community posts adapters)
├── ❓ support            (redirects to GitHub - auto-response)
└── 🔒 locked             (all other channels)
```

### Rules of Engagement

1. **Check once weekly** - Batch responses, don't live in it
2. **Pin everywhere** - "Support happens on GitHub Issues"
3. **Ignore low-effort questions** - Let community answer or let them fade
4. **Respond to high-value signal only** - Architecture discussions, bug reports, showcases
5. **No general chat** - This is not a hangout spot

### Support-Only Alternative

Even more minimal: Discord exists **only** for real-time support during set hours, or uses a bot that queues questions for batched responses.

---

## Communication Philosophy

### How We Present

We are not desperate for engagement. We are building real infrastructure.

```
"We don't run a Discord. We run a protocol.

Support: GitHub Issues
Discussions: GitHub Discussions
Updates: youtube.com/@pcpprotocol
Contributing: CONTRIBUTING.md
```

This signals maturity. You're not a startup begging for engagement - you're building serious infrastructure.

### What We Value

- Code over chat
- Docs over DMs
- Issues over instant messages
- Async over sync
- Long-term over short-term

---

## Time Budget: Solo Operator Reality

### Weekly Allocation (6-9 hours total)

| Activity | Time | Notes |
|----------|------|-------|
| GitHub Issues triage | 2 hrs | Batch once or twice weekly |
| GitHub Discussions | 1 hr | Reply to high-signal threads |
| Docs updates | 2 hrs | FAQ responses, clarifications |
| YouTube production | 3-5 hrs | Scripts, recording, editing |
| Twitter/X | 1.5 hrs | Distributed daily (15 min) |
| Discord | 0 hrs | Not launching yet |

### Monthly Reviews

At the end of each month, review:
- GitHub star count
- Active contributors
- Community adapters count
- Time spent on community
- Requests for Discord/real-time chat

**Launch Discord when** metrics and readiness align.

---

## Anti-Patterns to Avoid

| Anti-Pattern | Why | Alternative |
|--------------|-----|-------------|
| Launching Discord "because you should" | Creates expectation you can't meet | Wait until demand is obvious |
| Responding to everything instantly | Sets unsustainable precedent | Batch responses, set boundaries |
| Guilt over "missing" messages | Not all messages deserve responses | Focus on high-signal interactions |
| Expanding platform footprint | Each new platform = more obligation | Fewer platforms, deeper investment |
| Measuring success by "engagement" | Noise ≠ progress | Contributions, stars, adapters |

---

## Success Metrics

### Leading Indicators
- GitHub stars growth rate
- Issue response time (batched is fine)
- PRs from community
- Docs traffic and search queries

### Lagging Indicators
- Community adapters built
- Production usage (NPM downloads)
- Citations/references in other projects
- YouTube views and retention

### Anti-Metric (Do NOT optimize)
- Discord member count (means nothing without quality)
- Message volume (noise ≠ value)
- "Engagement" for engagement's sake

---

## Next Steps

### Immediate (Now)
- [x] Document this strategy
- [ ] Add "Community" section to README with async-first approach
- [ ] Set up GitHub Discussions categories
- [ ] Create FAQ docs for common questions

### Short-Term (0-3 months)
- [ ] Be responsive on GitHub Issues
- [ ] Build YouTube content library
- [ ] Monitor for community Discord requests
- [ ] Track metrics monthly

### Long-Term (When metrics hit thresholds)
- [ ] Revisit Discord decision
- [ ] If yes: Launch with minimal config
- [ ] Set clear expectations for response time
- [ ] Pin redirect to GitHub for support

---

## Messaging Template

For anyone asking "Why no Discord?":

> We're an async-first team. All technical discussion happens on GitHub where it's searchable, referenceable, and permanent.
>
> - **Bugs & Features:** [GitHub Issues](https://github.com/your-org/pcp-protocol/issues)
> - **Discussions:** [GitHub Discussions](https://github.com/your-org/pcp-protocol/discussions)
> - **Show Your Work:** Tag us or use #PCPProtocol
> - **Updates:** Follow [@pcpprotocol](https://twitter.com/pcpprotocol)
>
> We'll launch Discord when the community demonstrates a need for real-time chat. Until then: code speaks louder than chat.

---

**Related Documents:**
- [YouTube Channel Strategy](2025-02-12-youtube-channel-strategy.md)
- [Contributing Guidelines](../CONTRIBUTING.md)
- [Engineering Standards](./engineering/STANDARDS.md)
