# @pcp/cli

Command-line interface for PCP (Personality Characterization Protocol).

## Installation

```bash
# Global installation
npm install -g @pcp/cli

# Or use with npx
npx pcp --help
```

## Quick Start

```bash
# Clone a personality from Twitter
pcp clone @user -t -o user.pcp

# Become a personality (interactive chat)
pcp become user.pcp

# Compare two personalities
pcp diff me.pcp you.pcp

# Quick identity dump
pcp whoami user.pcp

# Health check a personality
pcp doctor user.pcp

# Merge personalities
pcp merge me.pcp you.pcp -o hybrid.pcp
```

## Commands

### Personality Extraction

| Command | Alias | Description |
|---------|-------|-------------|
| `pcp clone <source>` | - | Clone personality from various sources (`@user`, `github:user`, URL) |
| `pcp extract` | `x` | Extract personality from connected platforms |
| `pcp init` | `n` | Create a new PCP file interactively |

#### `pcp clone <source>`

Clone personality from various sources.

```bash
# From Twitter handle
pcp clone @twitter_user -t -o user.pcp

# From GitHub username
pcp clone github:github_user -g -o user.pcp

# From URL (auto-detect)
pcp clone https://twitter.com/user -o user.pcp

# Multiple sources
pcp clone @user -g -t -o user.pcp
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-g, --github` | Include GitHub data |
| `-t, --twitter` | Include Twitter data |
| `-o, --output <file>` | Output file path |
| `-s, --sample-size <n>` | Number of posts to analyze (default: 1000) |
| `-v, --verbose` | Verbose output |

#### `pcp extract`

Extract personality from connected platforms (requires prior auth).

```bash
# Extract from multiple platforms
pcp extract -t -g -o my-personality.pcp

# With custom sample size
pcp extract -t -s 5000 -o my-personality.pcp
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-t, --twitter` | Include Twitter data |
| `-g, --github` | Include GitHub data |
| `-r, --reddit` | Include Reddit data |
| `-o, --output <file>` | Output file path (default: `entity.pcp`) |
| `-s, --sample-size <n>` | Number of posts to analyze (default: 1000) |
| `-v, --verbose` | Verbose output |

#### `pcp init`

Create a new PCP file interactively.

```bash
# Interactive mode
pcp init

# Direct arguments
pcp init -n "Name" -t human -o entity.pcp
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-n, --name <name>` | Entity name |
| `-t, --type <type>` | Entity type (`human`, `ai`, `fictional`) |
| `-o, --output <file>` | Output filename |

### Personality Interaction

| Command | Alias | Description |
|---------|-------|-------------|
| `pcp become <file>` | `chat`, `c` | Interactive chat with a PCP personality |
| `pcp whoami <file>` | - | Quick identity dump of a PCP personality |

#### `pcp become <file>`

Become a PCP personality (alias for `chat`).

```bash
# Start interactive chat
pcp become user.pcp

# With specific model
pcp become user.pcp -p anthropic -m claude-3-5-sonnet-20241022

# Verbose mode
pcp become user.pcp -v

# Disable streaming
pcp become user.pcp --no-stream

# Send single message instead of interactive
pcp become user.pcp --message "What's your favorite color?"
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-p, --provider <provider>` | LLM provider: `anthropic`, `openai` (default: `anthropic`) |
| `-m, --model <model>` | AI model to use |
| `-v, --verbose` | Verbose output (token usage, etc.) |
| `--no-stream` | Disable streaming responses |
| `--message <msg>` | Send single message instead of interactive mode |

**Interactive Commands:**
- `exit` or `quit` - End chat session
- `clear` - Clear conversation history

#### `pcp whoami <file>`

Quick identity dump of a PCP personality.

```bash
pcp whoami user.pcp
```

**Output includes:**
- Entity name and type
- Primary voice traits
- Top expertise domains
- Core values

### Personality Operations

| Command | Alias | Description |
|---------|-------|-------------|
| `pcp diff <file1> <file2>` | - | Compare two PCP personalities side-by-side |
| `pcp merge <files...>` | - | Merge multiple PCP personalities into one |
| `pcp doctor <file>` | - | Run health checks on a PCP file |

#### `pcp diff <file1> <file2>`

Compare two PCP personalities side-by-side.

```bash
pcp diff me.pcp you.pcp
```

**Output includes:**
- Voice trait comparison (formality, humor, enthusiasm, etc.)
- Expertise domain overlap
- Value similarity
- Communication pattern differences

#### `pcp merge <files...>`

Merge multiple PCP personalities into one.

```bash
# Equal weight merge
pcp merge me.pcp you.pcp -o hybrid.pcp

# Weighted merge
pcp merge dominant.pcp secondary.pcp -w 0.7 0.3 -o blended.pcp

# Multiple personalities
pcp merge a.pcp b.pcp c.pcp -o trio.pcp
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-w, --weights <numbers...>` | Weights for each personality (equal if not specified) |
| `-o, --output <file>` | Output file path (default: `merged.pcp`) |

#### `pcp doctor <file>`

Run health checks on a PCP file.

```bash
pcp doctor user.pcp
```

**Checks:**
- Schema validation
- Required fields presence
- Data quality (outliers, inconsistencies)
- Adapter compatibility
- Projection support

### File Operations

| Command | Alias | Description |
|---------|-------|-------------|
| `pcp info <file>` | `i` | Display detailed information about a PCP file |
| `pcp validate <file>` | `v` | Validate a PCP file |

#### `pcp info <file>`

Display detailed information about a PCP file.

```bash
pcp info my-personality.pcp
```

**Output includes:**
- File metadata (ID, version, sources)
- Entity information (name, type)
- Extraction details (sample size, timeframe)
- Personality summary (voice, patterns, domains, values)

#### `pcp validate <file>`

Validate a PCP file against the schema.

```bash
# Standard validation
pcp validate my-personality.pcp

# Strict validation
pcp validate my-personality.pcp --strict
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-s, --strict` | Enable strict validation mode |

### Server & Apply

| Command | Alias | Description |
|---------|-------|-------------|
| `pcp serve <file>` | `s` | Start a local inference server with a personality |
| `pcp apply <file>` | - | Apply a PCP personality to external systems |

#### `pcp serve <file>`

Start a local inference server with a PCP personality.

```bash
# Start server on default port 3000
pcp serve my-personality.pcp

# Custom port
pcp serve my-personality.pcp -p 8080

# With specific model
pcp serve my-personality.pcp -m gpt-4o
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-p, --port <number>` | Port to listen on (default: 3000) |
| `-m, --model <model>` | AI model to use (default: `gpt-4`) |

**Server Endpoints:**
| Endpoint | Method | Description |
|----------|----------|-------------|
| `/health` | GET | Health check |
| `/personality` | GET | View loaded personality |
| `/system-prompt` | GET | View system prompt |
| `/generate` | POST | Generate response with personality |
| `/stream` | POST | Stream response (SSE) |

#### `pcp apply <file>`

Apply a PCP personality to external systems (MCP, UCP, HTTP).

```bash
# Start MCP server
pcp apply user.pcp -m my-mcp-server

# Generate UCP merchant profile
pcp apply user.pcp -u merchant-123 --ucp-business-name "My Business"

# Start HTTP server
pcp apply user.pcp -p 8080
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-m, --mcp-server <name>` | Start MCP server with personality |
| `--mcp-transport <stdio|http>` | MCP transport method (default: `stdio`) |
| `--mcp-port <number>` | Port for MCP HTTP transport |
| `-u, --ucp-merchant <id>` | Generate UCP profile for merchant |
| `--ucp-business-name <name>` | Business name for UCP profile |
| `-p, --http-port <number>` | Start HTTP server on port |
| `--provider <anthropic|openai|auto>` | LLM provider (default: `auto`) |
| `--llm-model <model>` | AI model to use |

### Configuration

| Command | Description |
|---------|-------------|
| `pcp config` | View and edit PCP CLI configuration |

#### `pcp config`

```bash
# List all config values
pcp config --list

# Get specific value
pcp config --get defaultModel

# Set value
pcp config --set defaultModel claude-3-5-sonnet-20241022

# Delete value
pcp config --delete defaultModel

# Reset to defaults
pcp config --reset

# Show config file path
pcp config --path
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-l, --list` | List all config values (non-interactive) |
| `-g, --get <key>` | Get a specific config value |
| `-s, --set <key> <value>` | Set a config value |
| `-d, --delete <key>` | Delete a config value |
| `--reset` | Reset configuration to defaults |
| `--path` | Show config file path |

### Adapters & Projections

| Command | Description |
|---------|-------------|
| `pcp adapter` | Manage platform adapters for personality extraction |
| `pcp projection` | Manage projection adapters for personality formats |

See [ADAPTERS.md](../../docs/ADAPTERS.md) for adapter documentation.

## Examples

### Extract and Chat Workflow

```bash
# 1. Clone personality from Twitter
pcp clone @user -t -o user.pcp

# 2. View the extracted profile
pcp info user.pcp

# 3. Quick identity check
pcp whoami user.pcp

# 4. Chat with the personality
pcp become user.pcp
```

### Compare Personalities

```bash
# Extract two personalities
pcp clone @alice -t -o alice.pcp
pcp clone @bob -t -o bob.pcp

# Compare them
pcp diff alice.pcp bob.pcp

# Create a blend
pcp merge alice.pcp bob.pcp -w 0.6 0.4 -o alicebob.pcp
```

### Health Check

```bash
# Validate and check health
pcp validate user.pcp
pcp doctor user.pcp
```

## Environment Variables

| Variable | Description | Required For |
|-----------|---------------|--------------|
| `ANTHROPIC_API_KEY` | Anthropic Claude API key | Anthropic provider |
| `OPENAI_API_KEY` | OpenAI API key | OpenAI provider |

## Exit Codes

| Code | Meaning |
|-------|---------|
| 0 | Success |
| 1 | Generic error |
| 2 | File not found |
| 3 | Validation failed |

## Related Packages

- [@pcp/core](../core) - Core library
- [@pcp/sdk](../sdk) - SDK for programmatic access
- See [docs/](../../docs/) for complete documentation

## License

MIT
