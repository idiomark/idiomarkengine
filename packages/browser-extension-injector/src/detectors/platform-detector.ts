import type { Platform } from '../types/platform'

const PLATFORM_PATTERNS: Record<Platform, string[]> = {
  chatgpt: ['chatgpt.com', 'chat.openai.com'],
  claude: ['claude.ai'],
  gemini: ['gemini.google.com', 'aistudio.google.com'],
  copilot: ['copilot.microsoft.com', 'copilot.cloud.microsoft'],
  perplexity: ['perplexity.ai'],
  deepseek: ['chat.deepseek.com'],
  grok: ['x.com', 'grok.x.com'],
  character_ai: ['character.ai', 'c.ai'],
  unknown: []
}

export function detectPlatform(url: string): Platform {
  try {
    const hostname = new URL(url).hostname.toLowerCase()

    for (const [platform, patterns] of Object.entries(PLATFORM_PATTERNS)) {
      if (patterns.some(pattern => hostname.includes(pattern))) {
        return platform as Platform
      }
    }

    return 'unknown'
  } catch {
    return 'unknown'
  }
}

export function detectPlatformFromTab(): Platform | null {
  if (typeof chrome === 'undefined' || !chrome.tabs) {
    return null
  }

  // This will be called from content script with access to current tab
  return detectPlatform(window.location.href)
}
