# Idiomark Certification Program

> Official certification for Idiomark client implementations

## Table of Contents

1. [Overview](#overview)
2. [Why Get Certified?](#why-get-certified)
3. [Certification Levels](#certification-levels)
4. [Quick Start](#quick-start)
5. [Submission Process](#submission-process)
6. [Certified Implementations](#certified-implementations)
7. [Badges](#badges)
8. [Maintaining Certification](#maintaining-certification)
9. [FAQ](#faq)

---

## Overview

The Idiomark Certification Program ensures that independent implementations correctly implement the protocol specification. Certified clients are:

- Listed in our public registry
- Able to display official certification badges
- Trusted by users as protocol-compliant
- Part of the Idiomark ecosystem

### Who Should Get Certified?

- **Library authors** building Idiomark clients in any language
- **Platform integrators** embedding Idiomark support
- **Enterprise teams** requiring verified compliance
- **Open source projects** wanting to demonstrate quality

---

## Why Get Certified?

### Trust

Users can be confident that your implementation:
- Correctly parses all Idiomark file formats
- Validates against the official schema
- Handles edge cases properly
- Maintains compatibility

### Visibility

Certified implementations are:
- Listed in the official registry
- Discoverable by Idiomark users
- Linked from documentation
- Promoted in community channels

### Community

Join the ecosystem:
- Access to maintainer support
- Early access to protocol changes
- Input on future development
- Networking with other implementers

---

## Certification Levels

| Level | Requirements | Pass Rate | Badge |
|-------|-------------|-----------|-------|
| **Bronze** | V1 valid + invalid vectors | 100% | 🥉 |
| **Silver** | Bronze + edge case vectors | 100% | 🥈 |
| **Gold** | Silver + V2 all vectors | 100% | 🥇 |
| **Official** | Maintained by Idiomark team | 100% | ⭐ |

### Bronze (Basic)

**Tests:** 6 vectors
- `v1/minimal.json`
- `v1/complete.json`
- `v1/invalid/missing-id.json`
- `v1/invalid/bad-version.json`
- `v1/invalid/out-of-range.json`
- `v1/invalid/bad-enum.json`

**Validates:**
- Basic schema compliance
- Required field handling
- Type validation
- Enum enforcement
- Pattern matching

### Silver (Standard)

**Tests:** Bronze + 3 edge case vectors
- `v1/edge-cases/all-zeros.json`
- `v1/edge-cases/all-ones.json`
- `v1/edge-cases/unicode.json`

**Validates:**
- Boundary value handling
- Unicode support
- Numeric precision

### Gold (Advanced)

**Tests:** Silver + all V2 vectors

**Validates:**
- Big Five traits
- Linguistic markers
- Communication styles
- Cognitive patterns
- Emotional patterns
- Social dynamics

### Official

**Requirements:**
- Gold certification
- Maintained by Idiomark core team
- Passing security review
- Breaking change guarantees

---

## Quick Start

### 1. Prepare Your Implementation

Ensure your client can:
- Parse Idiomark JSON files
- Validate against JSON Schema
- Serialize valid Idiomark files
- Handle errors gracefully

### 2. Run Conformance Tests

```bash
# Clone the repository
git clone https://github.com/idiomark/idiomarkengine.git
cd idiomark

# Install and run tests
cd conformance/runners/typescript
pnpm install
pnpm test
```

### 3. Fix Failures

Review test output and fix any issues:

```
✗ v1/invalid/bad-version
  Expected: invalid
  Actual:   valid
```

### 4. Submit for Certification

See [Submission Process](#submission-process) below.

---

## Submission Process

### Step 1: Prepare Your Package

```
your-submission/
├── README.md              # Implementation overview
├── src/                   # Source code
├── test-results.json      # Conformance test output
├── package.json           # Or equivalent for your language
├── LICENSE                # Open source license
└── examples/              # Usage examples (optional)
```

### Step 2: Generate Test Results

```bash
cd conformance/runners/typescript

# Run tests and save results
node dist/cli.js run --format json > test-results.json
```

Example `test-results.json`:
```json
{
  "passed": 9,
  "failed": 0,
  "skipped": 0,
  "duration": 53,
  "results": [
    {"vectorId": "v1/minimal", "passed": true, "duration": 5},
    ...
  ]
}
```

### Step 3: Open a Pull Request

1. Fork the repository
2. Add your implementation to `certification/submissions/`
3. Update `certification/registry.json`:

```json
{
  "id": "your-client-id",
  "name": "Your Client Name",
  "language": "python",
  "repository": "https://github.com/you/idiomark-python",
  "package": "idiomark-client",
  "certification": {
    "level": "silver",
    "version": "1.0.0",
    "date": "2026-02-17",
    "vectorsPassed": 9,
    "vectorsTotal": 9
  },
  "maintainer": {
    "name": "Your Name",
    "contact": "you@example.com"
  }
}
```

4. Open a PR with title: `Certification: [Your Client Name]`

### Step 4: Automated Validation

CI automatically:
- Runs your test results against official vectors
- Verifies pass rate matches your claim
- Checks for license compatibility
- Validates registry entry format

### Step 5: Manual Review

Maintainers review:
- Code quality
- Security practices
- Documentation completeness
- License compatibility

### Step 6: Approval

Once approved:
- Your PR is merged
- You're added to the registry
- Badges are generated
- Certification is live!

### Timeline

| Stage | Typical Duration |
|-------|-----------------|
| Local testing | Your timeline |
| PR submission | 1 day |
| Automated validation | < 1 hour |
| Manual review | 1-7 days |
| **Total** | **~1-2 weeks** |

---

## Certified Implementations

### Official Implementations

| Implementation | Language | Level | Version | Repository |
|---------------|----------|-------|---------|------------|
| @idiomark/core | TypeScript | Official | 1.0.0 | [GitHub](https://github.com/idiomark/idiomarkengine) |

### Community Implementations

See [registry.json](./registry.json) for the complete list.

---

## Badges

### Adding Badges to Your README

Once certified, add a badge:

```markdown
[![Idiomark Certified](https://idiomark.protocol/badges/certified-silver.svg)](https://idiomark.protocol/certification)
```

### Available Badges

| Badge | URL |
|-------|-----|
| Bronze | `/badges/certified-bronze.svg` |
| Silver | `/badges/certified-silver.svg` |
| Gold | `/badges/certified-gold.svg` |
| Official | `/badges/certified-official.svg` |

### Badge Preview

```
┌──────────────────────────────┐
│  ✓ Idiomark Certified - Silver    │
│  Version 1.0.0               │
└──────────────────────────────┘
```

---

## Maintaining Certification

### Version Updates

When updating your implementation:

1. **Minor updates** (bug fixes): No recertification needed
2. **Major updates** (new features): Recommended re-test
3. **Breaking changes**: Must recertify

### Protocol Updates

When Idiomark updates:

| Update Type | Action Required |
|-------------|----------------|
| Patch (1.0.1 → 1.0.2) | None - certification remains valid |
| Minor (1.0.x → 1.1.0) | Recommended re-test within 30 days |
| Major (1.x → 2.x) | Recertification required within 90 days |

### Losing Certification

Certification may be revoked if:
- Critical bugs are discovered
- Security vulnerabilities are found
- Protocol compliance regresses
- License violations occur

Revoked implementations are moved to `revoked` in the registry with an explanation.

---

## FAQ

### Can proprietary software be certified?

Yes, but you must provide:
- A demo version that passes conformance tests
- Private repository access for reviewers (NDA available)
- Commitment to maintaining compatibility

### What licenses are accepted?

| License Type | Status |
|--------------|--------|
| MIT, Apache-2.0, BSD | ✅ Preferred |
| GPL, LGPL | ✅ Accepted |
| Proprietary | ⚠️ With restrictions |
| Custom/Other | 📋 Case-by-case |

### How long is certification valid?

- Valid for the major protocol version certified
- Must recertify within 90 days of major version update
- Can be revoked for compliance issues

### Can I appeal a rejection?

Yes. Open a GitHub Discussion with:
- Rejection reason
- Your rebuttal
- Proposed changes
- Updated test results

### How do I update my certification?

1. Run new conformance tests
2. Submit PR with updated `test-results.json`
3. Update version in registry entry
4. Automated validation runs

### What if I find a bug in the test vectors?

1. Open an issue describing the bug
2. Include the vector ID and expected behavior
3. Maintainers will investigate
4. If valid, vectors will be updated

### Is there a certification fee?

No. Certification is free for all implementations.

---

## Contact

- **Issues**: [GitHub Issues](https://github.com/idiomark/idiomarkengine/issues)
- **Discussions**: [GitHub Discussions](https://github.com/idiomark/idiomarkengine/discussions)
- **Security**: security@idiomark.protocol

---

## See Also

- [Certification Levels](./levels.md)
- [Submission Process](./process.md)
- [Implementation Guide](../docs/IMPLEMENTATION-GUIDE.md)
- [Conformance Suite](../conformance/README.md)
