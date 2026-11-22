# PCP CLI Reference

Complete reference for all PCP CLI commands.

## Installation

```bash
npm install -g @idiomark/cli
```

## Commands

### `pcp extract`

Extract personality data from connected platforms.

```bash
pcp extract [options]
```

**Options:**

| Flag | Alias | Description | Default |
|------|-------|-------------|---------|
| `--twitter` | `-t` | Include Twitter data | - |
| `--github` | `-g` | Include GitHub data | - |
| `--reddit` | `-r` | Include Reddit data | - |
| `--output` | `-o` | Output file path | `entity.pcp` |
| `--sample-size` | `-s` | Number of posts to analyze | `1000` |
| `--verbose` | `-v` | Verbose output | `false` |

**Examples:**

```bash
# Extract from Twitter only
pcp extract --twitter -o me.pcp

# Extract from multiple sources
pcp extract -t -g -r -o me.pcp

# Custom sample size
pcp extract --github --sample-size 5000 -o me.pcp

# Verbose output for debugging
pcp extract -t -v -o me.pcp
```

**Output:**

```
🎭 PCP Extractor

✅ Personality blueprint saved to me.pcp

📊 Extraction Summary:
────────────────────────────────────
  Sources:        twitter, github
  Posts analyzed: 1000
  Timeframe:      90 days
  Confidence:     87.5%
────────────────────────────────────

🎭 Personality Preview:
────────────────────────────────────
  Primary tone:   casual
  Formality:      0.30
  Humor:          0.80
  Enthusiasm:     0.70
────────────────────────────────────
```

---

### `pcp validate`

Validate a PCP file against the protocol schema.

```bash
pcp validate <file> [options]
```

**Arguments:**

| Argument | Description |
|----------|-------------|
| `file` | Path to .pcp file to validate |

**Options:**

| Flag | Alias | Description | Default |
|------|-------|-------------|---------|
| `--strict` | `-s` | Enable strict validation mode | `false` |

**Examples:**

```bash
# Basic validation
pcp validate me.pcp

# Strict validation (checks all fields)
pcp validate me.pcp --strict
```

**Output:**

```
✓ PCP Validator

✅ Valid PCP file

📋 File Details:
────────────────────────────────────
  Version:     1.0.0
  Entity ID:   pcp_abc123
  Created:     2026-02-10T00:00:00Z
  Sources:     twitter, github
────────────────────────────────────

✅ All checks passed!
```

**Error Output:**

```
❌ Validation failed

Errors found:
────────────────────────────────────
  • Missing required field: personality.voice.tone
    Field: personality.voice.tone
  • Confidence must be between 0 and 1
    Field: personality.voice.tone.confidence
────────────────────────────────────
```

---

### `pcp serve`

Start a local inference server with a personality.

```bash
pcp serve <file> [options]
```

**Arguments:**

| Argument | Description |
|----------|-------------|
| `file` | Path to .pcp file to serve |

**Options:**

| Flag | Alias | Description | Default |
|------|-------|-------------|---------|
| `--port` | `-p` | Port to listen on | `3000` |
| `--model` | `-m` | AI model to use | `gpt-4` |

**Examples:**

```bash
# Start server on default port
pcp serve me.pcp

# Custom port
pcp serve me.pcp --port 8080

# Use different model
pcp serve me.pcp --model claude-3-opus
```

**Output:**

```
🚀 PCP Inference Server

Server starting...

🌐 Server Details:
────────────────────────────────────
  URL:       http://localhost:3000
  Model:     gpt-4
  Personality: casual
────────────────────────────────────

📝 API Endpoints:
  POST   /generate          Generate response with personality
  GET    /health           Health check
  GET    /personality      View loaded personality

💡 Example:
  curl -X POST http://localhost:3000/generate \
    -H "Content-Type: application/json" \
    -d '{"message": "Hello!"}'

✅ Server ready at http://localhost:3000
```

---

### `pcp info`

Display detailed information about a PCP file.

```bash
pcp info <file>
```

**Arguments:**

| Argument | Description |
|----------|-------------|
| `file` | Path to .pcp file to inspect |

**Examples:**

```bash
pcp info me.pcp
```

**Output:**

```
📋 PCP File Info

📄 Metadata:
────────────────────────────────────
  Version:        1.0.0
  ID:            pcp_demo_example
  Created:       2026-02-10T00:00:00Z
  Last Updated:  2026-02-10T00:00:00Z
────────────────────────────────────

👤 Entity:
────────────────────────────────────
  Name:         Demo Developer
  Type:         human
  Sources:      github, twitter, reddit
────────────────────────────────────

🎭 Personality:
────────────────────────────────────
  Voice:
    Tone:          casual (87%)
    Formality:     25%
    Humor:         75%
    Sarcasm:       55%
    Enthusiasm:    82%
    Directness:    65%

    Emoji Usage:   high
    Top Emojis:    🚀 💻 🔥 ✨ 👀
────────────────────────────────────

📚 Domains:
────────────────────────────────────
  • javascript (95%)
  • typescript (89%)
  • react (86%)
────────────────────────────────────

💭 Values:
────────────────────────────────────
  ✓ open_source (90%)
  ✓ developer_experience (88%)
  ✓ type_safety (82%)
  ✗ over_engineering (71%)
────────────────────────────────────
```

---

### `pcp projection-adapter`

Create and manage projection adapters that apply PCP personalities to external systems.

```bash
pcp projection-adapter <subcommand> [options]
```

**Subcommands:**
- `create` - Create a new adapter from a template
- `validate` - Validate an adapter (TypeScript, imports, schema)
- `test` - Test an adapter with coverage
- `list` - List all adapters
- `info` - Display adapter information
- `add-tools` - Add tools to an MCP adapter
- `add-resources` - Add resources to an MCP adapter

**Examples:**

```bash
# Create an MCP server adapter
pcp projection-adapter create my-server --type mcp --personality me.pcp

# Validate an adapter
pcp projection-adapter validate ./my-server

# Test with coverage
pcp projection-adapter test ./my-server --coverage

# List all adapters
pcp projection-adapter list --type mcp
```

📖 **Full Documentation:** See [Projectors](./projectors) for complete reference.

---

## Global Options

| Flag | Description |
|------|-------------|
| `--version`, `-V` | Show version number |
| `--help`, `-h` | Show help |

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Success |
| `1` | Error |
| `2` | Validation failed |

## Configuration

PCP can be configured via environment variables:

```bash
# API key for inference
export PCP_API_KEY="your-key-here"

# Default model
export PCP_MODEL="gpt-4"

# Default port for serve command
export PCP_PORT="3000"
```

Or via config file at `~/.pcprc`:

```json
{
  "model": "gpt-4",
  "port": 3000,
  "outputDir": "~/.pcp"
}
```
