# Idiomark: Abstract for Academic Submission

**Target:** IACR ePrint / arXiv (cs.CR, cs.DC)

---

## Abstract (180 words)

The Personality Characterization Protocol (Idiomark) introduces a standardized approach for extracting and representing human communication patterns in a portable, machine-readable format. Current digital identity systems focus primarily on authentication—verifying *who* someone is—rather than capturing *how* they communicate. Idiomark addresses this gap by defining a five-dimension personality model encompassing voice characteristics, communication patterns, domain expertise, inferred values, and knowledge structures.

This paper presents the Idiomark specification, including: (1) a formal model for personality representation via the `.idiomark` JSON file format, (2) extraction methods for deriving personality features from public communication data, (3) integration patterns for AI systems to achieve consistent personality rendering, and (4) a security model addressing user ownership, consent requirements, and privacy properties.

Unlike traditional personality assessments based on self-report surveys, Idiomark employs behavioral extraction from existing digital footprints. The protocol is designed for user sovereignty: personality data resides in user-owned files, not central databases, with cryptographic signatures ensuring integrity and consent mechanisms controlling access.

We provide reference implementations and formal specifications through PCIPs (Idiomark Implementation Proposals), enabling independent verification and community contribution.

**Keywords:** personality modeling, digital identity, user-owned data, LLM personalization, behavioral extraction

---

## Short Version (100 words)

Idiomark defines a specification for extracting and representing communication patterns into portable, user-owned files. The five-dimension model captures voice, patterns, domains, values, and knowledge from digital footprints, enabling consistent AI personalization across platforms. Unlike survey-based assessments, Idiomark extracts personality from existing communication data. Files are user-owned, cryptographically signed, and consent-governed. This paper presents the formal specification, extraction methodology, and security model for sovereign digital personality.

---

## IACR-Specific Keywords

```
Keywords: digital identity, personality modeling, user sovereignty,
behavioral extraction, LLM personalization, consent management,
privacy-preserving systems
```

---

## arXiv Categories

**Primary:** cs.CR (Cryptography and Security)
**Secondary:** cs.DC (Distributed Computing)
**Tertiary:** cs.HC (Human-Computer Interaction)

---

## Citation Format (BibTeX)

```bibtex
@misc{idiomark2026,
  title={Idiomark: A Specification for Portable Digital Personality},
  author={Idiomark Team},
  year={2026},
  month=feb,
  howpublished={IACR Cryptology ePrint Archive},
  note={\url{https://eprint.iacr.org/}}
}
```
