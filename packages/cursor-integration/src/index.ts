/**
 * IdiomarkD Cursor Integration
 *
 * Injects IdiomarkD (Idiomark for Developers) profiles into Cursor AI context
 * for code generation matching developer style.
 */

import { DevBehavior } from '@idiomark/core'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * Cursor configuration options
 */
export interface CursorIntegrationOptions {
  /** Path to IdiomarkD profile file */
  profilePath?: string
  /** Enable debug logging */
  debug?: boolean
  /** Maximum context tokens to use for profile */
  maxTokens?: number
}

/**
 * Cursor integration result
 */
export interface CursorIntegrationResult {
  success: boolean
  profile?: DevBehavior
  promptInjection?: string
  error?: string
}

/**
 * Integration state
 */
class CursorIntegrationManager {
  private options: CursorIntegrationOptions
  private activeProfile: DevBehavior | null = null
  private isEnabled = false

  constructor(options: CursorIntegrationOptions = {}) {
    this.options = {
      debug: false,
      maxTokens: 2000,
      ...options
    }
  }

  /**
   * Initialize Cursor integration
   */
  async init(): Promise<CursorIntegrationResult> {
    try {
      // Check if running in Cursor environment
      if (!this.isCursorEnvironment()) {
        return {
          success: false,
          error: 'Not running in Cursor environment'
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

      return {
        success: true,
        profile: this.activeProfile || undefined
      }
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message
      }
    }
  }

  /**
   * Generate prompt injection for Cursor
   */
  generatePromptInjection(): string {
    if (!this.activeProfile) {
      return ''
    }

    const profile = this.activeProfile

    // Build system prompt from IdiomarkD profile
    const promptParts = [
      'You are an AI coding assistant with access to the developer\\'s behavioral profile.',
      'Generate code that matches their preferences and style.',
      '',
      '## Developer Profile',
      `**Name:** ${profile.metadata?.identity?.name || 'Unknown Developer'}`,
      `**Version:** ${profile.idiomark}`,
      '',
      '## Behavioral Preferences',
      '',
      '### Cognitive Style',
      `- **Problem Solving:** ${profile.behavioral.cognitive_style.problem_solving}`,
      `- **Learning Style:** ${profile.behavioral.cognitive_style.learning_style}`,
      `- **Documentation:** ${profile.behavioral.cognitive_style.documentation_preference}`,
      '',
      '### Code Structure',
      `- **Functional Preference:** ${profile.behavioral.code_structure.functional_preference}`,
      `- **Max Function Length:** ${profile.behavioral.code_structure.max_function_length}`,
      `- **Complexity:** ${profile.behavioral.code_structure.complexity_tolerance}`,
      `- **Organization:** ${profile.behavioral.code_structure.file_organization}`,
      '',
      '### Naming Conventions',
      `- **Philosophy:** ${profile.behavioral.naming.philosophy}`,
      `- **Variables:** ${profile.behavioral.naming.conventions.variables}`,
      `- **Types:** ${profile.behavioral.naming.conventions.types}`,
      `- **Constants:** ${profile.behavioral.naming.conventions.constants}`,
      '',
      '### Error Handling',
      `- **Philosophy:** ${profile.behavioral.error_handling.philosophy}`,
      `- **Fail Fast:** ${profile.behavioral.error_handling.fail_fast ? 'Yes' : 'No'}`,
      `- **Error Context:** ${profile.behavioral.error_handling.error_context}`,
      `- **Logging:** ${profile.behavioral.error_handling.logging_level}`,
      '',
      '### Testing',
      `- **Temperament:** ${profile.behavioral.testing.temperament}`,
      `- **Coverage Target:** ${profile.behavioral.testing.coverage_threshold}`,
      `- **Test External:** ${profile.behavioral.testing.test_external_dependencies ? 'Yes' : 'No'}`,
      `- **Mock Strategy:** ${profile.behavioral.testing.mock_strategy}`,
      ''
    ]

    // Add AI Personality if available
    if (profile.ai_personality) {
      const { voice, code_generation, interaction } = profile.ai_personality

      promptParts.push(
        '',
        '## AI Personality',
        '',
        '### Voice',
        `- **Tone:** ${voice.tone?.primary}`,
        `- **Certainty:** ${voice.tone?.certainty}`,
        `- **Formality:** ${voice.formality}`,
        `- **Humor:** ${voice.humor}`,
        '',
        '### Code Generation',
        `- **Prefer Patterns:** ${code_generation.prefer_patterns_over_raw_code ? 'Yes' : 'No'}`,
        `- **Include Explanations:** ${code_generation.include_explanations}`,
        `- **Comment Style:** ${code_generation.comment_style}`,
        '',
        '### Interaction',
        `- **Question Style:** ${interaction.question_response_style}`,
        `- **Error Communication:** ${interaction.error_communication}`,
        `- **Suggestion Openness:** ${interaction.suggestion_openness}`
      )
    }

    return promptParts.join('\n')
  }

  /**
   * Check if running in Cursor environment
   */
  private isCursorEnvironment(): boolean {
    // Check for Cursor-specific environment variables or markers
    return !!process.env.CURSOR_VERSION ||
           typeof window !== 'undefined' && 'cursor' in (window as any).navigator.userAgent.toLowerCase()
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
   * Get prompt injection for Cursor
   */
  getPromptInjection(): string {
    return this.generatePromptInjection()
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
 * Create Cursor integration instance
 */
export function createCursorIntegration(options?: CursorIntegrationOptions): CursorIntegrationManager {
  return new CursorIntegrationManager(options)
}

/**
 * Helper to initialize with environment-based profile path
 */
export async function initCursorIntegration(): Promise<CursorIntegrationResult> {
  // Check for IDIOMARKD_PROFILE environment variable
  const profilePath = process.env.IDIOMARKD_PROFILE || process.env.IDIOMARK_PROFILE_PATH

  if (!profilePath) {
    return {
      success: true,
      error: 'Set IDIOMARKD_PROFILE environment variable to profile path'
    }
  }

  const integration = createCursorIntegration({ profilePath })

  return integration.init()
}
