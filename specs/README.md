# Idiomark Implementation Proposals (PCIPs)

**Idiomark: The gold standard for digital personality.**

PCIPs describe standards for the Idiomark platform, including core protocol specifications, file formats, personality model dimensions, and extensions.

## What is a PCIP?

PCIP stands for **Idiomark Implementation Proposal**. A PCIP is a design document providing information to the Idiomark community, or describing a new feature for Idiomark or its processes or environment.

## PCIP Types

| Type | Description |
|------|-------------|
| **Core** | Protocol fundamentals |
| **Profile** | Personality model changes |
| **Adapter** | Platform extraction adapters |
| **Integration** | AI/LLM integrations |
| **Domain** | IdiomarkD, IdiomarkG, IdiomarkF extensions |
| **Meta** | Process changes |

## PCIP Categories

| Range | Category |
|-------|----------|
| 0-9 | Meta/Process |
| 1-99 | Core Protocol |
| 100-199 | Extensions |
| 200-299 | Network/Transport |
| 300+ | Experimental |
| 400-499 | Personality Model |
| 500-599 | AI Integration |
| 600-699 | Domain Extensions |
| 700-799 | Authenticity |

## PCIP Status

| Status | Description |
|--------|-------------|
| **Draft** | Initial submission, needs refinement |
| **Review** | Under active community review |
| **Last Call** | Final review period (2 weeks) |
| **Final** | Approved and implemented |
| **Superseded** | Replaced by newer version |

## How to Submit a PCIP

1. Fork this repository
2. Copy `template.md` to `PCIP-XXX.md` (use next available number)
3. Fill in all required sections
4. Submit a pull request

## Acceptance Criteria

1. Must be backwards-compatible
2. Must have 2+ implementations before "Final" status
3. One PCIP = one feature
4. Must include "Personality Impact" section
5. Must link to reference implementation before Final

## PCIP Index

| Number | Title | Status | Type |
|--------|-------|--------|------|
| 0 | [PCIP Process and Guidelines](PCIP-0.md) | Draft | Meta |
| 1 | [Core Protocol Specification](PCIP-1.md) | Draft | Core |
| 2 | [File Format Specification](PCIP-2.md) | Draft | Core |
| 3 | [Security Model](PCIP-3.md) | Draft | Core |

## License

All PCIPs are licensed under MIT.
