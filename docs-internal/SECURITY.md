# Internal Docs Security Procedures

## Leak Prevention

These folders are excluded from public doc builds via `docusaurus.config.ts`:
- `docs-internal/`
- Any files matching `*.internal.*`

## If Content Is Accidentally Published

1. **Immediate:** Take down the affected page/site
2. **Within 1 hour:** Rotate any exposed credentials
3. **Within 24 hours:** Post-mortem and process fix
4. **Document:** Add to incident log

## Pre-Deploy Safety Check

CI runs `scripts/check-internal-leaks.sh` before every deploy.

This script fails the build if internal content patterns are detected:
- INTERNAL
- CONFIDENTIAL
- competitor
- kill-sheet
- evidence-arsenal
- strategic-design
- licensing-strategy
