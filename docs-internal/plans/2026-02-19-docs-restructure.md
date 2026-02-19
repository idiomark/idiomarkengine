# Documentation Restructure Plan

**Date:** 2026-02-19
**Status:** Approved
**Goal:** Separate internal docs from public docs, clean up redundant sites

---

## Executive Summary

Current state: 6 Docusaurus instances, duplicate docs, mixed internal/public content.

Target state: 2 public sites + 1 internal folder, clear separation, zero duplicates.

---

## Phase 1: Kill the Dead (Low Risk)

### 1.1 Delete Unused Docusaurus Sites

| Path | Reason | Action |
|------|--------|--------|
| `archive/peps-site/` | Archived duplicate | DELETE entirely |
| `packages/pep-docs/` | Unused template | DELETE entirely |
| `packages/docs/classic/` | Old template | DELETE entirely |

**Commands:**
```bash
rm -rf archive/peps-site/
rm -rf packages/pep-docs/
rm -rf packages/docs/classic/
```

### 1.2 Delete packages/docs/

**Decision:** KILL - Single docs site is enough.

**Commands:**
```bash
rm -rf packages/docs/
```

**Follow-up:** Configure redirect docs.pcp.dev → pcp.sh/docs in DNS/Vercel

---

## Phase 2: Create Internal Docs Structure

### 2.1 Create docs-internal/ Directory

```
docs-internal/
├── README.md               # ⚠️ INTERNAL - DO NOT PUBLISH
├── SECURITY.md             # What to do if leaked
├── plans/                  # Strategic plans
│   └── (move from docs/plans/)
├── research/               # Competitive research
│   └── (move from docs/research/)
├── publications/           # Marketing materials
│   └── (move from docs/publications/)
├── decisions/              # ADRs and decision logs
│   └── (move from docs/proposals/)
└── sessions/               # Session notes, handoffs
    └── (move from docs/auth/HANDOFF-*.md)
```

### 2.2 Create docs-internal/README.md

```markdown
# Internal Documentation

⚠️ **CONFIDENTIAL - DO NOT PUBLISH**

This folder contains internal documentation that must NEVER be published to public doc sites.

## What Goes Here

- Strategic plans and roadmaps
- Competitive research and analysis
- Marketing materials and positioning
- Internal decision logs (ADRs)
- Session handoffs and notes

## What Does NOT Go Here

- API documentation
- User guides
- Public specifications
- Package documentation

## If You Accidentally Commit Sensitive Info

1. Do NOT push to remote
2. Contact security team immediately
3. Follow SECURITY.md procedures
```

### 2.3 Create docs-internal/SECURITY.md

```markdown
# Internal Docs Security Procedures

## Leak Prevention

These folders are excluded from public doc builds:
- docs-internal/
- docs/plans/
- docs/research/
- docs/publications/

## If Content Is Accidentally Published

1. **Immediate:** Take down the affected page/site
2. **Within 1 hour:** Rotate any exposed credentials
3. **Within 24 hours:** Post-mortem and process fix
4. **Document:** Add to incident log

## Pre-Deploy Safety Check

CI will fail if internal content detected in build output.
```

---

## Phase 3: Move Internal Content

### 3.1 Move Plans

```bash
# Move plans to internal
mv docs/plans/ docs-internal/plans/

# Keep empty folder with .gitkeep for workspace awareness
mkdir -p docs/plans/
echo "# See docs-internal/plans/ for internal plans" > docs/plans/README.md
```

### 3.2 Move Research

```bash
mv docs/research/ docs-internal/research/
mkdir -p docs/research/
echo "# See docs-internal/research/ for internal research" > docs/research/README.md
```

### 3.3 Move Publications

```bash
mv docs/publications/ docs-internal/publications/
mkdir -p docs/publications/
echo "# See docs-internal/publications/ for internal materials" > docs/publications/README.md
```

### 3.4 Move Proposals/ADRs

```bash
mv docs/proposals/ docs-internal/decisions/
```

### 3.5 Move Session Notes

```bash
mkdir -p docs-internal/sessions/
mv docs/auth/HANDOFF-*.md docs-internal/sessions/
```

---

## Phase 4: Consolidate Public Docs

### 4.1 Update docs-site Structure

Target structure:
```
docs-site/
├── docusaurus.config.ts
├── sidebars.ts
├── docs/
│   ├── intro.md
│   ├── api/
│   │   ├── reference.md          ← from docs/API_REFERENCE.md
│   │   ├── posts.md              ← from docs/POSTS_API.md
│   │   └── threads.md            ← from docs/THREADS_API.md
│   ├── guides/
│   │   ├── getting-started.md    ← from docs/IMPLEMENTATION-GUIDE.md
│   │   └── testing.md
│   ├── auth/
│   │   ├── quickstart.md         ← from docs/AUTH_QUICKSTART.md
│   │   ├── architecture.md       ← from docs/AUTH_ARCHITECTURE.md
│   │   └── deployment.md         ← from docs/AUTH_DEPLOYMENT.md
│   ├── packages/
│   │   ├── pcpd/
│   │   │   ├── getting-started.md  ← from docs/pcpd/
│   │   │   ├── api-reference.md
│   │   │   └── testing.md
│   │   └── pcpg/
│   │       ├── getting-started.md  ← from docs/pcpg/
│   │       ├── api-reference.md
│   │       └── testing.md
│   ├── cloud/
│   │   └── (from docs/cloud/)
│   └── spec/
│       └── pcp-format.md         ← NEW: Public spec
└── ...
```

### 4.2 Move Public Docs

```bash
# API docs
mv docs/API_REFERENCE.md docs-site/docs/api/reference.md
mv docs/POSTS_API.md docs-site/docs/api/posts.md
mv docs/THREADS_API.md docs-site/docs/api/threads.md

# Guides
mv docs/IMPLEMENTATION-GUIDE.md docs-site/docs/guides/getting-started.md

# Auth docs
mv docs/AUTH_QUICKSTART.md docs-site/docs/auth/quickstart.md
mv docs/AUTH_ARCHITECTURE.md docs-site/docs/auth/architecture.md
mv docs/AUTH_DEPLOYMENT.md docs-site/docs/auth/deployment.md
mv docs/AUTH_DEVELOPER.md docs-site/docs/auth/developer.md

# Package docs
cp -r docs/pcpd/* docs-site/docs/packages/pcpd/
cp -r docs/pcpg/* docs-site/docs/packages/pcpg/

# Cloud docs
cp -r docs/cloud/* docs-site/docs/cloud/
```

### 4.3 Fix Duplicates

```bash
# Remove duplicate AUTH_QUICKSTART from auth folder
rm docs/auth/AUTH-QUICKSTART.md

# Fix typo filename
rm docs/AUTH_ECURITY.md  # Typo, content should be in SECURITY.md

# Remove duplicate API.md (keep API_REFERENCE.md as source of truth)
rm docs/API.md
```

---

## Phase 5: Update Docusaurus Config

### 5.1 Update docs-site/docusaurus.config.ts

```typescript
const config = {
  // ...existing config

  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          path: '../docs',  // Point to docs folder
          sidebarPath: './sidebars.ts',
          // EXPLICITLY exclude internal content
          exclude: [
            '**/plans/**',
            '**/research/**',
            '**/publications/**',
            '**/proposals/**',
            '**/blog/**',  // If not using Docusaurus blog
            '**/*.internal.*',
          ],
        },
      },
    ],
  ],
};
```

### 5.2 Update sidebars.ts

```typescript
const sidebars = {
  docs: [
    'intro',
    {
      type: 'category',
      label: 'API Reference',
      items: [
        'api/reference',
        'api/posts',
        'api/threads',
      ],
    },
    {
      type: 'category',
      label: 'Guides',
      items: [
        'guides/getting-started',
        'guides/testing',
      ],
    },
    {
      type: 'category',
      label: 'Authentication',
      items: [
        'auth/quickstart',
        'auth/architecture',
        'auth/deployment',
        'auth/developer',
      ],
    },
    {
      type: 'category',
      label: 'Packages',
      items: [
        {
          type: 'category',
          label: 'PCPD',
          items: ['packages/pcpd/getting-started', 'packages/pcpd/api-reference', 'packages/pcpd/testing'],
        },
        {
          type: 'category',
          label: 'PCPG',
          items: ['packages/pcpg/getting-started', 'packages/pcpg/api-reference', 'packages/pcpg/testing'],
        },
      ],
    },
    {
      type: 'category',
      label: 'Cloud',
      items: ['cloud/index', 'cloud/api', 'cloud/security'],
    },
    {
      type: 'category',
      label: 'Specification',
      items: ['spec/pcp-format'],
    },
  ],
};
```

---

## Phase 6: Add CI Safety Check

### 6.1 Create Pre-Deploy Check Script

Create `scripts/check-internal-leaks.sh`:

```bash
#!/bin/bash
# Pre-deploy check: Fail if internal content detected in build output

set -e

BUILD_DIR="${1:-docs-site/build}"

# Patterns that should NEVER appear in public docs
PATTERNS=(
  "INTERNAL"
  "CONFIDENTIAL"
  "competitor"
  "kill-sheet"
  "evidence-arsenal"
  "strategic-design"
  "licensing-strategy"
)

echo "Checking $BUILD_DIR for internal content..."

for pattern in "${PATTERNS[@]}"; do
  if grep -ri "$pattern" "$BUILD_DIR" > /dev/null 2>&1; then
    echo "❌ FAIL: Found internal content matching '$pattern'"
    grep -ri "$pattern" "$BUILD_DIR"
    exit 1
  fi
done

echo "✅ PASS: No internal content found in build"
exit 0
```

### 6.2 Add to CI Workflow

Update `.github/workflows/docs.yml`:

```yaml
name: Docs Build

on:
  push:
    branches: [main]
    paths:
      - 'docs-site/**'
      - 'docs/**'
      - 'docs-internal/**'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: cd docs-site && npm ci

      - name: Build docs
        run: cd docs-site && npm run build

      - name: Check for internal content leaks
        run: chmod +x scripts/check-internal-leaks.sh && ./scripts/check-internal-leaks.sh docs-site/build

      - name: Deploy
        if: github.ref == 'refs/heads/main'
        run: # Your deploy command
```

---

## Phase 7: Clean Up Remaining docs/ Folder

### 7.1 Final docs/ Structure

After cleanup, `docs/` should only contain:

```
docs/
├── README.md              # "See docs-site/ for public docs"
├── pcpd/                  # Symlink or redirect to docs-site
├── pcpg/                  # Symlink or redirect to docs-site
├── blog/                  # If using, otherwise delete
├── papers/                # Public whitepapers → move to docs-site
├── whitepaper/            # Public whitepaper → move to docs-site
└── auth/                  # Only non-sensitive, non-duplicate files
```

### 7.2 Integrate Blog

Move existing blog posts into docs-site:

```bash
# Create blog directory in docs-site
mkdir -p docs-site/blog/

# Move blog posts
mv docs/blog/*.md docs-site/blog/
```

Then enable blog in `docs-site/docusaurus.config.ts`:
```typescript
blog: {
  path: './blog',
  blogTitle: 'PCP Blog',
  blogDescription: 'Updates and announcements',
},
```

### 7.3 Remove Moved Files

After verifying docs-site builds correctly:

```bash
# Remove files that were moved to docs-site
rm docs/API_REFERENCE.md
rm docs/API.md
rm docs/AUTH_API_REFERENCE.md
rm docs/AUTH_ARCHITECTURE.md
rm docs/AUTH_DEPLOYMENT.md
rm docs/AUTH_DEVELOPER.md
rm docs/AUTH_QUICKSTART.md
rm docs/IMPLEMENTATION-GUIDE.md
rm docs/POSTS_API.md
rm docs/THREADS_API.md

# Move public papers to docs-site
mv docs/papers/ docs-site/docs/papers/
mv docs/whitepaper/ docs-site/docs/whitepaper/
```

---

## Phase 8: Update Root README

Add documentation section to root README.md:

```markdown
## Documentation

### Public Documentation
- **Main Docs:** [docs-site/](docs-site/) → https://pcp.sh/docs
- **PEPs:** [peps-site/](peps-site/) → https://pcp.sh/peps

### Internal Documentation
- **Location:** [docs-internal/](docs-internal/)
- **Contents:** Plans, research, decisions, marketing materials
- **Warning:** ⚠️ Never publish to public sites

### Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.
```

---

## Verification Checklist

After completing all phases:

- [ ] `docs-site/` builds successfully
- [ ] `peps-site/` builds successfully
- [ ] No internal content in build output (run check script)
- [ ] All public docs accessible from docs-site
- [ ] Internal docs only in docs-internal/
- [ ] No duplicate files remain
- [ ] CI pipeline passes
- [ ] Dead Docusaurus sites deleted
- [ ] README updated with new structure

---

## Rollback Plan

If something goes wrong:

1. **Before starting:** Create backup branch
   ```bash
   git checkout -b backup/docs-before-restructure
   git push origin backup/docs-before-restructure
   ```

2. **If build fails:** Revert the config changes
   ```bash
   git checkout HEAD~1 -- docs-site/docusaurus.config.ts
   ```

3. **If content lost:** Restore from backup branch
   ```bash
   git checkout backup/docs-before-restructure -- docs/
   ```

---

## Timeline

| Phase | Duration | Risk |
|-------|----------|------|
| Phase 1: Kill dead sites | 10 min | Low |
| Phase 2: Create internal structure | 15 min | Low |
| Phase 3: Move internal content | 20 min | Low |
| Phase 4: Consolidate public docs | 30 min | Medium |
| Phase 5: Update Docusaurus config | 15 min | Medium |
| Phase 6: Add CI safety check | 15 min | Low |
| Phase 7: Clean up docs/ | 10 min | Low |
| Phase 8: Update README | 5 min | Low |

**Total: ~2 hours**

---

## Decisions Made

1. **packages/docs/** → **KILL** - redirect docs.pcp.dev → pcp.sh/docs
2. **docs/blog/** → **INTEGRATE** into docs-site/blog/

---

## Remaining Question

1. **docs/auth/ remaining files?**
   - Review each file for public vs internal classification
   - Move accordingly

---

*This plan preserves all content while creating clear separation between internal and public documentation.*
