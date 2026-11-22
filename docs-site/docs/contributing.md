# Contributing to PCP Protocol

Thanks for your interest in contributing! PCP is an open protocol, and we welcome contributions from the community.

## Ways to Contribute

We welcome contributions in many forms:

- **Adapters** - Build integrations for new platforms (earn bounties!)
- **Documentation** - Improve guides and examples
- **Bug Reports** - Help us find and fix issues
- **Feature Requests** - Suggest improvements
- **Code Review** - Review pull requests
- **Community** - Help other users

### Adapter Contributors

Want to build an adapter? Check out:

- **[Adapter Contribution Guide](./contributing-adapters.md)** - Step-by-step guide for building adapters
- **[Adapter Quality Standards](./adapter-quality.md)** - Quality criteria and checklist
- **[Bounties](https://pcp-protocol.dev/bounties)** - Earn money for building adapters
- **[Hall of Fame](https://pcp-protocol.dev/hall-of-fame)** - See who's contributing

## Quick Start

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/pcp-protocol.git`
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
pcp-protocol/
├── packages/
│   ├── cli/          # Command-line interface
│   ├── core/         # Core extraction/validation logic
│   ├── sdk/          # Developer SDK
│   └── adapters/     # Platform adapters (Twitter, GitHub, etc.)
├── docs/             # Protocol specification
├── examples/         # Example .pcp files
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

- PCP version
- Node.js version
- Operating system
- Steps to reproduce
- Expected behavior
- Actual behavior

## Documentation

- **[Quick Start Guide](./quickstart.md)** - Get started in 5 minutes
- **[Protocol Specification](./spec.md)** - Complete protocol spec
- **[Adapter Implementation](./adapters-guide.md)** - How adapters work
- **[SDK Documentation](./sdk.md)** - Developer SDK guide
- **[Examples](./examples.md)** - Usage examples
- **[FAQ](./faq.md)** - Frequently asked questions

## Adapter Contribution Flow

```mermaid
graph LR
    A[Choose Adapter] --> B[Claim Bounty]
    B --> C[Implement]
    C --> D[Test]
    D --> E[Submit PR]
    E --> F[Review]
    F --> G[Merge]
    G --> H[Get Paid!]
```

1. **Browse** [bounties.yaml](https://github.com/pcp-protocol/pcp-protocol/blob/main/bounties.yaml) for available adapters
2. **Claim** by commenting on the issue or using the CLI
3. **Implement** following [contributing-adapters.md](./contributing-adapters.md)
4. **Test** to ensure >80% coverage
5. **Submit** a PR with the [adapter template](https://github.com/pcp-protocol/pcp-protocol/blob/main/.github/PULL_REQUEST_TEMPLATE/adapter.md)
6. **Review** with maintainers (2+ approvals required)
7. **Merge** and receive bounty payment

## Hall of Fame

Top contributors are recognized in the [Hall of Fame](https://pcp-protocol.dev/hall-of-fame). Build an adapter to get listed!

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
