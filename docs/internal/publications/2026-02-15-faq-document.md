# PCP Protocol: Comprehensive FAQ

**Answers to common questions for all audiences**

---

## General Questions

### What is PCP?

PCP (Personality Characterization Protocol) is an open-source protocol for extracting, storing, and using personality data across AI systems. It enables you to:

1. Extract your personality from platforms like GitHub, Twitter, and Reddit
2. Store it in a portable .pcp file that you own
3. Use it with any AI system for personalized responses

### Why do I need this?

Every AI assistant treats you as a blank slate. Your ChatGPT doesn't know your writing style. Your Copilot doesn't know your coding preferences. PCP fixes this by giving AI context about how you communicate.

### Is PCP free?

The core protocol is open source (MIT license) and free to use. We offer optional paid services for:
- Cloud storage and sync
- Enterprise features
- Custom integrations

### How do I get started?

```bash
npm install -g @idiomark/cli
pcp extract --github --twitter -o my-personality.pcp.json
```

Or use the web app at [link].

---

## Technical Questions

### How does personality extraction work?

1. **Collect**: Pull content from connected platforms
2. **Analyze**: LLM-based analysis with structured prompts
3. **Structure**: Output to versioned JSON schema
4. **Verify**: User reviews and edits the result

### What platforms are supported?

**Currently supported:**
- GitHub
- Twitter/X
- Reddit
- LinkedIn (limited)

**In development:**
- Steam, Xbox, PlayStation (gaming)
- Discord
- Notion
- Medium
- Dev.to

**Planned:**
- Instagram, TikTok, YouTube
- Gmail, Slack
- Stack Overflow

### What's in a .pcp file?

```json
{
  "pcp": "1.0.0",
  "id": "pcp_abc123",
  "personality": {
    "voice": {
      "formality": 0.6,
      "warmth": 0.7,
      "technical_depth": 0.8
    },
    "patterns": {
      "sentence_length": "medium",
      "hedging": "low",
      "humor": "minimal"
    },
    "domains": ["software", "cryptography"],
    "values": ["privacy", "open_source"]
  }
}
```

### How do I use it with AI?

**Static method:**
1. Generate system prompt from .pcp file
2. Paste into ChatGPT/Claude custom instructions

**Dynamic method:**
1. Use MCP server
2. AI queries your personality in real-time
3. Automatic injection

### What's the difference between V1 and V2?

**V1 (stable):**
- Voice (formality, warmth, technical depth)
- Patterns (sentence structure, hedging)
- Domains (expertise areas)
- Values (preferences)

**V2 (experimental):**
- Big Five personality traits
- Linguistic markers
- Cognitive patterns
- Extended domains

V2 features are optional and backward-compatible.

---

## Privacy Questions

### Do you store my data?

No. We extract personality and you download a .pcp file. The file is yours.

For cloud sync (optional), files are encrypted client-side before upload. We can't read them.

### Can I run this locally?

Yes. The CLI runs entirely on your machine. No internet required after downloading the package.

### What data do you collect?

**During extraction:**
- Content from platforms you connect (processed, not stored)
- Anonymous usage metrics (optional)

**If you use cloud sync:**
- Encrypted .pcp files (we can't decrypt them)
- Account info (email for login)

### How does the ZK layer work?

Using Semaphore protocol:
1. Generate identity commitment (public)
2. Join verified group
3. Prove membership with ZK proof
4. Nullifier prevents duplicate actions

You can prove you're verified without revealing which verified person you are.

### Can I delete my data?

Yes. Delete your .pcp file locally. If using cloud sync, delete your account to remove all data.

---

## Comparison Questions

### How is this different from ChatGPT custom instructions?

| Custom Instructions | PCP |
|---------------------|-----|
| Manual entry | AI-extracted |
| One platform | Portable everywhere |
| ~500 characters | Full personality profile |
| Platform-owned | User-owned |
| Static | Re-extract to update |

### How is this different from World ID?

| World ID | PCP |
|----------|-----|
| Proves you're human | Proves WHO you are |
| Biometric (Orb) | Multiple verification paths |
| Closed ecosystem | Open source |
| Binary proof | Rich personality data |

They're complementary. You could use World ID for biometric proof + PCP for personality.

### How is this different from DID/Verifiable Credentials?

DID/VC are standards for credentials (like digital ID cards). PCP is a format for personality data.

You could use DID to sign your .pcp file for verification.

### How is this different from [competitor]?

Most competitors are:
- Platform-specific (not portable)
- Closed source (not auditable)
- Enterprise-only (not for individuals)
- Credential-focused (not personality-focused)

PCP is open, portable, and personality-first.

---

## Gaming Questions

### How does gaming identity work?

1. **Verify** accounts via OAuth (Steam, Xbox, PlayStation)
2. **Import** achievements, playtime, friends via API
3. **Unify** into one cross-platform profile
4. **Use** for matchmaking, profiles, NPCs

### What gaming platforms are supported?

**In development:**
- Steam (OAuth + Web API)
- Xbox (Xbox Live API)
- PlayStation (PSN API)
- Epic Games

**Planned:**
- Nintendo Switch
- VRChat
- Roblox

### Can I prove I'm not a smurf?

Yes. Verified gaming identity can prove:
- Account age
- Playtime history
- Skill level (from achievements/stats)
- Cross-platform consistency

---

## Enterprise Questions

### How can businesses use PCP?

**Brand voice:**
- Extract personality from brand content
- Deploy to AI agents for consistent voice
- Update once, propagate everywhere

**Customer experience:**
- Understand customer communication preferences
- Respond in their preferred style
- Reduce friction

**Team identity:**
- Shared team personality for AI tools
- Consistent communication standards
- Onboard new team members faster

### Do you have an enterprise plan?

Yes. Enterprise features include:
- Team management
- SSO integration
- Custom adapters
- API access
- SLA guarantees
- Dedicated support

Contact [email] for enterprise pricing.

### Is PCP SOC2/GDPR compliant?

We're working toward SOC2 certification. GDPR compliance is built-in:
- Data minimization
- Right to access
- Right to delete
- Data portability
- Consent management

---

## Open Source Questions

### What's the license?

MIT License. Use it for anything, including commercial purposes.

### How can I contribute?

1. Check [good first issues](link)
2. Read [contributing guide](link)
3. Join [Discord](link) for discussion
4. Submit PR

### Can I build on top of PCP?

Yes. The protocol is open. Build:
- Custom adapters
- New applications
- Commercial products
- Research projects

### Is there a bounty program?

Yes. We pay bounties for:
- New platform adapters
- Security vulnerabilities
- Documentation improvements
- Performance optimizations

See [bounties.yaml](link) for current bounties.

---

## Roadmap Questions

### What's coming next?

**Q1 2026:**
- Browser extension
- Gaming identity beta
- MCP server improvements

**Q2 2026:**
- Mobile SDKs (iOS, Android)
- ZK identity layer
- Enterprise features

**Q3 2026:**
- Gaming identity full launch
- Community platform
- API v2

### How do I request features?

1. Check existing [issues](link)
2. Create a new issue with [feature] tag
3. Discuss in [Discord](link)

### Will there be a token?

No plans for a token. We're building infrastructure, not a crypto project.

---

## Troubleshooting

### Extraction failed. What do I do?

1. Check platform credentials (re-auth if needed)
2. Ensure content is public (private repos need permission)
3. Try with fewer platforms
4. Check [status page](link) for outages

### My .pcp file doesn't seem accurate. Can I fix it?

Yes. The .pcp file is JSON—edit it directly. Or re-extract with different content.

### The CLI won't install. Help?

1. Ensure Node.js 18+ is installed
2. Try: `npm install -g @idiomark/cli --force`
3. Check npm permissions
4. File an [issue](link)

### AI still gives generic responses. Why?

1. Ensure personality injection is active
2. Check .pcp file has content
3. Try more specific prompts
4. Some AI systems ignore custom instructions

---

## Getting Help

### Where can I ask questions?

- **Discord**: Real-time community help
- **GitHub Discussions**: Longer-form questions
- **Twitter**: Quick questions to @pcpprotocol
- **Email**: [support email] for private issues

### Is there documentation?

- [Quick Start Guide](link)
- [Full Documentation](link)
- [API Reference](link)
- [Architecture Guide](link)

---

*FAQ version: 1.0*
*Last updated: 2026-02-15*
