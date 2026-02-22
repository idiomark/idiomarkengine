# Architecture Decision Records

This directory contains permanent records of significant architectural decisions for the PCP Protocol project.

## What is an ADR?

An ADR captures **one important decision** in a way that future-you (and future teammates) can understand:
- What problem you were solving
- What options you considered
- Why you chose the approach you did
- What trade-offs you accepted

## When to Write an ADR

Write an ADR when you're deciding:
- **Architecture patterns** (e.g., hybrid on-chain/off-chain storage)
- **Technology choices** (e.g., choosing Vercel vs self-hosted)
- **Breaking changes** (e.g., PCP schema version changes)
- **Strategic shifts** (e.g., repositioning Crystals as test experiment)
- **Protocol-level changes** (e.g., new claim types)

**Don't** write an ADR for:
- Routine implementations
- Temporary experiments
- Minor refactors

## Lifecycle

1. **Proposed** → Draft being discussed
2. **Accepted** → Decision made, implementation in progress/complete
3. **Deprecated** → Still in place but should not be used for new work
4. **Superseded** → Replaced by a newer ADR

## Template

Copy [`.template.md`](./.template.md) and fill it out. Number sequentially.

## Index

| ADR | Title | Status | Date |
|-----|-------|--------|------|
| ADR-001 | Hybrid Architecture: On-chain Proof + Off-chain Memory | Accepted | 2026-02-22 |
