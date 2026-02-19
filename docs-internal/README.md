# Internal Documentation

⚠️ **CONFIDENTIAL - DO NOT PUBLISH**

This folder contains internal documentation that must NEVER be published to public doc sites.

## What Goes Here

- **plans/** - Strategic plans and roadmaps
- **research/** - Competitive research and analysis
- **publications/** - Marketing materials and positioning
- **decisions/** - ADRs and decision logs
- **sessions/** - Session notes and handoffs

## What Does NOT Go Here

- API documentation → `docs-site/docs/api/`
- User guides → `docs-site/docs/guides/`
- Public specifications → `docs-site/docs/spec/`
- Package documentation → `docs-site/docs/packages/`

## If You Accidentally Commit Sensitive Info

1. Do NOT push to remote
2. Rotate any exposed credentials immediately
3. Follow SECURITY.md procedures

## Pre-Deploy Safety

CI will fail if internal content is detected in build output.
