# PCPD - PCP for Developers

PCPD (PCP for Developers) is a PEP (PCP Extension Protocol) for analyzing developer behavioral patterns from code samples.

## What is PCPD?

PCPD captures how developers write code, not just what they write. It analyzes:

| Dimension | Analyzes | Example Detection |
|-----------|----------|-------------------|
| **Cognitive Style** | Loop patterns, comments, iterations | `for` loops vs `.map()`, TODO/FIXME frequency |
| **Code Structure** | Function length, nesting depth, organization | 3-layer nested = high complexity tolerance |
| **Naming** | Variable conventions, abbreviations | `camelCase` vs `UPPER_SNAKE` |
| **Error Handling** | try/catch patterns, logging | Graceful degradation vs fail-fast |
| **Testing** | Test-to-code ratio, mock strategy | TDD zealot vs exploratory |
| **Code Review** | Comments, documentation style | Collaborative vs direct |

## Architecture

PCPD runs as a standalone API server for isolation:

```
Main API (3000)    → Social media personality extraction
PCP-Fun API (3002) → Social media personality roasts
PCPD API (4000)    → Developer code analysis ← YOU ARE HERE
```

## Quick Start

### Option 1: Web Playground

Visit [http://localhost:3000/playground/pcpd](http://localhost:3000/playground/pcpd)

### Option 2: API Direct

```bash
curl -X POST http://localhost:4000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "code_samples": [
      {
        "filePath": "src/utils.ts",
        "content": "export function add(a: number, b: number) {\n  return a + b\n}",
        "language": "typescript"
      }
    ]
  }'
```

### Option 3: Programmatic

```typescript
import { analyzeDeveloperBehavior, type CodeSample } from '@idiomark/core/analyzer-dev'

const samples: CodeSample[] = [
  {
    filePath: 'src/utils.ts',
    content: '...',
    language: 'typescript'
  }
]

const result = await analyzeDeveloperBehavior(samples)
console.log(result.behavioral.cognitive_style.problem_solving)
```

## API Reference

### POST /api/v1/analyze

Analyzes code samples for behavioral patterns.

**Request:**

```json
{
  "code_samples": [
    {
      "filePath": "src/components/Button.tsx",
      "content": "export function Button() { ... }",
      "language": "typescript"
    }
  ]
}
```

**Response:**

```json
{
  "behavioral": {
    "cognitive_style": {
      "problem_solving": "iterative_refinement",
      "learning_style": "experimental",
      "documentation_preference": "code_first_comments_selective"
    },
    "code_structure": {
      "function_length_preference": "short",
      "nesting_tolerance": "moderate",
      "organization_style": "co-located"
    },
    "naming": {
      "variable_style": "camelCase",
      "function_style": "camelCase",
      "constant_style": "UPPER_SNAKE"
    },
    "error_handling": {
      "approach": "graceful_degradation",
      "logging_style": "warn",
      "recovery_pattern": "try_catch"
    },
    "testing": {
      "strategy": "pragmatic",
      "coverage_preference": "moderate",
      "mock_usage": "external_only"
    },
    "code_review": {
      "comment_frequency": "selective",
      "documentation_style": "brief",
      "collaboration_style": "collaborative"
    }
  },
  "confidence": {
    "overall": 0.85,
    "cognitive_style": 0.9,
    "code_structure": 0.8,
    "naming": 0.95,
    "error_handling": 0.7,
    "testing": 0.75,
    "code_review": 0.6
  },
  "sampleCount": 42,
  "meta": {
    "processedAt": "2026-02-15T12:00:00Z",
    "processingTimeMs": 150,
    "apiVersion": "1.0.0"
  }
}
```

## Behavioral Dimensions

### Cognitive Style

How developers approach problems:

| Value | Description |
|-------|-------------|
| `iterative_refinement` | Builds incrementally with loops and refinement |
| `divide_conquer` | Breaks problems into small, isolated modules |
| `mvp_first` | Gets basic functionality working first |
| `spike_first` | Experimental prototypes before implementation |

### Code Structure

How developers organize code:

| Field | Values |
|-------|--------|
| `function_length_preference` | `short` (&lt;10 lines), `medium` (10-30), `long` (&gt;30) |
| `nesting_tolerance` | `minimal` (1-2), `moderate` (3-4), `high` (5+) |
| `organization_style` | `co-located`, `domain_driven`, `layered` |

### Naming Conventions

Variable and function naming patterns:

| Convention | Example |
|------------|---------|
| `camelCase` | `userName`, `getUserById` |
| `PascalCase` | `UserName`, `GetUserById` |
| `UPPER_SNAKE` | `USER_NAME`, `MAX_RETRIES` |
| `kebab-case` | `user-name` (files) |

### Error Handling

Approach to errors and failures:

| Approach | Description |
|----------|-------------|
| `graceful_degradation` | Try-catch with fallbacks, continues execution |
| `fail_fast` | Throws immediately on invalid input |
| `defensive` | Extensive validation, null checks |

### Testing Strategy

| Strategy | Description |
|----------|-------------|
| `tdd_zealot` | Tests first, 100% coverage target |
| `pragmatic` | Tests for critical paths, 70% coverage |
| `exploratory` | Manual testing, minimal automated tests |

### Code Review Style

| Style | Description |
|-------|-------------|
| `collaborative` | Suggestions, explanations, teaching |
| `direct` | Concise feedback, focused on issues |
| `mentoring` | Detailed explanations, code examples |

## Confidence Scores

All analysis includes confidence scores (0.0-1.0):

| Score | Interpretation |
|-------|----------------|
| 0.9-1.0 | Very confident - clear patterns, abundant evidence |
| 0.7-0.8 | Confident - strong patterns, good evidence |
| 0.5-0.6 | Moderate - some patterns, limited evidence |
| 0.3-0.4 | Low - weak patterns, minimal evidence |
| 0.0-0.2 | Very low - no clear patterns, insufficient data |

## Limits

| Limit | Value |
|-------|-------|
| Max samples per request | 100 |
| Max sample size | 100KB |
| Rate limit | 100 requests/minute/IP |

## Running the Server

```bash
# From repository root
cd packages/pcpd-api
pnpm install
pnpm dev

# Server runs on http://localhost:4000
```

## v1 vs v2

| Version | What | Status |
|---------|------|--------|
| **v1** | Static code analysis (current) | ✅ Implemented |
| **v2** | Git history/evolution patterns | 📋 Planned |

PCPD v2 will analyze:
- Commit patterns (iterative vs big-bang)
- Churn analysis (files changed per commit)
- PR/issue collaboration style
- Fix turnaround time

## Related

- [PCPD API Reference](/docs/pcpd) - API endpoint documentation
- [Core Package](https://github.com/pcp-protocol/pcp-protocol/tree/main/packages/core)
- [Web Playground](http://localhost:3000/playground/pcpd)
