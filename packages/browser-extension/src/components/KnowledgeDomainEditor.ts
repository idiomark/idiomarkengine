/**
 * Knowledge Domain Editor Component
 * Multi-select editor for expertise domains with auto-complete
 */

import { LitElement, html, css } from 'lit'
import { property, customElement, state } from 'lit/decorators.js'

/**
 * Predefined knowledge domains
 */
const KNOWLEDGE_DOMAINS = [
  // Technology
  { id: 'software-dev', name: 'Software Development', category: 'technology' },
  { id: 'web-dev', name: 'Web Development', category: 'technology' },
  { id: 'mobile-dev', name: 'Mobile Development', category: 'technology' },
  { id: 'devops', name: 'DevOps/SRE', category: 'technology' },
  { id: 'data-science', name: 'Data Science', category: 'technology' },
  { id: 'ml-ai', name: 'Machine Learning/AI', category: 'technology' },
  { id: 'cybersecurity', name: 'Cybersecurity', category: 'technology' },
  { id: 'cloud-computing', name: 'Cloud Computing', category: 'technology' },
  { id: 'blockchain', name: 'Blockchain/Web3', category: 'technology' },
  { id: 'game-dev', name: 'Game Development', category: 'technology' },
  { id: 'iot', name: 'IoT/Embedded', category: 'technology' },
  { id: 'hardware', name: 'Hardware/Electronics', category: 'technology' },

  // Business
  { id: 'entrepreneurship', name: 'Entrepreneurship', category: 'business' },
  { id: 'marketing', name: 'Marketing', category: 'business' },
  { id: 'sales', name: 'Sales', category: 'business' },
  { id: 'finance', name: 'Finance/Investing', category: 'business' },
  { id: 'accounting', name: 'Accounting', category: 'business' },
  { id: 'management', name: 'Management/Leadership', category: 'business' },
  { id: 'strategy', name: 'Business Strategy', category: 'business' },
  { id: 'ecommerce', name: 'E-commerce', category: 'business' },
  { id: 'startup', name: 'Startups', category: 'business' },

  // Creative
  { id: 'writing', name: 'Writing/Copywriting', category: 'creative' },
  { id: 'design', name: 'Design/UI/UX', category: 'creative' },
  { id: 'photography', name: 'Photography', category: 'creative' },
  { id: 'videography', name: 'Videography/Editing', category: 'creative' },
  { id: 'music', name: 'Music Production', category: 'creative' },
  { id: 'art', name: 'Digital Art', category: 'creative' },
  { id: 'animation', name: 'Animation', category: 'creative' },
  { id: 'voiceover', name: 'Voice Acting', category: 'creative' },

  // Science
  { id: 'physics', name: 'Physics', category: 'science' },
  { id: 'chemistry', name: 'Chemistry', category: 'science' },
  { id: 'biology', name: 'Biology', category: 'science' },
  { id: 'medicine', name: 'Medicine/Healthcare', category: 'science' },
  { id: 'psychology', name: 'Psychology', category: 'science' },
  { id: 'neuroscience', name: 'Neuroscience', category: 'science' },
  { id: 'mathematics', name: 'Mathematics', category: 'science' },
  { id: 'statistics', name: 'Statistics', category: 'science' },

  // Humanities
  { id: 'philosophy', name: 'Philosophy', category: 'humanities' },
  { id: 'history', name: 'History', category: 'humanities' },
  { id: 'literature', name: 'Literature', category: 'humanities' },
  { id: 'languages', name: 'Languages', category: 'humanities' },
  { id: 'linguistics', name: 'Linguistics', category: 'humanities' },
  { id: 'political-science', name: 'Political Science', category: 'humanities' },
  { id: 'sociology', name: 'Sociology', category: 'humanities' },
  { id: 'anthropology', name: 'Anthropology', category: 'humanities' },

  // Lifestyle
  { id: 'fitness', name: 'Fitness/Exercise', category: 'lifestyle' },
  { id: 'nutrition', name: 'Nutrition/Diet', category: 'lifestyle' },
  { id: 'mindfulness', name: 'Mindfulness/Meditation', category: 'lifestyle' },
  { id: 'travel', name: 'Travel', category: 'lifestyle' },
  { id: 'food', name: 'Cooking/Food', category: 'lifestyle' },
  { id: 'fashion', name: 'Fashion/Style', category: 'lifestyle' },
  { id: 'gaming', name: 'Gaming', category: 'lifestyle' },
  { id: 'sports', name: 'Sports', category: 'lifestyle' },

  // Entertainment
  { id: 'movies', name: 'Movies/Film', category: 'entertainment' },
  { id: 'tv', name: 'TV Shows', category: 'entertainment' },
  { id: 'anime', name: 'Anime/Manga', category: 'entertainment' },
  { id: 'comics', name: 'Comics', category: 'entertainment' },
  { id: 'podcasts', name: 'Podcasts', category: 'entertainment' },
  { id: 'books', name: 'Books/Reading', category: 'entertainment' },

  // Professional Skills
  { id: 'public-speaking', name: 'Public Speaking', category: 'professional' },
  { id: 'negotiation', name: 'Negotiation', category: 'professional' },
  { id: 'networking', name: 'Networking', category: 'professional' },
  { id: 'productivity', name: 'Productivity', category: 'professional' },
  { id: 'time-management', name: 'Time Management', category: 'professional' },
  { id: 'project-mgmt', name: 'Project Management', category: 'professional' },
]

export interface DomainItem {
  id: string
  name: string
  category: string
}

/**
 * Knowledge Domain Editor Component
 */
@customElement('pcp-domain-editor')
export class KnowledgeDomainEditor extends LitElement {
  @property({ attribute: false })
  selectedDomains: string[] = []

  @state()
  searchQuery: string = ''

  @state()
  expandedCategories: Set<string> = new Set(['technology', 'business'])

  @state()
  customDomain: string = ''

  @state()
  showCustomInput: boolean = false

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .domain-editor {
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

    .domain-count {
      font-size: 12px;
      color: #64748b;
      background: #f1f5f9;
      padding: 2px 8px;
      border-radius: 12px;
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

    .selected-domains {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 12px;
      padding: 10px;
      background: #f8fafc;
      border-radius: 6px;
      min-height: 40px;
    }

    .domain-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #10a37f;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .remove-domain {
      background: none;
      border: none;
      color: white;
      cursor: pointer;
      font-size: 14px;
      line-height: 1;
      padding: 0;
      width: 16px;
      height: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 2px;
    }

    .remove-domain:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    .categories {
      max-height: 300px;
      overflow-y: auto;
    }

    .category {
      margin-bottom: 12px;
    }

    .category:last-child {
      margin-bottom: 0;
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px;
      background: #f8fafc;
      border-radius: 4px;
      cursor: pointer;
      user-select: none;
      font-size: 13px;
      font-weight: 500;
      color: #475569;
    }

    .category-header:hover {
      background: #f1f5f9;
    }

    .category-icon {
      transition: transform 0.15s;
    }

    .category-icon.expanded {
      transform: rotate(90deg);
    }

    .category-name {
      flex: 1;
    }

    .category-count {
      font-size: 11px;
      color: #94a3b8;
    }

    .domain-list {
      display: none;
      padding: 8px 8px 8px 20px;
      flex-wrap: wrap;
      gap: 4px;
    }

    .domain-list.expanded {
      display: flex;
    }

    .domain-option {
      padding: 4px 10px;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      background: white;
      font-size: 12px;
      color: #475569;
      cursor: pointer;
      transition: all 0.15s;
      white-space: nowrap;
    }

    .domain-option:hover {
      border-color: #10a37f;
      color: #10a37f;
    }

    .domain-option.selected {
      background: #10a37f;
      border-color: #10a37f;
      color: white;
    }

    .custom-domain-section {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
    }

    .custom-btn {
      background: none;
      border: 1px dashed #cbd5e1;
      border-radius: 4px;
      padding: 8px 12px;
      font-size: 12px;
      color: #64748b;
      cursor: pointer;
      width: 100%;
      text-align: center;
    }

    .custom-btn:hover {
      border-color: #10a37f;
      color: #10a37f;
    }

    .custom-input-group {
      display: flex;
      gap: 6px;
    }

    .custom-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      font-size: 13px;
    }

    .custom-add-btn {
      background: #10a37f;
      border: none;
      border-radius: 4px;
      padding: 0 16px;
      color: white;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .custom-add-btn:disabled {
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

  private _toggleCategory(category: string) {
    const newExpanded = new Set(this.expandedCategories)
    if (newExpanded.has(category)) {
      newExpanded.delete(category)
    } else {
      newExpanded.add(category)
    }
    this.expandedCategories = newExpanded
  }

  private _toggleDomain(domainId: string) {
    const newSelected = [...this.selectedDomains]
    const index = newSelected.indexOf(domainId)

    if (index > -1) {
      newSelected.splice(index, 1)
    } else {
      newSelected.push(domainId)
    }

    this.selectedDomains = newSelected
    this._dispatchChange()
  }

  private _removeDomain(domainId: string) {
    this.selectedDomains = this.selectedDomains.filter(d => d !== domainId)
    this._dispatchChange()
  }

  private _toggleCustomInput() {
    this.showCustomInput = !this.showCustomInput
    this.customDomain = ''
  }

  private _addCustomDomain() {
    const trimmed = this.customDomain.trim()
    if (trimmed && !this.selectedDomains.includes(trimmed)) {
      this.selectedDomains = [...this.selectedDomains, trimmed]
      this.customDomain = ''
      this.showCustomInput = false
      this._dispatchChange()
    }
  }

  private _dispatchChange() {
    this.dispatchEvent(new CustomEvent('domains-change', {
      detail: { domains: this.selectedDomains },
      bubbles: true,
      composed: true
    }))
  }

  private _getFilteredDomains(): Map<string, DomainItem[]> {
    const query = this.searchQuery.toLowerCase()
    const grouped = new Map<string, DomainItem[]>()

    for (const domain of KNOWLEDGE_DOMAINS) {
      if (query && !domain.name.toLowerCase().includes(query)) {
        continue
      }

      if (!grouped.has(domain.category)) {
        grouped.set(domain.category, [])
      }
      grouped.get(domain.category)!.push(domain)
    }

    return grouped
  }

  render() {
    const filteredDomains = this._getFilteredDomains()
    const selectedItems = this.selectedDomains.map(id =>
      KNOWLEDGE_DOMAINS.find(d => d.id === id) || { id, name: id, category: 'custom' }
    )

    return html`
      <div class="domain-editor">
        <div class="editor-header">
          <h3 class="editor-title">Knowledge Domains</h3>
          <span class="domain-count">${this.selectedDomains.length} selected</span>
        </div>

        <div class="search-bar">
          <input
            type="text"
            class="search-input"
            placeholder="Search domains..."
            value="${this.searchQuery}"
            @input="${(e: Event) => this.searchQuery = (e.target as HTMLInputElement).value}"
          />
        </div>

        ${this.selectedDomains.length > 0 ? html`
          <div class="selected-domains">
            ${selectedItems.map(item => html`
              <div class="domain-tag">
                ${item.name}
                <button
                  class="remove-domain"
                  @click="${() => this._removeDomain(item.id)}"
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            `)}
          </div>
        ` : ''}

        ${filteredDomains.size > 0 ? html`
          <div class="categories">
            ${Array.from(filteredDomains.entries()).map(([category, domains]) => html`
              <div class="category">
                <div
                  class="category-header"
                  @click="${() => this._toggleCategory(category)}"
                >
                  <span class="category-icon ${this.expandedCategories.has(category) ? 'expanded' : ''}">▸</span>
                  <span class="category-name">${category.charAt(0).toUpperCase() + category.slice(1)}</span>
                  <span class="category-count">${domains.filter(d => this.selectedDomains.includes(d.id)).length}/${domains.length}</span>
                </div>
                <div class="domain-list ${this.expandedCategories.has(category) ? 'expanded' : ''}">
                  ${domains.map(domain => html`
                    <button
                      class="domain-option ${this.selectedDomains.includes(domain.id) ? 'selected' : ''}"
                      @click="${() => this._toggleDomain(domain.id)}"
                    >
                      ${domain.name}
                    </button>
                  `)}
                </div>
              </div>
            `)}
          </div>
        ` : html`
          <div class="empty-state">No domains found matching "${this.searchQuery}"</div>
        `}

        <div class="custom-domain-section">
          ${!this.showCustomInput ? html`
            <button class="custom-btn" @click="${this._toggleCustomInput}">
              + Add Custom Domain
            </button>
          ` : html`
            <div class="custom-input-group">
              <input
                type="text"
                class="custom-input"
                placeholder="Enter custom domain..."
                value="${this.customDomain}"
                @input="${(e: Event) => this.customDomain = (e.target as HTMLInputElement).value}"
                @keypress="${(e: KeyboardEvent) => e.key === 'Enter' && this._addCustomDomain()}"
              />
              <button
                class="custom-add-btn"
                @click="${this._addCustomDomain}"
                ?disabled="${!this.customDomain.trim()}"
              >
                Add
              </button>
            </div>
          `}
        </div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pcp-domain-editor': KnowledgeDomainEditor
  }
}
