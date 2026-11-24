// src/content-scripts/chatgpt.ts
// Content script for ChatGPT personality injection

import type { IdiomarkProfile } from '../types/profile'

// Message types for runtime communication
export type InjectorMessage = { type: 'IDIOMARK_INJECT'; profile: IdiomarkProfile }

// Injection result interface
interface InjectionResult {
  aboutYou: string
  howToRespond: string
  step: 'how_to_respond'
}

console.log('[Idiomark Injector] ChatGPT content script loaded')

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

    // Generate ChatGPT-specific format (split into two fields)
    const instructions = idiomarkToCustomInstructions(profile, 'chatgpt', true)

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

    // Copy to clipboard.
    // ChatGPT has two separate fields, so deliver both separated by a
    // clear split marker: part 1 -> "What would you like ChatGPT to know
    // about you?", part 2 -> "How would you like ChatGPT to respond?".
    await copyToClipboard(`${aboutYou}\n\n----------\n\n${howToRespond}`)

    // Return instructions for overlay guidance.
    // Do NOT navigate to settings here: navigating before sendResponse
    // tears down the message channel and the popup reports failure.
    // The popup opens the settings page in a new tab after success.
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

async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
  } catch (error) {
    throw new Error(
      `Failed to copy to clipboard: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}
