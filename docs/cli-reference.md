# Idiomark CLI Reference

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
| `idiomark extract` | `x` | Extract personality from platforms |
| `idiomark init` | `n` | Create new Idiomark file interactively |
| `idiomark validate` | `v` | Validate Idiomark file |
| `idiomark info` | `i` | Display Idiomark file information |
| `idiomark serve` | `s` | Start inference server |
| `idiomark chat` | `c` | Interactive chat with personality |
| `idiomark clone` | - | Smart personality extraction |
| `idiomark become` | - | Enter personality mode |
| `idiomark whoami` | - | Quick personality summary |
| `idiomark doctor` | - | Health check Idiomark file |
| `idiomark diff` | - | Compare two personalities |
| `idiomark merge` | - | Blend personalities |

---

## Commands

### `idiomark extract` | `idiomark x`

Extract personality from connected platforms.

```bash
idiomark extract [options]
idiomark x [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-t, --twitter` | Include Twitter data |
| `-g, --github` | Include GitHub data |
| `-r, --reddit` | Include Reddit data |
| `-o, --output <file>` | Output file path (default: `entity.idiomark`) |
| `-s, --sample-size <number>` | Number of posts to analyze (default: `1000`) |
| `-v, --verbose` | Verbose output |

**Example:**

```bash
idiomark extract --twitter --github --output me.idiomark
```

---

### `idiomark clone`

Smart personality extraction with automatic source detection.

```bash
idiomark clone <source> [options]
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
idiomark clone @username
idiomark clone @user --github --output combined.idiomark
idiomark clone github:username --output dev.idiomark
```

---

### `idiomark init` | `idiomark n`

Create a new Idiomark file interactively.

```bash
idiomark init [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `--name <name>` | Entity name |
| `--type <type>` | Entity type: `human`, `ai`, `fictional` |
| `--output <file>` | Output filename |

---

### `idiomark validate` | `idiomark v`

Validate a Idiomark file.

```bash
idiomark validate <file> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-s, --strict` | Enable strict validation mode |

**Example:**

```bash
idiomark validate personality.idiomark
idiomark v personality.idiomark --strict
```

---

### `idiomark info` | `idiomark i`

Display detailed information about a Idiomark file.

```bash
idiomark info <file>
```

**Output includes:**
- Metadata (version, ID, created date)
- Entity information (name, type, sources)
- Extraction details (sample size, timeframe)
- Personality profile (voice, traits, domains, values)

---

### `idiomark whoami`

Quick personality summary - compact format.

```bash
idiomark whoami <file>
```

**Output:**

```
👤 Entity Name
├── Tone: primary, secondary
├── Voice: 60% formal | 20% humor | 30% sarcasm
└── Domains: domain1, domain2, domain3
```

---

### `idiomark doctor`

Health check and improvement suggestions for a Idiomark file.

```bash
idiomark doctor <file>
```

**Checks:**
- Schema validity
- Required fields presence
- Confidence levels
- Data source diversity
- Sample size

**Exit codes:** `0` (healthy/warnings), `1` (errors)

---

### `idiomark chat` | `idiomark c`

Interactive chat with a Idiomark personality.

```bash
idiomark chat <file> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-p, --provider <provider>` | LLM provider: `anthropic`, `openai` |
| `-m, --model <model>` | AI model to use |
| `-v, --verbose` | Verbose output |
| `--no-stream` | Disable streaming |

---

### `idiomark become`

Semantic alias for `chat` - more intuitive phrasing.

```bash
idiomark become <file> [options]
```

**Options:** Same as `chat`, plus:

| Flag | Description |
|------|-------------|
| `--message <msg>` | Send single message instead of interactive mode |

**Examples:**

```bash
idiomark become personality.idiomark
idiomark become personality.idiomark --message "What's your vision?"
```

---

### `idiomark respond`

Generate a single response from a Idiomark personality.

```bash
idiomark respond <file> <message> [options]
```

**Options:** Same as `chat`

**Example:**

```bash
idiomark respond elon.idiomark "What's your favorite Mars project?"
```

---

### `idiomark diff`

Compare two Idiomark personalities side-by-side.

```bash
idiomark diff <file1> <file2>
```

**Output includes:**
- Voice trait comparison with deltas
- Primary tone comparison
- Emoji usage comparison
- Top domains for each personality

**Example:**

```bash
idiomark diff me.idiomark elon.idiomark
```

---

### `idiomark merge`

Merge multiple Idiomark personalities into one.

```bash
idiomark merge <files...> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-w, --weights <numbers...>` | Weights for each personality (equal if not specified) |
| `-o, --output <file>` | Output file path (default: `merged.idiomark`) |

**Examples:**

```bash
# Equal weighting
idiomark merge elon.idiomark sam.idiomark -o hybrid.idiomark

# Custom weighting (70% elon, 30% sam)
idiomark merge elon.idiomark sam.idiomark --weights 0.7 0.3 -o hybrid.idiomark

# Merge three personalities
idiomark merge a.idiomark b.idiomark c.idiomark --weights 0.5 0.3 0.2
```

---

### `idiomark serve` | `idiomark s`

Start a local inference server with a personality.

```bash
idiomark serve <file> [options]
```

**Options:**

| Flag | Description |
|------|-------------|
| `-p, --port <number>` | Port to listen on (default: `3000`) |
| `-m, --model <model>` | AI model to use (default: `gpt-4`) |

---

### `idiomark apply`

Apply a Idiomark personality to external systems.

```bash
idiomark apply <file> [options]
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

### `idiomark config`

View and edit Idiomark CLI configuration.

```bash
idiomark config [options]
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
| `IDIOMARK_CONFIG_DIR` | Custom config directory |
| `IDIOMARK_API_KEY` | Default API key for LLM providers |
| `IDIOMARK_DEFAULT_MODEL` | Default AI model |

## See Also

- [Idiomark File Format](./idiomark-format.md)
- [Integration Guide](./integration.md)
- [Examples](./examples.md)
