# Idiomark Conformance Test Suite

Validate that your Idiomark implementation conforms to the protocol specification.

## Overview

This directory contains test vectors and runners for validating Idiomark implementations. Use these to ensure your client correctly parses and validates Idiomark files.

## Quick Start

```bash
# Install dependencies
cd conformance/runners/typescript
pnpm install

# Run conformance tests
pnpm test

# Validate a single file
pnpx idiomark-conformance validate path/to/file.idiomark
```

## Directory Structure

```
conformance/
├── test-vectors/           # Test input/output pairs
│   ├── v1/                 # V1 test vectors
│   │   ├── minimal.json    # Minimal valid Idiomark
│   │   ├── complete.json   # All fields populated
│   │   ├── edge-cases/     # Boundary conditions
│   │   └── invalid/        # Expected validation failures
│   └── v2/                 # V2 test vectors
├── runners/                # Test runner implementations
│   └── typescript/         # Reference TypeScript runner
└── cli/                    # Command-line tool
```

## Test Vector Format

Each test vector is a JSON file with:

```json
{
  "$schema": "https://idiomark.protocol/schemas/test-vector",
  "id": "v1/minimal",
  "version": "1.0.0",
  "description": "Description of this test",
  "category": "valid | invalid | edge-case",
  "input": { ... },          // The Idiomark content to test
  "expected": {
    "valid": true,           // Should validation pass?
    "errors": [ ... ],       // Expected errors (if invalid)
    "normalized": { ... }    // Expected normalized output
  }
}
```

## Test Categories

| Category | Description |
|----------|-------------|
| `valid` | Should pass validation |
| `invalid` | Should fail validation with specific errors |
| `edge-case` | Boundary conditions (zero values, unicode, etc.) |

## Certification

Running the conformance suite is required for certification:

```bash
# Run full suite
idiomark-conformance run

# Generate certification report
idiomark-conformance report --format json > results.json
```

Pass rates required for certification:

| Level | Pass Rate |
|-------|-----------|
| Bronze | 100% valid/invalid |
| Silver | 100% including edge cases |
| Gold | 100% V1 + V2 |

## Implementing a Runner

To implement a conformance runner in your language:

1. **Load schemas** from `spec/v1/idiomark.schema.json`
2. **Load test vectors** from `conformance/test-vectors/`
3. **Validate** each vector against the schema
4. **Compare** results with expected outcomes
5. **Report** pass/fail for each test

### Runner Interface

```typescript
interface ConformanceRunner {
  // Validate a single Idiomark file
  validate(content: string): Promise<ValidationResult>

  // Run full conformance suite
  run(options: RunOptions): Promise<RunResult>
}

interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

interface RunResult {
  passed: number
  failed: number
  skipped: number
  results: TestResult[]
}
```

## Adding Test Vectors

1. Create a new JSON file in the appropriate directory
2. Follow the test vector format
3. Run the conformance suite to verify
4. Submit a PR to add the vector

### Guidelines

- **Valid vectors**: Should cover common use cases
- **Invalid vectors**: Each should test a single validation rule
- **Edge cases**: Document what boundary is being tested
