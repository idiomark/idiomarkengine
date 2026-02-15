/**
 * Values & Sentiment Editor Component
 * Multi-value selector with sentiment weighting
 */

import { LitElement, html, css } from 'lit'
import { property, customElement, state } from 'lit/decorators.js'

/**
 * Predefined value sets with sentiment categories
 */
const VALUE_PRESETS: Record<string, {
  name: string
  category: string
  description: string
}> = {
  // Core Values
  'authenticity': {
    name: 'Authenticity',
    category: 'personal',
    description: 'Being genuine and true to oneself'
  },
  'growth': {
    name: 'Growth Mindset',
    category: 'personal',
    description: 'Continuous learning and improvement'
  },
  'resilience': {
    name: 'Resilience',
    category: 'personal',
    description: 'Bouncing back from adversity'
  },
  'curiosity': {
    name: 'Curiosity',
    category: 'personal',
    description: 'Desire to learn and explore'
  },
  'creativity': {
    name: 'Creativity',
    category: 'personal',
    description: 'Thinking outside the box'
  },
  'discipline': {
    name: 'Discipline',
    category: 'personal',
    description: 'Consistency and self-control'
  },
  'optimism': {
    name: 'Optimism',
    category: 'personal',
    description: 'Positive outlook on life'
  },
  'gratitude': {
    name: 'Gratitude',
    category: 'personal',
    description: 'Appreciating what you have'
  },

  // Social Values
  'empathy': {
    name: 'Empathy',
    category: 'social',
    description: 'Understanding others feelings'
  },
  'kindness': {
    name: 'Kindness',
    category: 'social',
    description: 'Being friendly and considerate'
  },
  'fairness': {
    name: 'Fairness',
    category: 'social',
    description: 'Treating others equally'
  },
  'collaboration': {
    name: 'Collaboration',
    category: 'social',
    description: 'Working well with others'
  },
  'respect': {
    name: 'Respect',
    category: 'social',
    description: 'Honoring others boundaries and views'
  },
  'inclusivity': {
    name: 'Inclusivity',
    category: 'social',
    description: 'Embracing diversity'
  },
  'forgiveness': {
    name: 'Forgiveness',
    category: 'social',
    description: 'Letting go of grudges'
  },

  // Professional Values
  'excellence': {
    name: 'Excellence',
    category: 'professional',
    description: 'Striving for quality'
  },
  'innovation': {
    name: 'Innovation',
    category: 'professional',
    description: 'Creating new solutions'
  },
  'integrity': {
    name: 'Integrity',
    category: 'professional',
    description: 'Honesty and ethics'
  },
  'accountability': {
    name: 'Accountability',
    category: 'professional',
    description: 'Taking responsibility'
  },
  'efficiency': {
    name: 'Efficiency',
    category: 'professional',
    description: 'Optimizing resources'
  },
  'leadership': {
    name: 'Leadership',
    category: 'professional',
    description: 'Guiding and inspiring others'
  },
  'pragmatism': {
    name: 'Pragmatism',
    category: 'professional',
    description: 'Practical, results-oriented'
  },

  // Intellectual Values
  'rationality': {
    name: 'Rationality',
    category: 'intellectual',
    description: 'Logic and reason-based thinking'
  },
  'skepticism': {
    name: 'Healthy Skepticism',
    category: 'intellectual',
    description: 'Questioning assumptions'
  },
  'open-mindedness': {
    name: 'Open-Mindedness',
    category: 'intellectual',
    description: 'Considering different viewpoints'
  },
  'precision': {
    name: 'Precision',
    category: 'intellectual',
    description: 'Attention to detail'
  },
  'critical-thinking': {
    name: 'Critical Thinking',
    category: 'intellectual',
    description: 'Analyzing deeply'
  },

  // Ethical Values
  'sustainability': {
    name: 'Sustainability',
    category: 'ethical',
    description: 'Environmental consciousness'
  },
  'justice': {
    name: 'Justice',
    category: 'ethical',
    description: 'Standing up for what right'
  },
  'transparency': {
    name: 'Transparency',
    category: 'ethical',
    description: 'Openness and honesty'
  },
  'compassion': {
    name: 'Compassion',
    category: 'ethical',
    description: 'Caring for others wellbeing'
  },
  'courage': {
    name: 'Courage',
    category: 'ethical',
    description: 'Standing by convictions'
  },

  // Lifestyle Values
  'balance': {
    name: 'Work-Life Balance',
    category: 'lifestyle',
    description: 'Harmonizing life areas'
  },
  'minimalism': {
    name: 'Minimalism',
    category: 'lifestyle',
    description: 'Living with less'
  },
  'health': {
    name: 'Health & Wellness',
    category: 'lifestyle',
    description: 'Prioritizing physical health'
  },
  'adventure': {
    name: 'Adventure',
    category: 'lifestyle',
    description: 'Seeking new experiences'
  },
  'mindfulness': {
    name: 'Mindfulness',
    category: 'lifestyle',
    description: 'Present-moment awareness'
  },
}

export interface ValueItem {
  id: string
  name: string
  category: string
  description: string
  sentiment: number // -1 to 1
}

/**
 * Values & Sentiment Editor Component
 */
@customElement('pcp-values-editor')
export class ValuesEditor extends LitElement {
  @property({ attribute: false })
  values: ValueItem[] = []

  @state()
  searchQuery: string = ''

  @state()
  selectedCategory: string = 'all'

  @state()
  editingValue: string | null = null

  @state()
  customValue: string = ''

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .values-editor {
      background: white;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      padding: 16px;
    }

    .editor-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .editor-title {
      font-size: 14px;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
    }

    .value-count {
      font-size: 12px;
      color: #64748b;
      background: #f1f5f9;
      padding: 2px 8px;
      border-radius: 12px;
    }

    .filters {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .category-filter {
      background: none;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 4px 10px;
      font-size: 11px;
      color: #64748b;
      cursor: pointer;
      transition: all 0.15s;
    }

    .category-filter:hover {
      border-color: #cbd5e1;
      color: #475569;
    }

    .category-filter.active {
      background: #10a37f;
      border-color: #10a37f;
      color: white;
    }

    .search-bar {
      margin-bottom: 12px;
    }

    .search-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 13px;
      outline: none;
    }

    .search-input:focus {
      border-color: #10a37f;
      box-shadow: 0 0 0 3px rgba(16, 163, 127, 0.1);
    }

    .selected-values {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 16px;
      padding: 12px;
      background: #f8fafc;
      border-radius: 6px;
      min-height: 60px;
    }

    .value-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      background: white;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
    }

    .value-info {
      flex: 1;
    }

    .value-name {
      font-size: 13px;
      font-weight: 500;
      color: #1e293b;
    }

    .value-description {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }

    .sentiment-control {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .sentiment-btn {
      width: 28px;
      height: 28px;
      border: 1px solid #e2e8f0;
      border-radius: 50%;
      background: white;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
    }

    .sentiment-btn:hover {
      border-color: #10a37f;
      transform: scale(1.1);
    }

    .sentiment-btn.negative.active {
      background: #ef4444;
      border-color: #ef4444;
      color: white;
    }

    .sentiment-btn.neutral.active {
      background: #64748b;
      border-color: #64748b;
      color: white;
    }

    .sentiment-btn.positive.active {
      background: #10a37f;
      border-color: #10a37f;
      color: white;
    }

    .remove-btn {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      padding: 4px;
      font-size: 16px;
    }

    .remove-btn:hover {
      color: #ef4444;
    }

    .value-options {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 8px;
      max-height: 300px;
      overflow-y: auto;
      padding: 4px;
    }

    .value-option {
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      background: white;
      cursor: pointer;
      transition: all 0.15s;
      text-align: left;
    }

    .value-option:hover {
      border-color: #10a37f;
      background: #f0fdfa;
    }

    .value-option.selected {
      background: #10a37f;
      border-color: #10a37f;
      color: white;
    }

    .value-option-name {
      font-size: 13px;
      font-weight: 500;
    }

    .value-option-description {
      font-size: 11px;
      opacity: 0.8;
      margin-top: 4px;
    }

    .custom-section {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
    }

    .custom-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 13px;
      margin-bottom: 8px;
    }

    .add-btn {
      background: #10a37f;
      border: none;
      border-radius: 6px;
      padding: 8px 16px;
      color: white;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .add-btn:disabled {
      background: #94a3b8;
      cursor: not-allowed;
    }

    .empty-state {
      text-align: center;
      padding: 20px;
      color: #94a3b8;
      font-size: 13px;
    }
  `

  private _getFilteredValues() {
    return Object.entries(VALUE_PRESETS).filter(([id, value]) => {
      const matchesCategory = this.selectedCategory === 'all' || value.category === this.selectedCategory
      const matchesSearch = !this.searchQuery ||
        value.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        value.description.toLowerCase().includes(this.searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }

  private _addValue(id: string) {
    const preset = VALUE_PRESETS[id]
    if (!preset || this.values.some(v => v.id === id)) return

    this.values = [...this.values, {
      id,
      name: preset.name,
      category: preset.category,
      description: preset.description,
      sentiment: 0
    }]
    this._dispatchChange()
  }

  private _removeValue(id: string) {
    this.values = this.values.filter(v => v.id !== id)
    this._dispatchChange()
  }

  private _setSentiment(id: string, sentiment: number) {
    this.values = this.values.map(v =>
      v.id === id ? { ...v, sentiment } : v
    )
    this._dispatchChange()
  }

  private _addCustomValue() {
    const trimmed = this.customValue.trim()
    if (!trimmed) return

    const id = `custom-${Date.now()}`
    this.values = [...this.values, {
      id,
      name: trimmed,
      category: 'custom',
      description: 'Custom value',
      sentiment: 0
    }]
    this.customValue = ''
    this._dispatchChange()
  }

  private _dispatchChange() {
    this.dispatchEvent(new CustomEvent('values-change', {
      detail: { values: this.values },
      bubbles: true,
      composed: true
    }))
  }

  render() {
    const filteredValues = this._getFilteredValues()
    const selectedIds = new Set(this.values.map(v => v.id))
    const categories = ['all', 'personal', 'social', 'professional', 'intellectual', 'ethical', 'lifestyle']

    return html`
      <div class="values-editor">
        <div class="editor-header">
          <h3 class="editor-title">Values & Sentiments</h3>
          <span class="value-count">${this.values.length} selected</span>
        </div>

        <div class="filters">
          ${categories.map(cat => html`
            <button
              class="category-filter ${this.selectedCategory === cat ? 'active' : ''}"
              @click="${() => this.selectedCategory = cat}"
            >
              ${cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          `)}
        </div>

        <div class="search-bar">
          <input
            type="text"
            class="search-input"
            placeholder="Search values..."
            value="${this.searchQuery}"
            @input="${(e: Event) => this.searchQuery = (e.target as HTMLInputElement).value}"
          />
        </div>

        ${this.values.length > 0 ? html`
          <div class="selected-values">
            ${this.values.map(value => html`
              <div class="value-item">
                <div class="value-info">
                  <div class="value-name">${value.name}</div>
                  <div class="value-description">${value.description}</div>
                </div>
                <div class="sentiment-control">
                  <button
                    class="sentiment-btn negative ${value.sentiment < 0 ? 'active' : ''}"
                    @click="${() => this._setSentiment(value.id, -1)}"
                    title="Negative sentiment"
                  >
                    −
                  </button>
                  <button
                    class="sentiment-btn neutral ${value.sentiment === 0 ? 'active' : ''}"
                    @click="${() => this._setSentiment(value.id, 0)}"
                    title="Neutral sentiment"
                  >
                    ○
                  </button>
                  <button
                    class="sentiment-btn positive ${value.sentiment > 0 ? 'active' : ''}"
                    @click="${() => this._setSentiment(value.id, 1)}"
                    title="Positive sentiment"
                  >
                    +
                  </button>
                </div>
                <button
                  class="remove-btn"
                  @click="${() => this._removeValue(value.id)}"
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            `)}
          </div>
        ` : ''}

        <div class="value-options">
          ${filteredValues.length > 0 ? filteredValues.map(([id, value]) => html`
            <div
              class="value-option ${selectedIds.has(id) ? 'selected' : ''}"
              @click="${() => this._addValue(id)}"
            >
              <div class="value-option-name">${value.name}</div>
              <div class="value-option-description">${value.description}</div>
            </div>
          `) : html`
            <div class="empty-state">No values found matching "${this.searchQuery}"</div>
          `}
        </div>

        <div class="custom-section">
          <input
            type="text"
            class="custom-input"
            placeholder="Add custom value..."
            value="${this.customValue}"
            @input="${(e: Event) => this.customValue = (e.target as HTMLInputElement).value}"
            @keypress="${(e: KeyboardEvent) => e.key === 'Enter' && this._addCustomValue()}"
          />
          <button
            class="add-btn"
            @click="${this._addCustomValue}"
            ?disabled="${!this.customValue.trim()}"
          >
            Add Custom Value
          </button>
        </div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pcp-values-editor': ValuesEditor
  }
}
