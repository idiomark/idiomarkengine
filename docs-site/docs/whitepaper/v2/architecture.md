# PCP v2.0 Architecture

**Status**: Vision | **Version**: 2.0.0 | **Date**: February 2026

---

## Universal Component Overview

The PCP Protocol v2.0 vision extends the current architecture with **universal packages** for infinite platform support:

```
┌─────────────────────────────────────────────────────┐
│                    @idiomark/core (Universal)                 │
│  • Extended extraction, validation, generation   │
│  • V1 Core + V2 Experimental dimensions        │
│  • Universal adapter framework for community      │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│              @idiomark/adapters (∞)              │
│  • 60+ stable adapters (current)            │
│  • Community framework for infinite expansion      │
│  • Any platform with API or public content       │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│               @idiomark/cli (Universal)            │
│  • Cross-platform extraction                  │
│  • Universal personality capture             │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│               @idiomark/web (Universal)           │
│  • Demo and universal results page                 │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│              @idiomark/storage (New)               │
│  • Multi-provider cloud storage                     │
│  • Encrypted PCP vault                             │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│                @idiomark/sync (New)                  │
│  • Real-time synchronization across devices        │
└─────────────────────────────────────────────────────┘
```

---

## Extended Data Flow

```
User → CLI → Universal Adapters → Raw Content → Universal Analyzer → PCP File v2.0
```

### Universal Adapter Categories (Vision)

| Category              | Current | Vision (v2.0)                              |
| --------------------- | ------- | ------------------------------------------ |
| **Social Media**      | 12+     | ∞ (all platforms, current + future)        |
| **Development**       | 7+      | ∞ (all development platforms)              |
| **Forums**            | 6+      | ∞ (all forums and communities)             |
| **Chat & Messaging**  | 5+      | ∞ (all communication platforms)            |
| **Content Platforms** | 12+     | ∞ (all content creation platforms)         |
| **Professional**      | 3+      | ∞ (all professional networks)              |
| **Gaming**            | 7+      | ∞ (all gaming platforms)                   |
| **Health & Fitness**  | 4+      | ∞ (all health platforms)                   |
| **Email**             | 2+      | ∞ (all email providers)                    |
| **Any Platform**      | —       | Universal framework for infinite expansion |

---

## Universal Core Responsibilities

| Component         | V1.0 (Current)                                              | V2.0 (Vision)                                                         |
| ----------------- | ----------------------------------------------------------- | --------------------------------------------------------------------- |
| **@idiomark/core**     | V1 dimensions (voice, patterns, domains, values, knowledge) | V1 + V2 dimensions (Big Five, linguistic markers, cognitive patterns) |
| **@idiomark/adapters** | 60 platform adapters                                        | Universal framework + community-driven infinite adapters              |
| **@idiomark/cli**      | V1 extraction and validation                                | Universal extraction + v2 dimension analysis                          |
| **@idiomark/web**      | V1 demo interface                                           | Universal interface supporting all dimensions                         |

---

## Community Adapter Framework

The v2.0 vision includes a **community-driven adapter registry**:

```typescript
// Universal Adapter Interface
interface UniversalAdapter {
  register(): Promise<void>;
  fetchContent(user: string): Promise<UniversalContent[]>;
  normalizeContent(raw: any): UniversalNormalizedContent;
}

// Community contributions
interface AdapterRegistry {
  list(): Promise<AdapterMetadata[]>;
  verify(adapter: UniversalAdapter): Promise<boolean>;
  submit(adapter: UniversalAdapter): Promise<void>;
}
```

**→ Any developer can build and submit adapters for any platform.**

---

## System Limitations (Current → Vision)

| Area                       | Current (V1.0)         | Vision (V2.0)                                                       |
| -------------------------- | ---------------------- | ------------------------------------------------------------------- |
| **Platform coverage**      | 60 adapters            | ∞ adapters via community framework                                  |
| **Personality dimensions** | V1 core (5 dimensions) | V1 + V2 extended (Big Five, linguistic markers, cognitive patterns) |
| **Language support**       | 8 languages            | Universal (all languages)                                           |
| **Authentication**         | Manual API keys        | Universal OAuth flow                                                |
| **Storage**                | Local files            | Encrypted cloud storage + sync                                      |

---

## Community Contribution Architecture

```
┌───────────────────────────────────────────────────┐
│              Community Contributors                │
│  • Adapter developers                          │
│  • Platform maintainers                     │
│  • Test suite contributors                  │
└───────────────────────────────────────────────────┘
                          ↓
┌───────────────────────────────────────────────────┐
│         Adapter Registry & Verification          │
│  • Automated testing                       │
│  • Schema validation                      │
│  • Quality metrics                          │
└───────────────────────────────────────────────────┘
                          ↓
┌───────────────────────────────────────────────────┐
│            Universal Adapter Repository         │
│  • All verified adapters                    │
│  • Community ratings                        │
│  • Usage statistics                         │
└───────────────────────────────────────────────────┘
```

---

## Data Privacy Architecture

### Privacy Principles (v2.0)

| Principle                  | Implementation                                |
| -------------------------- | --------------------------------------------- |
| **User Consent**           | Explicit opt-in for each platform             |
| **Data Minimization**      | Only collect necessary personality data       |
| **Right to Deletion**      | Users can delete PCP files from cloud storage |
| **No Raw Storage**         | Raw platform data never stored permanently    |
| **Client-Side Encryption** | AES-256-GCM before cloud upload               |

### Encrypted Storage Flow

```
Local PCP File
       ↓
Client-Side Encryption (AES-256-GCM)
       ↓
Encrypted Upload to @idiomark/storage
       ↓
Decryption on Device
       ↓
Universal Usage
```

---

## Next-Generation AI Integration

Universal personality injection for any AI system:

```typescript
// Works with any AI provider
const providers = ["openai", "anthropic", "google", "meta", "cohere", "xai"];

for (const provider of providers) {
  const response = await provider.generate({
    prompt: userQuery,
    personality: universalPCP, // Same PCP file works everywhere
    dimensions: ["v1", "v2"], // Include all personality dimensions
    model: "latest",
  });

  console.log(`${provider}:`, response.content);
}
```

---

## Performance Targets (v2.0 Vision)

| Metric               | V1.0         | V2.0 Target                   |
| -------------------- | ------------ | ----------------------------- |
| **Extraction Time**  | `<30s`       | `<60s` (with v2 dimensions)   |
| **File Size**        | `~50KB`      | `~100KB` (with v2 dimensions) |
| **Adapter Coverage** | 60 platforms | ∞ platforms via community     |
| **Language Support** | 8 languages  | Universal (all languages)     |

---

**Copyright © 2026 PCP Protocol Contributors**

**License**: MIT
