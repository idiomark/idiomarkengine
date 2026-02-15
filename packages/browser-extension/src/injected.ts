/**
 * Injected Script - Runs in page context
 * This script has full access to the page's JavaScript and can intercept API calls
 */

console.log('[PCP] Injected script loaded')

// Store the original fetch before any page scripts can override it
const originalFetch = window.fetch
let currentSystemPrompt = ''
let messageInterceptors: Array<(content: string) => string> = []

/**
 * Get current conversation messages from the page
 * This will be platform-specific and needs to be updated as UI changes
 */
export function getCurrentConversation() {
  // ChatGPT detection
  const chatgptMessages = document.querySelectorAll('[data-message-author-role]')
  if (chatgptMessages.length > 0) {
    return Array.from(chatgptMessages).map((msg: any) => ({
      role: msg.dataset.messageAuthorRole,
      content: msg.textContent || ''
    }))
  }

  // Claude detection
  const claudeMessages = document.querySelectorAll('[data-is-streaming]')
  if (claudeMessages.length > 0) {
    return Array.from(document.querySelectorAll('.font-claude-message'))
      .map((el: any) => ({
        role: el.dataset.messageRole || 'user',
        content: el.textContent || ''
      }))
  }

  return []
}

/**
 * Inject system prompt by intercepting the API request
 * This modifies the fetch to add personality context to the API call
 */
export function injectSystemPrompt(prompt: string) {
  console.log('[PCP] Injecting system prompt:', prompt.substring(0, 100) + '...')
  currentSystemPrompt = prompt

  // Override fetch to inject personality into API calls
  window.fetch = async (...args) => {
    const [url, options] = args

    // Only modify API requests to the AI platforms
    if (typeof url === 'string' && (url.includes('/backend-api/') || url.includes('/api/'))) {
      const modifiedOptions = options || {}

      try {
        const body = modifiedOptions.body ? JSON.parse(modifiedOptions.body) : {}

        // Inject system prompt for ChatGPT
        if (body.messages && Array.isArray(body.messages)) {
          const hasSystem = body.messages.some((m: any) => m.role === 'system')

          if (!hasSystem && currentSystemPrompt) {
            // Add system message at the beginning
            body.messages.unshift({
              role: 'system',
              content: currentSystemPrompt
            })
          }

          // Apply message interceptors
          messageInterceptors.forEach(interceptor => {
            const lastMessage = body.messages[body.messages.length - 1]
            if (lastMessage && lastMessage.role === 'user') {
              lastMessage.content = interceptor(lastMessage.content)
            }
          })

          modifiedOptions.body = JSON.stringify(body)
        }

        args[1] = modifiedOptions
      } catch (e) {
        console.error('[PCP] Error modifying request:', e)
      }
    }

    return originalFetch(...args)
  }
}

/**
 * Add a message interceptor to modify user messages before sending
 */
export function interceptSend(callback: (content: string) => string) {
  messageInterceptors.push(callback)
}

/**
 * Remove all interceptors
 */
export function clearInterceptors() {
  messageInterceptors = []
}

// Make API available to content script via window events
window.addEventListener('message', (event) => {
  if (event.source !== window) return

  const { type, data } = event.data

  switch (type) {
    case 'PCP_GET_CONVERSATION':
      event.source?.postMessage({
        type: 'PCP_CONVERSATION_RESPONSE',
        data: getCurrentConversation()
      }, event.origin as any)
      break

    case 'PCP_INJECT_PROMPT':
      injectSystemPrompt(data.prompt)
      event.source?.postMessage({
        type: 'PCP_INJECTION_SUCCESS'
      }, event.origin as any)
      break

    case 'PCP_ADD_INTERCEPTOR':
      interceptSend(data.callback)
      event.source?.postMessage({
        type: 'PCP_INTERCEPTOR_ADDED'
      }, event.origin as any)
      break

    case 'PCP_CLEAR_INTERCEPTORS':
      clearInterceptors()
      event.source?.postMessage({
        type: 'PCP_INTERCEPTORS_CLEARED'
      }, event.origin as any)
      break
  }
})

// Signal that injected script is ready
window.postMessage({ type: 'PCP_INJECTED_READY' }, '*')
