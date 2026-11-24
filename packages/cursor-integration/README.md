# IdiomarkD Cursor Integration

Inject IdiomarkD (Idiomark for Developers) profiles into Cursor AI context for code generation matching developer style.

## Features

- **Profile Loading**: Load IdiomarkD profiles from file or environment variable
- **Prompt Injection**: Generate system prompts matching developer behavioral preferences
- **Environment Detection**: Automatic Cursor environment detection
- **Profile Validation**: Verify IdiomarkD file structure before loading
- **Active Profile Management**: Get current active profile

## Installation

```bash
cd packages/cursor-integration
npm install
```

## Usage

### Environment Variable

Set `IDIOMARKD_PROFILE` environment variable to your IdiomarkD profile path:

```bash
export IDIOMARKD_PROFILE=/path/to/your/profile.idiomarkd.json
cursor .
```

### Programmatic Usage

```typescript
import { initCursorIntegration, createCursorIntegration } from '@idiomark/cursor-integration'

// Initialize with environment-based profile
const result = await initCursorIntegration()

if (result.success) {
  console.log('IdiomarkD loaded successfully')

  // Get active profile
  const integration = createCursorIntegration()
  const profile = integration.getActiveProfile()

  // Generate prompt injection
  const prompt = integration.getPromptInjection()

  console.log('Prompt injection:', prompt)
}
```

## Profile Structure

IdiomarkD profiles must have `profile_type: "developer"` and include:

- **Behavioral Layer**: Cognitive style, code structure, naming, error handling, testing, code review
- **AI Personality Layer** (optional): Voice, code generation, interaction preferences

## Prompt Format

The integration generates a system prompt that includes:

1. **Developer Identity**: Name and version
2. **Cognitive Style**: Problem solving, learning style, documentation
3. **Code Structure**: Functional preference, function length, complexity
4. **Naming Conventions**: Philosophy, variable/type/constant styles
5. **Error Handling**: Philosophy, fail fast, logging level
6. **Testing**: Temperament, coverage, external dependencies, mock strategy
7. **AI Personality** (if available): Voice, code generation, interaction style

## Limitations

- **Cursor API**: Integration depends on Cursor's internal API (undocumented)
- **No Direct Injection**: Cannot modify Cursor's prompts directly
- **Environment Variable**: Requires manual setup or wrapper script

## Example Profile

```json
{
  "idiomark": "1.1.0",
  "profile_type": "developer",
  "metadata": {
    "identity": {
      "name": "Senior Full Stack Developer"
    }
  },
  "behavioral": {
    "cognitive_style": {
      "problem_solving": "iterative_refinement",
      "learning_style": "experimental",
      "documentation_preference": "code_first_comments_selective"
    },
    "code_structure": {
      "functional_preference": 0.7,
      "max_function_length": 25,
      "complexity_tolerance": "moderate",
      "file_organization": "co-located"
    },
    "naming": {
      "philosophy": "descriptive_over_brief",
      "conventions": {
        "variables": "camelCase",
        "types": "PascalCase",
        "constants": "UPPER_SNAKE"
      }
    },
    "error_handling": {
      "philosophy": "graceful_degradation",
      "fail_fast": false,
      "error_context": "on_error_only",
      "logging_level": "warn"
    },
    "testing": {
      "temperament": "pragmatic_not_zealot",
      "coverage_threshold": 0.7,
      "test_external_dependencies": true,
      "mock_strategy": "external_only"
    },
    "code_review": {
      "style": "collaborative_not_adversarial",
      "focus_areas": ["architecture", "maintainability", "security"]
    }
  }
}
```

## Development

```bash
# Build
npm run build

# Watch mode
npm run watch

# Run tests
npm test
```
