---
title: PCP Extensions
sidebar_label: Extensions Overview
description: User guides for implemented PCP extensions
---

# PCP Extensions

Extensions are **implemented** PCP enhancements that extend the core protocol for specific use cases. Each extension has its own user guide, API reference, and examples.

:::info PEP vs Extension

- **PEP** = the governance document that proposed the extension (see [PEPs](/docs/whitepaper/peps))
- **Extension** = the implemented feature you actually use (this section)

:::

## Available Extensions

| Extension | PEP | Status | Description |
|-----------|-----|--------|-------------|
| [**PCP-Fun**](./pcp-fun) | [PEP-0](/docs/whitepaper/peps/pep-0000) | ✅ Final | Viral personality minting tool for GitHub/Twitter |
| [**PCPD**](/docs/pcpd) | [PEP-1](/docs/whitepaper/peps/pep-0001) | ✅ Active | Developer behavioral analysis from code samples |
| **PCPH** | [PEP-2](/docs/whitepaper/peps/pep-0002) | 📝 Draft | Healthcare extension (patient communication) |
| **PCPA** | [PEP-3](/docs/whitepaper/peps/pep-0003) | 📝 Draft | Analytics extension (temporal tracking) |

## Using Extensions

Extensions are modular and can be combined in a single PCP profile:

```json
{
  "pcp": "1.0.0",
  "personality": {
    /* core PCP fields */
  },
  "extensions": {
    "pcpd": {
      /* developer behavioral patterns */
    },
    "pcpa": {
      /* analytics metadata */
    }
  }
}
```

### Graceful Degradation

Tools that don't support a specific extension should:
1. Parse the core PCP fields normally
2. Ignore unknown extension fields
3. Function without the extension data

## Extension Lifecycle

| Phase | Status | Location |
|-------|--------|----------|
| Idea | Draft PEP | `whitepaper/peps/pep-XXXX.md` |
| Approved | Final PEP | `whitepaper/peps/pep-XXXX.md` |
| Implemented | Active | `extensions/{name}/` or `docs/{name}/` |
| Deprecated | Withdrawn | Marked in PEP index |

## Creating an Extension

1. **Propose** - Create a PEP in `whitepaper/peps/`
2. **Build** - Implement the extension in `packages/`
3. **Document** - Add user guide in `extensions/{name}/` or `docs/{name}/`
4. **Ship** - Update sidebar and release

## Related

- [PEPs Overview](/docs/whitepaper/peps) - Governance and specifications
- [Service Catalog](/docs/service-catalog) - Running the services
- [API Reference](/docs/api-reference) - Core API documentation
