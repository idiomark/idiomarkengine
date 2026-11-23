# PCP Naming Unification Design

**Date:** 2026-02-16
**Status:** Approved
**Purpose:** Resolve naming confusion between PEPs, Extensions, and Elements

---

## Problem Statement

PCP has three overlapping naming systems for the same concepts:

| Current Term | Where It's Used | What It Means |
|--------------|-----------------|---------------|
| **PEPs** | `peps-site/`, docs, code | PCP Protocol Extensions (governance) |
| **Extensions** | Technical docs | Implemented protocol add-ons |
| **Elements** | GUI, periodic table | Visual brand symbols |

This creates confusion for:
- Developers reading docs that reference PEPs
- Users seeing "Elements" in the GUI but "Extensions" in docs
- Contributors unsure which naming to use
- Code that uses `PEP_` prefixes for what are visually "elements"

---

## Design Decision

**Three layers, three audiences, no leaks.**

| Layer | Purpose | Naming | Visibility |
|-------|---------|--------|------------|
| **Technical** | Code, APIs, schemas | Extensions (`pcpd`, `pcp-fun`) | Developers |
| **Brand** | GUI, marketing, visual identity | Elements (P, D, Fu, Gg) | Public |
| **Governance** | Internal planning | Proposals (`proposals/001-...`) | Contributors only |

### Key Principle

PEPs as a public-facing concept are retired. The protocol is in solo development; governance branding is premature. When a community forms, a proposal process can be added.

---

## What Gets Removed

### 1. PEPs as a Public Concept

- `peps-site/` directory → archive or redirect
- `peps.pcp.sh` domain → redirect to `pcp.sh/docs`
- PEP-XXXX numbering in documentation → remove
- "PEPs" as a user-facing term → remove

### 2. PEP Naming in Code

| Current | New |
|---------|-----|
| `PEPIcon` | `ElementIcon` |
| `PEP_CONFIGS` | `ELEMENT_CONFIGS` |
| `PEPSymbol` | `ElementSymbol` |
| `pep-icon.tsx` | `element-icon.tsx` |
| `pep-logo.tsx` | `element-logo.tsx` |

---

## What Stays

### 1. Extensions (Technical Layer)

- Documentation path: `docs/extensions/`
- JSON schema field: `"extensions": { "pcpd": {...} }`
- Package names: `@idiomark/pcpd`, `@idiomark/fun`
- Technical discussion

### 2. Elements (Brand Layer)

- `/elements` page (periodic table visualization)
- Element symbols in GUI (P, D, Fu, Gg)
- Brand ecosystem documentation (`brand/ECOSYSTEM.md`)
- Visual identity system

### 3. Proposals (Governance Layer - New)

- New folder: `docs/proposals/`
- Simple naming: `001-pcpd-spec.md`
- No branding, no separate site
- For internal planning only

---

## Documentation Structure After Changes

```
docs/
├── proposals/              # Internal governance (new)
│   ├── 001-pcpd-spec.md
│   └── 002-pcpg-spec.md
├── extensions/             # Technical guides (stays)
│   ├── pcpd/
│   ├── pcp-fun/
│   └── pcpg/
└── ...

web/
├── app/
│   └── elements/           # Periodic table page (stays)
├── components/
│   ├── element-icon.tsx    # Renamed from pep-icon
│   └── element-logo.tsx    # Renamed from pep-logo
└── ...

brand/
├── ECOSYSTEM.md            # Element definitions (stays)
└── ...
```

---

## Migration Steps

1. **Rename code components**
   - `PEPIcon` → `ElementIcon`
   - `PEP_CONFIGS` → `ELEMENT_CONFIGS`
   - `PEPSymbol` → `ElementSymbol`
   - Update all imports and references

2. **Rename files**
   - `pep-icon.tsx` → `element-icon.tsx`
   - `pep-logo.tsx` → `element-logo.tsx`

3. **Archive PEPs site**
   - Move `peps-site/` to archive or delete
   - Set up redirect from `peps.pcp.sh` to `pcp.sh/docs`

4. **Create proposals folder**
   - Create `docs/proposals/`
   - Move any useful PEP content to proposals (unbranded)
   - Use simple numbering: `001-name.md`

5. **Update documentation**
   - Replace "PEP" references with "extension" or "proposal"
   - Ensure consistency across all docs
   - Update README.md

6. **Keep periodic table**
   - `/elements` page remains
   - Update component references
   - Ensure symbols (P, D, Fu) work with renamed components

---

## Files Affected

### Rename Required
- `web/components/pep-icon.tsx` → `element-icon.tsx`
- `web/components/pep-logo.tsx` → `element-logo.tsx`

### Code Updates Required
- `web/app/elements/page.tsx` - update imports
- `web/app/core/page.tsx` - update imports
- `web/app/labs/page.tsx` - update imports
- `web/app/pcpd/page.tsx` - update imports
- `web/app/pcpg/page.tsx` - update imports
- `web/app/fun/page.tsx` - update imports
- `web/components/navigation.tsx` - update imports
- `web/components/footer.tsx` - update imports

### Archive/Remove
- `peps-site/` directory
- `docs-site/docs/whitepaper/peps/` (or convert to proposals)

### Create
- `docs/proposals/` directory
- Initial proposal files (migrated from PEPs if useful)

---

## Success Criteria

- [ ] No `PEP` references in code (except historical/proposal context)
- [ ] `peps-site/` archived or removed
- [ ] `docs/proposals/` created with unbranded proposal files
- [ ] Periodic table page works with renamed components
- [ ] Documentation uses "extensions" consistently for technical content
- [ ] Documentation uses "elements" consistently for visual/brand content

---

## Rationale

### Why Retire PEPs?

1. **Solo development** - No community to govern yet
2. **Premature branding** - Creates confusion without adding value
3. **Maintenance burden** - Separate site, separate docs, separate context
4. **Can add later** - When community forms, proposal process can be formalized

### Why Keep Elements?

1. **Visual differentiation** - Periodic table is distinctive and memorable
2. **Roadmap visualization** - Each element is a placeholder for future work
3. **Brand asset** - Creates a sense of discovery and collection
4. **Doesn't leak** - As long as it stays in the brand layer

### Why Keep Extensions?

1. **Technical accuracy** - That's what they are
2. **Developer expectation** - Matches patterns from other protocols
3. **Already established** - Used in JSON schema and code

---

## Future Considerations

When PCP has active contributors who want to propose extensions:
- Create a formal proposal process
- Consider bringing back branded governance if community size warrants it
- Until then, `docs/proposals/` with simple markdown files is sufficient
