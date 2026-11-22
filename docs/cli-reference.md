# PCP CLI Reference

Complete command reference for the Personality Characterization Protocol CLI.

## Installation

```bash
npm install -g @idiomark/cli
# or
pnpm add -g @idiomark/cli
```

## Quick Reference

| Command | Alias | Purpose |
|---------|-------|---------|
| `pcp extract` | `x` | Extract personality from platforms |
| `pcp init` | `n` | Create new PCP file interactively |
| `pcp validate` | `v` | Validate PCP file |
| `pcp info` | `i` | Display PCP file information |
| `pcp serve` | `s` | Start inference server |
| `pcp chat` | `c` | Interactive chat with personality |
| `pcp clone` | - | Smart personality extraction |
| `pcp become` | - | Enter personality mode |
| `pcp whoami` | - | Quick personality summary |
| `pcp doctor` | - | Health check PCP file |
| `pcp diff` | - | Compare two personalities |
| `pcp merge` | - | Blend personalities |

---

## Commands

### `pcp extract` | `pcp x`

Extract personality from connected platforms.

```bash
pcp extract [options]
pcp x [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-t, --twitter` | Include Twitter data |
| `-g, --github` | Include GitHub data |
| `-r, --reddit` | Include Reddit data |
| `-o, --output <file>` | Output file path (default: `entity.pcp`) |
| `-s, --sample-size <number>` | Number of posts to analyze (default: `1000`) |
| `-v, --verbose` | Verbose output |

**Example:**

```bash
pcp extract --twitter --github --output me.pcp
```

---

### `pcp clone`

Smart personality extraction with automatic source detection.

```bash
pcp clone <source> [options]
```

**Source Formats:**

| Format | Example | Description |
|--------|---------|-------------|
| `@username` | `@elonmusk` | Extract from Twitter |
| `github:username` | `github:torvalds` | Extract from GitHub |
| `https://...` | `https://example.com` | Scrape from URL (coming soon) |

**Options:** Same as `extract`

**Examples:**

```bash
pcp clone @username
pcp clone @user --github --output combined.pcp
pcp clone github:username --output dev.pcp
```

---

### `pcp init` | `pcp n`

Create a new PCP file interactively.

```bash
pcp init [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `--name <name>` | Entity name |
| `--type <type>` | Entity type: `human`, `ai`, `fictional` |
| `--output <file>` | Output filename |

---

### `pcp validate` | `pcp v`

Validate a PCP file.

```bash
pcp validate <file> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-s, --strict` | Enable strict validation mode |

**Example:**

```bash
pcp validate personality.pcp
pcp v personality.pcp --strict
```

---

### `pcp info` | `pcp i`

Display detailed information about a PCP file.

```bash
pcp info <file>
```

**Output includes:**
- Metadata (version, ID, created date)
- Entity information (name, type, sources)
- Extraction details (sample size, timeframe)
- Personality profile (voice, traits, domains, values)

---

### `pcp whoami`

Quick personality summary - compact format.

```bash
pcp whoami <file>
```

**Output:**

```
👤 Entity Name
├── Tone: primary, secondary
├── Voice: 60% formal | 20% humor | 30% sarcasm
└── Domains: domain1, domain2, domain3
```

---

### `pcp doctor`

Health check and improvement suggestions for a PCP file.

```bash
pcp doctor <file>
```

**Checks:**
- Schema validity
- Required fields presence
- Confidence levels
- Data source diversity
- Sample size

**Exit codes:** `0` (healthy/warnings), `1` (errors)

---

### `pcp chat` | `pcp c`

Interactive chat with a PCP personality.

```bash
pcp chat <file> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-p, --provider <provider>` | LLM provider: `anthropic`, `openai` |
| `-m, --model <model>` | AI model to use |
| `-v, --verbose` | Verbose output |
| `--no-stream` | Disable streaming |

---

### `pcp become`

Semantic alias for `chat` - more intuitive phrasing.

```bash
pcp become <file> [options]
```

**Options:** Same as `chat`, plus:

| Flag | Description |
|------|-------------|
| `--message <msg>` | Send single message instead of interactive mode |

**Examples:**

```bash
pcp become personality.pcp
pcp become personality.pcp --message "What's your vision?"
```

---

### `pcp respond`

Generate a single response from a PCP personality.

```bash
pcp respond <file> <message> [options]
```

**Options:** Same as `chat`

**Example:**

```bash
pcp respond elon.pcp "What's your favorite Mars project?"
```

---

### `pcp diff`

Compare two PCP personalities side-by-side.

```bash
pcp diff <file1> <file2>
```

**Output includes:**
- Voice trait comparison with deltas
- Primary tone comparison
- Emoji usage comparison
- Top domains for each personality

**Example:**

```bash
pcp diff me.pcp elon.pcp
```

---

### `pcp merge`

Merge multiple PCP personalities into one.

```bash
pcp merge <files...> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-w, --weights <numbers...>` | Weights for each personality (equal if not specified) |
| `-o, --output <file>` | Output file path (default: `merged.pcp`) |

**Examples:**

```bash
# Equal weighting
pcp merge elon.pcp sam.pcp -o hybrid.pcp

# Custom weighting (70% elon, 30% sam)
pcp merge elon.pcp sam.pcp --weights 0.7 0.3 -o hybrid.pcp

# Merge three personalities
pcp merge a.pcp b.pcp c.pcp --weights 0.5 0.3 0.2
```

---

### `pcp serve` | `pcp s`

Start a local inference server with a personality.

```bash
pcp serve <file> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-p, --port <number>` | Port to listen on (default: `3000`) |
| `-m, --model <model>` | AI model to use (default: `gpt-4`) |

---

### `pcp apply`

Apply a PCP personality to external systems.

```bash
pcp apply <file> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-m, --mcp-server <name>` | Start MCP server with personality |
| `--mcp-transport <stdio\|http>` | MCP transport method (default: `stdio`) |
| `--mcp-port <number>` | Port for MCP HTTP transport |
| `-u, --ucp-merchant <id>` | Generate UCP profile for merchant |
| `-p, --http-port <number>` | Start HTTP server on port |

---

### `pcp config`

View and edit PCP CLI configuration.

```bash
pcp config [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-l, --list` | List all config values (non-interactive) |
| `-g, --get <key>` | Get a specific config value |
| `-s, --set <key> <value>` | Set a config value |
| `-d, --delete <key>` | Delete a config value |
| `--path` | Show config file path |

---

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Success |
| `1` | Error (invalid input, file not found, validation failed, etc.) |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PCP_CONFIG_DIR` | Custom config directory |
| `PCP_API_KEY` | Default API key for LLM providers |
| `PCP_DEFAULT_MODEL` | Default AI model |

## See Also

- [PCP File Format](./pcp-format.md)
- [Integration Guide](./integration.md)
- [Examples](./examples.md)
