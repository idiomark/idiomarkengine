# ADR-001: Hybrid Architecture - On-chain Proof + Off-chain Memory

**Status:** Accepted

**Date:** 2026-02-22

## Context

PCP Protocol needs to track:
1. **Permanent proof** of identity claims and contributions
2. **Rich activity data** (events, comments, votes, attendance)
3. **Lifetime achievements** (tier status, early adopter badges)

### Constraints
- On-chain storage is expensive and permanent
- Off-chain storage is cheap but mutable
- We need trustless verification of permanent records
- We need rich queryability for active participation

### Driving Forces
- Users should own their lifetime contribution history (portability)
- The protocol needs to survive founder dependency (mission lock)
- Community governance requires transparent, tamper-proof records
- Cost of on-chain storage for all event data is prohibitive

## Decision

**Adopt a hybrid architecture from day one:**

| Tier | Storage | Content | Rationale |
|------|---------|---------|-----------|
| **On-chain** | Solana program | • Lifetime contribution score<br>• Crystal balance<br>• Tier status<br>• Early adopter badges<br>• Merkle roots for off-chain data | Tamper-proof, portable, trustless verification |
| **Off-chain** | Supabase/EdgeDB | • Event logs<br>• Comments<br>• Votes<br>• Attendance<br>• Session history | Rich queryability, cheap storage, flexible schema |

### Implementation
- Use Merkle proofs to bridge off-chain data to on-chain when needed
- On-chain stores commitment (hash) of off-chain state
- Users can verify off-chain data hasn't been tampered with

## Consequences

### Positive
- **Cost effective:** Only permanent proof on-chain
- **Rich experience:** Off-chain enables complex queries and analytics
- **Portable:** On-chain proof works even if off-chain provider disappears
- **Future-proof:** Can migrate off-chain provider without losing proofs

### Negative
- **Complexity:** Need to maintain sync between on-chain and off-chain
- **Trust assumption:** Users must trust off-chain provider for current state
- **Migration overhead:** Need to implement Merkle proof system

### Neutral
- Doesn't change PCP core protocol
- Doesn't affect end-user experience significantly

## Alternatives Considered

1. **Fully on-chain**
   - Rejected: Prohibitively expensive for rich event data
   - Rejected: Cannot store complex data structures efficiently

2. **Fully off-chain with periodic snapshots**
   - Rejected: Defeats purpose of trustless verification
   - Rejected: Vulnerable to central entity changing history

3. **Layer 2 scaling solution**
   - Rejected: Adds complexity without solving core problem
   - Rejected: Still expensive for frequent updates

## Related

- Research: [PCP as Infrastructure](../research/pcp-as-infrastructure.md)
- Plan: [Crystals Implementation Plan](../plans/2026-02-21-crystals-implementation-plan.md)
- Plan: [Reference Layer & Council Exploration](../plans/2026-02-21-pcp-reference-layer-council-exploration.md)
