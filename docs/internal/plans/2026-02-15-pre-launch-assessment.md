# PCP Protocol Pre-Launch Assessment

**Date**: 2026-02-15
**Branch**: `feature/guest-session-management`
**Purpose**: Strategic assessment before going public

---

## Executive Summary

PCP Protocol is a monorepo with 200+ moving parts across protocol, product, platform, and business layers. The web build passes and looks polished, but documentation makes promises (npm packages) that don't exist yet. This creates a credibility gap that must be addressed before public launch.

---

## Current State

### What Works

| Component | Status | Notes |
|-----------|--------|-------|
| Web build | ✅ PASSES | 36 routes, compiles clean |
| Website UI | ✅ POLISHED | Professional appearance |
| CLI code | ✅ EXISTS | 10 commands in `packages/cli/src/commands/` |
| SDK code | ✅ EXISTS | Client, config, storage modules |
| Core package | ✅ EXISTS | Types, inference, extraction |
| 30+ adapters | ✅ SCAFFOLDED | Most are templates ready for implementation |

### What's Broken

| Component | Status | Notes |
|-----------|--------|-------|
| Monorepo build | ❌ FAILS | Turbo config: `pipeline` → `tasks` rename needed |
| @idiomark/cli on npm | ❌ NOT PUBLISHED | `npm install -g @idiomark/cli` returns 404 |
| @idiomark/sdk on npm | ❌ NOT PUBLISHED | `pnpm add @idiomark/sdk` returns 404 |
| Quickstart docs | ❌ BROKEN | Commands don't work for external users |
| API routes | ⚠️ MOCKS | Most return fake/placeholder data |

### The Credibility Gap

```
WEBSITE SAYS:              REALITY:
"Protocol v1.0 Stable"  →  Packages not published
"npm install -g @idiomark/cli" → 404 Not Found
```

**Result**: Immediate trust loss when new users try the quickstart.

---

## Three Strategic Approaches

### 1. ZUCK: "Move Fast, Ship Broken"

**Philosophy**: Launch now, fix in public, iterate fast.

**Current alignment**: Close - website makes promises, backend aspirational.

**Required actions**:
- Deploy website immediately
- Add "Alpha - Not Ready for Production" banner
- Change docs: "Clone from source" not "npm install"
- Build waitlist, collect emails
- Ship working pieces incrementally

**Risk**: Users try it, it breaks, they never return.

---

### 2. JOBS: "Perfect Before Reveal"

**Philosophy**: Nothing ships until core experience is flawless.

**Current alignment**: Not ready. Would require:
- Publish packages to npm
- Quickstart works for strangers
- Remove all mock data
- End-to-end flow verified

**Required actions**:
- Don't go public yet
- Fix monorepo build
- Publish @idiomark/cli, @idiomark/sdk
- One complete flow working end-to-end
- Reveal with "one more thing" energy

**Risk**: Never ship. Perfectionism paralysis.

---

### 3. MUSK: "Overpromise, Deliver Late, But Big"

**Philosophy**: Announce vision, collect interest, ship when ready.

**Current alignment**: Close - big vision, partial delivery.

**Required actions**:
- Website vision is fine as-is
- "Protocol v1.0 Stable" → "Protocol v1.0 Beta"
- "Install Now" → "Join Waitlist"
- Be transparent about what works vs coming
- Ship pieces as ready

**Risk**: People stop believing timelines.

---

## Recommended Fix Order

### Priority 1: Do Today

- [ ] Change "Protocol v1.0 Stable" → "Protocol v1.0 Beta"
- [ ] Add banner: "Early Access - Some features in development"
- [ ] Update quickstart: "Clone and build" instead of "npm install"
- [ ] Fix turbo config: rename `pipeline` to `tasks` in affected files

### Priority 2: This Week

- [ ] Publish @idiomark/cli to npm (even as 0.0.1-alpha)
- [ ] One complete flow working end-to-end for strangers
- [ ] Remove or clearly mark all mock API responses

### Priority 3: Before Real Launch

- [ ] All mock APIs → real implementations
- [ ] Publish @idiomark/sdk to npm
- [ ] Remove "Beta" labels
- [ ] Full quickstart verification with fresh environment

---

## Technical Debt Log

From git status on `feature/guest-session-management`:

**Deleted (cleanup needed)**:
- `docs/ADAPTERS.md`, `CLI.md`, `EXAMPLES.md`, etc.
- `packages/api-v0/` - entire legacy API
- `packages/web-v0/` - legacy web app

**Modified (uncommitted work)**:
- Guest session management in `packages/api/`
- User store, rate limiting, database utils
- CLI serve command
- Core inference and types

**New (untracked)**:
- 30+ adapter packages (scaffolded)
- `packages/api-access-control/`
- `packages/identity/`, `packages/mcp/`, `packages/storage/`
- `web/` - new Next.js frontend
- `docs-site/` - Docusaurus documentation

---

## Open Questions

1. **Which approach?** Zuck, Jobs, Musk, or hybrid?
2. **MVP scope?** What absolutely must work on day 1?
3. **Target audience?** Developers, end users, or both?
4. **Publishing timeline?** When do packages go to npm?

---

## References

- Web build: `cd web && npm run build` - PASSES
- Monorepo build: `npm run build` - FAILS (turbo config)
- CLI commands: `packages/cli/src/commands/`
- Quickstart docs: `docs-site/docs/quickstart.md`
- Landing page: `web/app/page.tsx`

---

*Assessment created for strategic discussion. Update as decisions are made.*
