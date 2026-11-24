---
pcip: XXXX
title: "[Title of the PCIP]"
status: Draft
type: Standards Track
created: "YYYY-MM-DD"
requires: "Idiomark v1.0+"
---

# Abstract

A brief (200-word maximum) summary of what this PCIP proposes.

# Motivation

Explain **why** this is needed:
- The problem statement
- Current limitations
- Who benefits
- Real-world scenarios

# Specification

The technical specification. Include:
- New data structures or fields
- API changes
- File format modifications
- Protocol behavior changes

## Example

```json
{
  "idiomark": "1.0.0",
  "personality": {
    // Core fields
  },
  "extensions": {
    "pcip-XXXX": {
      // Your extension fields
    }
  }
}
```

# Personality Impact

**Required for all PCIPs.** Explain:
- How does this affect how personality is represented?
- How does this affect personality extraction?
- How does this affect personality use in AI systems?

# Rationale

Explain design decisions:
- Why this approach over alternatives?
- What tradeoffs were considered?
- How does this fit with Idiomark's philosophy?

# Backwards Compatibility

- Is this a breaking change?
- Can old tools ignore this extension gracefully?
- Do existing Idiomark files need migration?

# Reference Implementation

Link to working implementation:
- GitHub repository
- npm package
- Code examples
- Demo application

# Security Considerations

Discuss potential security implications:
- New attack vectors
- Privacy concerns
- Data validation requirements
- Trust model changes

# Test Cases

Provide test cases:
- Valid examples
- Invalid examples
- Edge cases
- Compatibility tests

# Changelog

- **YYYY-MM-DD**: Initial draft

# Copyright

This PCIP is licensed under [MIT License](https://opensource.org/licenses/MIT).

---

**Authors:** [Your Name] (your.email@example.com)
