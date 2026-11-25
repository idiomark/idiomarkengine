---
source: docs/research/sections/03-the-vision.md
era: "unknown"
words: 934
split: extraction
normalized_by: eval-corpus/corpus-prep.mjs
---
3. THE VISION: PERSONALITY AS SOVEREIGN DATA

3.1 The Idiomark Thesis

We propose a fundamental reimagining of how personality data is created, stored, and controlled.

3.1.1 What is Idiomark?

**Idiomark (Personal Control Protocol)** is an open standard for personality data that enables:

1. **Personality extraction:** Capture your digital personality in a structured, portable format
2. **Sovereign ownership:** You control the .idiomark file; no one else can access it without permission
3. **Granular consent:** Decide exactly how, when, and where your personality is used
4. **Revocability:** Revoke access at any time, with technical enforcement
5. **Unlearning rights:** Require systems to forget your personality when requested

**The .idiomark file format:**

**Key properties:**
**Human-readable:** Can be inspected and understood
**Machine-processable:** AI systems can use it directly
**Cryptographically signed:** Tamper-proof, verifiable
**Portable:** Works across any system that implements Idiomark
**Granular:** Personality is decomposed into distinct attributes

3.1.2 The Ecosystem Vision

**The ecosystem roles:**

| Role | Responsibility |
|------|---------------|
| **User** | Creates .idiomark file, owns it, grants/revokes access |
| **Idiomark** | Open standard, tools, libraries for personality management |
| **AI Services** | Implement Idiomark integration, respect consent, execute unlearning |
| **Idiomark Unlearning Layer** | Coordinates deletion across services, verifies compliance |

3.1.3 The Self-Sovereign Identity Model

Idiomark extends the self-sovereign identity (SSI) paradigm to personality data:

**Traditional model:**

**Self-sovereign model:**

**The shift in power:**
From: Platform as gatekeeper
To: User as sovereign

This is not just a technical change; it is a political one.

3.2 The Consent Framework

Idiomark introduces a layered consent model that addresses the complexity of AI personality usage:

3.2.1 Five Layers of Consent

3.2.2 Consent by Default

A radical proposal: **Idiomark enables consent by default**.

Today:
You interact with an AI system
It learns from you automatically
There is no way to opt out

With Idiomark:
You create a .idiomark file
AI systems cannot learn from you without explicit access
Every access request is logged
Every revocation is enforced

**The shift:**
From: Implicit consent (you used it, you agreed)
To: Explicit consent (you granted permission)

3.2.3 The Consent Ledger

Idiomark maintains an immutable record of all consent transactions:

This enables:
**Auditability:** Complete history of who accessed your personality
**Dispute resolution:** Proof of what was consented to
**Regulatory compliance:** Demonstrable consent records
**Transparency:** Users can see their full consent history

3.3 The Unlearning Commitment

This is the core innovation of Idiomark: **unlearning as a first-class feature**.

3.3.1 The Idiomark Unlearning Guarantee

Idiomark-compliant services commit to:

1. **Multi-tier deletion:** All four tiers (Section 4) within specified SLAs
2. **Verification:** Demonstrable proof of deletion
3. **Transparency:** Public reporting of unlearning effectiveness
4. **Accountability:** Liability for failures to unlearn

**The competitive advantage:**
Current AI systems: "We delete your data" (undefined, unverifiable)
Idiomark-powered systems: "We prove we forgot you" (defined, verifiable)

3.3.2 The Forgettability Score

Idiomark introduces a metric for unlearning effectiveness:

**Forgettability Score (FS)** = How completely a system has forgotten a user's personality

**Measurement approach (detailed in Section 4.5):**
Test prompts designed to elicit user's personality
Compare model responses before/after unlearning
Calculate similarity scores
Aggregate into Forgettability Score

**The public commitment:**
Idiomark-powered services publish their average Forgettability Score. Users can compare services and choose based on privacy guarantees.

3.3.3 The Unlearning SLA

Idiomark defines service level agreements for unlearning:

| Tier | Operation | Time Commitment | Compensation for Failure |
|------|-----------|-----------------|--------------------------|
| **Bronze** | Data deletion only | < 5 minutes | Service credit |
| **Silver** | + Retrieval filtering | < 1 hour | 2x service credit |
| **Gold** | + Approximate unlearning | < 48 hours | 10x service credit |
| **Platinum** | + Exact unlearning (SISA) | Next retrain | Full refund + penalty |

**The implication:** Services must design for unlearning from the start. Retroactive unlearning is possible but expensive.

3.4 The Trustless Identity Layer

3.4.1 What "Trustless" Means

In cryptographic systems, "trustless" means:
You don't need to trust a counterparty
The system's guarantees are enforced by mathematics/code
Verification is independent of claims

**Idiomark is trustless:**
You don't need to trust AI services to protect your personality
You don't need to trust them to delete when asked
You can verify they forgot you

3.4.2 The Trustless Identification Layer

The long-term vision:

**Idiomark becomes the trustless identification layer of the universe.**

Just as:
TCP/IP is the communication layer of the internet
HTTP is the application layer of the web
Blockchain is the trust layer of value transfer

Idiomark aspires to be:
The identity layer of AI systems
The personality layer of digital interactions
The privacy layer of human-machine collaboration

**Why this matters:**

As AI becomes more integrated into daily life, your digital personality will become:
How you authenticate
How you personalize services
How you express yourself
How you are recognized

Idiomark ensures you control this fundamental aspect of your existence.

3.4.3 The Benevolent Forgetter

We propose a new archetype in the technology landscape:

**The Benevolent Forgetter:** The only system that can prove it forgot you.

This repositions privacy from a cost center to a competitive advantage:

| Position | Old mindset | Idiomark mindset |
|----------|-------------|-------------|
| **Privacy** | Cost of doing business | Competitive differentiator |
| **Deletion** | Legal obligation to minimize | Technical capability to demonstrate |
| **Trust** | "Trust us, we're good" | "Don't trust us, verify us" |
| **Forgetting** | Weakness (we lost your data) | Strength (we proved we deleted) |

**The tagline:**
"We hold your personality so you don't have to trust AI companies to forget you. When you say 'forget me,' it actually happens."

---

**Coming next:** Section 4 - The Technical Framework: Multi-Tier Unlearning Architecture
