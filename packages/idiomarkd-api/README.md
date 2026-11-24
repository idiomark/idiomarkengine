# IdiomarkD API Server

Static behavioral analysis API for developer code samples. Part of the Idiomark ecosystem.

## Overview

IdiomarkD (Idiomark for Developers) is a PEP (Idiomark Extension Protocol) that analyzes code samples for developer behavioral patterns.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/analyze` | POST | Analyze code samples for behavioral patterns |
| `/health` | GET | Health check |
| `/` | GET | API info |

## Quick Start

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Server runs on http://localhost:4000
```

## API Usage

### Analyze Code Samples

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

### Request Format

```typescript
interface AnalyzeRequest {
  code_samples: CodeSample[]
}

interface CodeSample {
  filePath: string    // File path (e.g., "src/utils.ts")
  content: string     // File content (max 100KB per sample)
  language?: string   // Optional: typescript, javascript, python, rust, etc.
}
```

### Response Format

```typescript
interface AnalyzeResponse {
  behavioral: {
    cognitive_style: {
      problem_solving: string
      learning_style: string
      documentation_preference: string
    }
    code_structure: {
      function_length_preference: string
      nesting_tolerance: string
      organization_style: string
    }
    naming: {
      variable_style: string
      function_style: string
      constant_style: string
    }
    error_handling: {
      approach: string
      logging_style: string
      recovery_pattern: string
    }
    testing: {
      strategy: string
      coverage_preference: string
      mock_usage: string
    }
    code_review: {
      comment_frequency: string
      documentation_style: string
      collaboration_style: string
    }
  }
  confidence: {
    overall: number      // 0.0 - 1.0
    cognitive_style: number
    code_structure: number
    naming: number
    error_handling: number
    testing: number
    code_review: number
  }
  sampleCount: number
  meta: {
    processedAt: string
    processingTimeMs: number
    apiVersion: string
  }
}
```

## Configuration

Environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 4000 | Server port |
| `HOST` | 0.0.0.0 | Server host |
| `RATE_LIMIT_PER_MIN` | 100 | Requests per minute per IP |

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Idiomark Ecosystem                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Web UI    │  │  Main API   │  │     IdiomarkD API        │  │
│  │  :3000      │  │  :3000      │  │     :4000           │  │
│  │  (Next.js)  │  │  (Hono)     │  │     (Hono)          │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                    @idiomark/core                             ││
│  │  - analyzer-dev.ts (behavioral analysis)                ││
│  │  - types-dev.ts (TypeScript definitions)                ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

## Why Separate Server?

| Aspect | Main API (3000) | IdiomarkD API (4000) |
|--------|-----------------|-----------------|
| Workload | Database reads | Heavy CPU (code parsing) |
| Rate limits | Internal | GitHub API external limits |
| Failure modes | DB outage | API outage |
| Target users | End users | Developers |
| Rollback | Affects everyone | Isolated |

If IdiomarkD crashes → main API unaffected.

## Behavioral Dimensions

### 1. Cognitive Style
- **Problem Solving**: `iterative_refinement` | `divide_conquer` | `mvp_first` | `spike_first`
- **Learning Style**: `experimental` | `research_driven` | `copy_existing_similar`
- **Documentation**: `code_first_comments_selective` | `comments_first_code_second`

### 2. Code Structure
- **Function Length**: `short` | `medium` | `long`
- **Nesting Tolerance**: `minimal` | `moderate` | `high`
- **Organization**: `co-located` | `domain_driven` | `layered`

### 3. Naming Conventions
- **Variables**: `camelCase` | `PascalCase` | `UPPER_SNAKE` | `kebab-case`
- **Functions**: `camelCase` | `PascalCase`
- **Constants**: `UPPER_SNAKE` | `camelCase`

### 4. Error Handling
- **Approach**: `graceful_degradation` | `fail_fast` | `defensive`
- **Logging**: `silent` | `error` | `warn` | `info` | `debug`
- **Recovery**: `try_catch` | `result_type` | `callback`

### 5. Testing
- **Strategy**: `tdd_zealot` | `pragmatic` | `exploratory`
- **Coverage**: `minimal` | `moderate` | `comprehensive`
- **Mock Usage**: `external_only` | `mixed` | `minimal`

### 6. Code Review
- **Comments**: `frequent` | `selective` | `minimal`
- **Documentation**: `detailed` | `brief` | `minimal`
- **Collaboration**: `collaborative` | `direct` | `mentoring`

## Development

```bash
# Watch mode
pnpm dev

# Build
pnpm build

# Run tests
pnpm test
```

## Related

- [IdiomarkD Documentation](../../docs/idiomarkd/)
- [Core Package](../core/)
- [Web Playground](../../web/app/playground/idiomarkd/)

## License

MIT
