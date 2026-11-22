# PCP v1.0 Architecture

**Current**: Production | **Version**: 1.0.0 | **Status**: Stable

---

## System Architecture Overview

The PCP Protocol v1.0 consists of **7 core packages** that work together to extract, store, and inject personality:

```
┌─────────────────────────────────────────────────────┐
│                    @idiomark/core (Monorepo)                  │
│  • Extraction, validation, PCP format              │
│  • @idiomark/adapters (60 platforms)                 │
│  • @idiomark/analyzers                     │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│              @idiomark/cli (Command Line)              │
│  • pcp extract (multi-platform)                     │
│  • pcp validate (schema check)                  │
│  • pcp chat (interactive)                       │
│  • pcp serve (inference server)                  │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│              @idiomark/sdk (TypeScript SDK)              │
│  • IdiomarkReader, PCPWriter classes                   │
│  • Provider-agnostic interface                  │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│               @idiomark/web (Web Application)              │
│  • Demo: pcp-protocol.dev                       │
│  • Results viewer                                  │
└─────────────────────────────────────────────────────┘
```

---

## Component Responsibilities

| Component | Responsibility |
|-----------|---------------|
| **@idiomark/core** | PCP file format, extraction logic, validation schema |
| **@idiomark/adapters** | Platform integrations (Twitter, GitHub, Reddit, etc.) |
| **@idiomark/cli** | Command-line interface for all operations |
| **@idiomark/sdk** | TypeScript SDK for programmatic access |
| **@idiomark/web** | Demo website and results viewer |

---

## Data Flow

```
User → CLI → Adapter(s) → Raw Content → Analyzer → PCP File v1.0
```

### Step-by-Step

1. **User runs**: `pcp extract --twitter --github`
2. **CLI initializes** adapters with OAuth credentials
3. **Adapters fetch** recent content (posts, comments, commits)
4. **Analyzer processes** content with NLP + LLM analysis
5. **PCP file generated** with personality dimensions
6. **User validates**: `pcp validate personality.pcp.json`

---

## Package Interactions

```
@idiomark/cli
├── imports → @idiomark/core (extraction, validation)
├── imports → @idiomark/adapters (platform fetching)
└── outputs → PCP file (to disk or @idiomark/storage)

@idiomark/sdk
├── imports → @idiomark/core (IdiomarkReader, PCPWriter)
├── imports → @idiomark/adapters (optional direct usage)
└── exports → Easy API for developers
```

---

**Copyright © 2026 PCP Protocol Contributors**

**License**: MIT
EOFMK'
echo "v1/architecture.md created"
