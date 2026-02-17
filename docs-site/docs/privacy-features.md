# PCP Privacy Features Explained

> **For normal humans, not cryptographers.**

---

## Why Privacy Features Matter

PCP Protocol handles your **personality profile** - who you are, how you communicate, what you value. This is sensitive stuff. If someone gets access to it, they know you better than your friends do.

These privacy features ensure:
1. The code you install is actually the code we published
2. Even if you're hacked, your past conversations stay secret

---

## Feature 1: Reproducible Builds

### The Problem

You download `@pcp/core` from npm. The code on GitHub looks safe. But...

**How do you know the npm package was actually built from that GitHub code?**

```
GitHub Code ──build──> npm Package

        ??? Did anyone tamper with it ???
```

Someone could:
- Hack the build server
- Slip in code that steals your data
- Publish the "poisoned" package

You'd never know. It looks legitimate. Same version number. Same publisher. But it's not what's on GitHub.

### The Solution

Think of it like a **recipe**:

1. **Everyone uses the exact same recipe** - same oven temp, same ingredients, same timing
2. **Everyone gets the exact same result** - 100 people bake it, 100 identical cakes
3. **We publish a "fingerprint"** - a mathematical summary of what the result should be
4. **You verify locally** - bake it yourself, compare fingerprints

```
Your Build ──fingerprint──> Hash A
                              │
                              ├── Match? ✅ You're safe
                              │
Our Published ─fingerprint─> Hash B
```

### How to Use It

```bash
# Verify your installed package matches our published code
npx @pcp/cli verify @pcp/core

# Output:
# ✅ @pcp/core v1.0.0 verified
#    All 12 files match published fingerprints
```

If verification fails, **don't use the package** - something is wrong.

### What This Protects Against

| Threat | Protected? |
|--------|------------|
| Hacker modifies code on npm | ✅ Yes |
| Compromised build server | ✅ Yes |
| Malicious npm employee | ✅ Yes |
| Man-in-the-middle attack | ✅ Yes |
| You modifying your own code | ❌ No (that's on you) |

---

## Feature 2: Forward Secrecy

### The Problem

Most encryption uses **one key** for everything. Like a house key.

```
Your Key ──opens──> All your messages, forever
```

If someone steals your key:
- ✅ They can read **today's** messages
- ✅ They can read **tomorrow's** messages
- ✅ They can read **5 years ago's** messages

**One key = everything you ever said is exposed.**

### The Solution

Instead of one key, use **a new key for every single message**. Then destroy it.

```
Message 1 ──Key A──> Encrypt ──Send──> DELETE Key A
Message 2 ──Key B──> Encrypt ──Send──> DELETE Key B
Message 3 ──Key C──> Encrypt ──Send──> DELETE Key C
```

Now if someone steals your device:

- ✅ They can read **today's** messages (current key exists)
- ❌ They CANNOT read yesterday (key deleted)
- ❌ They CANNOT read last month (key deleted)
- ❌ They CANNOT read last year (key deleted)

**The past stays secret. That's "forward" secrecy.**

### But How Does the Other Person Decrypt?

Good question! Here's the magic:

1. You and your friend share a **secret seed** (exchanged securely, once)
2. Both of you can **grow the same tree of keys** from that seed
3. When you need Key #5, you both generate it from the seed - no sending required
4. After using Key #5, you both delete it
5. When you need Key #6, you both generate it the same way

```
Secret Seed
    │
    ├── You generate: Key 1, Key 2, Key 3...
    │
    └── Friend generates: Key 1, Key 2, Key 3...

    (Same keys! No sending! Both delete after use!)
```

It's like you both have the same recipe. You can each bake "Key #5" whenever you need it. But once it's used, the recipe says "throw it away." A hacker who steals the recipe **today** can't figure out what "Key #1 through Key #1000" looked like, because those were baked, used, and thrown away.

### What This Protects Against

| Threat | Protected? |
|--------|------------|
| Device stolen today | ✅ Past messages safe |
| Password compromised | ✅ Past messages safe |
| Government seizes laptop | ✅ Past messages safe |
| Current key leaked | ✅ Only current messages exposed |
| Someone recording encrypted traffic for years, then gets key | ✅ Still can't decrypt old traffic |

### Visual Summary

```
WITHOUT Forward Secrecy:
═══════════════════════

Key compromised ──────────────────────────────────> 🔴 ALL messages exposed

Messages: [Jan] [Feb] [Mar] [Apr] [May] [Jun] [Jul]
                 ▼     ▼     ▼     ▼     ▼     ▼     ▼
Exposed:   [Jan] [Feb] [Mar] [Apr] [May] [Jun] [Jul]  😱


WITH Forward Secrecy:
════════════════════

Key compromised ──────────────────────────────────> 🟡 Only NOW exposed

Messages: [Jan] [Feb] [Mar] [Apr] [May] [Jun] [Jul]
                 ▼     ▼     ▼     ▼     ▼     ▼     ▼
Keys:      [del] [del] [del] [del] [del] [del] [active]
Exposed:                                    [Jul] only  😌
```

---

## TL;DR

| Feature | Plain English | Why It Matters |
|---------|---------------|----------------|
| **Reproducible Builds** | Verify nobody tampered with the code you downloaded | Trust the software you're running |
| **Forward Secrecy** | If you get hacked today, your past stays secret | Your history is protected |

---

## For Developers

If you want the technical details:

- **Reproducible Builds**: [ADR-011](/docs/engineering/adr#adr-011)
- **Forward Secrecy**: [ADR-012](/docs/engineering/adr#adr-012)

---

*Questions? Open an issue on GitHub or join our Discord.*
