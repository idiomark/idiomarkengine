# Email Newsletter Drafts

**For email marketing and community updates**

---

## Newsletter 1: Launch Announcement

**Subject Lines (A/B test):**
- 🚀 PCP is live: Your AI should know you
- The missing identity layer for AI
- What if AI knew your personality?
- Introducing PCP: Portable personality for any AI

---

**Body:**

# Your AI Should Know You

Hi [First Name],

Quick question: How many times have you used ChatGPT, Claude, or another AI this week?

Now: How many times did the response sound like something YOU would write?

Probably zero. Because AI doesn't know you.

**That changes today.**

---

## Introducing PCP

PCP (Personality Characterization Protocol) is the missing identity layer for AI.

Here's how it works:

1. **Connect** your platforms (GitHub, Twitter, Reddit, etc.)
2. **Extract** your personality (AI analyzes your content)
3. **Own** your .pcp file (you download it, you control it)
4. **Use** with any AI (inject your personality anywhere)

One file. Your personality. Every AI.

---

## Why This Matters

Your platforms know you:

- GitHub knows your coding style
- Twitter knows your writing voice
- LinkedIn knows your professional identity
- Steam knows your gaming habits

But AI? AI starts from zero every time.

PCP bridges that gap.

---

## Try It Now

```bash
npm install -g @idiomark/cli
pcp extract --github --twitter -o me.pcp.json
```

Or use the web app: [link]

---

## What's Next

This is just the beginning. Here's what we're building:

- **Browser extension** - Auto-inject into ChatGPT, Claude
- **Gaming identity** - Cross-platform achievements
- **Enterprise** - Brand voice for AI agents
- **ZK verification** - Privacy-preserving identity

---

## Get Involved

- ⭐ Star the repo: [github.com/pcp-protocol](https://github.com/pcp-protocol)
- 💬 Join Discord: [link]
- 🐦 Follow updates: [@pcpprotocol](https://twitter.com/pcpprotocol)

Your AI should know you. Now it can.

— [Founder Name]

---

## Newsletter 2: Technical Update

**Subject:**
- Under the hood: How personality extraction works
- The tech behind PCP (technical deep dive)
- Zero-knowledge proofs, explained simply

---

**Body:**

# The Tech Behind PCP

Hi [First Name],

Last week, we launched PCP. This week, I want to show you how it actually works.

---

## The Extraction Engine

The core question: How do you turn tweets, commits, and posts into a personality profile?

**Step 1: Collect**

We pull content from your connected platforms:
- GitHub: Commits, PR comments, issues, READMEs
- Twitter: Tweets, threads, replies
- Reddit: Posts, comments
- LinkedIn: Posts, articles

**Step 2: Analyze**

LLM-based analysis with structured prompts. The prompts ask:

- How formal is this writing?
- What's the technical depth?
- Is there humor? Sarcasm?
- What patterns repeat?

**Step 3: Structure**

Results go into a versioned JSON schema:

```json
{
  "pcp": "1.0.0",
  "personality": {
    "voice": { "formality": 0.6, "warmth": 0.7 },
    "patterns": { "hedging": "medium" },
    "domains": ["technology", "finance"]
  }
}
```

**Step 4: Verify**

You review the file. Edit if needed. Own the result.

---

## Zero-Knowledge Proofs

Here's where it gets interesting.

You can prove things about your identity WITHOUT revealing the underlying data.

Example: Prove you're over 21 without showing your DOB.

We're using Semaphore protocol for:
- Group membership (prove you're verified)
- Nullifiers (prove uniqueness)
- Selective disclosure (share only what you want)

---

## What's Next

- Browser extension (beta next week)
- Gaming identity (Steam, Xbox, PlayStation)
- Enterprise pilots (interested? reply to this email)

Questions? Just hit reply.

— [Founder Name]

---

## Newsletter 3: Use Case Spotlight

**Subject:**
- Gaming identity is broken. Here's the fix.
- Your achievements should be portable
- The $200B gaming identity opportunity

---

**Body:**

# Your Gaming Identity is Trapped

Hi [First Name],

You've spent thousands of hours gaming.

500+ Steam games. 50,000 Xbox gamerscore. 200 PlayStation trophies.

And it's all trapped.

Steam doesn't talk to Xbox. Xbox doesn't talk to PlayStation. Your achievements are fragmented across a dozen walled gardens.

---

## What If...

What if you had ONE gaming identity that worked everywhere?

- Cross-platform achievements
- Unified gamer score
- Friends lists that follow you
- NPCs that know your playstyle

That's what we're building with Gaming PCP.

---

## How It Works

1. **Verify** your accounts (OAuth, secure)
2. **Import** achievements (API integration)
3. **Unify** into one profile
4. **Use** everywhere

---

## Early Access

We're opening beta access for gaming identity.

Reply "GAMING" if you want early access.

— [Founder Name]

---

## Newsletter 4: Community Update

**Subject:**
- What you built this month
- Community spotlight: [User/project]
- New adapters, new features, new possibilities

---

**Body:**

# What You Built This Month

Hi [First Name],

Community update time. Here's what happened in February:

---

## New Adapters

You asked, we shipped:

- ✅ Steam (gaming identity)
- ✅ Discord (community personality)
- ✅ Notion (documentation style)
- 🚧 PlayStation (in progress)
- 🚧 Xbox (in progress)

---

## Community Spotlight

[User name] built [cool project] using PCP.

[Description of what they built]

Check it out: [link]

---

## Top Feature Requests

1. Browser extension (coming next week)
2. Gaming identity (beta open)
3. Enterprise SSO (in development)

---

## Get Involved

- Build an adapter: [link to docs]
- Join the Discord: [link]
- Star the repo: [link]

— [Founder Name]

---

## Newsletter 5: Vision/Philosophy

**Subject:**
- Why I'm building this
- The internet is missing a layer
- Open vs closed: The identity battle

---

**Body:**

# Why I'm Building This

Hi [First Name],

I want to share why I started PCP.

---

## The Moment

[Personal story about experiencing the problem]

---

## The Problem

The internet has identity layers, but they're all:

- Closed (Google, Facebook)
- Fragmented (separate for each platform)
- Platform-owned (not user-owned)

Your identity is distributed across 50+ accounts. None of them know each other.

---

## The Vision

What if identity worked like email?

- ONE identity
- Works EVERYWHERE
- YOU own it
- Portable across platforms

That's the missing layer.

---

## Why Open Source

Closed systems can't become infrastructure.

Google can't build open identity—their business model prevents it.
Facebook can't build open identity—their revenue depends on lock-in.

Only open source can do this.

---

## The Path Forward

We're building:

1. Core protocol ✅
2. Platform adapters ✅
3. User tools (CLI, web, browser extension)
4. ZK privacy layer
5. Ecosystem (PEPs)

It's early. But it's open. And it's yours.

— [Founder Name]

---

## Email Best Practices

### Sending Schedule
- Launch: Day 1
- Technical: Week 2
- Use case: Week 3
- Community: Week 4
- Vision: Month 2

### Metrics to Track
- Open rate (target: 30%+)
- Click rate (target: 5%+)
- Reply rate (target: 1%+)
- Unsubscribe rate (keep under 0.5%)

### Segmentation
- Developers: Technical content
- Gamers: Gaming identity focus
- Enterprise: Business use cases
- General: Vision and announcements

---

*Newsletters prepared: 2026-02-15*
