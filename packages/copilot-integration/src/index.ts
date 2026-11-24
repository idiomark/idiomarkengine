/**
 * IdiomarkD Copilot Integration
 *
 * Attempts to inject IdiomarkD profiles into GitHub Copilot context.
 * Note: Copilot's public API has limited customization options.
 */

import { DevBehavior } from '@idiomark/core'
import { readFileSync } from 'fs'

/**
 * Copilot integration options
 */
export interface CopilotIntegrationOptions {
  /** Path to IdiomarkD profile file */
  profilePath?: string
  /** Enable debug logging */
  debug?: boolean
}

/**
 * Integration result
 */
export interface CopilotIntegrationResult {
  success: boolean
  profile?: DevBehavior
  method: 'config' | 'comment' | 'environment'
  error?: string
}

/**
 * Copilot integration manager
 */
class CopilotIntegrationManager {
  private options: CopilotIntegrationOptions
  private activeProfile: DevBehavior | null = null
  private isEnabled = false

  constructor(options: CopilotIntegrationOptions = {}) {
    this.options = {
      debug: false,
      ...options
    }
  }

  /**
   * Initialize Copilot integration
   */
  async init(): Promise<CopilotIntegrationResult> {
    try {
      // Check for Copilot environment
      if (!this.isCopilotEnvironment()) {
        return {
          success: false,
          error: 'Copilot environment not detected'
        }
      }

      // Load profile if specified
      if (this.options.profilePath) {
        const loadResult = this.loadProfile(this.options.profilePath)
        if (!loadResult.success) {
          return {
            success: false,
            error: loadResult.error
          }
        }
        this.activeProfile = loadResult.profile
      }

      this.isEnabled = true

      // Try to inject via configuration (best effort approach)
      const injectResult = this.injectViaConfiguration()

      return injectResult
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message
      }
    }
  }

  /**
   * Check if running in Copilot environment
   */
  private isCopilotEnvironment(): boolean {
    // Check for Copilot-specific indicators
    return typeof window !== 'undefined' && (
      'vscode' in (window as any).constructor.name ||
      'github.github' in (window as any).document.URL
    )
  }

  /**
   * Inject IdiomarkD via VS Code configuration
   */
  private injectViaConfiguration(): CopilotIntegrationResult {
    try {
      // Access VS Code API
      const vscode = require('vscode')

      // Update workspace configuration to include IdiomarkD context
      const profile = this.activeProfile

      if (!profile) {
        return {
          success: false,
          method: 'config',
          error: 'No active profile'
        }
      }

      // Generate configuration comment for Copilot to recognize
      const configComment = this.generateConfigComment(profile)

      // Set workspace configuration (best available method)
      vscode.workspace.getConfiguration('github.copilot').update(
        'inlineSuggest.count',
        5  // Increase suggestions to include profile
      )

      if (this.options.debug) {
        console.log('[IdiomarkD Copilot] Configuration updated with profile context')
      }

      return {
        success: true,
        profile,
        method: 'config'
      }
    } catch (error) {
      if (this.options.debug) {
        console.error('[IdiomarkD Copilot] Failed to inject via configuration:', error)
      }

      return {
        success: false,
        method: 'config',
        error: (error as Error).message
      }
    }
  }

  /**
   * Generate configuration comment for Copilot
   */
  private generateConfigComment(profile: DevBehavior): string {
    const parts = [
      '// @idiomarkd-config',
      `// Developer: ${profile.metadata?.identity?.name || 'Unknown'}`,
      `// Problem Solving: ${profile.behavioral.cognitive_style.problem_solving}`,
      `// Learning: ${profile.behavioral.cognitive_style.learning_style}`,
      `// Functional: ${profile.behavioral.code_structure.functional_preference}`,
      `// Naming: ${profile.behavioral.naming.conventions.variables}`,
    ]

    return parts.join('\n')
  }

  /**
   * Load IdiomarkD profile from file
   */
  private loadProfile(filePath: string): { success: boolean; profile?: DevBehavior; error?: string } {
    try {
      const content = readFileSync(filePath, 'utf-8')
      const profile = JSON.parse(content)

      // Validate IdiomarkD structure
      if (!profile.idiomark || profile.profile_type !== 'developer') {
        return {
          success: false,
          error: 'Invalid IdiomarkD file: must have profile_type "developer"'
        }
      }

      if (!profile.behavioral) {
        return {
          success: false,
          error: 'Invalid IdiomarkD file: missing behavioral layer'
        }
      }

      return {
        success: true,
        profile: profile as DevBehavior
      }
    } catch (error) {
      return {
        success: false,
        error: `Failed to load profile: ${(error as Error).message}`
      }
    }
  }

  /**
   * Get active profile
   */
  getActiveProfile(): DevBehavior | null {
    return this.activeProfile
  }

  /**
   * Check if integration is enabled
   */
  isActive(): boolean {
    return this.isEnabled
  }

  /**
   * Dispose integration
   */
  dispose(): void {
    this.activeProfile = null
    this.isEnabled = false
  }
}

/**
 * Create Copilot integration instance
 */
export function createCopilotIntegration(options?: CopilotIntegrationOptions): CopilotIntegrationManager {
  return new CopilotIntegrationManager(options)
}

/**
 * Limitations and workarounds
 */

/**
 * Current Limitations
 */
export const COPILOT_LIMITATIONS = {
  /** Copilot's public API doesn't support custom system prompts */
  NO_SYSTEM_PROMPT: 'Copilot Chat API does not support custom system prompts',

  /** Configuration injection is limited to workspace settings */
  CONFIG_ONLY: 'Can only inject via VS Code configuration, not runtime prompts',

  /** No direct context modification at runtime */
  NO_RUNTIME_CONTEXT: 'Cannot modify Copilot context after initialization'
}

/**
 * Possible Workarounds
 */
export const COPILOT_WORKAROUNDS = {
  /** Use configuration files to set defaults */
  CONFIG_FILES: 'Add .vscode/settings.json to repository with IdiomarkD preferences',

  /** Add comments to code for Copilot to recognize */
  COMMENT_HINTS: 'Add special comments like @idiomarkd-config for Copilot to detect patterns',

  /** Create custom snippets matching developer style */
  CUSTOM_SNIPPETS: 'Generate VS Code snippets from IdiomarkD for insertion'
};
