# Idiomark Versioning Quick Reference

## TL;DR

**One core protocol. Multiple optional extensions. Industry-standard approach.**

```
Idiomark = Core Spec (v1.0) + Optional Extensions (PEPs)
```

## What You Need to Know

### For Users

**Q: Which version should I use?**  
**A:** Use **Idiomark v1.0** (current stable). Add PEPs as needed for your use case.

**Q: What are PEPs?**  
**A:** Optional extensions for specific domains (development, healthcare, analytics).

**Q: Can I use multiple PEPs together?**  
**A:** Yes! Mix and match as needed.

### For Developers

**Q: How do I implement Idiomark?**  
**A:** Start with core v1.0. Add PEP support by parsing `extensions.<pep-name>`.

**Q: What if I don't support a PEP?**  
**A:** Just ignore it. PEPs are optional and backwards-compatible.

**Q: How do I propose a new extension?**  
**A:** Use the [PCIP template](./specs/template.md) and open a PR.

## Quick Links

| Resource                 | Link                                    |
| ------------------------ | --------------------------------------- |
| **Core Protocol v1.0**   | [spec/v1/](./spec/v1/)                  |
| **PCIPs (Proposals)**    | [specs/](./specs/)                      |
| **Versioning Guide**     | [spec/README.md](./spec/README.md)      |
| **PCIP Template**        | [template.md](./specs/template.md)      |

## Active PEPs

| PEP   | Name    | Status | Use Case                |
| ----- | ------- | ------ | ----------------------- |
| **0** | Idiomark-Fun | Final  | Viral personality tool  |
| **1** | IdiomarkD    | Active | Developer profiles      |
| **2** | IdiomarkH    | Draft  | Healthcare applications |
| **3** | IdiomarkA    | Draft  | Analytics platforms     |

## Example: Using PEPs

```json
{
  "idiomark": "1.0.0",
  "personality": {
    /* core fields */
  },
  "extensions": {
    "idiomarkd": {
      /* dev-specific traits */
    },
    "idiomarka": {
      /* analytics metadata */
    }
  }
}
```

## Version Compatibility

- **Idiomark v0.0** → Superseded (use v1.0)
- **Idiomark v1.0** → **Current stable** ⭐
- **Idiomark v2.0** → Future vision (draft)

All PEPs require **Idiomark v1.0+**

## Status Definitions

| Status     | Meaning                    |
| ---------- | -------------------------- |
| **Draft**  | Work in progress           |
| **Review** | Seeking feedback           |
| **Final**  | Specification complete     |
| **Active** | Has working implementation |

## Need Help?

- 📖 [Documentation Index](./docs/CONTENT-INDEX.md)
- 🐛 [GitHub Issues](https://github.com/idiomark/idiomarkengine/issues)
- 💬 [Discussions](https://github.com/idiomark/idiomarkengine/discussions)

---

**Last Updated:** 2026-02-14
