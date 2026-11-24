# Idiomark - Personality Characterization Protocol

<div align="center">

```
╔═══════════════════════════════════════════════╗
║  Idiomark - Personality Characterization Protocol          ║
║  The missing standard for AI personality               ║
║  (No, not that one.)                                 ║
╚═══════════════════════════════════════════╝
```

</div>

> **A standardized format for capturing, storing, and consuming human personality traits for AI generation.**

---

## What is Idiomark?

**Idiomark** (Personality Characterization Protocol) is a JSON-based file format that describes a person's:

- 🗣️ **Voice & tone** - How they communicate
- 📝 **Writing patterns** - Sentence structure, emoji usage, punctuation
- 🧠 **Domain knowledge** - Expertise areas and technical depth
- 💭 **Values & beliefs** - What they care about
- 🧠 **Cognitive style** - How they think and solve problems
- 🎭 **Communication style** - Social dynamics and interaction patterns
- 🌊 **Big Five traits** - Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism

### Why Idiomark?

AI models generate generic responses by default. Idiomark files give AI **durable, portable personality profiles** that:

- ✅ Produce consistent, recognizable responses
- ✅ Capture subtle personality nuances (hedging, absolutist language, social dynamics)
- ✅ Enable personality portability across different AI systems
- ✅ Allow versioning and experimentation without breaking compatibility

---

## Quick Start

### Installation

```bash
# Install CLI
npm install -g @idiomark/cli

# Or use with a project
npm install @idiomark/core
```

### Basic Usage

```bash
# 1. Extract a personality from text
idiomark extract --twitter --github -o my-personality.idiomark.json

# 2. View the personality profile
idiomark info my-personality.idiomark.json

# 3. Chat with the personality
idiomark chat my-personality.idiomark.json

# 4. Start an inference server
idiomark serve my-personality.idiomark.json -p 3000
```

---

## Idiomark File Structure

```json
{
  "idiomark": "1.0.0",
  "id": "idiomark_abc123",
  "created": "2025-01-15T00:00:00Z",
  "updated": "2025-01-15T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Optional Name",
      "type": "human",
      "sources": ["twitter", "github"]
    },
    "extraction": {
      "date": "2025-01-15T00:00:00Z",
      "sample_size": 2500,
      "timeframe": {
        "from": "2024-10-15T00:00:00Z",
        "to": "2025-01-15T00:00:00Z"
      }
    }
  },
  "personality": {
    "voice": { ... },
    "patterns": { ... },
    "domains": [ ... ],
    "values": [ ... ],
    "knowledge": { ... }
  }
}
```

---

## Versioning Strategy: V1 Core + V2 Beta

Idiomark follows **Meta-style parallel development** - stable core and experimental features run simultaneously:

| Version      | Status        | Features                                                                             |
| ------------ | ------------- | ------------------------------------------------------------------------------------ |
| `1.x.x`      | **Stable**    | V1 Core personality dimensions (voice, patterns, domains, values, knowledge)         |
| `2.x.x-beta` | **Beta**      | V1 Core + Experimental dimensions (Big Five, linguistic markers, cognitive patterns) |
| `1.1.x`      | **Graduated** | Proven V2 features promoted to core                                                  |

**Key Principle:** Never break compatibility. V2 features are **optional** and **backward compatible**.

```json
// Idiomark file with V1 only (stable)
{
  "idiomark": "1.0.0",
  "personality": { "voice": ..., "patterns": ... }
}

// Idiomark file with V1 + V2 (beta)
{
  "idiomark": "2.0.0-beta",
  "personality": { "voice": ..., "patterns": ... },
  "personality_v2": {
    "big_five": { "openness": 0.8, ... },
    "linguistic_markers": { ... }
  }
}
```

See [V2 Usage](docs-site/docs/v2-usage.md) for complete experimental features documentation.

---

## Core Features

| Feature               | Description                                                |
| --------------------- | ---------------------------------------------------------- |
| **Extraction**        | Pull personality from GitHub, Twitter, Reddit, or raw text |
| **Validation**        | Verify Idiomark files against schema                            |
| **Consumption**       | Generate AI responses with personality injection           |
| **Inference Server**  | HTTP API for personality-powered responses                 |
| **Adapter Framework** | Build custom platform adapters                             |
| **V2 Experimental**   | Big Five, linguistic markers, cognitive patterns (beta)    |

---

## Idiomark Extensions (PEPs)

Idiomark supports **modular extensions** through Idiomark Enhancement Proposals (PEPs). These extend the core protocol for specific use cases while maintaining backwards compatibility.

### Available Extensions

| PEP                                                     | Name    | Status | Description                                                   |
| ------------------------------------------------------- | ------- | ------ | ------------------------------------------------------------- |
| **[PEP-0](docs-site/docs/whitepaper/peps/pep-0000.md)** | Idiomark-Fun | Final  | Viral personality minting tool for GitHub/Twitter             |
| **[PEP-1](docs-site/docs/whitepaper/peps/pep-0001.md)** | IdiomarkD    | Active | Development extension (coding style, workflow, tools)         |
| **[PEP-2](docs-site/docs/whitepaper/peps/pep-0002.md)** | IdiomarkH    | Draft  | Healthcare extension (patient communication, health literacy) |
| **[PEP-3](docs-site/docs/whitepaper/peps/pep-0003.md)** | IdiomarkA    | Draft  | Analytics extension (temporal tracking, comparative metrics)  |

### Using PEPs

PEPs are **optional extensions** that live in the `extensions` field:

```json
{
  "idiomark": "1.0.0",
  "personality": {
    // Core Idiomark fields
  },
  "extensions": {
    "idiomarkd": {
      "version": "1.0.0",
      "development": {
        "coding_style": {
          /* ... */
        },
        "workflow_patterns": {
          /* ... */
        }
      }
    }
  }
}
```

**Learn more:**

- [PEPs Overview](docs-site/docs/whitepaper/peps/index.md)
- [Protocol Versioning Guide](docs-site/docs/whitepaper/PROTOCOL-VERSIONING.md)
- [Propose a New PEP](docs-site/docs/whitepaper/peps/template.md)

---

## Documentation

**📚 [Documentation Index](docs/CONTENT-INDEX.md)** - Complete guide to all Idiomark documentation

| Document                                                        | Description                              |
| --------------------------------------------------------------- | ---------------------------------------- |
| [Documentation Index](docs/CONTENT-INDEX.md)                     | **Complete guide to all documentation**  |
| [Browser Extension](docs-site/docs/browser-extension.md)         | Inject personalities into ChatGPT/Claude |
| [Spec](docs-site/docs/spec.md)                                  | Full Idiomark file format specification       |
| [Quickstart](docs-site/docs/quickstart.md)                      | Getting started guide                    |
| [CLI Reference](docs/cli-reference.md)                           | CLI command reference                    |
| [SDK](docs-site/docs/sdk.md)                                    | Programmatic usage                       |
| [Adapters Guide](docs-site/docs/adapters-guide.md)              | Building adapters                        |
| [V2 Usage](docs-site/docs/v2-usage.md)                          | V2 experimental features guide           |
| [Standards](docs-site/docs/engineering/STANDARDS.md)            | Code quality standards                   |

See [docs/](docs/) or [docs-site/](docs-site/docs/) for complete documentation.

---

## CLI Commands

```bash
# Extract personality from platforms
idiomark extract --twitter --github -o my-personality.idiomark.json

# Validate a Idiomark file
idiomark validate my-personality.idiomark.json --strict

# View personality info
idiomark info my-personality.idiomark.json

# Interactive chat with personality
idiomark chat my-personality.idiomark.json

# Generate single response
idiomark respond my-personality.idiomark.json "What's your opinion on TypeScript?"

# Start inference server
idiomark serve my-personality.idiomark.json -p 3000

# Adapter commands
idiomark adapter create my-platform
idiomark adapter list
```

Run `idiomark --help` for all options.

---

## Programmatic Usage

```typescript
import { IdiomarkReader, loadIdiomarkFile, generateResponse } from "@idiomark/core";

// Load a Idiomark file
const reader = await IdiomarkReader.fromFile("./profile.idiomark.json", {
  provider: "anthropic",
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Generate a response
const result = await reader.respond("What's your opinion on React?");
console.log(result.content);

// Interactive chat
await reader.chat(async (input) => input);

// Get personality summary
const summary = reader.getPersonalitySummary();
console.log(summary);
```

---

## Development

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Run tests
pnpm test

# Test all adapters for structural compliance (no credentials needed)
pnpm test:adapters

# Test a specific adapter with real credentials
GITHUB_TOKEN=ghp_xxx pnpm test:adapter github

# Run the CLI locally (build first, then use the root script)
pnpm build
pnpm cli -- chat profile.idiomark.json
```

**Adapter Testing:** See [scripts/test-adapters/README.md](scripts/test-adapters/README.md) for detailed testing guide.

---

## Contributing

We welcome contributions! See:

- [CONTRIBUTING.md](CONTRIBUTING.md) - General contribution guidelines
- [Standards](docs-site/docs/engineering/STANDARDS.md) - Code standards

---

## Documentation locations

### Public Documentation
- **Main Docs:** [docs-site/](docs-site/) — Docusaurus site for the published documentation
- **PEPs:** [docs-site/docs/whitepaper/peps/](docs-site/docs/whitepaper/peps/) - Idiomark Enhancement Proposals

### Internal Documentation
- **Location:** [docs-internal/](docs-internal/)
- **Contents:** Plans, research, decisions, marketing materials
- **Warning:** ⚠️ Never publish to public sites

---

## Community

**We're an async-first team.** All technical discussion happens on GitHub where it's searchable, referenceable, and permanent.

| Channel                                                                           | Purpose                                         |
| --------------------------------------------------------------------------------- | ----------------------------------------------- |
| 🐛 **[GitHub Issues](https://github.com/idiomark/idiomarkengine/issues)**           | Bug reports, feature requests, breaking changes |
| 💬 **[GitHub Discussions](https://github.com/idiomark/idiomarkengine/discussions)** | Architecture questions, show-and-tell, ideas    |
| 📺 **[YouTube](https://youtube.com/@idiomarkprotocol)**                                | Tutorials, deep dives, build-in-public dev logs |
| 🐦 **[X/Twitter](https://twitter.com/idiomarkprotocol)**                               | Announcements, quick conversations              |

**No Discord.** We'll launch one when the community demonstrates a need for real-time chat. Until then: code speaks louder than chat.

---

## License

BUSL-1.1 — see [LICENSE](LICENSE). Source-available; converts to MIT on 2030-10-12.

---

## Links

- **npm**: [@idiomark/cli](https://www.npmjs.com/package/@idiomark/cli)
- **GitHub**: [idiomark](https://github.com/idiomark/idiomarkengine)
- **YouTube**: [@idiomarkprotocol](https://youtube.com/@idiomarkprotocol)
- **Twitter**: [@idiomarkprotocol](https://twitter.com/idiomarkprotocol)

---

<div align="center">

**Built with 🤍 by people who think AI should sound like you**

</div>
