# PCP Versioning Quick Reference

## TL;DR

**One core protocol. Multiple optional extensions. Industry-standard approach.**

```
PCP Protocol = Core Spec (v1.0) + Optional Extensions (PEPs)
```

## What You Need to Know

### For Users

**Q: Which version should I use?**  
**A:** Use **PCP v1.0** (current stable). Add PEPs as needed for your use case.

**Q: What are PEPs?**  
**A:** Optional extensions for specific domains (development, healthcare, analytics).

**Q: Can I use multiple PEPs together?**  
**A:** Yes! Mix and match as needed.

### For Developers

**Q: How do I implement PCP?**  
**A:** Start with core v1.0. Add PEP support by parsing `extensions.<pep-name>`.

**Q: What if I don't support a PEP?**  
**A:** Just ignore it. PEPs are optional and backwards-compatible.

**Q: How do I propose a new extension?**  
**A:** Use the [PEP template](./docs/whitepaper/peps/template.md) and open a PR.

## Quick Links

| Resource               | Link                                                                         |
| ---------------------- | ---------------------------------------------------------------------------- |
| **Core Protocol v1.0** | [docs/whitepaper/v1/](./docs-site/docs/whitepaper/v1/)                       |
| **PEPs Overview**      | [docs/whitepaper/peps/](./docs-site/docs/whitepaper/peps/)                   |
| **Versioning Guide**   | [PROTOCOL-VERSIONING.md](./docs-site/docs/whitepaper/PROTOCOL-VERSIONING.md) |
| **PEP Template**       | [template.md](./docs-site/docs/whitepaper/peps/template.md)                  |

## Active PEPs

| PEP   | Name    | Status | Use Case                |
| ----- | ------- | ------ | ----------------------- |
| **0** | PCP-Fun | Final  | Viral personality tool  |
| **1** | PCPD    | Active | Developer profiles      |
| **2** | PCPH    | Draft  | Healthcare applications |
| **3** | PCPA    | Draft  | Analytics platforms     |

## Example: Using PEPs

```json
{
  "pcp": "1.0.0",
  "personality": {
    /* core fields */
  },
  "extensions": {
    "pcpd": {
      /* dev-specific traits */
    },
    "pcpa": {
      /* analytics metadata */
    }
  }
}
```

## Version Compatibility

- **PCP v0.0** → Superseded (use v1.0)
- **PCP v1.0** → **Current stable** ⭐
- **PCP v2.0** → Future vision (draft)

All PEPs require **PCP v1.0+**

## Status Definitions

| Status     | Meaning                    |
| ---------- | -------------------------- |
| **Draft**  | Work in progress           |
| **Review** | Seeking feedback           |
| **Final**  | Specification complete     |
| **Active** | Has working implementation |

## Need Help?

- 📖 [Full Documentation](./docs-site/docs/)
- 🐛 [GitHub Issues](https://github.com/pcp-protocol/pcp-protocol/issues)
- 💬 [Discussions](https://github.com/pcp-protocol/pcp-protocol/discussions)

---

**Last Updated:** 2026-02-14
