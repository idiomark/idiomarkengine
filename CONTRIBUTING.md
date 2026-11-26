# Contributing to Idiomark

Thanks for your interest in contributing! Idiomark is an open protocol, and we welcome contributions from the community.

## Ways to Contribute

We welcome contributions in many forms:

- **Adapters** - Build integrations for new platforms
- **Documentation** - Improve guides and examples
- **Bug Reports** - Help us find and fix issues
- **Feature Requests** - Suggest improvements
- **Code Review** - Review pull requests
- **Community** - Help other users

### Adapter Contributors

Want to build an adapter? Check out:

- **[Adapter Testing Guide](scripts/test-adapters/README.md)** - How adapters are tested
- **[PR template](.github/PULL_REQUEST_TEMPLATE/adapter.md)** - Adapter PR checklist
- **[Hall of Fame](HALL_OF_FAME.md)** - See who's contributing

Note: `bounties.yaml` and `scripts/bounty.ts` are leftovers from an earlier planning phase. There is no active bounty-payment program; adapters are community contributions, not paid work.

## Quick Start

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/idiomark.git`
3. Install dependencies: `pnpm install`
4. Make your changes
5. Submit a pull request

## Development

### Prerequisites

- Node.js 18+
- pnpm 9+

### Setup

```bash
# Install dependencies
pnpm install

# Run in development mode
pnpm dev

# Run tests
pnpm test

# Build all packages
pnpm build
```

### Project Structure

```
idiomarkengine/
├── packages/
│   ├── cli/          # Command-line interface (@idiomark/cli)
│   ├── adapters/     # Platform adapters (60+ platforms)
│   ├── storage/      # Profile storage
│   ├── sync/         # Sync engine
│   ├── mcl/          # Core personality library
│   ├── identity/     # Identity primitives
│   └── ...           # eval, versioning, crystals, integrations, mobile SDKs
├── web/              # Next.js web app
├── spec/             # JSON Schema for the .idiomark format
├── specs/            # Idiomark Implementation Proposals (PCIPs)
├── docs/             # Documentation index, CLI reference, research
├── examples/         # Example .idiomark files
└── turbo.json        # Monorepo config
```

## Contributing Guidelines

### Code Style

- Use TypeScript for all new code
- Follow existing code style
- Add JSDoc comments for exports
- Keep functions small and focused

### Commit Messages

Use conventional commits:

```
feat: add Twitter platform adapter
fix: resolve validation error for missing fields
docs: update spec with new personality dimensions
test: add tests for IdiomarkExtractor
```

### Submitting Changes

1. Create a new branch: `git checkout -b feature/my-feature`
2. Make your changes
3. Write tests for new functionality
4. Ensure all tests pass: `pnpm test`
5. Submit a pull request

## Reporting Issues

When reporting issues, please include:

- Idiomark version
- Node.js version
- Operating system
- Steps to reproduce
- Expected behavior
- Actual behavior

## Documentation

- **[Protocol Specification](spec/README.md)** - JSON Schema spec for the `.idiomark` format
- **[CLI Reference](docs/cli-reference.md)** - CLI commands
- **[Documentation Index](docs/CONTENT-INDEX.md)** - All documentation
- **[Examples](examples/)** - Example `.idiomark` files

## Adapter Contribution Flow

```mermaid
graph LR
    A[Choose Adapter] --> C[Implement]
    C --> D[Test]
    D --> E[Submit PR]
    E --> F[Review]
    F --> G[Merge]
```

1. **Pick** a platform that has no adapter yet (see `packages/adapters/`)
2. **Implement** following the existing adapter patterns
3. **Test** with `pnpm test:adapters` (structural, no credentials needed)
4. **Submit** a PR with the [adapter template](.github/PULL_REQUEST_TEMPLATE/adapter.md)
5. **Review** with maintainers

## Hall of Fame

Top contributors are recognized in [HALL_OF_FAME.md](HALL_OF_FAME.md). Build an adapter to get listed!

## License

The repository is licensed under BUSL-1.1 (see [LICENSE](LICENSE)). By contributing, you agree that your contributions will be licensed under the same license.
