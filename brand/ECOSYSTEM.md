# Idiomark Protocol: Brand Ecosystem System

> **Canonical palette note (2026-11-26):** Preservation Gold `#C9A86C` / Archival Black `#0A0C0F` are DROPPED as canonical values (Jordan ruling). Canonical identity = idiomark.org site theme (Paper `#F3EEE4` / Ink `#1C1B19` / Seal `#B8402A` — see [GUIDELINES.md](./GUIDELINES.md)). Element palette assignments below are heritage/reference only.

## [ PERIODIC IDENTITY ] - V1.0 STABLE

### 1. Ecosystem Philosophy

Just as the Periodic Table organizes elements by their properties, the Idiomark Ecosystem organizes sub-brands by their function. Each sub-brand receives:

- A unique **element symbol** (1-2 letter monogram)
- A distinct **color scheme** tied to its purpose
- The same **archival design DNA** (corner marks, grid patterns, typography)

This creates instant visual recognition while allowing functional differentiation.

---

### 2. The Element Grid

| Symbol | Sub-Brand | Purpose | Primary Color | Secondary |
|:------:|:----------|:--------|:--------------|:----------|
| **P** | Idiomark Protocol | Core protocol | Preservation Gold `#C9A86C` | Archival Black `#0A0C0F` |
| **Fu** | Idiomark Fun | Playground/hook | Neon Magenta `#FF00FF` | Chaos Void `#12121C` |
| **H** | Idiomark Human | Human verification | Verification Blue `#3B82F6` | Passport Black `#0A0E14` |
| **Fn** | Idiomark Fund | Funding/treasury | Vault Green `#4A9B7F` | Ledger Black `#0D1210` |
| **Lx** | Idiomark Labs | R&D/experimental | Catalyst Purple `#8B6BB5` | Void Black `#110C14` |
| **D** | Idiomarkd | Developer API / Tools | Terminal Green `#00FF41` | Terminal Black `#0D1117` |
| **Ep** | PEPs | Developer proposals | Silver `#B8BFC6` | Slate Black `#12151A` |
| **M** | MCL | Machine learning | Silicon Silver `#B8BFC6` | Chip Black `#1A1D21` |
| **Gg** | Idiomarkg | Gaming profiles | Gaming Purple `#8B5CF6` | Gaming Dark `#0F0A14` |
| **V** | Idiomarkv | Voting/governance | Action Orange `#FF8C00` | Ember Black `#0F0A05` |
| **Ff** | Idiomarkf | Forms/sign-up | Pure White `#FFFFFF` | Near Black `#080808` |
| **S** | Idiomarks | Store/commerce | Coral `#FF6B6B` | Warm Black `#140A0A` |
| **L** | Idiomarkl | Life/lifestyle | Dark Gray `#4A4A4A` | Near Black `#080808` |

---

### 3. Color Derivation Formula

Each sub-brand color is derived using these principles:

```
PRIMARY:    Hue shifted from gold (43°) based on function
            - Financial: Green (150°) = trust, growth
            - Experimental: Purple (270°) = innovation, mystery
            - Data: Blue (210°) = depth, reliability
            - Governance: Orange (30°) = warmth, action
            - Mobile: Teal (170°) = speed, clarity

BACKGROUND: Near-black with hue-tinted undertone
            - Never pure black (#000)
            - Always has subtle color cast
            - Formula: hsl(h, 10-15%, 4-6%)

ACCENT:     Lighter tint of primary for hover states
            - 20-30% lighter than primary
            - Used for highlights, active states
```

---

### 4. Logo Construction Template

Every element logo follows this exact structure:

```
┌─────────────────────────────────────────┐
│ ▲                                 ▲     │
│ │                                 │     │  <- Corner marks (3px stroke)
│ │     ○   ○   ○   ○   ○   ○      │     │
│ │   ○   ○   ○   ○   ○   ○   ○    │     │  <- DNA dot pattern
│ │     ○   ○   ○   ○   ○   ○      │     │     (15% opacity)
│ │                                    │
│ │         ╔═══════════╗            │     │
│ │         ║           ║            │     │
│ │         ║     P     ║            │     │  <- Monogram (serif, 60px)
│ │         ║           ║            │     │     Inside border (2px)
│ │         ╚═══════════╝            │     │
│ │                                    │
│ └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
  100x100 viewBox
  2px outer border
```

### SVG Template Variables

```svg
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <!-- BACKGROUND: {{BG_COLOR}} -->
  <rect width="100" height="100" fill="{{BG_COLOR}}"/>

  <!-- DNA PATTERN: {{PRIMARY_COLOR}} -->
  <defs>
    <pattern id="dna" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="1.5" fill="{{PRIMARY_COLOR}}"/>
      <line x1="10" y1="0" x2="10" y2="20" stroke="{{PRIMARY_COLOR}}" stroke-width="0.3"/>
    </pattern>
  </defs>
  <rect width="100" height="100" fill="url(#dna)" fill-opacity="0.15"/>

  <!-- BORDER -->
  <rect x="2" y="2" width="96" height="96" fill="none"
        stroke="{{PRIMARY_COLOR}}" stroke-width="2"/>

  <!-- MONOGRAM -->
  <text x="50" y="68" text-anchor="middle"
        font-family="'Crimson Pro', Georgia, serif"
        font-weight="400" font-size="60"
        fill="{{PRIMARY_COLOR}}">{{SYMBOL}}</text>

  <!-- CORNER MARKS -->
  <path d="M2 15V2H15" fill="none" stroke="{{PRIMARY_COLOR}}" stroke-width="3"/>
  <path d="M85 2H98V15" fill="none" stroke="{{PRIMARY_COLOR}}" stroke-width="3"/>
</svg>
```

---

### 5. Brand Kit Structure

Each sub-brand has a dedicated folder:

```
brand/
├── ECOSYSTEM.md              (this file)
├── GUIDELINES.md             (main brand guidelines)
├── idiomark-protocol/             (main brand)
│   ├── README.md
│   ├── colors.md
│   ├── logos/
│   │   ├── logo-primary.svg
│   │   ├── logo-monochrome-light.svg
│   │   ├── logo-monochrome-dark.svg
│   │   ├── wordmark-horizontal.svg
│   │   └── png/
│   │       ├── logo-512.png
│   │       ├── logo-256.png
│   │       ├── logo-128.png
│   │       ├── logo-64.png
│   │       └── logo-32.png
│   └── assets/
│       └── patterns/
├── idiomark-fund/
│   └── ... (same structure)
├── idiomark-labs/
│   └── ...
├── idiomarkd/
│   └── ...
├── peps/
│   └── ...
└── mcl/
    └── ...
```

---

### 6. Usage Guidelines

#### Do:
- Use the full element logo with DNA pattern for formal contexts
- Use monochrome versions for single-color applications
- Maintain the 2px border and corner marks
- Use the wordmark for horizontal layouts

#### Don't:
- Change the serif font for monograms
- Remove the DNA pattern entirely
- Use colors outside the defined palette
- Rotate or skew the logos
- Add gradients or effects

---

### 7. Export Specifications

| Format | Use Case | Specs |
|--------|----------|-------|
| **SVG** | Web, scalable | Optimized with SVGO |
| **PNG** | Social, favicon | 512, 256, 128, 64, 32px @1x |
| **PNG @2x** | Retina displays | Same sizes @2x density |
| **ICO** | Favicon | Multi-size bundle |
| **PDF** | Print | Vector, CMYK conversion |

---

### [ ARCHIVE METADATA ]

**Protocol**: Idiomark Brand Ecosystem
**ID**: ECOSYSTEM-SPEC-001
**Created**: FEB 2026
**Status**: ACTIVE
**Elements**: 13 (P, Fu, H, Fn, Lx, D, Ep, M, Gg, V, Ff, S, L)
