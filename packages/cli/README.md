# @pcp/cli

Command-line interface for PCP (Personality Characterization Protocol).

## Installation

```bash
# Global installation
npm install -g @pcp/cli

# Or use with npx
npx pcp --help
```

## Commands

### `pcp extract`

Extract personality from connected platforms.

```bash
# Extract from multiple platforms
pcp extract --twitter --github -o my-personality.pcp.json

# With custom sample size
pcp extract --twitter -s 5000 -o my-personality.pcp.json

# From text strings
pcp extract-from-text "I love coding!" "TypeScript is great" -o me.pcp.json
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

### `pcp validate`

Validate a PCP file against the schema.

```bash
pcp validate my-personality.pcp.json

# Strict validation
pcp validate my-personality.pcp.json --strict
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-s, --strict` | Enable strict validation mode |

### `pcp info`

Display detailed information about a PCP file.

```bash
pcp info my-personality.pcp.json
```

**Output includes:**
- File metadata (ID, version, sources)
- Entity information (name, type)
- Extraction details (sample size, timeframe)
- Personality summary (voice, patterns, domains, values)

### `pcp chat`

Interactive chat with a PCP personality.

```bash
# Start interactive chat
pcp chat my-personality.pcp.json

# With specific model
pcp chat my-personality.pcp.json -p anthropic -m claude-3-5-sonnet-20241022

# Verbose mode
pcp chat my-personality.pcp.json -v

# Disable streaming
pcp chat my-personality.pcp.json --no-stream
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-p, --provider <provider>` | LLM provider: `anthropic`, `openai` (default: `anthropic`) |
| `-m, --model <model>` | AI model to use |
| `-v, --verbose` | Verbose output (token usage, etc.) |
| `--no-stream` | Disable streaming responses |

**Interactive Commands:**
- `exit` or `quit` - End chat session
- `clear` - Clear conversation history

### `pcp respond`

Generate a single response from a PCP personality.

```bash
pcp respond my-personality.pcp.json "What's your opinion on TypeScript?"
```

**Options:**
| Flag | Description |
|-------|-------------|
| `-p, --provider <provider>` | LLM provider (default: `anthropic`) |
| `-m, --model <model>` | AI model to use |
| `-v, --verbose` | Verbose output |

### `pcp serve`

Start a local inference server with a PCP personality.

```bash
# Start server on default port 3000
pcp serve my-personality.pcp.json

# Custom port
pcp serve my-personality.pcp.json -p 8080

# With specific model
pcp serve my-personality.pcp.json -m gpt-4o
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

### `pcp adapter` (Adapter Commands)

Manage platform adapters for personality extraction.

```bash
# List available adapters
pcp adapter list

# Create a new adapter
pcp adapter create my-platform --template rest

# Validate an adapter
pcp adapter validate my-platform

# Build an adapter
pcp adapter build my-platform
```

See [ADAPTERS.md](../../docs/ADAPTERS.md) for adapter documentation.

## Environment Variables

| Variable | Description | Required For |
|-----------|---------------|--------------|
| `ANTHROPIC_API_KEY` | Anthropic Claude API key | Anthropic provider |
| `OPENAI_API_KEY` | OpenAI API key | OpenAI provider |

## Examples

### Extract and Chat Workflow

```bash
# 1. Extract personality from Twitter
pcp extract --twitter -o me.pcp.json

# 2. View the extracted profile
pcp info me.pcp.json

# 3. Chat with your personality
pcp chat me.pcp.json
```

### Programmatic Usage

```bash
# The CLI also supports being imported programmatically
import { extract, chat, respond } from '@pcp/cli'

await extract({ /* options */ })
await chat(file, { /* options */ })
await respond(file, message, { /* options */ })
```

## Exit Codes

| Code | Meaning |
|-------|---------|
| 0 | Success |
| 1 | Generic error |
| 2 | File not found |
| 3 | Validation failed |

## Related Packages

- [@pcp/core](../core) - Core library
- See [docs/](../../docs/) for complete documentation

## License

MIT
