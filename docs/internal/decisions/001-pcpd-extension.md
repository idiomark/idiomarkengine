# PCPD Extension

**Number:** 001
**Status:** Complete
**Created:** 2025-01-15

## Summary

Developer behavioral analysis extension for capturing coding style, workflow patterns, and tool preferences.

## Motivation

Developers have distinctive patterns in how they write code, structure projects, and use tools. Capturing these patterns enables AI assistants to better understand and assist with development tasks.

## Design

The PCPD extension adds a `development` field to the PCP extensions object:

```json
{
  "extensions": {
    "pcpd": {
      "version": "1.0.0",
      "development": {
        "coding_style": { ... },
        "workflow_patterns": { ... },
        "tool_preferences": { ... }
      }
    }
  }
}
```

## Implementation Notes

- Package: `@idiomark/pcpd`
- Extraction: GitHub commit history, PR patterns
- Validation: JSON schema in `packages/core/schemas/`

## Status Updates

- 2025-01-15: Initial implementation complete
- 2025-02-15: V2 binary format support added
