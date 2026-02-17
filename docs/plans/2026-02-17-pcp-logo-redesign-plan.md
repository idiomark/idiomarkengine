# PCP Protocol Logo Redesign Plan

**Date:** 2026-02-17
**Status:** Draft
**Owner:** Brand Team
**Related:** [LOGO-TRADEMARK-RESEARCH.md](../../brand/LOGO-TRADEMARK-RESEARCH.md)

---

## Objective

Create a distinctive, trademark-able insignia for PCP Protocol that:
- Replaces the current "periodic table element" style with a unique symbol
- Captures PCP's essence: personality preservation, digital archaeology, unique identity
- Works across all brand touchpoints (favicon to billboard)
- Is legally defensible as a trademark

---

## Background

### Current State
- **Logo:** Gold "P" monogram on black background (periodic table style)
- **Issue:** Just a letter on a background - not distinctive enough
- **Competitors:** Bitcoin (₿), Ethereum (◆), Solana (▓▓▓) all have unique symbols

### Research Findings
See [LOGO-TRADEMARK-RESEARCH.md](../../brand/LOGO-TRADEMARK-RESEARCH.md) for full analysis.

**Key Finding:** ✅ Fingerprint dot-matrix P concept is clear - no trademark conflicts found.

---

## Design Direction: Approved Concept

### Concept: Particle Fingerprint P

**Core Idea:** A "P" shape formed by dots/particles, with a fingerprint whorl pattern embedded in the bowl.

**Symbolism:**
| Element | Meaning |
|:--------|:--------|
| **Dots/Particles** | Data points that compose personality |
| **P Shape** | Protocol identifier |
| **Fingerprint Whorl** | Unique, one-of-a-kind identity |
| **Varying Opacities** | Nuance and depth in personality |

---

## Implementation Phases

### Phase 1: Design Refinement

**Goal:** Finalize the fingerprint P design

#### Tasks

- [ ] **1.1 Refine dot placement**
  - Ensure P shape is clear at small sizes
  - Optimize dot sizes for visual hierarchy
  - Test at 16px, 32px, 64px, 128px

- [ ] **1.2 Fingerprint whorl optimization**
  - Ensure whorl reads as fingerprint, not just dots
  - Balance visibility without overwhelming P shape
  - Consider animation potential (whorl spinning?)

- [ ] **1.3 Edge cases**
  - Test on light backgrounds
  - Test monochrome versions
  - Test without DNA background pattern

#### Deliverables
- [ ] `logo-primary.svg` - Main logo on dark background
- [ ] `logo-monochrome-light.svg` - For light backgrounds
- [ ] `logo-monochrome-dark.svg` - For dark single-color use

---

### Phase 2: Brand System Integration

**Goal:** Update all brand assets to use new logo

#### Tasks

- [ ] **2.1 Update main protocol logo**
  - Replace `brand/pcp-protocol/logos/logo-primary.svg`
  - Update `brand/logos/logo-primary-gold.svg`
  - Update wordmark files

- [ ] **2.2 Create favicon suite**
  - 16x16, 32x32, 48x48, 64x64 PNG
  - ICO bundle
  - SVG favicon
  - Test at actual sizes

- [ ] **2.3 Update element grid**
  - Decide: Keep periodic table system or evolve?
  - If keeping: Update "P" element with new logo
  - If evolving: Create new visualization system

- [ ] **2.4 Update sub-brand relationships**
  - Ensure sub-brands (Fu, D, Lx, etc.) still work visually
  - Consider if they need particle-style updates too

#### Files to Update
```
brand/
├── pcp-protocol/logos/
│   ├── logo-primary.svg          ← UPDATE
│   ├── logo-monochrome-light.svg ← UPDATE
│   └── wordmark-horizontal.svg   ← UPDATE
├── logos/
│   └── logo-primary-gold.svg     ← UPDATE
└── favicons/
    ├── favicon-master.svg        ← UPDATE
    └── favicon-01-P.svg          ← UPDATE

web/
├── public/
│   ├── favicon.svg               ← UPDATE
│   ├── favicon.ico               ← UPDATE
│   └── brand/logos/              ← SYNC
└── components/
    └── navigation.tsx            ← Check references
```

---

### Phase 3: Web Integration

**Goal:** Deploy new logo across all web properties

#### Tasks

- [ ] **3.1 Update web app**
  - Replace favicon files
  - Update navigation logo
  - Update footer logo
  - Update login page
  - Update home page

- [ ] **3.2 Update docs site**
  - `docs-site/static/img/logo.svg`
  - Navigation and footer
  - OG images

- [ ] **3.3 Update PEPs site** (if not archived)
  - Logo references
  - Brand consistency

- [ ] **3.4 Create social media assets**
  - Twitter/X profile image (400x400)
  - GitHub organization avatar
  - YouTube channel art
  - LinkedIn company page

#### Web Files Checklist
```
web/
├── app/
│   ├── favicon.svg               ← UPDATE
│   ├── layout.tsx                ← Check meta tags
│   ├── page.tsx                  ← Check logo usage
│   └── login/page.tsx            ← Check logo usage
├── public/
│   ├── logo.svg                  ← UPDATE
│   ├── favicon.ico               ← UPDATE
│   └── brand/logos/*.svg         ← SYNC
└── components/
    ├── navigation.tsx            ← Verify
    └── footer.tsx                ← Verify

docs-site/
└── static/img/logo.svg           ← UPDATE
```

---

### Phase 4: Documentation & Guidelines

**Goal:** Document the new logo properly

#### Tasks

- [ ] **4.1 Update brand guidelines**
  - `brand/GUIDELINES.md` - Update logo section
  - `brand/pcp-protocol/README.md` - Update logo files list
  - Add new usage examples

- [ ] **4.2 Create logo specification**
  - Construction diagram (grid overlay)
  - Clear space requirements
  - Minimum size requirements
  - Color specifications

- [ ] **4.3 Document design rationale**
  - Why this design
  - What it represents
  - How to talk about it

- [ ] **4.4 Update ECOSYSTEM.md**
  - Reflect new primary logo
  - Update element system if changed

#### Documentation Files
```
brand/
├── GUIDELINES.md                 ← UPDATE logo section
├── ECOSYSTEM.md                  ← UPDATE if system changed
├── pcp-protocol/
│   └── README.md                 ← UPDATE
└── logos/
    └── README.md                 ← CREATE with specs
```

---

### Phase 5: Legal Protection

**Goal:** Establish trademark rights

#### Tasks

- [ ] **5.1 USPTO Search**
  - Search TESS for similar marks
  - Document search results
  - Identify any potential issues

- [ ] **5.2 Prepare trademark application**
  - Engage trademark attorney (if needed)
  - Prepare specimens of use
  - Draft goods/services description

- [ ] **5.3 File trademark application**
  - Standard character mark: "PCP"
  - Design mark: Fingerprint P logo
  - Classes: 009 (software), 042 (tech services)

- [ ] **5.4 Monitor and maintain**
  - Set up trademark monitoring
  - Respond to any office actions
  - Maintain registration

---

## Timeline

| Phase | Duration | Target Date |
|:------|:---------|:------------|
| **Phase 1:** Design Refinement | 1-2 weeks | 2026-03-03 |
| **Phase 2:** Brand System Integration | 1 week | 2026-03-10 |
| **Phase 3:** Web Integration | 1 week | 2026-03-17 |
| **Phase 4:** Documentation | 1 week | 2026-03-24 |
| **Phase 5:** Legal Protection | Ongoing | 2026-Q2 |

---

## Open Questions

### Design Questions
1. **Periodic table system:** Keep, evolve, or retire?
   - Option A: Keep - update "P" element with new logo
   - Option B: Evolve - make all elements particle-style
   - Option C: Retire - move to pure insignia approach

2. **DNA pattern background:** Keep or remove from logo?
   - Current: Subtle dot grid at 15% opacity
   - Concern: Adds complexity at small sizes

3. **Corner marks:** Keep, modify, or remove?
   - Part of archival brand DNA
   - May not scale well to favicon

4. **Animation potential:** Design for motion?
   - Whorl could spin/pulse
   - Dots could assemble
   - Consider for web/hover states

### Technical Questions
5. **SVG optimization:** How to handle particle complexity?
   - Could use `<use>` for repeated dot shapes
   - Consider simplified version for < 64px

6. **Dark mode:** Same logo or variant?
   - Current: Gold on black works for both
   - May need inverted version for some contexts

---

## Success Criteria

- [ ] Logo is distinctive and recognizable at 16px
- [ ] Logo works in single color (monochrome)
- [ ] Logo reflects PCP's mission (personality preservation)
- [ ] No trademark conflicts found
- [ ] All brand assets updated consistently
- [ ] Documentation is complete and accurate
- [ ] Trademark application filed (if proceeding)

---

## Appendix: Design Concepts Explored

### Concepts Considered

| Concept | Description | Status |
|:--------|:------------|:-------|
| **Periodic Table Element** | Current - just a letter | ❌ Rejected - not distinctive |
| **Particle Fingerprint P** | Dots forming P with whorl | ✅ **SELECTED** |
| **Preservation Container** | Archive/chest shape | 🔶 Backup |
| **Neural Fingerprint** | Brain circuitry forming P | 🔶 Backup |
| **Specimen Slide** | Microscope slide aesthetic | 🔶 Backup |
| **Protocol Signature** | Abstract custom symbol | 🔶 Explore later |

### Concept Files
- `brand/logos/logo-concept-2-fingerprint-refined.svg` - Selected concept
- Additional concepts can be saved to `brand/logos/concepts/`

---

## Related Documents

- [LOGO-TRADEMARK-RESEARCH.md](../../brand/LOGO-TRADEMARK-RESEARCH.md)
- [GUIDELINES.md](../../brand/GUIDELINES.md)
- [ECOSYSTEM.md](../../brand/ECOSYSTEM.md)
- [2026-02-16-pcp-naming-unification-design.md](2026-02-16-pcp-naming-unification-design.md)
