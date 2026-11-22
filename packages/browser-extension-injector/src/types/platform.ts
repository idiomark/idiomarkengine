// src/types/platform.ts

export type Platform =
  | 'chatgpt'
  | 'claude'
  | 'gemini'
  | 'copilot'
  | 'perplexity'
  | 'deepseek'
  | 'grok'
  | 'character_ai'
  | 'unknown'

export interface PlatformConfig {
  name: string
  type: Platform
  supportsCustomInstructions: boolean
  settingsUrl?: string
  maxPromptLength: number
}

export interface InjectionMethod {
  platform: Platform
  type: 'custom_instructions' | 'character_card' | 'prompt_prepend'
  settingsUrl?: string
  maxPromptLength: number
}

export const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
  chatgpt: {
    name: 'ChatGPT',
    type: 'chatgpt',
    supportsCustomInstructions: true,
    settingsUrl: 'https://chatgpt.com/#settings/personalization',
    maxPromptLength: 1500
  },
  claude: {
    name: 'Claude',
    type: 'claude',
    supportsCustomInstructions: true,
    settingsUrl: 'https://claude.ai/settings',
    maxPromptLength: 8000
  },
  gemini: {
    name: 'Gemini',
    type: 'gemini',
    supportsCustomInstructions: true,
    settingsUrl: 'https://aistudio.google.com/app/prompts/new',
    maxPromptLength: 2000
  },
  copilot: {
    name: 'Microsoft Copilot',
    type: 'copilot',
    supportsCustomInstructions: true,
    maxPromptLength: 2000
  },
  perplexity: {
    name: 'Perplexity',
    type: 'perplexity',
    supportsCustomInstructions: false,
    maxPromptLength: 2000
  },
  deepseek: {
    name: 'DeepSeek',
    type: 'deepseek',
    supportsCustomInstructions: true,
    maxPromptLength: 2000
  },
  grok: {
    name: 'Grok',
    type: 'grok',
    supportsCustomInstructions: true,
    maxPromptLength: 2000
  },
  character_ai: {
    name: 'Character.AI',
    type: 'character_ai',
    supportsCustomInstructions: false,
    maxPromptLength: 32000
  },
  unknown: {
    name: 'Unknown Platform',
    type: 'unknown',
    supportsCustomInstructions: false,
    maxPromptLength: 500
  }
}
