# IdiomarkD Copilot Integration

Attempt to inject IdiomarkD (Idiomark for Developers) profiles into GitHub Copilot context.

## Features

- **Profile Loading**: Load IdiomarkD profiles from file
- **Configuration Injection**: Inject developer preferences via VS Code settings
- **Environment Detection**: Automatic Copilot environment detection
- **Profile Validation**: Verify IdiomarkD file structure before loading
- **Workarounds**: Document limitations and possible workarounds

## Installation

```bash
cd packages/copilot-integration
npm install
npm run build
```

## Usage

### Programmatic

```typescript
import { createCopilotIntegration, COPILOT_LIMITATIONS } from '@idiomark/copilot-integration'

// Initialize integration
const integration = createCopilotIntegration({
  profilePath: '/path/to/profile.idiomarkd.json',
  debug: true
})

const result = await integration.init()

if (!result.success) {
  console.error('Failed to initialize:', result.error)
}

// Check limitations
console.log('Known limitations:', COPILOT_LIMITATIONS)
```

### Limitations

**Important**: GitHub Copilot's public API has significant limitations:

1. **No System Prompts**: Copilot Chat API does not support custom system prompts
2. **Configuration Only**: Can only inject via VS Code workspace configuration
3. **No Runtime Context**: Cannot modify Copilot context after initialization
4. **Token Limit**: Profile injection uses suggestion tokens

### Current Approach

The integration attempts to inject IdiomarkD context via:

1. **Workspace Configuration**: Updates `github.copilot.inlineSuggest.count`
2. **Configuration Comments**: Adds special comments to code for Copilot to recognize
3. **Profile Hints**: Generates configuration hints for Copilot's context

### Success Metrics

Success is measured by:
- Profile loaded and validated
- Configuration updated without errors
- Integration reports `method: 'config'`

### Alternative Approaches

Since Copilot's API is limited, consider:

1. **Custom Snippets**: Generate VS Code snippets from IdiomarkD for insertion
2. **Code Comments**: Add behavioral hints as comments in code
3. **Manual Configuration**: Set Copilot settings manually based on profile

## Future Possibilities

The following would require Copilot API access or official partnerships:

1. **Direct Context Injection**: Add IdiomarkD context to Copilot's prompt
2. **Model Fine-tuning**: Train models on specific developer profiles
3. **Enterprise API**: Use Copilot Enterprise with custom context features

## Development

```bash
# Build
npm run build

# Watch mode
npm run watch

# Run tests
npm test
```

## Profile Structure

IdiomarkD profiles must have `profile_type: "developer"` and include:

```json
{
  "idiomark": "1.1.0",
  "profile_type": "developer",
  "metadata": {
    "identity": {
      "name": "Developer Name"
    }
  },
  "behavioral": {
    "cognitive_style": {
      "problem_solving": "iterative_refinement"
    },
    "code_structure": {
      "functional_preference": 0.7
    },
    "naming": {
      "philosophy": "descriptive_over_brief",
      "conventions": {
        "variables": "camelCase"
      }
    }
  }
}
```

## Related

- [VS Code Extension](../vscode-extension) - Direct VS Code integration
- [Cursor Integration](../cursor-integration) - Cursor AI context injection
- [Platform-Agnostic Interface](../../core/src/integration-dev.ts) - Core integration API
