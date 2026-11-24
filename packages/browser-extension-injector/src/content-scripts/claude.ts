// src/content-scripts/claude.ts
// Content script for Claude personality injection

import type { IdiomarkProfile } from '../types/profile'

// Message types for runtime communication
export type InjectorMessage = { type: 'IDIOMARK_INJECT'; profile: IdiomarkProfile }

// Injection result interface
interface InjectionResult {
  instructions: string
  step: 'custom_instructions'
}

console.log('[Idiomark Injector] Claude content script loaded')

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'IDIOMARK_INJECT') {
    // Validate message.profile exists before passing to handleInject
    if (!message.profile) {
      sendResponse({
        success: false,
        error: 'Missing profile in IDIOMARK_INJECT message'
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
})

async function handleInject(profile: IdiomarkProfile): Promise<string> {
  try {
    const { idiomarkToCustomInstructions } = await import('../converters/custom-instructions')

    // Generate Claude-specific format (single field, not split)
    const instructions = idiomarkToCustomInstructions(profile, 'claude', false)

    // Validate result is a string
    if (typeof instructions !== 'string') {
      throw new Error(
        `Expected string for Claude instructions, got: ${typeof instructions}`
      )
    }

    // Copy to clipboard
    await copyToClipboard(instructions)

    // Return instructions for overlay guidance.
    // Do NOT navigate to settings here: navigating before sendResponse
    // tears down the message channel and the popup reports failure.
    // The popup opens the settings page in a new tab after success.
    const result: InjectionResult = {
      instructions,
      step: 'custom_instructions'
    }
    return JSON.stringify(result)
  } catch (error) {
    // Re-throw with additional context
    throw new Error(
      `Failed to inject profile: ${error instanceof Error ? error.message : String(error)}`
    )
  }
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
