/**
 * Browser Extension Types
 */

export interface PCPProfile {
  id: string
  name: string
  pcp: string
  cloudId?: string
  updatedAt?: string
  personality: {
    voice: {
      tone: { primary: string; confidence: number }
      formality: number
      humor: number
      sarcasm: number
      enthusiasm: number
      directness: number
    }
    patterns: {
      sentence_length: { mean: number; stddev: number }
      emoji_usage: { frequency: string; top_emojis: string[] }
      punctuation: {
        exclamation_frequency: number
        question_frequency: number
      }
    }
    domains: Array<{ name: string; confidence: number }>
    values: Array<{ name: string; sentiment: string; confidence: number }>
    knowledge: {
      frequent_terms: string[]
      topics: { primary: string[]; secondary?: string[] }
    }
  }
}

export interface ExtensionState {
  enabled: boolean
  activeProfile: PCPProfile | null
  profiles: PCPProfile[]
  injectMethod: 'system' | 'context' | 'custom'
}

export interface InjectionTarget {
  platform: 'chatgpt' | 'claude'
  selector: string
  injectFn: (element: HTMLElement, systemPrompt: string) => void
}

export interface Message {
  type:
    | 'GET_STATE'
    | 'SET_STATE'
    | 'GET_PROFILES'
    | 'SAVE_PROFILE'
    | 'DELETE_PROFILE'
    | 'INJECT_PROFILE'
    | 'CLEAR_PROFILE'
    | 'CHECK_INJECTION'
    | 'CONTENT_SCRIPT_READY'
    | 'SYNC_NOW'
    | 'GET_CLOUD_STATUS'
    | 'START_OAUTH'
    | 'LOGOUT'
    | 'ADAPTER_SIGNUP'
    | 'ADAPTER_CALLBACK'
    | 'GET_IDENTITY'
    | 'HAS_IDENTITY'
    | 'CLEAR_IDENTITY'
    | 'REAUTH_IDENTITY'
    | 'WEB_APP_MESSAGE'
    | 'PCP_IDENTITY_TRANSFER'
    | 'PCP_CHECK_EXTENSION'
    | 'PCP_GET_STATUS'
    | 'PCP_REQUEST_SYNC'
  data?: any
}

export interface CloudStatus {
  authenticated: boolean
  userId?: string
  lastSync?: Date
  syncInProgress: boolean
}

export interface SyncResult {
  uploaded: number
  downloaded: number
  conflicts: number
}

export interface InjectedScriptAPI {
  injectSystemPrompt: (prompt: string) => void
  interceptSend: (callback: (content: string) => void) => void
  getCurrentConversation: () => Array<{ role: string; content: string }>
}
