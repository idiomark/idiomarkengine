// src/content-scripts/chatgpt.ts
// Content script for ChatGPT personality injection

console.log('[PCP Injector] ChatGPT content script loaded')

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PCP_INJECT') {
    handleInject(message.profile)
      .then(result => sendResponse({ success: true, result }))
      .catch(error => sendResponse({ success: false, error: error.message }))
    return true // Keep message channel open for async response
  }

  if (message.type === 'PCP_OPEN_SETTINGS') {
    openSettings()
    sendResponse({ success: true })
  }
})

async function handleInject(profile: any): Promise<string> {
  const { pcpToCustomInstructions } = await import('../converters/custom-instructions.js')

  // Generate ChatGPT-specific format (split into two fields)
  const instructions = pcpToCustomInstructions(profile, 'chatgpt', true) as string[]

  const [aboutYou, howToRespond] = instructions

  // Copy to clipboard
  await copyToClipboard(howToRespond) // Copy "how to respond" first
  await openSettings()

  // Return instructions for overlay guidance
  return JSON.stringify({
    aboutYou,
    howToRespond,
    step: 'how_to_respond'
  })
}

function openSettings(): void {
  window.location.href = 'https://chatgpt.com/#settings/personalization'
}

async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}
