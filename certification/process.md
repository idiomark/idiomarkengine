# Certification Process

Step-by-step guide to getting your Idiomark client certified.

## Prerequisites

Before submitting for certification:

1. **Implement the protocol**
   - Load and parse Idiomark JSON files
   - Validate against JSON Schema
   - Handle all required fields
   - Handle optional fields gracefully

2. **Run local tests**
   ```bash
   # Clone the conformance suite
   git clone https://github.com/idiomark/idiomarkengine.git
   cd idiomark/conformance/runners/typescript

   # Install and run
   pnpm install
   pnpm test
   ```

3. **Achieve 100% pass rate** for your target level

## Submission Process

### Step 1: Prepare Your Submission

Create a submission package with:

```
your-client-submission/
├── README.md           # Implementation overview
├── src/                # Source code
├── test-results.json   # Conformance test output
├── package.json        # Or equivalent for your language
└── LICENSE             # Open source license
```

### Step 2: Open a Pull Request

1. Fork the [idiomark repository](https://github.com/idiomark/idiomarkengine)
2. Add your implementation to `certification/submissions/`
3. Update `certification/registry.json` with your entry
4. Open a PR with the title: `Certification: [Your Client Name]`

### Step 3: Automated Validation

CI will automatically:
- Run your test results against official vectors
- Verify your claimed pass rate
- Check for license compatibility

### Step 4: Manual Review

Maintainers will review:
- Code quality and security
- Protocol compliance
- Documentation completeness

### Step 5: Certification Granted

Once approved:
- Your entry is merged to the registry
- Badges are generated
- You're officially certified!

## Registry Entry Format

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
    "vectorsPassed": 15,
    "vectorsTotal": 15
  },
  "maintainer": {
    "name": "Your Name",
    "contact": "you@example.com"
  }
}
```

## Timeline

| Stage | Duration |
|-------|----------|
| Local testing | Your timeline |
| PR submission | 1 day |
| Automated validation | 1 hour |
| Manual review | 1-7 days |
| Total | ~1-2 weeks |

## FAQ

### Can proprietary software be certified?

Yes, but you must provide:
- A demo version that passes conformance tests
- Private repository access for reviewers (NDA available)

### What licenses are accepted?

- MIT, Apache-2.0, BSD (preferred)
- GPL, LGPL (acceptable)
- Proprietary (with restrictions)

### How long is certification valid?

- Valid for the major protocol version
- Must recertify within 90 days of major version update

### Can I appeal a rejection?

Yes. Open a discussion on GitHub with:
- Rejection reason
- Your rebuttal
- Proposed changes
