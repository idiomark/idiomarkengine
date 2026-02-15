/**
 * Profile Editor Components
 * Export all UI components for the PCP browser extension
 */

export { TraitSlider, type TraitSliderConfig, TRAIT_PRESETS, TRAIT_NAMES } from './TraitSlider.js'
export { EmojiPicker, type EmojiData } from './EmojiPicker.js'
export { LivePreview } from './LivePreview.js'
export { KnowledgeDomainEditor, type DomainItem } from './KnowledgeDomainEditor.js'
export { ValuesEditor, type ValueItem } from './ValuesEditor.js'
export { ProfileEditor, type PCPProfile } from './ProfileEditor.js'

/**
 * Re-export all components for easy importing
 */
export const components = {
  TraitSlider,
  EmojiPicker,
  LivePreview,
  KnowledgeDomainEditor,
  ValuesEditor,
  ProfileEditor
}

/**
 * Component metadata for registration
 */
export const COMPONENT_METADATA = {
  TraitSlider: {
    tagName: 'pcp-trait-slider',
    version: '1.0.0',
    description: 'Range slider for personality traits with live value display'
  },
  EmojiPicker: {
    tagName: 'pcp-emoji-picker',
    version: '1.0.0',
    description: 'Grid-based emoji selection with search functionality'
  },
  LivePreview: {
    tagName: 'pcp-live-preview',
    version: '1.0.0',
    description: 'Real-time preview of generated system prompt'
  },
  KnowledgeDomainEditor: {
    tagName: 'pcp-domain-editor',
    version: '1.0.0',
    description: 'Multi-select editor for expertise domains'
  },
  ValuesEditor: {
    tagName: 'pcp-values-editor',
    version: '1.0.0',
    description: 'Multi-value selector with sentiment weighting'
  },
  ProfileEditor: {
    tagName: 'pcp-profile-editor',
    version: '1.0.0',
    description: 'Main editor integrating all profile components'
  }
} as const
