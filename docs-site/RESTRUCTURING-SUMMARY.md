# PCP Documentation Restructuring Summary

## What Changed?

We've restructured the PCP Protocol documentation to follow industry-standard versioning patterns (inspired by IETF RFCs, Python PEPs, and Ethereum EIPs).

## New Structure

### Before

```
📜 PCP Whitepaper
├── PCP-Fun v0 (Viral)
├── v0.0 (Genesis)
├── v1.0 (Current)
└── v2.0 (Vision)
```

**Problem:** This structure conflated experimental implementations (PCP-Fun) with core protocol versions, and didn't provide a clear path for future extensions (PCPD, PCPH, PCPA).

### After

```
📜 PCP Whitepaper
├── 📘 Core Protocol
│   ├── v0.0 (Genesis)
│   ├── v1.0 (Current) ⭐
│   └── v2.0 (Vision)
│
├── 🧩 Extensions (PEPs)
│   ├── PEP-0: PCP-Fun (Viral)
│   ├── PEP-1: PCPD (Development)
│   ├── PEP-2: PCPH (Healthcare) [Draft]
│   └── PEP-3: PCPA (Analytics) [Draft]
│
└── 📋 Versioning Guide
```

**Benefits:**

- ✅ **One canonical whitepaper** (core protocol)
- ✅ **Clear extension mechanism** (PEPs)
- ✅ **Professional version control** (semantic versioning)
- ✅ **Scalability** (easy to add new extensions)
- ✅ **Industry alignment** (follows proven patterns)

## New Files Created

### Documentation Infrastructure

1. **`docs/whitepaper/PROTOCOL-VERSIONING.md`**
   - Comprehensive guide to PCP versioning strategy
   - Explains dual-track model (core + PEPs)
   - Includes real-world examples (Ethereum, Python, HTTP)

2. **`docs/whitepaper/peps/template.md`**
   - Standard template for new PEP proposals
   - Follows Python PEP and Ethereum EIP format
   - Includes all required sections

3. **`docs/whitepaper/peps/index.md`**
   - Overview of the PEP system
   - Active PEPs table
   - How to propose new PEPs

### PEP Specifications

4. **`docs/whitepaper/peps/pep-0000.md`** (PEP-0: PCP-Fun)
   - Status: **Final**
   - Converted existing PCP-Fun whitepaper to PEP format
   - Informational PEP (not a protocol extension)

5. **`docs/whitepaper/peps/pep-0001.md`** (PEP-1: PCPD)
   - Status: **Active**
   - Development extension (coding style, workflow, tools)
   - Comprehensive schema for developer-specific traits

6. **`docs/whitepaper/peps/pep-0002.md`** (PEP-2: PCPH)
   - Status: **Draft**
   - Healthcare extension (patient communication, health literacy)
   - HIPAA-compliant design

7. **`docs/whitepaper/peps/pep-0003.md`** (PEP-3: PCPA)
   - Status: **Draft**
   - Analytics extension (temporal tracking, comparative metrics)
   - Privacy-preserving aggregation

### Configuration Updates

8. **`docs-site/docusaurus.config.js`**
   - Updated navigation menu to reflect new structure
   - Separated Core Protocol from Extensions (PEPs)
   - Added visual separators and section headers

## Key Concepts

### Core Protocol Versions

The **core PCP Protocol** uses semantic versioning:

- **v0.0** - Genesis (historical)
- **v1.0** - Current stable version
- **v2.0** - Future vision

Each version is **immutable** once marked Stable (like RFCs).

### PCP Enhancement Proposals (PEPs)

**PEPs** are extensions that:

- Maintain backwards compatibility with core PCP
- Have independent versioning (e.g., PCPD v1.2)
- Declare requirements (e.g., `requires: PCP v1.0+`)
- Follow a standardized proposal process

### PEP Status Workflow

```
Draft → Review → Final → Active
  ↓       ↓
Withdrawn  Rejected
```

## Migration Guide

### For Documentation Readers

**No action needed!** The content is the same, just better organized.

- Old link: `/docs/whitepaper/pcp-fun-v0`
- New link: `/docs/whitepaper/peps/pep-0000`

### For Tool Developers

**PEPs are backwards-compatible.** Existing PCP v1.0 parsers will work without changes.

**To add PEP support:**

```typescript
// Core PCP (required)
const profile = JSON.parse(pcpFile);
validatePCP(profile);

// PEP extensions (optional)
if (profile.extensions?.pcpd) {
  // Use PCPD data
}
if (profile.extensions?.pcpa) {
  // Use PCPA data
}
```

### For Contributors

**Proposing a new extension?** Use the [PEP template](./docs/whitepaper/peps/template.md).

**Updating core protocol?** Propose changes to the appropriate version directory.

## Rationale

### Why This Model?

We studied how major protocols handle versioning:

1. **Ethereum**
   - Yellow Paper (core spec)
   - EIPs (extensions like EIP-20, EIP-721)

2. **Python**
   - Language Specification (core)
   - PEPs (enhancements like PEP-8, PEP-484)

3. **HTTP/IETF**
   - Core RFCs (HTTP/1.1, HTTP/2)
   - Extension RFCs (WebSockets, CORS)

**Common pattern:**

- ✅ One canonical core specification
- ✅ Extension mechanism for variants
- ✅ Independent versioning
- ✅ Backwards compatibility guarantees

### Why Not Multiple Whitepapers?

**Problems with "PCP Whitepaper" + "PCPD Whitepaper" + "PCPH Whitepaper":**

1. **Confusion** - Which is the "real" PCP?
2. **Fragmentation** - Competing specifications
3. **Maintenance burden** - Keeping them in sync
4. **Versioning chaos** - How do versions interact?

**Solution: One core spec + modular extensions**

## Next Steps

### Immediate (Done ✅)

- [x] Create PROTOCOL-VERSIONING.md guide
- [x] Create PEP template
- [x] Convert PCP-Fun to PEP-0
- [x] Create PEP-1 (PCPD) specification
- [x] Create PEP-2 (PCPH) draft
- [x] Create PEP-3 (PCPA) draft
- [x] Update Docusaurus navigation

### Short-term (Next)

- [ ] Update existing documentation links to reference PEPs
- [ ] Create PEP index page with search/filter
- [ ] Add PEP status badges to documentation
- [ ] Create visual diagrams for PEP relationships
- [ ] Update README to explain new structure

### Long-term (Future)

- [ ] Implement PEP validators (`@pcp/pep-validator`)
- [ ] Create PEP reference implementations
- [ ] Establish PEP governance process
- [ ] Community PEP proposal workflow
- [ ] PEP adoption metrics and tracking

## FAQ

### Q: Is this a breaking change?

**A:** No! This is purely documentation restructuring. The core PCP v1.0 specification is unchanged.

### Q: Do I need to update my PCP files?

**A:** No. Existing PCP files are still valid. PEPs are optional extensions.

### Q: What happened to the PCP-Fun whitepaper?

**A:** It's now PEP-0. The content is the same, just reformatted to follow the PEP structure.

### Q: Can I still propose new extensions?

**A:** Yes! Use the PEP template to propose new extensions. The process is now more structured and follows industry standards.

### Q: Will PCPD, PCPH, PCPA be separate protocols?

**A:** No. They're **extensions** of the core PCP protocol (PEPs), not separate protocols. They maintain full backwards compatibility.

## Resources

- [Protocol Versioning Guide](./docs/whitepaper/PROTOCOL-VERSIONING.md)
- [PEP Template](./docs/whitepaper/peps/template.md)
- [PEPs Overview](./docs/whitepaper/peps/index.md)
- [Core Protocol v1.0](./docs/whitepaper/v1/index.md)

---

**Date:** 2026-02-14  
**Author:** PCP Protocol Core Team  
**Status:** Complete
