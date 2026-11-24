# Changelog

All notable changes to Idiomark will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

#### Privacy Features (2026-02-17)

**Forward Secrecy (Double Ratchet)**
- Implement X25519 Diffie-Hellman key exchange using `@noble/curves`
- Add per-message key derivation with automatic key deletion
- Support out-of-order message delivery with key caching
- Add `SecureSyncSession` class for end-to-end encrypted sync
- **33 new tests** (16 for ratchet, 17 for secure sync)

**Reproducible Builds**
- Add deterministic `tsup` configuration (`tsup.config.base.ts`)
- Add build verification script (`scripts/verify-build.mjs`)
- Add `idiomark verify` CLI command to verify package integrity
- Prepare infrastructure for SLSA attestations

**Documentation**
- Plain-English privacy features guide (`docs-site/docs/privacy-features.md`)
- ADR-011: Reproducible Builds
- ADR-012: Forward Secrecy (Double Ratchet)

### Changed

- Updated `@idiomark/core` package exports to include `./crypto` submodule
- Added `@noble/curves` dependency for X25519 cryptography

### Security

- **Forward secrecy**: Compromised keys no longer expose historical messages
- **Supply chain security**: Users can verify package integrity before use

## [1.0.0] - 2025-02-10

### Added

- Initial release of Idiomark
- Core extraction and validation engine
- Multi-platform adapter system (GitHub, Twitter, Reddit, etc.)
- Idiomark file format with digital signatures
- CLI tool for extraction and validation
- SDK for programmatic access
- Sync server for real-time synchronization

---

## Version History

| Version | Date | Highlights |
|---------|------|------------|
| 1.0.0 | 2025-02-10 | Initial release |
| Unreleased | 2026-02-17 | Forward secrecy + reproducible builds |

---

*For detailed ADRs, see [docs/proposals/](docs/proposals/)*
