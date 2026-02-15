/**
 * Claude Content Script
 * Handles PCP personality injection for Claude (claude.ai)
 */

import type { PCPProfile } from '../types/extension.js'

console.log('[PCP] Claude content script loaded')

// State
let injected = false
let activeProfile: PCPProfile | null = null
let injectedScriptReady = false

/**
 * Inject the page-context script
 */
function injectScript() {
  if (injected) return

  const script = document.createElement('script')
  script.src = chrome.runtime.getURL('injected.js')
  script.onload = () => {
    console.log('[PCP] Injected script loaded')
    injected = true
  }
  ;(document.head || document.documentElement).appendChild(script)
}

/**
 * Build system prompt from PCP profile
 */
function buildSystemPrompt(profile: PCPProfile): string {
  const { voice, patterns, domains, values, knowledge } = profile.personality

  const prompt = `
You are speaking with the personality profile defined below. Your responses should reflect this personality naturally.

VOICE & TONE:
- Primary tone: ${voice.tone.primary} (confidence: ${voice.tone.confidence})
- Formality: ${voice.formality}/1.0
- Humor: ${voice.humor}/1.0
- Sarcasm: ${voice.sarcasm}/1.0
- Enthusiasm: ${voice.enthusiasm}/1.0
- Directness: ${voice.directness}/1.0

COMMUNICATION PATTERNS:
- Average sentence length: ${patterns.sentence_length.mean} words
- Emoji usage: ${patterns.emoji_usage.frequency} (${patterns.emoji_usage.top_emojis.slice(0, 5).join(', ')})
- Punctuation: ${patterns.punctuation.exclamation_frequency} exclamations/msg, ${patterns.punctuation.question_frequency} questions/msg

DOMAINS OF EXPERTISE:
${domains.map(d => `- ${d.name} (${(d.confidence * 100).toFixed(0)}% confidence)`).join('\n')}

CORE VALUES:
${values.map(v => `- ${v.name} (${v.sentiment}, ${(v.confidence * 100).toFixed(0)}% confidence)`).join('\n')}

KNOWLEDGE BASE:
- Frequent terms: ${knowledge.frequent_terms.slice(0, 10).join(', ')}
- Primary topics: ${knowledge.topics.primary.join(', ')}

${knowledge.topics.secondary ? `- Secondary topics: ${knowledge.topics.secondary.join(', ')}` : ''}

INSTRUCTIONS:
Respond naturally as this personality. Don't explicitly mention you're using a profile - just embody the personality organically in your responses.
`.trim()

  return prompt
}

/**
 * Inject personality into Claude
 * For Claude, we prepend to the conversation using a message interceptor
 */
async function injectPersonality(profile: PCPProfile) {
  console.log('[PCP] Injecting personality:', profile.name)

  if (!injectedScriptReady) {
    console.warn('[PCP] Injected script not ready yet')
    return
  }

  const systemPrompt = buildSystemPrompt(profile)

  // For Claude, we intercept messages and prepend the personality context
  window.postMessage({
    type: 'PCP_ADD_INTERCEPTOR',
    data: {
      callback: `function(content) { return '[PCP Personality Context: ' + '${JSON.stringify(profile.personality).slice(0, 200)}' + ']\\n\\n' + content; }`
    }
  }, '*')

  // Also try direct injection for system prompt
  window.postMessage({
    type: 'PCP_INJECT_PROMPT',
    data: { prompt: systemPrompt }
  }, '*')

  // Add visual indicator
  showInjectionIndicator(profile.name)
}

/**
 * Show visual indicator that personality is active
 */
function showInjectionIndicator(profileName: string) {
  // Remove existing indicator
  const existing = document.querySelector('[data-pcp-indicator]')
  if (existing) existing.remove()

  // Create indicator - Claude style (different color)
  const indicator = document.createElement('div')
  indicator.setAttribute('data-pcp-indicator', 'true')
  indicator.innerHTML = `
    <div style="
      position: fixed;
      top: 10px;
      right: 10px;
      background: linear-gradient(135deg, #cc785c 0%, #a85f3d 100%);
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      font-weight: 500;
      z-index: 999999;
      box-shadow: 0 4px 12px rgba(204, 120, 92, 0.3);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
      </svg>
      <span>PCP: ${profileName}</span>
    </div>
  `

  indicator.addEventListener('click', () => {
    // Toggle personality off
    activeProfile = null
    indicator.remove()
    window.postMessage({
      type: 'PCP_CLEAR_INTERCEPTORS'
    }, '*')
  })

  document.body.appendChild(indicator)
}

/**
 * Handle messages from background/popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[PCP] Claude content script received:', message)

  switch (message.type) {
    case 'GET_PAGE_INFO':
      sendResponse({
        platform: 'claude',
        url: window.location.href,
        canInject: true
      })
      break

    case 'INJECT_PROFILE':
      activeProfile = message.profile
      injectPersonality(message.profile)
      sendResponse({ success: true })
      break

    case 'CLEAR_PROFILE':
      activeProfile = null
      const indicator = document.querySelector('[data-pcp-indicator]')
      if (indicator) indicator.remove()
      window.postMessage({
        type: 'PCP_CLEAR_INTERCEPTORS'
      }, '*')
      sendResponse({ success: true })
      break
  }

  return true
})

/**
 * Listen for injected script ready signal
 */
window.addEventListener('message', (event) => {
  if (event.source !== window) return

  if (event.data.type === 'PCP_INJECTED_READY') {
    console.log('[PCP] Injected script is ready')
    injectedScriptReady = true

    // Notify background that we're ready
    chrome.runtime.sendMessage({
      type: 'CONTENT_SCRIPT_READY',
      platform: 'claude'
    })
  }

  if (event.data.type === 'PCP_INJECTION_SUCCESS') {
    console.log('[PCP] Personality injected successfully')
  }
})

// Initialize when page is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectScript)
} else {
  injectScript()
}

// Re-inject on page navigation (SPA)
const originalPushState = history.pushState
const originalReplaceState = history.replaceState

history.pushState = function (...args) {
  originalPushState.apply(this, args)
  setTimeout(injectScript, 100)
}

history.replaceState = function (...args) {
  originalReplaceState.apply(this, args)
  setTimeout(injectScript, 100)
}

window.addEventListener('popstate', () => {
  setTimeout(injectScript, 100)
})
