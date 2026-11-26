# Contributing to Idiomark-Fun

> **Status note (2026-11-25):** This document is planning/marketing-era content. Idiomark-Fun — the free public "community layer" with roasts, facts, and a playground — was never built. The locked product surface is the file format + engine only; nothing in this document reflects shipped software. Kept for heritage.

First off, thank you for considering contributing to Idiomark-Fun! It's people like you that make this project great.

---

## What is Idiomark-Fun?

Idiomark-Fun is the **community layer** of the Idiomark ecosystem. It provides:
- Public personality extraction from GitHub, Twitter, Reddit, etc.
- Fun personality "roasts" and facts
- A playground for experimenting with Idiomark files

**Key difference from Idiomark Cloud:** Idiomark-Fun is stateless, free, and MIT-licensed. No accounts, no data storage, just fun.

---

## Ways to Contribute

### 🐛 Report Bugs

Found a bug? [Open an issue](https://github.com/idiomark/idiomarkengine/issues/new?labels=bug,fun&template=bug_report.md) with:
- What you expected to happen
- What actually happened
- Steps to reproduce
- Browser/OS version

### 💡 Suggest Features

Have an idea? [Start a discussion](https://github.com/idiomark/idiomarkengine/discussions) first. We love:
- New platform adapters (Discord, Twitch, etc.)
- Fun layer improvements (better roasts, more facts)
- Accessibility improvements
- Performance optimizations

### 🔧 Submit Code

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run tests: `pnpm test`
5. Submit a pull request

---

## Development Setup

### Prerequisites

- Node.js 20+
- pnpm 8+

### Quick Start

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/idiomark.git
cd idiomark

# Install dependencies
pnpm install

# Start the fun API
pnpm -F @idiomark/api-fun dev

# Start the web playground
pnpm -F web dev
```

### Project Structure

```
packages/
├── api-fun/           # Fun API (extraction + fun layer)
│   ├── src/lib/       # Fun layer generators (roasts, facts)
│   └── src/routes/    # API endpoints
├── core/              # Protocol engine (shared)
├── extraction-service/# Extraction orchestration
└── adapters/          # Platform adapters
    ├── github/
    ├── twitter/
    └── ...

web/
├── app/playground/    # Fun playground UI
└── lib/               # Client utilities
```

---

## Code Style

We use automated tooling to keep things consistent:

```bash
# Lint check
pnpm lint

# Format code
pnpm format

# Type check
pnpm type-check

# Run all checks
pnpm check:all
```

### Conventions

| Type | Convention |
|------|------------|
| Files | `kebab-case.ts` |
| Components | `PascalCase.tsx` |
| Functions | `camelCase` |
| Constants | `SCREAMING_SNAKE_CASE` |
| Types | `PascalCase` |

### Commits

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(fun): add support for Mastodon profiles
fix(extract): handle empty GitHub repos gracefully
docs(readme): update setup instructions
refactor(adapters): simplify Twitter parsing
```

---

## Adding a New Platform Adapter

1. Create `packages/adapters/your-platform/`
2. Implement the adapter interface:

```typescript
// src/index.ts
import { PlatformAdapter, ExtractedData } from '@idiomark/core'

export class YourPlatformAdapter implements PlatformAdapter {
  platform = 'your-platform'

  async extract(username: string): Promise<ExtractedData> {
    // 1. Fetch public data from the platform
    // 2. Parse into standardized format
    // 3. Return ExtractedData
  }

  validateUsername(username: string): boolean {
    // Return true if username is valid for this platform
  }
}
```

3. Register in `packages/extraction-service/src/adapters.ts`
4. Add tests in `packages/adapters/your-platform/src/__tests__/`
5. Update docs

---

## Adding to the Fun Layer

The fun layer adds personality to extracted data. Located in `packages/api-fun/src/lib/fun-layer.ts`:

```typescript
// Add more roasts
const roasts = [
  "Your code reviews are longer than the actual PR...",
  // Add your creative roasts here
]

// Add more fun facts
const funFacts = [
  "Commits at 2x the average rate",
  // Add your fun facts here
]
```

### Fun Layer Guidelines

- Keep it playful, never mean-spirited
- Avoid sensitive topics (politics, religion, etc.)
- Focus on developer quirks and habits
- Make people smile, not uncomfortable

---

## Testing

```bash
# Run all tests
pnpm test

# Run tests for a specific package
pnpm -F @idiomark/api-fun test

# Run tests in watch mode
pnpm -F @idiomark/api-fun test -- --watch

# Generate coverage report
pnpm -F @idiomark/api-fun test -- --coverage
```

### Test Structure

```
packages/adapters/github/
├── src/
│   ├── index.ts
│   └── __tests__/
│       ├── index.test.ts
│       └── fixtures/
│           └── sample-data.json
```

---

## Pull Request Process

1. **Create a descriptive title** following conventional commits
2. **Fill out the PR template** completely
3. **Link related issues** (e.g., "Closes #123")
4. **Ensure all checks pass** (lint, type-check, test)
5. **Request review** from a maintainer
6. **Address feedback** promptly

### PR Checklist

- [ ] Code follows style conventions
- [ ] Tests added/updated for new functionality
- [ ] Documentation updated if needed
- [ ] Commit messages follow conventional commits
- [ ] No secrets or sensitive data included
- [ ] Self-review completed

---

## Code of Conduct

### Our Standards

- Be respectful and inclusive
- Welcome newcomers warmly
- Accept constructive criticism gracefully
- Focus on what's best for the community
- Show empathy towards others

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Public or private harassment
- Publishing others' private information
- Any unprofessional conduct

### Enforcement

Report issues to conduct@idiomark.protocol. All reports will be reviewed and investigated.

---

## Data Covenant

By contributing to Idiomark-Fun, you agree to the [Data Covenant](DATA_COVENANT.md):

- No cross-session correlation
- Algorithm transparency
- Data minimization
- User privacy first

---

## Questions?

- 💬 [GitHub Discussions](https://github.com/idiomark/idiomarkengine/discussions)
- 🐛 [Issue Tracker](https://github.com/idiomark/idiomarkengine/issues)
- 📧 Email: fun@idiomark.protocol

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🎉
