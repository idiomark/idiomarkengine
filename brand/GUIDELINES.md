# Idiomark Protocol: Brand Identity Guidelines

> **Canonical (2026-11-26, Jordan ruling):** the "Preservation Gold" identity (Preservation Gold `#C9A86C` / Archival Black `#0A0C0F`, Crimson Pro / Instrument Sans) is **DROPPED**. The shipped idiomark.org site theme is the single canonical identity. The token block below is verbatim from `idiomark.github.io/styles.css`. Artwork in this directory (SVG logos, favicon pack) is heritage — left untouched.

## [ EDITORIAL SPEC-SHEET ] - CANONICAL

Canonical source of truth: https://idiomark.github.io (`styles.css` + `index.html`).

### 1. Brand Philosophy

Light, editorial, paper-and-ink. An idiomark is a stamped, verifiable artifact — the brand should read like a notarized spec sheet printed on archival paper, with a single sealing-wax accent.

**Key Adjectives**: Editorial, Archival, Precise, Stamped, Permanent, Quiet.

---

### 2. Color Palette (canonical tokens)

```css
--paper: #F3EEE4;
--paper-deep: #EBE4D6;
--ink: #1C1B19;
--ink-60: rgba(28, 27, 25, 0.6);
--ink-30: rgba(28, 27, 25, 0.3);
--ink-12: rgba(28, 27, 25, 0.12);
--seal: #B8402A;
--seal-deep: #96321F;
```

- Paper backgrounds, ink text.
- **Seal is the ONLY accent color.** No gradients, no glows, no glassmorphism.
- Borders are `ink-12`; borders gain weight (ink / `ink-30`) for emphasis, not color.
- Selection: seal background, paper text. Focus: 2px seal outline.

### 3. Typography

- **Display / Narrative**: `EB Garamond` (Serif) — fallback `"EB Garamond", Georgia, serif`.
  - _Usage_: Headlines, body narrative, ledes. Italic for emphasis (seal).
  - _Feel_: Editorial, literary, timeless.
- **Metadata / Code**: `IBM Plex Mono` — fallback `"IBM Plex Mono", ui-monospace, monospace`.
  - _Usage_: Labels, kickers, code, chips, catalog numbers, uppercase micro-type.
  - _Feel_: Technical, forensic, archival.

---

### 4. Layout & Visual Language

- **Borders**: thin `1px` in `ink-12`; strong rules in solid ink (e.g. `3px double` masthead rule, `2px` step tops).
- **Shadows**: offset hard shadows only (`10px 10px 0 var(--ink-12)`, `4px 4px 0 var(--ink)`) — never blur glows.
- **Texture**: faint paper grain (SVG fractal noise, multiply blend) — optional, low opacity.
- **The Stamp**: rotated seal-outline stamp (`border: 2px solid var(--seal)` + offset outline) is the signature artifact mark.
- **The Barcode**: barcode-like decorations `|| ||| | ||` at section bottoms may remain as heritage detail, rendered in ink — never gold.

---

### 5. Logo Usage

The artwork in this directory (Preservation Monogram, DNA pattern, sub-pack marks) is heritage and unchanged. New surfaces use the canonical `logos/` marks rendered in ink on paper, with seal reserved for accents.

- **Min-Width**: 32px.
- **Clearance**: Equal to 25% of the logo width on all sides.
- **Restrictions**: Never skew or rotate. Never recolor the mark to Preservation Gold.

---

### [ ARCHIVE METADATA ]

**Protocol**: Idiomark Characterization
**ID**: BRAND-SPEC-001
**Created**: FEB 2026
**Re-cut**: NOV 2026 (Preservation Gold dropped; site theme canonical)
**Status**: ACTIVE
