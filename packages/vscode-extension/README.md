# IdiomarkD VS Code Extension

Load and apply IdiomarkD (Idiomark for Developers) profiles in Visual Studio Code.

## Features

- **Profile Loading**: Load IdiomarkD profiles from file picker or configuration
- **Status Bar Indicator**: Shows active developer profile and status
- **Code Transformation**: Apply code style preferences (naming, comments, error handling)
- **Comment Generation**: Generate comments matching developer style
- **Configuration**: Manage active profile and settings
- **Command Palette**: Quick access to all IdiomarkD commands

## Installation

1. Build the extension:
   ```bash
   cd packages/vscode-extension
   npm install
   npm run build
   ```

2. Install in VS Code:
   - Press `F5` to open Command Palette
   - Select "Extensions: Install from URL..."
   - Enter the path to the `packages/vscode-extension` directory

## Usage

### Loading a Profile

1. Open Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
2. Select "IdiomarkD: Load Profile"
3. Select a `.idiomarkd.json` file
4. Profile loads and status bar updates

### Applying a Profile

1. Open Command Palette
2. Select "IdiomarkD: Apply Active Profile"
3. Code in active editor transforms to match your style

### Viewing Profile

1. Open Command Palette
2. Select "IdiomarkD: Show Active Profile"
3. Profile details displayed in new document

### Settings

Configure in VS Code Settings (`Ctrl+,` or `Cmd+,`):

- **idiomarkd.activeProfile**: Path to active IdiomarkD profile file
- **idiomarkd.showStatusBar**: Show/hide status bar indicator
- **idiomarkd.autoApply**: Automatically apply profile to new code

## Profile Structure

IdiomarkD profiles must have `profile_type: "developer"` and include:

```json
{
  "idiomark": "1.1.0",
  "profile_type": "developer",
  "metadata": {
    "identity": {
      "name": "Your Name"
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
        "constants": "UPPER_SNAKE",
        "files": "kebab-case"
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
      "focus_areas": ["architecture", "maintainability", "security"],
      "nit_picks": ["inconsistency", "no_tests", "silent_failures"]
    }
  }
}
```

## Development

```bash
# Watch mode for development
npm run watch

# Run tests
npm test

# Package for release
npm run package
```

## Architecture

The extension uses the platform-agnostic integration interface from `@idiomark/core`:

- **EditorIntegration**: Standard interface for loading and applying profiles
- **DevBehavior**: Represents loaded developer profile
- **CodeTransformation**: Result of code style transformation

## Limitations

- **VS Code API**: Extension uses VS Code Extension API
- **Code Transformation**: Basic implementation (naming, comments)
- **No AI Integration**: Profile loading only (no code generation)

## Future Enhancements

- [ ] Language Server integration for code completion
- [ ] Real-time code transformation as you type
- [ ] Multi-profile support with quick switching
- [ ] Profile validation and error feedback
- [ ] Integration with GitHub Copilot, Cursor, etc.
