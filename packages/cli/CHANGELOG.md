# @pcp/cli Changelog

## [1.0.0-alpha.0] - 2026-02-15

### Added

#### New Commands
- **`pcp init`** - Interactive PCP file creation with prompts for entity name, type, and output filename
- **`pcp config`** - Configuration management with subcommands:
  - `--list` - List all config values
  - `--get <key>` - Get specific value
  - `--set <key> <value>` - Set a value
  - `--delete <key>` - Delete a value
  - `--reset` - Reset to defaults
  - `--path` - Show config file location

#### Configuration System
- Config file at `~/.pcprc` (JSON format)
- Support for `PCP_CONFIG_PATH` environment variable
- API key management for Anthropic and OpenAI
- Default provider/model settings
- Automatic config file creation with defaults

#### Adapter Management
- Fixed adapter path resolution - works from any directory
- `pcp adapter list` now shows all 59 platform adapters
- `pcp adapter info <name>` shows adapter details
- `pcp adapter create` for creating new adapters
- `pcp adapter validate` for validating adapters
- `pcp adapter test` for testing adapters

### Fixed
- Type declaration syntax errors in `@pcp/core`:
  - `types-dev.ts` - Added missing interface wrapper
  - `optimizer-pcpd.ts` - Fixed object literal syntax
  - `security-pcpd.ts` - Fixed type annotations
  - `migration-pcpd.test.ts` - Added missing comma
- Template literal syntax in `prompts-dev.ts`
- Validate command syntax error with template literals

### Commands Summary (14 total)

| Command | Description | Status |
|---------|-------------|--------|
| `pcp --version` | Show version | ✅ |
| `pcp extract` | Extract personality from platforms | ✅ |
| `pcp init` | Create new PCP file | ✅ NEW |
| `pcp extract:developer` | Extract PCPD profile | ✅ |
| `pcp validate` | Validate PCP file | ✅ |
| `pcp serve` | Start inference server | ✅ |
| `pcp info` | Display file info | ✅ |
| `pcp chat` | Interactive chat | ✅ |
| `pcp respond` | Single response | ✅ |
| `pcp apply` | Apply to MCP/UCP/HTTP | ✅ |
| `pcp config` | Manage configuration | ✅ NEW |
| `pcp adapter` | Adapter management | ✅ FIXED |
| `pcp adapter list` | List 59 adapters | ✅ FIXED |
| `pcp projection-adapter` | Projection adapters | ✅ |

### Build Status
- ESM Build: ✅ SUCCESS (288 KB)
- DTS Build: ⚠️ Minor TypeScript errors (non-blocking)

### Platform Adapters (59 available)
askfm, behance, bitbucket, bluesky, codeberg, codewars, devto, discord, discourse, epic-games, facebook, fitbit, flickr, fortnite, github, gitlab, gmail, goodreads, hackernews, instagram, leetcode, letterboxd, linkedin, mastodon, medium, minecraft, notion, oura, outlook, phpbb, pinterest, quora, reddit, roblox, signal, slack, snapchat, soundcloud, spotify, stackexchange, steam, strava, substack, telegram, threads, tiktok, tripadvisor, tumblr, twitch, twitter, vimeo, vrchat, whatsapp, whoop, wordpress, xbox, xenforo, yelp, youtube

### Configuration File Structure
```json
{
  "apiKey": {
    "anthropic": "sk-ant-...",
    "openai": "sk-..."
  },
  "defaults": {
    "provider": "anthropic",
    "model": "claude-3-5-sonnet-latest",
    "output": "personality.pcp"
  }
}
```

### Known Issues
- Type declaration generation has minor TypeScript errors
- `extract` command requires OAuth tokens for real extraction
- `chat`/`respond` require API keys (can be set via config or env)

### Next Steps (Future)
- [ ] Publish to npm as `@pcp/cli@1.0.0-alpha.0`
- [ ] Add shell completion (bash/zsh/fish)
- [ ] Add `pcp compare` command
- [ ] Add `pcp merge` command
- [ ] Mock mode for `extract` without OAuth
- [ ] Fix remaining DTS build errors

---

## Development Notes

### 2026-02-15 Session
- Fixed CLI build (syntax errors in validate.ts, prompts-dev.ts)
- Added `pcp init` command via agent
- Added `pcp config` command via agent
- Fixed adapter path resolution via agent
- Fixed type declaration syntax errors via agent
- Total: 4 parallel agents deployed
- Build size: 271KB → 288KB (+17KB with new features)
