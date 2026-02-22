# PCP CLI Superpowers - Design Document

**Date:** 2026-02-21
**Status:** Approved
**Approach:** All-in (Aliases + Magical + Power Tools)

---

## Purpose

Make the PCP CLI delightful to use with short aliases, magical commands, and power tools for advanced workflows.

---

## Overview

Three categories of enhancements:

1. **Short Aliases** - Quick keystrokes for common commands
2. **Magical One-Liners** - Smart commands that "just work"
3. **Power Tools** - Advanced workflows for power users

---

## 1. Short Aliases

| Alias | Command | Rationale |
|-------|---------|-----------|
| `pcp x` | `pcp extract` | `x` for extract |
| `pcp v` | `pcp validate` | `v` for validate |
| `pcp i` | `pcp info` | `i` for info |
| `pcp s` | `pcp serve` | `s` for serve |
| `pcp c` | `pcp chat` | `c` for chat |
| `pcp n` | `pcp init` | `n` for new |

**Implementation:** Use Commander's `.alias()` method on existing commands.

---

## 2. Magical One-Liners

### `pcp clone <source>` - Smart Personality Extraction

Automatically detects source type and routes appropriately:

```bash
pcp clone @username              # Twitter extraction
pcp clone github:username        # GitHub extraction
pcp clone https://example.com    # URL scraping
pcp clone existing.pcp           # Copy/cloning
```

**Detection Logic:**
- Starts with `@` → Twitter
- Starts with `github:` → GitHub
- Starts with `http://` or `https://` → Web scrape
- Ends with `.pcp` → File copy
- Multiple sources with flags: `pcp clone @user --github`

### `pcp become <file>` - Enter Personality Mode

Semantic alias for `chat` - more intuitive:

```bash
pcp become personality.pcp              # Interactive chat
pcp become personality.pcp --message "Hello"
```

### `pcp whoami <file>` - Quick Identity Dump

Punchier version of `info` - essential personality facts only:

```bash
$ pcp whoami elon.pcp
👤 @elonmusk
├── Tone: Direct, optimistic, futurist
├── Formality: 70% | Humor: 20% | Sarcasm: 40%
└── Domains: space, crypto, AI, engineering
```

---

## 3. Power Tools

### `pcp doctor <file>` - Personality Health Check

Analyzes PCP file quality and suggests improvements:

```bash
$ pcp doctor me.pcp
🏥 Health Report for me.pcp

✓ Schema: Valid
✓ Required fields: Complete
⚠️  Confidence: 45% (below 60% threshold)
⚠️  Data sources: Only Twitter (add GitHub for 20%+ boost)

Recommendations:
• Run: pcp clone @me --github to improve confidence
• Add more recent tweets (current: 500, recommended: 1000+)
```

**Health Checks:**
- Schema validity
- Data completeness
- Confidence levels
- Source diversity
- Temporal coverage

### `pcp diff <file1> <file2>` - Compare Personalities

Side-by-side comparison with delta highlighting:

```bash
$ pcp diff me.pcp elon.pcp
📊 Personality Comparison

                    │ You      │ Elon      │ Delta
────────────────────┼──────────┼──────────┼──────────
Formality           │ 0.45     │ 0.70      │ +0.25
Humor               │ 0.70     │ 0.20      │ -0.50
Sarcasm             │ 0.35     │ 0.40      │ +0.05
Enthusiasm          │ 0.65     │ 0.80      │ +0.15
Directness          │ 0.55     │ 0.85      │ +0.30

Primary Tone:       │ Casual   │ Direct    │
Emoji Usage:        │ Frequent │ Rare      │

Top Domains:
  You:              │ gaming, webdev, music
  Elon:             │ space, crypto, AI, engineering
```

### `pcp merge <files...>` - Blend Personalities

Combine multiple personalities with weighted averaging:

```bash
$ pcp merge elon.pcp sam.pcp --weights 0.7 0.3 -o hybrid.pcp
🔮 Merging personalities...

Input:
  • elon.pcp (70% weight)
  • sam.pcp (30% weight)

Output: hybrid.pcp

Resulting Profile:
  Formality: 0.66 (elon: 0.70, sam: 0.55)
  Humor: 0.26 (elon: 0.20, sam: 0.45)
  Directness: 0.78 (elon: 0.85, sam: 0.60)

Domains: space, AI, crypto, biology, startups
```

**Merge Strategy:**
- Numeric traits: Weighted average
- Categorical traits: Highest weight wins
- Arrays/domains: Union with confidence filtering
- Metadata: Preserved from primary file

---

## Components

### New Commands

| File | Purpose |
|------|---------|
| `commands/clone.ts` | Smart extraction with source detection |
| `commands/become.ts` | Alias to chat with semantic naming |
| `commands/whoami.ts` | Quick identity dump |
| `commands/doctor.ts` | Health check and suggestions |
| `commands/diff.ts` | Personality comparison |
| `commands/merge.ts` | Personality blending |

### Modified Files

| File | Changes |
|------|---------|
| `index.ts` | Add `.alias()` to existing commands, register new commands |

---

## Data Flow

### Clone Flow
```
pcp clone @username
    ↓
Parse argument (detect @ prefix)
    ↓
Route to extract with --twitter pre-configured
    ↓
Execute existing extract logic
    ↓
Output: username.pcp
```

### Doctor Flow
```
pcp doctor file.pcp
    ↓
Validate schema (reuse existing validator)
    ↓
Analyze confidence levels
    ↓
Check data completeness
    ↓
Generate suggestions based on thresholds
    ↓
Output: Health report with recommendations
```

### Diff Flow
```
pcp diff file1.pcp file2.pcp
    ↓
Parse both PCP files
    ↓
Extract comparable traits
    ↓
Calculate deltas
    ↓
Format table output
    ↓
Output: Side-by-side comparison
```

### Merge Flow
```
pcp merge file1.pcp file2.pcp [file3.pcp...] --weights w1 w2 [w3...]
    ↓
Parse all input files
    ↓
Validate all are valid PCP
    ↓
Apply weighted averaging to traits
    ↓
Merge categorical data (union/intersect)
    ↓
Preserve metadata from primary file
    ↓
Output: merged.pcp
```

---

## Edge Cases & Handling

| Scenario | Behavior |
|----------|----------|
| `pcp clone` with no argument | Show help with examples |
| `pcp clone` with ambiguous source | Ask user to clarify |
| `pcp doctor` on invalid file | Show validation errors, exit |
| `pcp diff` with non-PCP files | Validate first, error gracefully |
| `pcp merge` with incompatible schemas | Merge common fields, warn about dropped data |
| `pcp merge` without weights | Equal weighting (1/n for each file) |
| `pcp merge` with mismatched weight count | Error with clear message |
| Alias conflicts with new command | Aliases take precedence, documented in help |

---

## Testing Strategy

### Unit Tests
- Each command's core logic
- Source detection for `clone`
- Merge calculations
- Diff delta computation

### Integration Tests
- Full command execution
- Output format verification
- Error handling paths

### Test Cases per Command

| Command | Key Test Cases |
|---------|----------------|
| Aliases | Each alias produces identical output to full command |
| clone | @user, github:user, URL, .pcp file, multiple sources |
| become | With/without --message, invalid file |
| whoami | Valid PCP, incomplete PCP, invalid file |
| doctor | High confidence, low confidence, missing fields |
| diff | Similar personalities, different personalities, invalid files |
| merge | 2 files, 3+ files, with weights, without weights, incompatible schemas |

---

## Implementation Order

1. **Phase 1: Aliases** (5 min)
   - Add `.alias()` to existing commands in `index.ts`

2. **Phase 2: Magical Commands** (30 min)
   - `clone.ts` - Source detection + routing
   - `become.ts` - Chat alias
   - `whoami.ts` - Quick info display

3. **Phase 3: Power Tools** (60 min)
   - `doctor.ts` - Health analysis
   - `diff.ts` - Comparison logic + table output
   - `merge.ts` - Weighted blending

---

## Success Criteria

- ✅ All aliases work identically to full commands
- ✅ `pcp clone @user` extracts personality without additional flags
- ✅ `pcp doctor` provides actionable recommendations
- ✅ `pcp diff` shows clear personality deltas
- ✅ `pcp merge` creates valid PCP files
- ✅ All commands have graceful error handling
- ✅ Help text updated with new commands

---

## Future Enhancements (Out of Scope)

- `pcp doctor --fix` - Auto-apply suggestions
- `pcp diff --json` - Machine-readable output
- `pcp merge --strategy` - Different merge algorithms (average, max, min)
- `pcp clone --all` - Extract from all available sources
- `pcp export --format` - Export to different formats (JSON, YAML, TOML)
