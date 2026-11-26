# Idiomark Protocol: Brand Identity Guidelines

> **Drift note (2026-11-25, open decision):** This directory's "Digital Archeology" spec (Preservation Gold / Archival Black, Crimson Pro) does not match the shipped idiomark.org site brand (Paper #F3EEE4 / Ink #1C1B19 / Seal #B8402A, EB Garamond + IBM Plex Mono), and neither matches the dark cyan/blue "Digital Archeology" palette in `packages/mobile-sdk-ios/DesignSystem/IdiomarkTheme.swift`. Three visual identities currently coexist in the repo. Reconciling them is an open decision — no code has been changed.

## [ DIGITAL ARCHEOLOGY ] - V1.0 STABLE

### 1. Brand Philosophy

The Idiomark Protocol is not just a technical standard; it is a **digital preservaton initiative**. The brand should evoke the feeling of a world-class archive or museum, where digital identities are treated as archaeological specimens to be preserved for eternity.

**Key Adjectives**: Archival, Brutalist, Premium, Digital-Parchment, Permanent, Sovereign.

---

### 2. Color Palette

The secondary colors must always serve to highlight the primary "Deep Black" and "Preservation Gold".

| Name                  | Hex       | Usage                                  |
| :-------------------- | :-------- | :------------------------------------- |
| **Preservation Gold** | `#C9A86C` | Primary Accents, Logos, Call-to-Action |
| **Archival Black**    | `#0A0C0F` | Main Background (Deep Contrast)        |
| **Specimen Charcoal** | `#1A1D23` | Secondary Background, Surface Areas    |
| **Ink White**         | `#E8E4DC` | Body Text, Secondary Metadata          |
| **Amber Caution**     | `#D4A574` | Hover states, V2 Beta features         |
| **Sealing Wax Red**   | `#B85C5C` | Errors, Critical metadata              |

---

### 3. Typography

A clear hierarchy between narrative, data, and metadata.

- **Display / Narrative**: `Crimson Pro` (Serif)
  - _Usage_: Main headlines, abstract excerpts, lore descriptions.
  - _Feel_: Academic, prestigious, timeless.
- **Interface / Sans**: `Instrument Sans` (Sans-Serif)
  - _Usage_: UI labels, buttons, primary navigation.
  - _Feel_: Modern, neutral, precise.
- **Metadata / Code**: `IBM Plex Mono` (Monospace)
  - _Usage_: Catalog numbers, system logs, technical metadata, labels.
  - _Feel_: Technical, forensic, archival.

---

### 4. Layout & Visual Language

- **The Grid**: Always use subtle grid lines (`rgba(201, 168, 108, 0.05)`) to suggest a coordinate system or storage drawer.
- **Archival Borders**: Borders should be thin (`1px`) and primary gold. Avoid rounded corners—use sharp 2px radius for a "specimen slide" look.
- **The Texture**: A procedural fractal noise overlay (`Soft-Light` blend mode) is required to simulate "Digital Parchment".
- **The Barcode**: Use barcode-like decorations `|| ||| | ||` at the bottoms of sections to represent archival cataloging.

---

### 5. Logo Usage

The Idiomark logo consists of the **Preservation Monogram** (the square "P") and the **DNA Pattern** backdrop.

- **Min-Width**: 32px.
- **Clearance**: Equal to 25% of the logo width on all sides.
- **Restrictions**: Never skew or rotate. The monogram "P" must always be in the primary serif font.

---

### [ ARCHIVE METADATA ]

**Protocol**: Idiomark Characterization
**ID**: BRAND-SPEC-001
**Created**: FEB 2026
**Status**: ACTIVE
