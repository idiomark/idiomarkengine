# Idiomark Architecture

## Overview

The Idiomark ecosystem consists of two main categories:

1. **V1 Features** - Core protocol pages (part of main Idiomark)
2. **PEPs** - Protocol Extension Projects (standalone projects with their own identity)

---

## V1 Features

Core pages that are part of the main Idiomark:

| Route | Purpose |
|-------|---------|
| `/train` | Chat-based Idiomark creation from conversation |
| `/extract` | Data extraction for Idiomark generation |
| `/validate` | Idiomark file validation |

These use the main site's design system and navigation.

---

## PEPs (Protocol Extension Projects)

PEPs are standalone projects that extend the Idiomark ecosystem. Each has its own identity, theme, and purpose.

### Active PEPs

| Route | Name | Element | Purpose |
|-------|------|---------|---------|
| `/fun` | Idiomark-Fun | Fu (12) | Vibe coding playground for personality blocks |
| `/idiomarkd` | IdiomarkD | D (8) | Code personality analysis from code patterns |

### Future PEPs

| Route | Name | Element | Purpose |
|-------|------|---------|---------|
| `/idiomarkh` | IdiomarkH | H (1) | Human identity (consumer-facing, Facebook-like) |

### PEP Naming Convention

- **URLs**: Short, flat routes at root level (`/fun`, `/idiomarkd`, `/idiomarkh`)
- **Element Symbols**: Each PEP has a periodic table element symbol
- **Identity**: Each PEP has its own visual theme and branding

### Adding a New PEP

1. Create a new directory at `web/app/{pep-name}/`
2. Add the PEP to the navigation in `web/components/fun/fun-navigation.tsx`
3. Update main navigation in `web/components/navigation.tsx`
4. Create an element symbol and number for the PEP
5. Document the PEP in this file

---

## Deprecated Pages

| Route | Status | Notes |
|-------|--------|-------|
| `/playground` | Deprecated | Overscoped page. Functionality moved to `/fun`, `/idiomarkd`, `/train`. Files remain for backwards compatibility. |

---

## Component Structure

```
web/
├── app/
│   ├── fun/              # Idiomark-Fun PEP
│   ├── idiomarkd/             # IdiomarkD PEP
│   ├── train/            # V1 feature
│   ├── extract/          # V1 feature
│   ├── validate/         # V1 feature
│   └── playground/       # DEPRECATED (unlinked)
├── components/
│   ├── fun/              # Idiomark-Fun specific components
│   │   ├── fun-navigation.tsx
│   │   └── fun-logo.tsx
│   ├── navigation.tsx    # Main site navigation
│   └── footer.tsx        # Main site footer
```

---

## Design Philosophy

- **V1 Features**: Use the main site's "Archive" design system (refined, archival aesthetic)
- **PEPs**: Each has its own distinct personality:
  - **Fun**: "Internet Chaos" - playful, neon, chaotic energy
  - **IdiomarkD**: Developer-focused, cyan/blue, technical aesthetic
  - **IdiomarkH**: (Future) Consumer-facing, social network vibes

Each PEP should feel like its own mini-product while being part of the Idiomark ecosystem.
