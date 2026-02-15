# PCP v1.0 Architecture

**Current**: Production | **Version**: 1.0.0 | **Status**: Stable

---

## System Architecture Overview

The PCP Protocol v1.0 consists of **7 core packages** that work together to extract, store, and inject personality:

```
┌─────────────────────────────────────────────────────┐
│                    @pcp/core (Monorepo)                  │
│  • Extraction, validation, PCP format              │
│  • @pcp/adapters (60 platforms)                 │
│  • @pcp/analyzers                     │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│              @pcp/cli (Command Line)              │
│  • pcp extract (multi-platform)                     │
│  • pcp validate (schema check)                  │
│  • pcp chat (interactive)                       │
│  • pcp serve (inference server)                  │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│              @pcp/sdk (TypeScript SDK)              │
│  • PCPReader, PCPWriter classes                   │
│  • Provider-agnostic interface                  │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│               @pcp/web (Web Application)              │
│  • Demo: pcp-protocol.dev                       │
│  • Results viewer                                  │
└─────────────────────────────────────────────────────┘
```

---

## Component Responsibilities

| Component | Responsibility |
|-----------|---------------|
| **@pcp/core** | PCP file format, extraction logic, validation schema |
| **@pcp/adapters** | Platform integrations (Twitter, GitHub, Reddit, etc.) |
| **@pcp/cli** | Command-line interface for all operations |
| **@pcp/sdk** | TypeScript SDK for programmatic access |
| **@pcp/web** | Demo website and results viewer |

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
@pcp/cli
├── imports → @pcp/core (extraction, validation)
├── imports → @pcp/adapters (platform fetching)
└── outputs → PCP file (to disk or @pcp/storage)

@pcp/sdk
├── imports → @pcp/core (PCPReader, PCPWriter)
├── imports → @pcp/adapters (optional direct usage)
└── exports → Easy API for developers
```

---

**Copyright © 2026 PCP Protocol Contributors**

**License**: MIT
EOFMK'
echo "v1/architecture.md created"
