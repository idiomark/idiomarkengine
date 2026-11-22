/**
 * PCPD VS Code Extension
 *
 * Enables loading and applying PCPD (PCP for Developers) profiles in VS Code
 */

import * as vscode from 'vscode'
import {
  EditorIntegration,
  DevBehavior,
  createIntegration
  type CodeTransformation
} from '@idiomark/core'

/**
 * Extension state management
 */
class PCPDStateManager {
  private context: vscode.ExtensionContext
  private activeProfile: DevBehavior | null = null
  private statusBarItem: vscode.StatusBarItem

  constructor(context: vscode.ExtensionContext) {
    this.context = context
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100
    )
    this.updateStatusBar()
  }

  /**
   * Load a PCPD profile
   */
  async loadProfile(filePath?: string): Promise<DevBehavior | null> {
    if (!filePath) {
      // Show file picker
      const fileUri = await vscode.window.showOpenDialog({
        canSelectFiles: true,
        canSelectFolders: false,
        filters: {
          'PCPD Files': ['json', 'pcpd.json']
        },
        openLabel: 'Select PCPD Profile',
        title: 'Load PCPD Profile'
      })

      if (!fileUri) {
        return null
      }

      filePath = fileUri.fsPath
    }

    try {
      // Read file content
      const fileContent = await vscode.workspace.fs.readFile(
        vscode.Uri.file(filePath),
        'utf-8'
      )

      // Parse JSON
      const profileData = JSON.parse(fileContent)

      // Validate it's a PCPD file
      if (profileData.profile_type !== 'developer') {
        throw new Error('Not a PCPD (developer) profile')
      }

      // Store active profile
      this.activeProfile = profileData as DevBehavior

      // Update configuration
      await vscode.workspace.getConfiguration('pcpd').update(
        'activeProfile',
        filePath
      )

      this.updateStatusBar()

      vscode.window.showInformationMessage(
        `PCPD Profile loaded: ${profileData.metadata?.identity?.name || 'Unknown Developer'}`
      )

      return this.activeProfile
    } catch (error) {
      vscode.window.showErrorMessage(
        `Failed to load PCPD profile: ${(error as Error).message}`
      )
      return null
    }
  }

  /**
   * Apply active profile to editor content
   */
  async applyProfile(): Promise<boolean> {
    if (!this.activeProfile) {
      vscode.window.showWarningMessage('No active PCPD profile to apply')
      return false
    }

    const editor = vscode.window.activeTextEditor
    if (!editor) {
      vscode.window.showWarningMessage('No active editor')
      return false
    }

    const selection = editor.selection
    const code = editor.document.getText(selection.isEmpty ? undefined : selection)

    try {
      // Create integration instance
      const integration = createIntegration({
        name: 'vscode',
        loadBehavior: this.loadProfile.bind(this),
        applyBehavior: this.applyBehavior.bind(this),
        generateComment: this.generateComment.bind(this)
      })

      // Apply code transformation
      const result: CodeTransformation = integration.applyBehavior(code, this.activeProfile)

      // Replace selected text or entire document
      await editor.edit(editBuilder => {
        const range = selection.isEmpty
          ? new vscode.Range(
              editor.document.positionAt(0),
              editor.document.positionAt(editor.document.lineCount - 1)
            )
          : selection

        editBuilder.replace(range, result.transformed)
      })

      // Show transformation summary
      this.showTransformationResult(result)

      return true
    } catch (error) {
      vscode.window.showErrorMessage(
        `Failed to apply PCPD profile: ${(error as Error).message}`
      )
      return false
    }
  }

  /**
   * Show active profile information
   */
  showActiveProfile(): void {
    if (!this.activeProfile) {
      vscode.window.showInformationMessage('No active PCPD profile')
      return
    }

    const profile = this.activeProfile

    // Build profile info
    const info = `
## PCPD Profile

**Developer:** ${profile.metadata?.identity?.name || 'Unknown'}

**Version:** ${profile.pcp}

### Cognitive Style
- **Problem Solving:** ${profile.behavioral.cognitive_style.problem_solving}
- **Learning Style:** ${profile.behavioral.cognitive_style.learning_style}
- **Documentation:** ${profile.behavioral.cognitive_style.documentation_preference}

### Code Structure
- **Functional Preference:** ${profile.behavioral.code_structure.functional_preference}
- **Max Function Length:** ${profile.behavioral.code_structure.max_function_length}
- **Complexity:** ${profile.behavioral.code_structure.complexity_tolerance}
- **Organization:** ${profile.behavioral.code_structure.file_organization}

### Naming
- **Philosophy:** ${profile.behavioral.naming.philosophy}
- **Variables:** ${profile.behavioral.naming.conventions.variables}
- **Types:** ${profile.behavioral.naming.conventions.types}
- **Constants:** ${profile.behavioral.naming.conventions.constants}

### Error Handling
- **Philosophy:** ${profile.behavioral.error_handling.philosophy}
- **Fail Fast:** ${profile.behavioral.error_handling.fail_fast}
- **Error Context:** ${profile.behavioral.error_handling.error_context}
- **Logging:** ${profile.behavioral.error_handling.logging_level}

### Testing
- **Temperament:** ${profile.behavioral.testing.temperament}
- **Coverage:** ${profile.behavioral.testing.coverage_threshold}
- **Test External:** ${profile.behavioral.testing.test_external_dependencies}
- **Mock Strategy:** ${profile.behavioral.testing.mock_strategy}

### Code Review
- **Style:** ${profile.behavioral.code_review.style}
- **Focus Areas:** ${profile.behavioral.code_review.focus_areas.join(', ')}
- **Nit Picks:** ${profile.behavioral.code_review.nit_picks.join(', ')}
    `

    // Show in new document
    const doc = await vscode.workspace.openTextDocument({
      content: info,
      language: 'markdown'
    })
  }

  /**
   * Clear active profile
   */
  clearProfile(): void {
    this.activeProfile = null

    vscode.workspace.getConfiguration('pcpd').update('activeProfile', '')

    this.updateStatusBar()

    vscode.window.showInformationMessage('PCPD profile cleared')
  }

  /**
   * Update status bar
   */
  private updateStatusBar(): void {
    const config = vscode.workspace.getConfiguration('pcpd')
    const showStatusBar = config.get<boolean>('showStatusBar', true)

    if (showStatusBar) {
      if (this.activeProfile) {
        const name = this.activeProfile.metadata?.identity?.name || 'Developer'
        this.statusBarItem.text = `$(account) ${name}`
        this.statusBarItem.tooltip = `PCPD: ${name}`
        this.statusBarItem.show()
      } else {
        this.statusBarItem.text = '$(circle-outline) No Profile'
        this.statusBarItem.tooltip = 'No PCPD profile loaded'
        this.statusBarItem.show()
      }
    } else {
      this.statusBarItem.hide()
    }
  }

  /**
   * Show transformation result
   */
  private showTransformationResult(result: CodeTransformation): void {
    const transformations = Object.keys(result.transformations || {})
    const message = transformations.length > 0
      ? `Applied ${transformations.length} transformation(s): ${transformations.join(', ')}`
      : 'Code transformed'

    vscode.window.showInformationMessage(message)
  }

  /**
   * Generate comment (delegates to active profile)
   */
  private generateComment(options: {
    code: string
    type: 'inline' | 'block' | 'jsdoc'
  }): string {
    if (!this.activeProfile) {
      return `// Generated comment`
    }

    // Use active profile's AI personality for comment generation
    const { ai_personality } = this.activeProfile

    if (ai_personality?.code_generation) {
      const { include_explanations, comment_style } = ai_personality.code_generation

      if (type === 'jsdoc') {
        return `/** ${include_explanations === 'always' ? 'Detailed explanation' : 'Brief comment'} */`
      } else if (comment_style === 'why_not_what') {
        return `// ${code}: explains the reasoning, not just the implementation`
      } else if (comment_style === 'how_and_why') {
        return `// ${code}: shows implementation approach and explains reasoning`
      }
    }

    return `// ${code}`
    }

    return `// Generated comment based on PCPD profile`
  }
}

/**
 * Extension activation
 */
export function activate(context: vscode.ExtensionContext): void {
  const manager = new PCPDStateManager(context)

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('pcpd.loadProfile', () => {
      manager.loadProfile()
    })
  )

  context.subscriptions.push(
    vscode.commands.registerCommand('pcpd.applyProfile', () => {
      manager.applyProfile()
    })
  )

  context.subscriptions.push(
    vscode.commands.registerCommand('pcpd.showActiveProfile', () => {
      manager.showActiveProfile()
    })
  )

  context.subscriptions.push(
    vscode.commands.registerCommand('pcpd.clearProfile', () => {
      manager.clearProfile()
    })
  )

  // Load profile from configuration if set
  const config = vscode.workspace.getConfiguration('pcpd')
  const activeProfile = config.get<string>('activeProfile')

  if (activeProfile) {
    manager.loadProfile(activeProfile)
  }
}

/**
 * Extension deactivation
 */
export function deactivate(): void {
  // Cleanup is handled by context.subscriptions
}
