# Idiomark Whitepaper - Outline

**Working Title:** Idiomark: The Gold Standard for Digital Personality

**Target Length:** 12-15 pages

---

## 1. Abstract (150-200 words)

*To be written*

**Key points to cover:**
- What Idiomark is (specification for digital personality)
- Why it matters (user ownership, AI consistency, authenticity)
- What this paper contributes (formal specification, security analysis)

---

## 2. Introduction & Motivation (2-3 pages)

### 2.1 The Problem
- **Fragmented Identity:** Every platform has "a version of you" - Twitter, GitHub, LinkedIn
- **Platform Ownership:** They own your data, you don't
- **No Portability:** Cannot take your personality between platforms
- **AI Inconsistency:** Each AI assistant treats you differently

### 2.2 The Opportunity
- **AI Needs Personality Data:** For consistency, personalization
- **Users Want Control:** Ownership over digital selves
- **Authenticity Crisis:** Deepfakes, synthetic content demand verification
- **Universal Forms:** Job applications, loans, government - all need identity

### 2.3 Our Contribution
1. **Idiomark Specification:** Formal model for personality representation
2. **Five Dimensions:** Voice, Patterns, Domains, Values, Knowledge
3. **File Format:** `.idiomark` files - portable, user-owned
4. **Extraction Process:** Methods to capture personality from platforms
5. **Security Model:** Threat analysis and guarantees

### 2.4 Positioning
> "Idiomark doesn't create a new identity. It captures the one that already exists."

Idiomark is the **middle ground** between Web2 convenience and Web3 sovereignty:
- No crypto wallet required
- User owns their data
- Decentralized by design

---

## 3. Related Work (1-2 pages)

### 3.1 Identity Protocols

| Protocol | Focus | Gap |
|----------|-------|-----|
| **OAuth/OIDC** | Authentication | No personality model |
| **DID** | Decentralized identifiers | Too complex for users |
| **Passkeys** | Password replacement | No personality |

### 3.2 Communication Protocols

| Protocol | Focus | Gap |
|----------|-------|-----|
| **Nostr** | Decentralized social | No personality model |
| **ActivityPub** | Federated social | No personality |
| **Matrix** | Encrypted messaging | No personality |

### 3.3 AI Personality Systems

| System | Focus | Gap |
|--------|-------|-----|
| **Character.ai** | AI personas | Proprietary, locked |
| **Claude Custom Instructions** | Personalization | Platform-specific |
| **GPT Custom GPTs** | AI customization | Not portable |

### 3.4 Comparison Matrix

| | OAuth | DID | Nostr | Idiomark |
|---|-------|-----|-------|-----|
| **Identity** | ✅ | ✅ | ✅ | ✅ |
| **Personality** | ❌ | ❌ | ❌ | ✅ |
| **User-Owned** | ❌ | ✅ | ✅ | ✅ |
| **No Crypto** | ✅ | ❌ | ✅ | ✅ |
| **AI-Ready** | ❌ | ❌ | ❌ | ✅ |

---

## 4. Protocol Design (3-4 pages)

### 4.1 Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                  Idiomark Architecture                   │
├─────────────────────────────────────────────────────┤
│                                                     │
│   ┌─────────────┐    ┌─────────────┐              │
│   │   Twitter   │    │   GitHub    │              │
│   │   Adapter   │    │   Adapter   │  ...         │
│   └──────┬──────┘    └──────┬──────┘              │
│          │                  │                      │
│          └────────┬─────────┘                      │
│                   ▼                                │
│          ┌─────────────────┐                       │
│          │  Extraction     │                       │
│          │  Engine         │                       │
│          └────────┬────────┘                       │
│                   ▼                                │
│          ┌─────────────────┐                       │
│          │   .idiomark File     │  ◄── User-owned      │
│          │   (JSON)        │                       │
│          └────────┬────────┘                       │
│                   │                                │
│     ┌─────────────┼─────────────┐                  │
│     ▼             ▼             ▼                  │
│ ┌───────┐   ┌───────────┐   ┌───────┐             │
│ │Claude │   │ ChatGPT   │   │Other  │             │
│ │       │   │           │   │AI     │             │
│ └───────┘   └───────────┘   └───────┘             │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### 4.2 Personality Model

**Five Dimensions of Personality:**

#### Voice (How someone communicates)
- Tone (casual, formal, enthusiastic, etc.)
- Formality (0.0-1.0)
- Humor (0.0-1.0)
- Sarcasm (0.0-1.0)
- Enthusiasm (0.0-1.0)
- Directness (0.0-1.0)

#### Patterns (Statistical communication habits)
- Sentence length distribution
- Paragraph structure
- Emoji usage frequency
- Punctuation patterns

#### Domains (Areas of expertise)
- Technical domains (e.g., "javascript", "cryptography")
- Confidence scores (0.0-1.0)
- Evidence sources

#### Values (Inferred beliefs and positions)
- Named values (e.g., "open_source", "privacy")
- Sentiment (positive/negative/neutral)
- Confidence scores

#### Knowledge (Entities and concepts referenced)
- Frequent terms
- Mentioned projects/organizations
- Primary and secondary topics

### 4.3 File Format Specification

```json
{
  "idiomark": "1.0.0",
  "identity": {
    "public_key": "npub1...",
    "created": "2026-02-18T00:00:00Z",
    "version": 1
  },
  "personality": {
    "voice": {
      "tone": { "primary": "casual", "confidence": 0.85 },
      "formality": 0.3,
      "humor": 0.6,
      "sarcasm": 0.2,
      "enthusiasm": 0.75,
      "directness": 0.8
    },
    "patterns": {
      "sentence_length": { "mean": 12.4, "stddev": 5.2 },
      "emoji_usage": { "frequency": "high", "top_emojis": ["🚀", "💻"] }
    },
    "domains": [
      { "name": "javascript", "confidence": 0.92 }
    ],
    "values": [
      { "name": "open_source", "sentiment": "positive", "confidence": 0.89 }
    ],
    "knowledge": {
      "frequent_terms": ["react", "typescript"],
      "topics": { "primary": ["frontend"] }
    }
  },
  "metadata": {
    "extraction_date": "2026-02-18T00:00:00Z",
    "sources": ["twitter", "github"],
    "sample_size": 2500
  },
  "signature": {
    "algorithm": "sha256",
    "hash": "..."
  }
}
```

### 4.4 Extraction Process

**Supported Sources:**
- Twitter/X (tweets, replies)
- GitHub (issues, PRs, repos)
- Reddit (posts, comments)
- Generic (RSS, JSON feeds)

**Sample Requirements:**
- Minimum: 500 words (~50 posts, 1 month)
- Recommended: 2,500 words (~250 posts, 6 months)
- Optimal: 10,000+ words (1,000+ posts, 12+ months)

**Extraction Pipeline:**
1. Collect raw content from source
2. Normalize text
3. Analyze with NLP models
4. Extract personality dimensions
5. Generate `.idiomark` file
6. Sign with user's key

---

## 5. Security Analysis (2-3 pages)

### 5.1 Threat Model

**Who might attack?**
- Platform operators (want to lock in users)
- Adversaries (want to impersonate)
- Data brokers (want to profile)

**What do they want?**
- Access to personality data
- Ability to modify personality
- Ability to impersonate

**What can they do?**
- Intercept extraction process
- Modify `.idiomark` files
- Create fake personality files

### 5.2 Security Guarantees

| Guarantee | Mechanism |
|-----------|-----------|
| **User Ownership** | User holds private key |
| **Data Integrity** | Cryptographic signatures |
| **Privacy** | User controls distribution |
| **Revocability** | Can delete `.idiomark` files |

### 5.3 Privacy Properties

1. **Consent Required:** Extraction needs explicit user authorization
2. **Data Minimization:** Only collect necessary data
3. **User Control:** Users can delete, revoke, update
4. **No Raw Storage:** Platform data not stored permanently

### 5.4 Comparison vs Alternatives

| | OAuth | Web3 Wallets | Idiomark |
|---|-------|--------------|-----|
| **User Owns Data** | ❌ | ✅ | ✅ |
| **No Third Party** | ❌ | ✅ | ✅ |
| **Revocable** | ✅ | ❌ | ✅ |
| **Privacy Controls** | Limited | Limited | Strong |

---

## 6. Implementation Considerations (1 page)

### 6.1 Reference Implementation
- TypeScript/Node.js
- Platform adapters for Twitter, GitHub
- CLI tool for extraction

### 6.2 Performance
- Extraction: ~30 seconds for 2,500 posts
- File size: ~10KB for typical personality
- Inference: <100ms to inject into AI

### 6.3 Compatibility
- Works with any LLM (Claude, GPT, Llama)
- JSON format - universally parseable
- Versioned for forwards compatibility

---

## 7. Use Cases (1 page)

### 7.1 AI Consistency
- Same personality across all AI assistants
- Claude sounds like you, GPT sounds like you

### 7.2 Universal Forms
- Job applications: one `.idiomark` file auto-fills everything
- Government services: verified identity + personality
- Healthcare: consistent communication preferences

### 7.3 Authenticity Verification
- Prove content is genuinely yours
- Distinguish real from synthetic
- Combat deepfakes

### 7.4 Digital Legacy
- Preserve communication style
- Future generations can "know" how you communicated

---

## 8. Future Work (0.5 pages)

### 8.1 Near-term
- More platform adapters (LinkedIn, Discord)
- Better extraction accuracy
- Improved AI integration

### 8.2 Long-term
- Authenticity verification protocols
- Trust networks (portable reputation)
- Digital legacy systems
- Cross-platform identity sync

---

## 9. Conclusion (0.5 pages)

**Summary:**
- Idiomark captures the digital personality that already exists
- Five-dimension model: Voice, Patterns, Domains, Values, Knowledge
- User-owned `.idiomark` files enable portability
- Security model protects user data

**Impact:**
- Foundation for user-owned digital identity
- Bridge between Web2 and Web3
- Enabling technology for authentic AI interactions

**Call to Action:**
- Implement Idiomark in your applications
- Contribute to the specification
- Help build the gold standard for digital personality

---

## 10. References

*To be populated*

- OAuth 2.0 RFC
- DID specification
- Nostr NIPs
- ActivityPub W3C
- Signal Protocol
- WireGuard Protocol

---

## Appendix A: JSON Schema

Full JSON schema for `.idiomark` file validation.

## Appendix B: Platform Adapter Specification

Technical details for implementing new platform adapters.

## Appendix C: Security Proofs

Formal analysis of security properties.
