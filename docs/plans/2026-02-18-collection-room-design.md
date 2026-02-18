# The Collection Room - Design Document

**Date:** 2026-02-18
**Status:** Approved
**Scope:** `/fun` page redesign

---

## Purpose

Transform the `/fun` page from a simple "pick and extract" tool into a rich curatorial experience. Guests feel like collectors from the moment they arrive - browsing, comparing, staging, and extracting personalities. The experience teaches the ecosystem through exposure, creating natural desire for deeper participation (accounts, cabinets, marketplace).

---

## Approach: Three-Zone Layout

A persistent workspace where users build their extraction across a session:

```
┌─────────────────────────────────────────────────────────────────────┐
│                         HEADER (shared w/ gallery)                   │
├─────────────────┬───────────────────────┬───────────────────────────┤
│                 │                       │                           │
│   BROWSE        │      STAGING          │      EXTRACT              │
│   (40%)         │      (30%)            │      (30%)                │
│                 │                       │                           │
│   Filterable    │   1-3 specimens       │   Full specimen           │
│   catalog with  │   pulled for          │   detail with             │
│   specimen      │   comparison or       │   all characteristics     │
│   cards         │   extraction queue    │   and export options      │
│                 │                       │                           │
└─────────────────┴───────────────────────┴───────────────────────────┘
```

On mobile: Single view with tabs (Browse / Staging / Extract)

---

## Components

### 1. Browse Zone (Left)

**Filter Bar:**
- Category dropdown (with counts)
- Era range slider
- Spiciness range
- Search by name/expertise

**Specimen Cards:**
- Compact card showing: name, era, category, spiciness meter
- One distinctive trait visible (rotates: quote snippet, key expertise, voice pattern)
- Click → expands to quick preview
- Double-click → adds to staging
- Hover → subtle glow with their color

**Grid/List Toggle:** User preference for density

### 2. Staging Zone (Center)

**The Curator's Desk:**
- Empty state: "Pull specimens here to compare"
- 1-3 slots for specimens
- Each slot shows: name, color accent, key stats

**Comparison View (when 2+ staged):**
- Side-by-side characteristics
- Voice patterns overlap visualization
- Expertise intersection highlights
- "Common traits" callout

**Actions:**
- "Extract this one" → moves to Extract zone
- "Remove from staging" → back to browse
- "Clear all" → empty staging

### 3. Extract Zone (Right)

**Full Specimen Card:**
- Specimen number, provenance info
- Complete profile: voice, expertise, quirks, facts
- The "roast" (fun.spiciness commentary)
- Spiciness visualization

**Export Panel:**
- Format selector (SillyTavern, PCP, Prompt, Markdown)
- Preview of output
- Download button
- Copy to clipboard

**Persistence Upsell (subtle):**
- "Save to your cabinet" CTA when not logged in
- Links to PCP Cloud info

---

## Data Flow

```
allPersonalities
       │
       ▼
┌──────────────┐
│   BROWSE     │ ← Filters applied
│   (filtered) │
└──────────────┘
       │
       │ click/double-click
       ▼
┌──────────────┐
│   STAGING    │ ← localStorage (stagedIds[])
│   (1-3 max)  │
└──────────────┘
       │
       │ "extract this one"
       ▼
┌──────────────┐
│   EXTRACT    │ ← Full profile + export
│   (active)   │
└──────────────┘
       │
       │ download/copy
       ▼
   [User gets file]
```

---

## localStorage Schema

```typescript
interface CollectionRoomStorage {
  stagedIds: string[];       // up to 3 profile IDs
  recentlyViewed: string[];  // last 10 viewed
  filters: {
    categories: string[];
    eraRange: [number, number];
    spicinessRange: [number, number];
    search: string;
  };
  viewMode: 'grid' | 'list';
}
```

---

## Edge Cases

1. **No specimens in filter results:** Show empty state with "Broaden your search" suggestion
2. **Staging full (3):** Prompt to remove one before adding more
3. **Mobile (narrow):** Collapse to tabbed single view
4. **Direct link with ?character=X:** Pre-populate staging with that specimen, show extract zone
5. **localStorage unavailable:** Graceful degradation, staging works in-session only
6. **Very long lists:** Virtualized scrolling for browse zone

---

## Mobile Responsive Strategy

**Breakpoint < 768px:**
- Single column layout
- Tab navigation: [Browse] [Staging (1)] [Extract]
- Full-screen specimen detail
- Swipe to remove from staging

**Breakpoint < 480px:**
- Simplified cards (name + era only)
- Bottom sheet for filters
- Sticky extract button when specimen selected

---

## Aesthetic Direction

**Matches fun-landing archive aesthetic:**
- Dark void background (#0A0A0C)
- Gold accents (#C9A86C)
- Serif typography (Playfair Display)
- Archive grid pattern
- Grain texture overlay
- Ornate corner frames on key elements

**Zone differentiation:**
- Browse: Active, dense, explorable
- Staging: Warm, focused, "desk-like" with subtle border
- Extract: Refined, complete, celebratory (successful extraction feeling)

**Branding:**
- Logo: `/brand/logos/pcp.bl.gld.png`
- Favicon: Match site favicon

---

## Testing Strategy

1. **Unit:** Filter logic, staging add/remove, localStorage persistence
2. **Integration:** Full flow from browse → stage → extract → download
3. **E2E:** Mobile tab navigation, direct links, empty states
4. **Visual:** Screenshot comparisons for aesthetic regression

---

## Implementation Phases

### Phase 1: Foundation
- Three-zone layout structure
- Browse zone with specimen cards
- Basic filtering (category, search)
- Cabinet theme CSS refinements

### Phase 2: Staging & Comparison
- Staging zone with drag/drop or click-to-stage
- Comparison view for 2+ specimens
- localStorage persistence
- Remove/clear actions

### Phase 3: Extract & Export
- Full specimen detail view
- Export format selector
- Download functionality
- Copy to clipboard

### Phase 4: Polish & Mobile
- Mobile tabbed navigation
- Responsive refinements
- Animations and transitions
- Edge case handling
