# PCP Privacy Features Explained

> **For normal humans, not cryptographers.**

---

## Why Privacy Features Matter

PCP Protocol handles your **personality profile** - who you are, how you communicate, what you value. This is sensitive stuff. If someone gets access to it, they know you better than your friends do.

These privacy features ensure:
1. The code you install is actually the code we published
2. Even if you're hacked, your past conversations stay secret
3. Your sync data is encrypted end-to-end - even our servers can't read it

---

## Feature 1: Reproducible Builds

### The Problem

You download `@idiomark/core` from npm. The code on GitHub looks safe. But...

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
# Verify a specific package
pcp verify @idiomark/core

# Output:
# 🔍 Verifying package integrity...
#    Package: @idiomark/core
#
#    Fetching published manifest...
# ✅ @idiomark/core v1.0.0 verified
#    12 files match published fingerprints
```

#### More Examples

```bash
# Verify with detailed file listing
pcp verify @idiomark/core --verbose

# Output:
# ✅ @idiomark/core v1.0.0 verified
#    12 files match published fingerprints
#
#    Files verified:
#    ✓ index.mjs
#    ✓ index.d.ts
#    ✓ crypto/index.mjs
#    ✓ crypto/index.d.ts
#    ... and 8 more

# Verify multiple packages
pcp verify @idiomark/sdk
pcp verify @idiomark/sync

# For development: verify against local build
pcp verify @idiomark/core --local
```

#### What Happens When Verification Fails

```bash
pcp verify @idiomark/core

# Output:
# ❌ @idiomark/core v1.0.0 FAILED
#
#    Mismatched files:
#    ✗ index.mjs (hash mismatch)
#    ✗ crypto/ratchet.mjs (missing)
#
# ⚠️  Package may have been tampered with!
#    Do not use this package. Reinstall from official sources.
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

## Feature 3: Secure Sync

### The Problem

You want to sync your PCP profile across devices. But...

**How do you sync without revealing your data to the server?**

```
Your Device ──sync──> Server ──sync──> Your Other Device

        ??? Can the server read your data ???
```

Traditional sync: the server sees everything. Even if it's encrypted "at rest," the server can decrypt it when needed.

### The Solution

**End-to-end encryption with forward secrecy.**

```
Your Device ──encrypted──> Server ──encrypted──> Your Other Device

        The server only sees encrypted blobs
        It can NEVER read your data
```

Plus, every sync message uses a different key. So even if:
- The server is hacked
- Your device is stolen
- Someone records all traffic

...your past syncs stay secret.

### How It Works

When two devices want to sync:

1. **They shake hands** - exchange public keys (safe to share publicly)
2. **They derive shared secrets** - both devices compute the same encryption keys
3. **Each sync uses a new key** - old keys are deleted after use
4. **The server just passes messages** - it can't decrypt anything

```
Device A: "Here's my public key"
Device B: "Here's mine too"
Both:     *secretly compute the same keys*
Device A: "Here's encrypted sync data (Key #1)"
Both:     *delete Key #1*
Device B: "Here's encrypted reply (Key #2)"
Both:     *delete Key #2*
```

### What This Protects Against

| Threat | Protected? |
|--------|------------|
| Server reads your data | ✅ Yes |
| Server hacked | ✅ Past syncs safe |
| Your device stolen | ✅ Past syncs safe |
| Network traffic recorded | ✅ Can't decrypt later |
| Malicious server admin | ✅ Can't read your data |

---

## TL;DR

| Feature | Plain English | Why It Matters |
|---------|---------------|----------------|
| **Reproducible Builds** | Verify nobody tampered with the code you downloaded | Trust the software you're running |
| **Forward Secrecy** | If you get hacked today, your past stays secret | Your history is protected |
| **Secure Sync** | Your sync data is encrypted end-to-end with forward secrecy | Even the server can't read your data |

---

## For Developers: Using Secure Sync

PCP Sync now includes end-to-end encrypted synchronization with forward secrecy. Here's how to use it:

### Setting Up a Secure Session

```typescript
import { SecureSyncSession } from '@idiomark/sync'

// Alice (initiator) creates an offer
const aliceSession = new SecureSyncSession()
const offer = await aliceSession.createOffer()

// Send offer to Bob (via any channel - it's safe to share)
sendToBob(offer)

// Bob (responder) accepts the offer
const bobSession = new SecureSyncSession()
const answer = await bobSession.acceptOffer(offer)

// Send answer back to Alice
sendToAlice(answer)

// Alice completes the handshake
await aliceSession.completeHandshake(answer)

// Now both can send encrypted messages!
```

### Sending Encrypted Data

```typescript
// Alice sends a sync update
const encrypted = await aliceSession.send({
  type: 'sync',
  data: { /* your sync data */ },
  timestamp: Date.now()
})

// Bob receives and decrypts
const decrypted = await bobSession.receive(encrypted)
console.log(decrypted.data) // { /* your sync data */ }
```

### Why This Is Safe

1. **Every message uses a different key** - even if someone gets one key, they can't read other messages
2. **Keys are deleted after use** - past messages can't be decrypted
3. **The server never sees plaintext** - only encrypted blobs
4. **Session state can be saved** - but it's encrypted with your own key

### Saving Session State

```typescript
// Save session for later (encrypt with your own key)
const savedState = await aliceSession.exportState('my-secret-password')

// Later, restore the session
const newSession = new SecureSyncSession()
await newSession.importState(savedState, 'my-secret-password')

// Continue where you left off
const encrypted = await newSession.send({ ... })
```

### What Happens Under the Hood

```
Alice                                          Bob
  │                                              │
  │───── Offer (public key) ────────────────────>│
  │                                              │
  │<──── Answer (public key) ───────────────────│
  │                                              │
  │    Both derive SAME encryption keys         │
  │    from the exchanged public keys           │
  │                                              │
  │───── Encrypted Message #1 ─────────────────>│
  │       (Key A, then delete Key A)            │
  │                                              │
  │<──── Encrypted Message #2 ─────────────────│
  │       (Key B, then delete Key B)            │
  │                                              │
```

Even if someone records all the encrypted messages AND steals your device later, they **cannot** decrypt the old messages - those keys are gone.

---

## For Developers

If you want the technical details:

- **Reproducible Builds**: [ADR-011](/docs/engineering/adr#adr-011)
- **Forward Secrecy**: [ADR-012](/docs/engineering/adr#adr-012)

---

*Questions? Open an issue on GitHub or join our Discord.*
