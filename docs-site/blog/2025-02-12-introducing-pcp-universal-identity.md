# Announcing PCP: The Missing Internet Identity Layer

**Date:** February 12, 2025
**Author:** PCP Protocol Team
**Tags:** announcement, launch, vision

---

We're excited to announce **PCP** — the Personality Characterization Protocol.

**One JSON file. Your entire digital identity. Portable, private, yours.**

---

## What is PCP?

PCP is an open protocol for capturing, storing, and using human personality and identity across every digital platform.

```json
{
  "pcp": "1.0.0",
  "personality": {
    "voice": { "formality": 0.7, "warmth": 0.8 },
    "gaming_identity": {
      "steam": "76561198012345678",
      "xbox": "Gamertag42",
      "playstation": "PSN_ID"
    },
    "social": {
      "twitter": "@yourhandle",
      "github": "yourusername"
    }
  }
}
```

---

## What Can You Do With PCP?

### For Individuals

**Make AI sound like you**
```
pcp extract --twitter --github -o me.pcp.json
pcp chat me.pcp.json
```

**Carry your identity everywhere**
- Gaming achievements follow you across Steam, Xbox, PlayStation
- Social connections move with you between platforms
- Professional identity works in every tool

**Control your data**
- You own your PCP file
- You choose what to share
- Encryption keeps it private

### For Developers

```javascript
import { IdiomarkReader } from '@idiomark/core'

const reader = await IdiomarkReader.fromFile('./me.pcp.json')
const response = await reader.respond("What's your opinion on React?")
// Response sounds like YOU, not generic AI
```

### For Businesses

**Brand voice at scale**
- Extract personality from your support tickets, emails, website
- Deploy to every AI agent consistently
- All agents sound like your brand

**Better customer experiences**
- Understand customer communication preferences
- Respond how *they* prefer
- Skip friction with portable identity

---

## What Makes PCP Different?

| Feature | PCP | Others |
|---------|-----|--------|
| **Portable** | ✅ Works everywhere | ❌ Platform-locked |
| **User-owned** | ✅ You control your data | ❌ Platform owns it |
| **Open source** | ✅ Free forever | ❌ Proprietary |
| **No crypto required** | ✅ Optional, not mandatory | ❌ Web3-only alternatives |
| **Privacy-first** | ✅ Encrypted at rest | ❌ Variable |

---

## The Vision

The internet is missing an identity layer.

Your gaming identity is trapped on Steam. Your professional identity is trapped on LinkedIn. Your social identity is trapped on Twitter.

**They don't know each other. They don't know you.**

PCP unifies your digital identity in one file:
- Portable across platforms
- Private by default
- Under your control

---

## Get Started

```bash
npm install -g @idiomark/cli
pcp extract --twitter --github -o my-personality.pcp.json
pcp chat my-personality.pcp.json
```

Or visit [github.com/your-org/pcp-protocol](https://github.com/your-org/pcp-protocol)

---

## Learn More

- **Vision:** [The Missing Internet Identity Layer](./2025-01-15-the-missing-internet-identity-layer.md)
- **Gaming:** [Why Gaming Identity is the Killer Feature](./2025-01-22-why-gaming-identity-is-the-killer-feature.md)
- **Technical:** [Building Privacy-First Sync](./2025-01-28-building-privacy-first-sync.md)
- **Market:** [The Trillion-Dollar Identity Opportunity](./2025-02-03-the-trillion-dollar-identity-opportunity.md)
- **Tutorial:** [Build Your First Personality App](./2025-02-10-tutorial-build-your-first-personality-app.md)

---

**Built with ❤️ by people who think the internet should know you — not just your data.**

[GitHub](https://github.com/your-org/pcp-protocol) • [Twitter](https://twitter.com/pcpprotocol) • [YouTube](https://youtube.com/@pcpprotocol)
