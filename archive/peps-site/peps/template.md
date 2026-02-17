---
pep: XXXX
title: "[Title of the PEP]"
status: Draft
type: Standards Track
created: "[YYYY-MM-DD]"
requires: "PCP v[X.Y]+"
---

# Abstract

A brief (200-word maximum) summary of what this PEP proposes. This should be a very concise description of the extension, its purpose, and its key features.

# Motivation

Explain **why** this extension is needed. What problem does it solve? What use case does it address? What gap in the core PCP protocol does it fill?

Include:

- The problem statement
- Current limitations or pain points
- Who benefits from this extension
- Real-world scenarios where this is needed

# Specification

The technical specification of the extension. This should be detailed enough for independent implementations.

Include:

- New data structures or fields
- API changes or additions
- File format modifications
- Protocol behavior changes
- Integration points with core PCP

Use code examples, schemas, and diagrams where helpful.

## Example Schema

```json
{
  "pcp": "1.0.0",
  "personality": {
    // Core PCP fields
  },
  "extensions": {
    "pep-XXXX": {
      // Your extension fields
    }
  }
}
```

# Rationale

Explain the **design decisions** made in this proposal:

- Why this approach over alternatives?
- What tradeoffs were considered?
- How does this fit with PCP's philosophy?
- What design principles guided this?

# Backwards Compatibility

Describe how this extension interacts with:

- The core PCP protocol
- Existing PEPs
- Tools that don't support this extension

Answer:

- Is this a breaking change?
- Can old tools ignore this extension gracefully?
- Do existing PCP files need migration?

# Reference Implementation

Link to a working implementation that demonstrates this extension:

- GitHub repository
- npm package
- Code examples
- Demo application

If not yet implemented, provide a roadmap for implementation.

# Security Considerations

Discuss potential security implications:

- New attack vectors introduced
- Privacy concerns
- Data validation requirements
- Trust model changes

If there are no security implications, explicitly state: "This PEP introduces no new security considerations."

# Test Cases

Provide test cases that validate the specification:

- Valid examples
- Invalid examples
- Edge cases
- Compatibility tests

# Open Issues

List any unresolved questions or areas needing further discussion:

- [ ] Issue 1
- [ ] Issue 2

# Changelog

Track major changes to this PEP:

- **2026-02-14**: Initial draft

# Copyright

This PEP is licensed under [MIT License](https://opensource.org/licenses/MIT).

---

**Authors:** [Your Name] (your.email@example.com)  
**Discussions:** [Link to discussion thread]  
**Status:** Draft
