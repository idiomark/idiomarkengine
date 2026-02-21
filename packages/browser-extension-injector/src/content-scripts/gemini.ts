// src/content-scripts/gemini.ts
// Content script for Gemini personality injection

import type { PCPProfile } from '../types/profile'
import { PLATFORM_CONFIGS } from '../types/platform'

// Message types for runtime communication
export type InjectorMessage =
  | { type: 'PCP_INJECT'; profile: PCPProfile }
  | { type: 'PCP_OPEN_SETTINGS' }

// Injection result interface
interface InjectionResult {
  instructions: string
  step: 'system_instructions'
}

// Gemini platform config
const GEMINI_CONFIG = PLATFORM_CONFIGS.gemini

console.log('[PCP Injector] Gemini content script loaded')

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PCP_INJECT') {
    // Validate message.profile exists before passing to handleInject
    if (!message.profile) {
      sendResponse({
        success: false,
        error: 'Missing profile in PCP_INJECT message'
      })
      return
    }

    handleInject(message.profile)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => {
        // Include error context in error handling
        const errorMessage = error instanceof Error
          ? `${error.message}${error.stack ? '\n' + error.stack : ''}`
          : String(error)
        sendResponse({ success: false, error: errorMessage })
      })
    return true // Keep message channel open for async response
  }

  if (message.type === 'PCP_OPEN_SETTINGS') {
    openSettings()
    sendResponse({ success: true })
  }
})

async function handleInject(profile: PCPProfile): Promise<string> {
  try {
    const { pcpToCustomInstructions } = await import('../converters/custom-instructions.js')

    // Generate Gemini-specific format (single field, not split)
    const instructions = pcpToCustomInstructions(profile, 'gemini', false)

    // Validate result is a string
    if (typeof instructions !== 'string') {
      throw new Error(
        `Expected string for Gemini instructions, got: ${typeof instructions}`
      )
    }

    // Copy to clipboard
    await copyToClipboard(instructions)

    // Open settings page
    await openSettings()

    // Return instructions for overlay guidance
    const result: InjectionResult = {
      instructions,
      step: 'system_instructions'
    }
    return JSON.stringify(result)
  } catch (error) {
    // Re-throw with additional context
    throw new Error(
      `Failed to inject profile: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}

function openSettings(): void {
  // Use PLATFORM_CONFIGS instead of hardcoded URL
  if (!GEMINI_CONFIG.settingsUrl) {
    console.error('[PCP Injector] Gemini settings URL not configured')
    return
  }
  window.location.href = GEMINI_CONFIG.settingsUrl
}

async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
  } catch (error) {
    throw new Error(
      `Failed to copy to clipboard: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}
