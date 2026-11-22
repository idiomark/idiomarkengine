---
sidebar_position: 3
---

# Installation

Get PCP up and running on your machine.

---

## Prerequisites

- **Node.js** 20.0 or above
- **pnpm**, **npm**, or **yarn**

---

## Install the CLI

### Global Installation (Recommended)

Install the PCP CLI globally to use the `pcp` command anywhere:

```bash npm2yarn
npm install -g @idiomark/cli
```

Verify installation:

```bash
pcp --version
```

### Project Installation

Install as a project dependency:

```bash npm2yarn
npm install @idiomark/cli
```

Then run with:

```bash
npx pcp --version
```

---

## Install the Core SDK

For programmatic usage, install the core package:

```bash npm2yarn
npm install @idiomark/core
```

---

## Adapter Packages

PCP uses adapters to extract personality from different platforms. Install them as needed:

| Adapter | Package | Description |
|---------|---------|-------------|
| Twitter | `@idiomark/adapter-twitter` | Extract from tweets |
| GitHub | `@idiomark/adapter-github` | Extract from issues, PRs, comments |
| Reddit | `@idiomark/adapter-reddit` | Extract from posts and comments |
| Custom | See [Adapters Guide](adapters-guide.md) | Build your own |

```bash npm2yarn
npm install @idiomark/adapter-twitter @idiomark/adapter-github
```

---

## Next Steps

- [Quick Start Guide](quickstart.md) - Your first personality extraction
- [CLI Reference](cli.md) - All CLI commands
- [SDK Guide](sdk.md) - Programmatic usage
- [Adapters](adapters-guide.md) - Building custom adapters

---

## Troubleshooting

### `pcp: command not found`

1. Make sure you installed globally: `npm install -g @idiomark/cli`
2. Check your npm global bin directory is in your PATH
3. Try `npx @idiomark/cli --version` to test without installation

### Permission Errors

On Unix systems, you may need `sudo` for global installs:

```bash
sudo npm install -g @idiomark/cli
```

Or use a node version manager like `nvm` or `fnm` to avoid sudo.
