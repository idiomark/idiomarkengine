---
title: Protocol Versioning Guide
sidebar_label: Versioning Guide
description: How PCP manages protocol versions and extensions
---

# Protocol Versioning Guide

This document explains how the PCP Protocol manages versions, extensions, and documentation to ensure clarity, stability, and extensibility.

## Overview

The PCP Protocol follows a **dual-track versioning model** inspired by industry standards like IETF RFCs, Python PEPs, and Ethereum EIPs:

1. **Core Protocol Versions** - The foundational PCP specification (semantic versioning)
2. **PCP Enhancement Proposals (PEPs)** - Extensions and variants of the core protocol

## Core Protocol Versioning

### Semantic Versioning

The core PCP Protocol uses [Semantic Versioning 2.0.0](https://semver.org/):

```
MAJOR.MINOR.PATCH
```

- **MAJOR** (v1.0 → v2.0): Breaking changes to the core specification
- **MINOR** (v1.0 → v1.1): Backwards-compatible feature additions
- **PATCH** (v1.0.0 → v1.0.1): Backwards-compatible bug fixes

### Version Lifecycle

Each major/minor version follows this lifecycle:

```
Draft → Review → Stable → Superseded → Deprecated
```

| Status         | Description                        | Support Level       |
| -------------- | ---------------------------------- | ------------------- |
| **Draft**      | Under active development           | Experimental only   |
| **Review**     | Feature-complete, seeking feedback | Beta testing        |
| **Stable**     | Production-ready, recommended      | Full support        |
| **Superseded** | Replaced by newer version          | Maintenance only    |
| **Deprecated** | End-of-life announced              | Security fixes only |

### Current Versions

| Version  | Status     | Released   | EOL Date   |
| -------- | ---------- | ---------- | ---------- |
| **v2.0** | Draft      | TBD        | -          |
| **v1.0** | Stable     | 2025-01-15 | TBD        |
| **v0.0** | Superseded | 2024-06-01 | 2026-06-01 |

## PCP Enhancement Proposals (PEPs)

### What is a PEP?

A **PEP** is a design document that:

- Extends the core PCP protocol for specific use cases
- Maintains backwards compatibility with the core spec
- Declares which core protocol version(s) it requires
- Has its own independent version and lifecycle

### PEP Numbering

PEPs are numbered sequentially starting from 0:

- **PEP-0**: PCP-Fun (Viral/Experimental)
- **PEP-1**: PCPD (Development Extension)
- **PEP-2**: PCPH (Healthcare Extension) [Draft]
- **PEP-3**: PCPA (Analytics Extension) [Draft]

### PEP Structure

Each PEP follows this template:

```markdown
---
pep: <number>
title: <descriptive title>
status: Draft | Review | Final | Active | Withdrawn | Rejected
type: Standards Track | Informational | Process
created: <YYYY-MM-DD>
requires: PCP v<X.Y>+
replaces: <PEP number(s)> (optional)
superseded-by: <PEP number(s)> (optional)
---

# Abstract

Brief (200-word) summary of the proposal.

# Motivation

Why does this extension exist? What problem does it solve?

# Specification

Technical details of the extension.

# Rationale

Design decisions and alternatives considered.

# Backwards Compatibility

How does this interact with the core protocol?

# Reference Implementation

Link to working code demonstrating the extension.

# Security Considerations

Potential security implications.

# Copyright

License information.
```

### PEP Status Workflow

```
Draft → Review → Final → Active
  ↓       ↓
Withdrawn  Rejected
```

| Status        | Description                                          |
| ------------- | ---------------------------------------------------- |
| **Draft**     | Work in progress, not ready for review               |
| **Review**    | Complete proposal seeking community feedback         |
| **Final**     | Accepted and finalized specification                 |
| **Active**    | Final + actively maintained reference implementation |
| **Withdrawn** | Author withdrew the proposal                         |
| **Rejected**  | Community rejected the proposal                      |

### PEP Types

| Type                | Purpose                     | Example              |
| ------------------- | --------------------------- | -------------------- |
| **Standards Track** | New features/extensions     | PCPD, PCPH           |
| **Informational**   | Design patterns, guidelines | Best practices guide |
| **Process**         | Changes to PCP governance   | PEP process itself   |

## Version Control Strategy

### For Core Protocol

**Repository Structure:**

```
docs/whitepaper/
├── v0/                 # Genesis version (historical)
│   ├── index.md
│   ├── specification.md
│   ├── architecture.md
│   └── examples.md
├── v1/                 # Current stable version
│   ├── index.md
│   ├── specification.md
│   ├── architecture.md
│   └── examples.md
└── v2/                 # Future vision
    ├── index.md
    ├── specification.md
    ├── architecture.md
    └── examples.md
```

**Immutability Rule:**

- Once a version is marked **Stable**, its specification files are **immutable**
- Bug fixes go in errata documents, not the original spec
- Breaking changes require a new major version

### For PEPs

**Repository Structure:**

```
docs/whitepaper/peps/
├── pep-0000.md         # PEP-0: PCP-Fun
├── pep-0001.md         # PEP-1: PCPD
├── pep-0002.md         # PEP-2: PCPH (Draft)
├── pep-0003.md         # PEP-3: PCPA (Draft)
└── template.md         # PEP template for new proposals
```

**Versioning:**

- Each PEP has its own version (e.g., PCPD v1.2)
- PEPs declare compatibility with core protocol versions
- Example: `requires: PCP v1.0+` means "works with v1.0 and later"

## Documentation Navigation

### Docusaurus Menu Structure

```
📜 PCP Whitepaper
├── 📘 Core Protocol
│   ├── v0.0 (Genesis)
│   ├── v1.0 (Current) ⭐
│   └── v2.0 (Vision)
│
└── 🧩 Extensions (PEPs)
    ├── PEP-0: PCP-Fun (Viral)
    ├── PEP-1: PCPD (Development)
    ├── PEP-2: PCPH (Healthcare) [Draft]
    └── PEP-3: PCPA (Analytics) [Draft]
```

### URL Structure

```
/docs/whitepaper/v1/                    # Core protocol v1.0
/docs/whitepaper/v2/                    # Core protocol v2.0
/docs/whitepaper/peps/pep-0000          # PEP-0: PCP-Fun
/docs/whitepaper/peps/pep-0001          # PEP-1: PCPD
```

## How to Propose a New Extension

### 1. Check Existing PEPs

Before creating a new PEP, review existing proposals to avoid duplication.

### 2. Draft Your PEP

Use the [PEP template](./peps/template.md) to structure your proposal.

### 3. Submit for Review

Open a pull request with your PEP draft in `docs/whitepaper/peps/`.

### 4. Community Feedback

Engage with feedback and iterate on your proposal.

### 5. Final Approval

Once consensus is reached, the PEP moves to **Final** status.

## Real-World Examples

### Ethereum's Approach

- **Yellow Paper**: Core protocol specification
- **EIPs**: Extensions and improvements
  - EIP-20: Token Standard
  - EIP-721: NFT Standard
  - EIP-1559: Fee Market

### Python's Approach

- **Language Specification**: Core Python
- **PEPs**: Enhancement proposals
  - PEP-8: Style Guide
  - PEP-484: Type Hints
  - PEP-3156: Async/Await

### HTTP/IETF Approach

- **Core RFCs**: HTTP/1.1 (RFC 2616), HTTP/2 (RFC 7540)
- **Extension RFCs**: WebSockets (RFC 6455), CORS (RFC 6454)

## Benefits of This Model

✅ **One Canonical Whitepaper** - No confusion about "which PCP whitepaper"
✅ **Clear Extension Mechanism** - PEPs for variants and use cases
✅ **Professional Version Control** - Semantic versioning for stability
✅ **Scalability** - Easy to add new extensions without cluttering core docs
✅ **Industry Alignment** - Follows proven patterns from major protocols

## FAQ

### Q: Is PCPD a separate protocol?

**A:** No. PCPD is an **extension** of the core PCP protocol (PEP-1). It adds development-specific features while remaining fully compatible with PCP v1.0.

### Q: Can I use PCP v1.0 and PCPD together?

**A:** Yes! PCPD requires PCP v1.0+ and extends it. You can use core PCP features alongside PCPD features.

### Q: What happens when PCP v2.0 is released?

**A:** PCP v1.0 moves to **Superseded** status but remains supported. Extensions (PEPs) will declare compatibility with v2.0 as they're updated.

### Q: How do I know which version to use?

**A:** Use the latest **Stable** version of the core protocol (currently v1.0). For extensions, choose PEPs that match your use case.

### Q: Can I create my own PEP?

**A:** Absolutely! Follow the [PEP proposal process](#how-to-propose-a-new-extension) to submit your extension for community review.

## Related Documentation

- [Core Protocol Specification](./v1/specification.md)
- [PEP Template](./peps/template.md)
- [Contributing Guide](../contributing.md)
- [Roadmap](../roadmap.md)

---

**Last Updated:** 2026-02-14  
**Status:** Living Document  
**Maintainers:** PCP Protocol Core Team
