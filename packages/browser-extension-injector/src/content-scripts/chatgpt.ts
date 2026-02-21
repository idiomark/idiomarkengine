// src/content-scripts/chatgpt.ts
// Content script for ChatGPT personality injection

import type { PCPProfile } from '../types/profile'
import { PLATFORM_CONFIGS } from '../types/platform'

// Message types for runtime communication
export type InjectorMessage =
  | { type: 'PCP_INJECT'; profile: PCPProfile }
  | { type: 'PCP_OPEN_SETTINGS' }

// Injection result interface
interface InjectionResult {
  aboutYou: string
  howToRespond: string
  step: 'how_to_respond'
}

// ChatGPT platform config
const CHATGPT_CONFIG = PLATFORM_CONFIGS.chatgpt

console.log('[PCP Injector] ChatGPT content script loaded')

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

    // Generate ChatGPT-specific format (split into two fields)
    const instructions = pcpToCustomInstructions(profile, 'chatgpt', true)

    // Validate result is array with exactly 2 elements before destructuring
    if (!Array.isArray(instructions) || instructions.length !== 2) {
      throw new Error(
        `Expected array with 2 instructions fields, got: ${Array.isArray(instructions) ? instructions.length : typeof instructions}`
      )
    }

    const [aboutYou, howToRespond] = instructions

    // Validate both elements are strings
    if (typeof aboutYou !== 'string' || typeof howToRespond !== 'string') {
      throw new Error(
        `Expected both instructions to be strings, got: aboutYou=${typeof aboutYou}, howToRespond=${typeof howToRespond}`
      )
    }

    // Copy to clipboard
    await copyToClipboard(howToRespond) // Copy "how to respond" first
    await openSettings()

    // Return instructions for overlay guidance
    const result: InjectionResult = {
      aboutYou,
      howToRespond,
      step: 'how_to_respond'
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
  if (!CHATGPT_CONFIG.settingsUrl) {
    console.error('[PCP Injector] ChatGPT settings URL not configured')
    return
  }
  window.location.href = CHATGPT_CONFIG.settingsUrl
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
