---
title: VS Code Extension | PCPD Developer Profiles
description: Load and apply PCPD (PCP for Developers) profiles directly in Visual Studio Code. Transform code style, generate comments, and apply developer personality to your workflow.
keywords: [vscode, visual studio code, extension, pcpd, developer profile, code style, personality, copilot]
sidebar_position: 12
---

# PCPD VS Code Extension

Load and apply PCPD (PCP for Developers) profiles in Visual Studio Code to transform code style, generate personalized comments, and apply developer personality traits to your coding workflow.

## Overview

The PCPD VS Code Extension enables developers to load their personality profiles directly into their development environment. Once loaded, the profile can transform code to match your preferred style, generate comments that match your voice, and provide a consistent coding experience.

```mermaid
flowchart LR
    A[Load .pcpd.json] --> B[Profile Active]
    B --> C{Apply Profile}
    C --> D[Code Transformation]
    C --> E[Comment Generation]
    C --> F[Style Enforcement]
```

## Features

| Feature | Description |
|---------|-------------|
| **Profile Loading** | Load PCPD profiles from file picker or configuration |
| **Status Bar Indicator** | Shows active developer profile and status in the status bar |
| **Code Transformation** | Apply code style preferences (naming, comments, error handling) |
| **Comment Generation** | Generate comments matching your developer style |
| **Configuration** | Manage active profile and settings via VS Code settings |
| **Command Palette** | Quick access to all PCPD commands via Ctrl+Shift+P |

## Installation

### From Source (Development Build)

The extension is currently in development. Install it manually:

1. **Build the extension:**
   ```bash
   cd packages/vscode-extension
   pnpm install
   pnpm run build
   ```

2. **Install in VS Code:**
   - Open VS Code
   - Press `F5` to launch the Extension Development Host
   - Or install manually:
     - Navigate to `Extensions: Install from VSIX...` in the Command Palette
     - Select the built extension package

### Manual Installation

```bash
# Clone the repository
git clone https://github.com/pcp-protocol/pcp-protocol.git
cd pcp-protocol/packages/vscode-extension

# Install dependencies
pnpm install

# Build the extension
pnpm run build

# Package as VSIX (optional)
pnpm run package
```

Then load the extension:
1. Open VS Code
2. Go to Extensions (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Click the "..." menu in the top right
4. Select "Install from VSIX..."
5. Choose the generated `.vsix` file

:::note
The extension will be available on the Visual Studio Code Marketplace in a future release.
:::

## Usage

### Loading a Profile

Load a PCPD profile to activate it in your workspace:

1. Open the Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
2. Type `PCPD: Load Profile` and select it
3. Choose a `.pcpd.json` file from the file picker
4. The profile loads and the status bar updates to show the active profile

```
┌─────────────────────────────────────────────────┐
│ VS Code Status Bar                              │
│ ... | $(account) Your Name | ...                │
│      └── PCPD Profile Indicator                 │
└─────────────────────────────────────────────────┘
```

### Applying a Profile

Apply your loaded profile to transform code in the active editor:

1. Open a file in the editor
2. (Optional) Select a portion of code, or leave nothing selected to transform the entire file
3. Open the Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
4. Type `PCPD: Apply Active Profile` and select it
5. The code transforms to match your profile's style preferences

:::tip
If no selection is made, the entire document will be transformed. Select specific code blocks to transform only those sections.
:::

### Viewing Profile Information

View details about your currently loaded profile:

1. Open the Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
2. Type `PCPD: Show Active Profile` and select it
3. A new Markdown document opens with your profile details:

```markdown
## PCPD Profile

**Developer:** Your Name
**Version:** 1.1.0

### Cognitive Style
- **Problem Solving:** iterative_refinement
- **Learning Style:** experimental
- **Documentation:** code_first_comments_selective

### Code Structure
- **Functional Preference:** 0.7
- **Max Function Length:** 25
- **Complexity:** moderate
- **Organization:** co-located

### Naming
- **Philosophy:** descriptive_over_brief
- **Variables:** camelCase
- **Types:** PascalCase
- **Constants:** UPPER_SNAKE
```

### Clearing a Profile

Remove the active profile:

1. Open the Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P`)
2. Type `PCPD: Clear Profile` and select it
3. The profile is unloaded and the status bar updates

## Commands Reference

| Command | Description | Keyboard Shortcut |
|---------|-------------|-------------------|
| `PCPD: Load Profile` | Load a PCPD profile from a file | - |
| `PCPD: Apply Active Profile` | Apply the loaded profile to the active editor | - |
| `PCPD: Show Active Profile` | Display profile details in a new document | - |
| `PCPD: Clear Profile` | Remove the active profile | - |

## Configuration

Configure the extension in VS Code Settings (`Ctrl+,` or `Cmd+,`). Search for "PCPD" to find all available settings:

### Settings Reference

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `pcpd.activeProfile` | `string` | `""` | Path to the active PCPD profile file. Set this to automatically load a profile on startup. |
| `pcpd.showStatusBar` | `boolean` | `true` | Show the PCPD status indicator in the status bar |
| `pcpd.autoApply` | `boolean` | `false` | Automatically apply the profile to new code (experimental) |

### Setting via JSON

Add these to your `settings.json`:

```json
{
  "pcpd.activeProfile": "/path/to/your/profile.pcpd.json",
  "pcpd.showStatusBar": true,
  "pcpd.autoApply": false
}
```

### Workspace Settings

For team consistency, add PCPD settings to your `.vscode/settings.json`:

```json
{
  "pcpd.activeProfile": "${workspaceFolder}/.pcp/team-profile.pcpd.json",
  "pcpd.showStatusBar": true
}
```

## Profile Structure

PCPD profiles are JSON files with `profile_type: "developer"`. They capture your coding style, preferences, and behavioral patterns.

### Required Fields

```json
{
  "pcp": "1.1.0",
  "profile_type": "developer",
  "metadata": {
    "identity": {
      "name": "Your Name"
    }
  },
  "behavioral": {
    // ... behavioral traits
  }
}
```

### Complete Profile Example

```json
{
  "pcp": "1.1.0",
  "profile_type": "developer",
  "metadata": {
    "identity": {
      "name": "Jane Developer",
      "handle": "@janedev"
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
  },
  "ai_personality": {
    "code_generation": {
      "include_explanations": "always",
      "comment_style": "why_not_what"
    }
  }
}
```

### Behavioral Traits Reference

| Trait Category | Properties | Values |
|----------------|------------|--------|
| **Cognitive Style** | `problem_solving` | `iterative_refinement`, `planned_architecture`, `exploratory` |
| | `learning_style` | `experimental`, `documentation_first`, `tutorial_based` |
| | `documentation_preference` | `code_first_comments_selective`, `document_everything`, `minimalist` |
| **Code Structure** | `functional_preference` | `0.0` - `1.0` (imperative to functional) |
| | `max_function_length` | Number (lines) |
| | `complexity_tolerance` | `low`, `moderate`, `high` |
| | `file_organization` | `co-located`, `by-feature`, `by-layer` |
| **Naming** | `philosophy` | `descriptive_over_brief`, `brief_over_descriptive`, `balanced` |
| | `conventions.variables` | `camelCase`, `snake_case`, `PascalCase` |
| | `conventions.types` | `PascalCase`, `camelCase`, `UPPER_SNAKE` |
| | `conventions.constants` | `UPPER_SNAKE`, `camelCase` |
| **Error Handling** | `philosophy` | `graceful_degradation`, `fail_fast`, `defensive` |
| | `fail_fast` | `true`, `false` |
| | `error_context` | `always`, `on_error_only`, `minimal` |
| | `logging_level` | `debug`, `info`, `warn`, `error` |

## Keyboard Shortcuts

The extension does not define default keyboard shortcuts. You can add custom keybindings:

1. Open Keyboard Shortcuts (`Ctrl+K Ctrl+S` or `Cmd+K Cmd+S`)
2. Search for "PCPD"
3. Click the + button to add your preferred shortcut

### Recommended Shortcuts

```json
// keybindings.json
[
  {
    "key": "ctrl+alt+l",
    "command": "pcpd.loadProfile"
  },
  {
    "key": "ctrl+alt+a",
    "command": "pcpd.applyProfile"
  },
  {
    "key": "ctrl+alt+s",
    "command": "pcpd.showActiveProfile"
  }
]
```

## Troubleshooting

### Profile Not Loading

**Symptoms:** Error message when trying to load a profile.

**Solutions:**
1. Verify the file is valid JSON (use a JSON validator)
2. Check that `profile_type` is set to `"developer"`
3. Ensure all required fields are present
4. Check the VS Code Output panel for detailed error messages

```
Error: Not a PCPD (developer) profile
```

This error means the profile file exists but doesn't have `profile_type: "developer"`.

### Code Transformation Not Working

**Symptoms:** Apply Profile command doesn't transform code.

**Solutions:**
1. Ensure a profile is loaded (check status bar)
2. Verify the editor has an active file open
3. Check the console for errors (`Help > Toggle Developer Tools`)
4. Try reloading the VS Code window (`Developer: Reload Window`)

### Status Bar Not Showing

**Symptoms:** No PCPD indicator in the status bar.

**Solutions:**
1. Check that `pcpd.showStatusBar` is set to `true`
2. Reload the VS Code window
3. Verify the extension is activated (check Extensions panel)

### Profile Cleared on Restart

**Symptoms:** Profile needs to be reloaded after VS Code restarts.

**Solution:**
Set the `pcpd.activeProfile` setting to your profile path:

```json
{
  "pcpd.activeProfile": "/absolute/path/to/your/profile.pcpd.json"
}
```

Or use a workspace-relative path:

```json
{
  "pcpd.activeProfile": "${workspaceFolder}/.pcp/profile.pcpd.json"
}
```

## Architecture

The extension uses the platform-agnostic integration interface from `@idiomark/core`:

```mermaid
graph TB
    A[VS Code Extension] --> B[PCPDStateManager]
    B --> C[EditorIntegration Interface]
    C --> D[DevBehavior Type]
    C --> E[CodeTransformation Type]
    D --> F[Profile JSON]
    E --> G[Transformed Code]
```

### Key Components

| Component | Description |
|-----------|-------------|
| `PCPDStateManager` | Manages extension state, profile loading, and status bar |
| `EditorIntegration` | Standard interface for loading and applying profiles |
| `DevBehavior` | TypeScript type representing a loaded developer profile |
| `CodeTransformation` | Result of code style transformation |

### Extension Activation

The extension activates on VS Code startup (`onStartup`). On activation, it:

1. Creates the `PCPDStateManager` instance
2. Registers all commands
3. Creates the status bar item
4. Loads any profile specified in configuration

## Limitations

:::warning Current Limitations

- **Code Transformation**: Basic implementation focusing on naming conventions and comments
- **No Real-time Transformation**: Profile must be manually applied
- **No AI Integration**: Profile loading only; no direct code generation
- **Single Profile**: Only one profile can be active at a time
- **No Language Server**: No real-time code completion or validation

:::

## Future Enhancements

The following features are planned for future releases:

- [ ] Language Server integration for real-time code completion
- [ ] Real-time code transformation as you type
- [ ] Multi-profile support with quick switching
- [ ] Profile validation and error feedback
- [ ] Integration with GitHub Copilot, Cursor, and other AI tools
- [ ] Team profile sharing and synchronization
- [ ] Visual Studio Code Marketplace publication

## Development

### Building from Source

```bash
# Navigate to extension directory
cd packages/vscode-extension

# Install dependencies
pnpm install

# Build the extension
pnpm run build

# Watch mode for development
pnpm run watch

# Run tests
pnpm test

# Package for release
pnpm run package
```

### Debugging

1. Open the extension folder in VS Code
2. Press `F5` to launch the Extension Development Host
3. The extension runs in a new VS Code window with debugging enabled
4. Set breakpoints in the source code as needed

### Project Structure

```
packages/vscode-extension/
├── src/
│   └── extension.ts       # Main extension code
├── out/                   # Compiled output
├── package.json           # Extension manifest
├── tsconfig.json          # TypeScript configuration
└── tsup.config.ts         # Build configuration
```

## Related Documentation

- [PCP Format Specification](/format) - Learn about the PCP file format
- [Getting Started](/getting-started) - Create your first profile
- [CLI Reference](/cli) - Use the PCP CLI for profile management
- [SDK Reference](/sdk) - Build custom integrations

## Contributing

We welcome contributions to the VS Code extension! See:

- [Contributing Guide](/contributing) - General contribution guidelines
- [GitHub Repository](https://github.com/pcp-protocol/pcp-protocol/tree/main/packages/vscode-extension) - Source code

## License

MIT License - See [LICENSE](https://github.com/pcp-protocol/pcp-protocol/blob/main/LICENSE) for details.
