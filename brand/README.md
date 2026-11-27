# Idiomark Protocol Brand Ecosystem

> **Canonical palette note (2026-11-26):** Preservation Gold `#C9A86C` is DROPPED as the canonical accent (Jordan ruling). The canonical identity is the idiomark.org site theme (Paper `#F3EEE4` / Ink `#1C1B19` / Seal `#B8402A`, EB Garamond + IBM Plex Mono — see [GUIDELINES.md](./GUIDELINES.md)). The per-element color catalog below is heritage/reference only.

## The Periodic Identity System

The Idiomark Protocol uses a periodic table-inspired brand system where each sub-brand is represented as a distinct "element" with its own symbol, color scheme, and visual identity while maintaining cohesive design DNA.

---

## Element Grid

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  IDIOMARK PROTOCOL ECOSYSTEM                                                      │
├─────────────┬─────────────┬─────────────┬─────────────┬─────────────┬───────┤
│             │             │             │             │             │       │
│   ┌───┐     │   ┌───┐     │   ┌───┐     │   ┌───┐     │   ┌───┐     │  ...  │
│   │ P │     │   │Fn │     │   │Lx │     │   │ D │     │   │Ex │     │       │
│   └───┘     │   └───┘     │   └───┘     │   └───┘     │   └───┘     │       │
│   Gold      │   Green     │   Purple    │   Blue      │   Amber     │       │
│  Protocol   │   Fund      │   Labs      │   Idiomarkd │  Elements   │       │
│             │             │             │             │             │       │
└─────────────┴─────────────┴─────────────┴─────────────┴─────────────┴───────┘
```

---

## Quick Reference

| Symbol | Brand | Color | Hex | Purpose | Folder |
|:------:|:------|:------|:----|:--------|:-------|
| **P** | Idiomark Protocol | Preservation Gold | `#C9A86C` | Core protocol | [idiomark-protocol/](./idiomark-protocol/) |
| **Fu** | Idiomark Fun | Neon Magenta | `#FF00FF` | Playground, hook | [idiomark-fun/](./idiomark-fun/) |
| **H** | Idiomark Human | Verification Blue | `#3B82F6` | Human verification | [idiomarkh/](./idiomarkh/) |
| **Fn** | Idiomark Fund | Vault Green | `#4A9B7F` | Treasury, funding | [idiomark-fund/](./idiomark-fund/) |
| **Lx** | Idiomark Labs | Catalyst Purple | `#8B6BB5` | R&D, experimental | [idiomark-labs/](./idiomark-labs/) |
| **D** | Idiomarkd | Stream Blue | `#5B8DBE` | Data layer | [idiomarkd/](./idiomarkd/) |
| **Ex** | Elements | Terminal Green | `#00FF41` | Protocol extensions | [elements/](./elements/) |
| **M** | MCL | Silicon Silver | `#B8BFC6` | Machine learning | [mcl/](./mcl/) |

---

## Design System

### Shared DNA

Every element shares:
- **DNA Dot Pattern** - Scientific/archival texture
- **Corner Accent Marks** - Top corners only, 3px stroke
- **Serif Monogram** - Crimson Pro, centered
- **Border Frame** - 2px stroke, primary color
- **Near-Black Background** - Hue-tinted undertone

### Typography (All Brands)

| Font | Role | Example |
|:-----|:-----|:--------|
| Crimson Pro | Monograms, display | `P`, `Fn`, `Lx` |
| Instrument Sans | UI text, labels | `IDIOMARK PROTOCOL` |
| IBM Plex Mono | Metadata, code | `DIGITAL ARCHEOLOGY` |

---

## File Structure

```
brand/
├── README.md                    (this file)
├── ECOSYSTEM.md                 (full system spec)
├── GUIDELINES.md                (main brand guidelines)
│
├── idiomark-protocol/                (core brand)
│   ├── README.md
│   ├── logos/
│   │   ├── logo-primary.svg
│   │   ├── logo-monochrome-light.svg
│   │   └── wordmark-horizontal.svg
│   └── colors.md
│
├── idiomark-fun/                     (playground/hook)
│   └── ... (same structure)
│
├── idiomark-fund/                    (treasury)
│   ├── README.md
│   ├── logos/
│   │   ├── logo-primary.svg
│   │   ├── logo-monochrome-light.svg
│   │   └── wordmark-horizontal.svg
│   └── colors.md
│
├── idiomark-labs/                    (experimental)
│   └── ... (same structure)
│
├── idiomarkd/                        (data layer)
│   └── ... (same structure)
│
├── elements/                    (extensions)
│   └── ... (same structure)
│
└── mcl/                         (mobile)
    └── ... (same structure)
```

---

## Creating New Elements

To add a new sub-brand:

1. **Choose a symbol** (1-2 letters, unique)
2. **Define purpose** (clear functional role)
3. **Select color** (hue based on function)
4. **Create background** (near-black with hue tint)
5. **Generate logos** using the template in ECOSYSTEM.md
6. **Create brand kit folder** following the structure above

### Color Selection Guide

| Function | Hue Range | Example |
|:---------|:----------|:--------|
| Playful/Hook | 300° (magenta) | Fun |
| Verification | 210° (blue) | Human |
| Financial | 140-160° (green) | Fund |
| Experimental | 260-280° (purple) | Labs |
| Data/Infrastructure | 200-220° (blue) | Idiomarkd |
| Developer | 120° (terminal green) | Elements |
| Machine Learning | 0° (metallic silver) | MCL |
| Core/Foundation | 40-50° (gold) | Protocol |

---

## Unified Element Logo

The unified Element logo combines all elements into a single mark representing the entire Idiomark Protocol ecosystem.

### Files

| File | Use Case | Layout |
|:-----|:---------|:-------|
| `element-logo.svg` | Documentation, presentations | Grid with P prominent |
| `element-logo-horizontal.svg` | Headers, navigation bars | Single row strip |

### Layout

The unified logo features **P (Protocol)** larger and more prominent, with the other elements arranged around it. This hierarchy reinforces that P is the core/foundation of the ecosystem.

### React Component

For web applications, use the `ElementLogo` component from `web/components/element-logo.tsx`:

```tsx
import { ElementLogo } from '@/components/element-logo'

// Full grid layout
<ElementLogo variant="full" size="md" />

// Compact 3x2 grid
<ElementLogo variant="compact" size="sm" />

// Horizontal strip
<ElementLogo variant="horizontal" size="md" />
```

---

## Export Guidelines

### SVG (Web/Scalable)
- Use SVGO for optimization
- Keep pattern IDs unique (e.g., `dnaFund`, `dnaLabs`)
- Maintain viewBox="0 0 100 100"

### PNG (Social/Favicons)
- Export at: 512, 256, 128, 64, 32px
- Provide @2x for retina: 1024, 512, 256, 128, 64px
- Use transparent backgrounds for overlays

### App Icons
- iOS: 1024x1024 (no alpha)
- Android: 512x512 (adaptive icon safe zone)
- Maintain 10% padding on all sides

---

## Contact

For brand questions or new element requests:
- Open an issue in the Idiomark Protocol repository
- Tag with `brand` label

---

[ ARCHIVE METADATA ]
**Protocol**: Idiomark Brand Ecosystem
**Version**: 1.0
**Created**: FEB 2026
**Status**: ACTIVE
**Elements**: 8
