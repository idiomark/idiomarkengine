# PCPD (PCP for Developers) Design Document

**Status:** Draft
**Date:** 2026-02-13
**Version:** 1.1.0
**Authors:** PCP Protocol Contributors

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Problem Statement](#problem-statement)
3. [Value Proposition](#value-proposition)
4. [What PCPD Is NOT](#what-pcpd-is-not)
5. [Data Structure](#data-structure)
6. [Implementation Phases](#implementation-phases)
7. [Testing & Validation](#testing--validation)
8. [Migration Path from PCP](#migration-path-from-pcp)

---

## Executive Summary

**PCPD** (PCP for Developers) is a behavioral profile format that captures how a developer thinks, codes, and collaborates — making their coding persona portable across all development environments and AI tools.

**Key Design Principles:**
1. **Quantify over qualify** - Use numerical scales and enums, not free text
2. **Separate concerns** - Clear boundaries between extraction, validation, and consumption
3. **Schema-validate data** - Prevent invalid files at compile/runtime time
4. **Platform-agnostic interfaces** - Work across VS Code, IntelliJ, Cursor, Copilot, etc.
5. **Explicit constraints prevent ambiguity** - No vague preferences AI must "guess"

**Differentation from dotfiles:** PCPD captures behavioral patterns (HOW you code), not environmental settings (what your editor looks like).

---

## Problem Statement

### Core Problem

> "AI-generated code doesn't feel like mine and I can't make it understand my patterns, no matter how much I prompt"

### Supporting Evidence

| Evidence | Source | Finding |
|----------|--------|--------|
| **#1 most common frustration** | [Industry research](https://www.infoq.com/articles/2026/survey/ai-assistant-usage-report/) | "Doesn't feel like my code" - no ownership, don't understand why written this way |
| **AI has no context** | [Developer discussions](https://www.reddit.com/r/ExperiencedDevs/comments/1lwk503/study_experienced_devs_think_they_are_24_faster/) | AI forgets requirements, has to be re-explained constantly |
| **Trust issues** | [Industry analysis](https://www.infoq.com/news/2025/11/ai-code-technical-debt/) | Developers don't trust code quality/accuracy from AI tools |
| **Code quality problems** | [Multiple sources](https://agilepainrelief.com/blog/ai-generated-code-quality-problems/) | AI code has 1.7x more issues than human code |

### What PCPD Solves

| Problem | PCPD Solution |
|----------|----------------|
| "Doesn't feel like my code" | AI reads PCPD → understands your patterns → code feels like yours |
| "AI has no context" | PCPD IS context - persistent, portable, explicit |
| "Can't make it understand me" | Explicit behavioral profile - no guessing required |

### What PCPD Does NOT Solve

| Problem | Why PCPD Can't Fix |
|----------|------------------|
| AI makes you slower (19% in studies) | Personality layer might make it slower |
| Skill atrophy from over-reliance | PCPD can't preserve skills if AI does all thinking |
| Code quality bugs | PCPD shows patterns, doesn't fix correctness |

---

## Value Proposition

### For Individual Developers

1. **Portable coding persona** - One file travels to all your AI tools and environments
2. **AI writes code like you** - Not generically, but behaviorally consistent with your patterns
3. **Context persistence** - No re-explaining requirements to AI every session
4. **Reduced review friction** - Objective reference for "our code" vs "generic code"

### For Teams

1. **Shared coding identity** - Team profile survives turnover
2. **Faster onboarding** - New devs download team PCPD → understand patterns immediately
3. **Code review objectivity** - "This doesn't match team.pcpd.json" is actionable feedback
4. **Cultural transmission** - Explicit behavioral legacy, not just vibe

### For AI Tools

1. **Machine-readable behavioral profile** - No parsing freeform text required
2. **Constrained preferences** - Enums and scales prevent ambiguity
3. **Clear integration point** - One file format to consume, not many prompts

---

## What PCPD Is NOT

| ❌ Not This | ✅ This Instead |
|-------------|--------------|
| Better dotfiles | Behavioral patterns - HOW you code, not editor settings |
| "More markdown" for AI | Machine-readable schema - AI consumes directly |
| Personality file for vibes | Evidence-based quantification - confidence scores, not feelings |
| Style guide enforcement | Pattern documentation - here's how we think, not rules you must follow |
| Productivity booster | AI alignment tool - makes AI work for you, not faster |

---

## Data Structure

### File Identification

```json
{
  "pcp": "1.1.0",
  "profile_type": "developer",
  "format": "pcpd",

  "metadata": {
    "identity": {
      "name": "Optional Name",
      "role": "Senior Full Stack Developer",
      "years_experience": 8,
      "primary_languages": ["TypeScript", "Python", "Go"]
    },
    "created": "2026-02-13T00:00:00Z",
    "updated": "2026-02-13T00:00:00Z",
    "sources": ["github", "manual", "team"]
  }
}
```

### The Core: Behavioral Layer

**Based on PCP principle: Quantification over qualification**

```json
"behavioral": {
  // HOW you approach problems
  "cognitive_style": {
    "problem_solving": "iterative_refinement",
    "learning_style": "experimentation",
    "documentation_preference": "code_first_comments_selective"
  },

  // HOW you structure code
  "code_structure": {
    "functional_preference": 0.7,
    "max_function_length": 30,
    "file_organization": "co_located",
    "complexity_tolerance": "moderate"
  },

  // HOW you name things
  "naming": {
    "philosophy": "descriptive_over_brief",
    "conventions": {
      "variables": "camelCase",
      "types": "PascalCase",
      "constants": "UPPER_SNAKE",
      "files": "kebab-case"
    },
    "abbreviations": ["ctx", "err", "req", "resp", "cfg"],
    "anti_patterns": ["data", "info", "temp"]
  },

  // HOW you handle errors
  "error_handling": {
    "philosophy": "graceful_degration",
    "fail_fast": false,
    "error_context": "always_include_trace",
    "logging_level": "warn"
  },

  // HOW you approach testing
  "testing": {
    "temperament": "pragmatic_not_zealous",
    "coverage_threshold": 0.7,
    "test_external_dependencies": true,
    "mock_strategy": "external_only"
  },

  // HOW you review code
  "code_review": {
    "style": "collaborative_not_adversarial",
    "focus_areas": ["architecture", "maintainability", "security"],
    "nit_picks": ["inconsistency", "no_tests", "silent_failures"]
  }
}
```

**Design Rationale:**
- **Enums over free text** - `problem_solving` has 5 constrained options, not infinite
- **Numerical scales** - `functional_preference` is 0-1, not "low|medium|high"
- **Optional nuance** - `anti_patterns` can be empty, not required
- **Evidence-based** - Each field has proven utility from PCP personality extraction

### The Personality: AI Integration Layer

**Based on PCP principle: Explicit constraints prevent ambiguity**

```json
"ai_personality": {
  // How AI should represent you
  "voice": {
    "tone": {
      "primary": "professional_but_casual",
      "certainty": "confident_with_hedges",
      "explanation_style": "concise_first_detail_on_request"
    }
  },

  // How AI should generate code for you
  "code_generation": {
    "prefer_patterns_over_raw_code": true,
    "include_explanations": "selective",
    "comment_style": "why_not_what",
    "docstring_preference": "jsdoc"
  },

  // How AI should respond to you
  "interaction": {
    "question_response_style": "direct_with_options",
    "error_communication": "explain_then_fix",
    "suggestion_openness": "high_but_skeptical"
  }
}
```

**Design Rationale:**
- **No guessing required** - "prefer_patterns_over_raw_code: true" is explicit instruction
- **Constrained options** - `explanation_style` has 3 enum values, not open text
- **Proven in PCP** - These patterns work (tested in production with LLMs)

### The Optional: Environmental Layer

**Based on PCP principle: Mark optional clearly**

```json
"environmental": {
  "optional": true,

  "editor": {
    "vscode": {
      "theme": "dracula",
      "font_size": 14,
      "tab_size": 2,
      "format_on_save": true,
      "extensions": {
        "always_installed": [
          "dbaeumer.vscode-eslint",
          "esbenp.prettier-vscode"
        ],
      }
    }
  },

  "terminal": {
    "shell": "zsh",
    "theme": "dracula",
    "aliases": {
      "gc": "git clone",
      "gp": "git push"
    }
  }
}
```

**Design Rationale:**
- **Clearly optional** - `"optional": true` at top level makes expectation clear
- **Can be entire section** - Tools can ignore `environmental` completely
- **Convenience, not core** - PCPD value is in `behavioral`, this is bonus

### Team Integration (Future)

**Not in v1.1.0** - Planned for future expansion based on user demand.

**Design approach:**
```json
// team.pcpd.json (future)
{
  "pcp": "1.1.0",
  "profile_type": "developer_team",

  "composition": "aggregated",  // or "independent"

  "team_identity": {
    "name": "Acme Infra Team",
    "members": ["user:alice", "user:bob", "user:carol"],
    "maintainers": ["user:alice", "user:bob"]
  },

  "behavioral": {
    "source": "aggregated",
    "confidence": 0.7,

    // Aggregated from individual PCPDs
    "patterns": {
      "naming_convention": "derived_from_members",
      "error_handling": "derived_from_members"
    }
  }
}
```

---

## Implementation Phases

### Phase 1: Schema & Validation (Weeks 1-2)

**Deliverables:**
- TypeScript type definitions for PCPD
- Zod schema validation
- JSON Schema for third-party tools

**Evidence-based approach:**
```typescript
// Follow PCP pattern: proven, constrained types
import { z } from 'zod'

const CognitiveStyleSchema = z.object({
  problem_solving: z.enum([
    "iterative_refinement",
    "divide_conquer",
    "mvp_first"
  ]),
  learning_style: z.enum([
    "experimentation",
    "research_driven"
  ])
})
```

**Success criteria:**
- Schema validates all documented examples
- Invalid files produce clear error messages
- TypeScript types autocomplete correctly

---

### Phase 2: Extraction & Analysis (Weeks 3-4)

**Deliverables:**
- CLI command: `pcp extract:developer --from github`
- Analysis engine for GitHub code (patterns, not syntax)
- Behavioral inference from existing code

**Evidence-based approach:**
```typescript
// Follow PCP prompt pattern: explicit, evidence-based
export const DEVELOPER_BEHAVIOR_ANALYSIS_SYSTEM = `
You are an expert developer behavior analyst...

**Analysis Instructions**:
- Be precise and evidence-based
- Provide confidence scores (0-1) for all assessments
- Support cognitive claims with code examples
`;
```

**Success criteria:**
- Can extract behavioral patterns from public repos
- Confidence scores reflect real uncertainty
- Examples are actual code snippets, not descriptions

---

### Phase 3: Integration Layer (Weeks 5-6)

**Deliverables:**
- VS Code extension (reads local PCPD)
- Cursor integration (experimental)
- Copilot "hook" (if API allows)

**Evidence-based approach:**
```typescript
// Follow PCP adapter pattern: platform-agnostic interface
interface EditorIntegration {
  readonly name: string  // 'vscode', 'intellij', 'cursor', etc.
  loadBehavior(pcpd: PCPDFile): Promise<DevBehavior>
  applyBehavior(code: string, behavior: DevBehavior): string
}
```

**Success criteria:**
- Integrations work across different editors
- No editor-specific logic in core PCPD package
- Clear API for third-party integrations

---

### Phase 4: Testing & Validation (Weeks 7-8)

**Deliverables:**
- Test suite with behavioral scenarios
- Validation against real developer workflows
- Documentation of known limitations

**Evidence-based approach:**
```typescript
// Test actual behaviors, not assumptions
describe('Developer prefers iterative refinement', () => {
  const mockPCD = {
    behavioral: {
      cognitive_style: {
        problem_solving: 'iterative_refinement'
      }
    }
  };

  // Test: AI generates code matching this preference
  const generated = generateCode(mockPCD);

  // Verify: Not just "works" but "matches preference"
  expect(generated.approach).toEqual('iterative');
});
```

**Success criteria:**
- Tests cover all behavioral dimensions
- Real devs validate patterns match their actual preferences
- Limitations are documented, not hidden

---

## Testing & Validation

### Unit Testing

```typescript
describe('PCPD Schema Validation', () => {
  it('should reject invalid problem_solving values', () => {
    const input = {
      cognitive_style: {
        problem_solving: 'invalid_value'
      }
    };

    expect(() => validatePCPD(input)).toThrow();
  });
});
```

### Integration Testing

| Scenario | Test | Success Criteria |
|----------|------|------------------|
| Load PCPD in VS Code | Extension loads file | Settings available in UI |
| Load PCPD in Cursor | AI respects preferences | Generated code matches patterns |
| Multiple AI tools | Same PCPD works everywhere | Consistent behavior across tools |

### Validation with Real Developers

**Approach:** Minimal viable prototype before full spec

1. **Recruit 5-10 developers** (various experience levels)
2. **Generate initial PCPD** for each (from their public code)
3. **Test for 2 weeks** in actual workflows
4. **Interview findings** - what worked, what didn't, what's missing

**Evidence to collect:**
- Devs ACTUALLY used it, not just tried it
- Generated code felt like theirs or didn't
- What fields they checked most often
- What they wanted that wasn't included

---

## Migration Path from PCP

### For Existing PCP Users

**Strategy:** Coexistence, not replacement

```typescript
// PCPD extends PCP, doesn't replace it
export interface PCPDFile extends PCPFile {
  profile_type: "developer",  // ← NEW field for PCPD

  // PCP fields still work
  personality: Personality,
  metadata: PCPMetadata
}
```

**Backward compatibility:**
- PCP readers ignore unknown fields (graceful degradation)
- PCP writers pass through unknown fields
- PCPD files ARE valid PCP files (subset of functionality)

### Tooling Implications

| Tool | Impact |
|------|--------|
| `pcp extract` | New `--profile-type developer` flag |
| `pcp validate` | Supports PCPD schema automatically |
| `pcp info` | Shows profile type in summary |
| AI integrations | Read `profile_type` to choose consumption strategy |

---

## Appendix A: Field Definitions

### cognitive_style.problem_solving

| Value | Description | Example |
|--------|-------------|--------|
| `iterative_refinement` | Start small, improve iteratively | MVP → add features based on usage |
| `divide_conquer` | Break into subproblems, solve each | Complex feature → component breakdown |
| `mvp_first` | Smallest viable solution first | Prototype → validate → expand |
| `spike_first` | Fastest path to working software | Temporary solution → proper solution later |

### code_structure.functional_preference

| Range | Meaning | Example |
|-------|---------|--------|
| 0.0-0.2 | Strongly prefer imperative | Basic for loops, no abstractions |
| 0.3-0.5 | Leans functional | Higher-order functions, map/filter |
| 0.6-0.7 | Leans functional when clear | Functional core, imperative when needed |
| 0.8-1.0 | Strongly prefer functional | Avoid mutation, use pure functions |

### naming.abbreviations

**Purpose:** Common abbreviations developer uses that don't require expansion.

**Process for inclusion:**
1. Must appear in developer's public code
2. Must be technical (not "lol", "idk")
3. Must save meaningful characters (2+)

**Examples:**
- ✓ `ctx`, `err`, `req`, `resp`, `cfg`
- ✓ `db`, `api`, `ui`
- ✗ `x`, `y` (too short, unclear)
- ✗ `temp` (anti-pattern)

### ai_personality.voice.certainty

| Value | Description | AI Behavior |
|--------|-------------|--------------|
| `confident_with_hedges` | Use language like "probably", "likely", "seems" | "This probably works..." |
| `very_certain` | No hedging, direct statements | "This works because..." |
| `uncertain_and_ask` | Explicit about uncertainty, request confirmation | "I'm not sure. Should I try X?" |

---

## Appendix B: Design Decisions Log

| Decision | Evidence | Rationale |
|----------|----------|----------|
| **Quantify, don't qualify** | PCP confidence scores (0-1) work better than "high/medium/low" | Enums prevent ambiguity |
| **Separate concerns** | PCP modules have single responsibilities | Clear boundaries prevent scope creep |
| **Mark optional clearly** | `environmental?: { optional: true } prevents "is this broken?" confusion | |
| **Platform-agnostic interfaces** | One adapter works for Twitter/GitHub/Reddit | One integration works for VS Code/Cursor/Copilot |
| **Schema-validate everything** | Zod prevents garbage at compile time | Runtime errors catch bad data early |

---

## Appendix C: Open Questions

### Questions Requiring Additional Research

1. **Granularity of cognitive_style** - Are 5 problem-solving approaches sufficient? Are there sub-dimensions?
2. **Testing representability** - How to capture "how I test" without limiting to specific frameworks?
3. **Learning preferences** - `experimentation` vs `research_driven` - what's missing?
4. **Code review patterns** - Current schema has `style` and `nit_picks` - is this comprehensive?

### Questions Requiring Developer Validation

1. **Do these fields match reality?** - Ask devs: "Would this capture your actual preferences?"
2. **Is the enum right?** - Are we missing common problem-solving approaches?
3. **What's missing?** - Run card sorts: "What behavioral dimension do we need that's not here?"

---

**Next Steps:**
1. ✅ Get feedback on this design document
2. ✅ Create implementation plan (detailed steps, timeline)
3. ✅ Begin Phase 1 implementation
