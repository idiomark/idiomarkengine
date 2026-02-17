---
title: PCP Enhancement Proposals (PEPs)
sidebar_label: Overview
sidebar_position: 1
slug: /overview
description: Extensions and variants of the core PCP Protocol
---

# PCP Enhancement Proposals (PEPs)

PCP Enhancement Proposals (PEPs) are design documents that extend the core PCP Protocol for specific use cases, domains, or communities. Each PEP maintains backwards compatibility with the core specification while adding specialized features.

## What is a PEP?

A **PEP** is:

- ✅ An **extension** of the core PCP Protocol
- ✅ **Backwards-compatible** with PCP v1.0+
- ✅ **Independently versioned** from the core spec
- ✅ **Community-driven** and open for proposals

A PEP is **not**:

- ❌ A replacement for the core protocol
- ❌ A breaking change to PCP
- ❌ A proprietary or closed specification

## Active PEPs

### Standards Track

These PEPs define new features and extensions to the protocol:

| PEP                 | Title       | Status | Description                                                   |
| ------------------- | ----------- | ------ | ------------------------------------------------------------- |
| [PEP-0](./pep-0000) | **PCP-Fun** | Final  | Viral personality minting tool for GitHub/Twitter             |
| [PEP-1](./pep-0001) | **PCPD**    | Active | Development extension (coding style, workflow, tools)         |
| [PEP-2](./pep-0002) | **PCPH**    | Draft  | Healthcare extension (patient communication, health literacy) |
| [PEP-3](./pep-0003) | **PCPA**    | Draft  | Analytics extension (temporal tracking, comparative metrics)  |
| [PEP-4](./pep-0004) | **PCPG**    | Draft  | Gaming extension (cross-platform identity, matchmaking)       |

### Informational

These PEPs provide guidelines and best practices:

| PEP | Title          | Status | Description                           |
| --- | -------------- | ------ | ------------------------------------- |
| TBD | Best Practices | -      | Guidelines for PCP implementation     |
| TBD | Security Guide | -      | Security considerations for PCP tools |

## PEP Status Definitions

| Status        | Meaning                                              |
| ------------- | ---------------------------------------------------- |
| **Draft**     | Work in progress, not ready for production           |
| **Review**    | Complete proposal seeking community feedback         |
| **Final**     | Accepted and finalized specification                 |
| **Active**    | Final + actively maintained reference implementation |
| **Withdrawn** | Author withdrew the proposal                         |
| **Rejected**  | Community rejected the proposal                      |

## How to Use PEPs

### For Users

**Choose PEPs based on your use case:**

- 🎮 **Building a viral tool?** → Use PEP-0 (PCP-Fun)
- 💻 **Developer-focused app?** → Use PEP-1 (PCPD)
- 🏥 **Healthcare application?** → Use PEP-2 (PCPH) [Draft]
- 📊 **Analytics platform?** → Use PEP-3 (PCPA) [Draft]
- 🎮 **Gaming platform?** → Use PEP-4 (PCPG) [Draft]

**PEPs are modular** - you can combine multiple PEPs in a single profile:

```json
{
  "pcp": "1.0.0",
  "personality": {
    /* core PCP fields */
  },
  "extensions": {
    "pcpd": {
      /* development traits */
    },
    "pcpa": {
      /* analytics metadata */
    }
  }
}
```

### For Developers

**Implementing PEP support:**

1. **Start with core PCP** - Implement PCP v1.0 first
2. **Add PEP extensions** - Parse `extensions.<pep-name>` fields
3. **Graceful degradation** - Ignore unknown PEPs
4. **Validate schemas** - Use PEP-specific validators

**Example:**

```typescript
import { validatePCP } from "@pcp/validator";
import { validatePCPD } from "@pcp/pcpd";

const profile = JSON.parse(pcpFile);

// Validate core PCP
if (!validatePCP(profile)) {
  throw new Error("Invalid PCP profile");
}

// Validate PCPD extension (if present)
if (profile.extensions?.pcpd) {
  if (!validatePCPD(profile.extensions.pcpd)) {
    console.warn("Invalid PCPD extension, ignoring");
    delete profile.extensions.pcpd;
  }
}
```

## Proposing a New PEP

Have an idea for a PCP extension? Here's how to propose it:

### 1. Check Existing PEPs

Review the [active PEPs](#active-peps) to avoid duplication.

### 2. Use the Template

Start with the [PEP template](./template) to structure your proposal.

### 3. Draft Your PEP

Include:

- **Abstract** - What problem does this solve?
- **Specification** - Technical details and schema
- **Rationale** - Why this approach?
- **Backwards Compatibility** - How does it interact with core PCP?
- **Reference Implementation** - Working code demonstrating the extension

### 4. Submit for Review

Open a pull request in the [PCP Protocol repository](https://github.com/pcp-protocol/pcp-protocol) with your PEP draft.

### 5. Community Feedback

Engage with feedback, iterate on your proposal, and address concerns.

### 6. Final Approval

Once consensus is reached, your PEP moves to **Final** status.

## PEP Governance

### Who Can Propose a PEP?

**Anyone!** PEPs are community-driven. If you have a use case that the core protocol doesn't address, propose an extension.

### Who Approves PEPs?

The **PCP Core Team** reviews proposals with input from the community. Approval criteria:

- ✅ Solves a real problem
- ✅ Maintains backwards compatibility
- ✅ Has a reference implementation (or clear path to one)
- ✅ Doesn't duplicate existing PEPs
- ✅ Follows PCP design principles

### Can PEPs Be Rejected?

Yes. Common rejection reasons:

- ❌ Breaks backwards compatibility
- ❌ Too narrow/specific (better as a tool, not a PEP)
- ❌ Duplicates existing functionality
- ❌ Lacks community support
- ❌ Security/privacy concerns

## Design Principles for PEPs

All PEPs should follow these principles:

### 1. Backwards Compatible

PEPs **must not** break existing PCP implementations. Tools that don't support a PEP should be able to:

- Parse the core PCP fields
- Ignore the PEP extension gracefully
- Function without the PEP data

### 2. Namespaced

PEPs live in the `extensions` field with a unique namespace:

```json
{
  "extensions": {
    "pcpd": {
      /* PEP-1 data */
    },
    "pcph": {
      /* PEP-2 data */
    }
  }
}
```

### 3. Versioned Independently

Each PEP has its own version, independent of core PCP:

```json
{
  "pcp": "1.0.0",
  "extensions": {
    "pcpd": {
      "version": "1.2.0" // ← PEP-specific version
    }
  }
}
```

### 4. Declare Requirements

PEPs must declare which core PCP version(s) they require:

```yaml
---
pep: 1
requires: PCP v1.0+
---
```

### 5. Privacy-Conscious

PEPs should:

- Minimize sensitive data collection
- Support opt-in/opt-out
- Enable data portability
- Document privacy implications

## Frequently Asked Questions

### Q: Can I use multiple PEPs together?

**A:** Yes! PEPs are designed to be composable. A single profile can include multiple extensions.

### Q: What if two PEPs conflict?

**A:** PEPs should be designed to avoid conflicts. If conflicts arise, the PEP governance process will resolve them.

### Q: Can I create a private PEP for my company?

**A:** Yes, but it won't be an "official" PEP. You can use the `extensions` field with your own namespace (e.g., `extensions.acme-corp`).

### Q: How do I know which PEPs a tool supports?

**A:** Tools should document their PEP support. Look for badges like:

- ✅ Supports PCP v1.0
- ✅ Supports PEP-1 (PCPD)
- ⚠️ Partial support for PEP-3 (PCPA)

### Q: Can a PEP become part of the core protocol?

**A:** Yes! If a PEP gains widespread adoption, it may be promoted to the core spec in a future major version (e.g., PCP v2.0).

## Related Documentation

- [Protocol Versioning Guide](./PROTOCOL-VERSIONING) - How PCP manages versions
- [Core Protocol Specification](../v1/specification) - The base PCP spec
- [Contributing Guide](../../contributing) - How to contribute to PCP
- [PEP Template](./template) - Template for new proposals

## Get Involved

- 💬 **Discuss PEPs** - Join the [PCP Discord](https://discord.gg/pcp-protocol)
- 📝 **Propose a PEP** - Open a PR with your proposal
- 🐛 **Report Issues** - File bugs on existing PEPs
- ⭐ **Star on GitHub** - Show your support

---

**Last Updated:** 2026-02-14  
**Maintainers:** PCP Protocol Core Team
