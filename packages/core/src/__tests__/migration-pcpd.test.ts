/**
 * PCPD Migration Tests
 *
 * Test that PCPD maintains backward compatibility with PCP
 * Tests graceful degradation (unknown fields ignored)
 */

import { describe, it, expect } from 'vitest'
import { validatePCPD } from '../validator-dev'
import type { PCPDFile } from '../types-dev'

// Minimal valid PCPD data for testing
const createMinimalPCPD = (overrides: Partial<PCPDFile> = {}): PCPDFile => ({
  pcp: '1.1.0',
  profile_type: 'developer',
  metadata: {
    identity: {},
    created: '2026-02-13T00:00:00Z',
    updated: '2026-02-13T00:00:00Z',
    sources: ['test']
  },
  behavioral: {
    cognitive_style: {
      problem_solving: 'iterative_refinement',
      learning_style: 'experimentation',
      documentation_preference: 'code_first_comments_selective'
    },
    code_structure: {
      functional_preference: 0.5,
      max_function_length: 20,
      complexity_tolerance: 'moderate',
      file_organization: 'co-located'
    },
    naming: {
      philosophy: 'descriptive_over_brief',
      conventions: {
        variables: 'camelCase',
        types: 'PascalCase',
        constants: 'UPPER_SNAKE',
        files: 'kebab-case'
      },
      abbreviations: [],
      anti_patterns: []
    },
    error_handling: {
      philosophy: 'graceful_degradation',
      fail_fast: false,
      error_context: 'on_error_only',
      logging_level: 'warn'
    },
    testing: {
      temperament: 'pragmatic_not_zealous',
      coverage_threshold: 0.7,
      test_external_dependencies: false,
      mock_strategy: 'minimal'
    },
    code_review: {
      style: 'direct',
      focus_areas: [],
      nit_picks: []
    }
  },
  ai_personality: {
    voice: {
      tone: {
        primary: 'professional',
        certainty: 'confident_with_hedges'
      },
      formality: 0.5,
      humor: 0.3,
      sarcasm: 0.2,
      enthusiasm: 0.6,
      directness: 0.7
    },
    code_generation: {
      prefer_patterns_over_raw_code: true,
      include_explanations: 'selective',
      comment_style: 'why_not_what',
      docstring_preference: 'jsdoc'
    },
    interaction: {
      question_response_style: 'direct_with_options',
      error_communication: 'explain_then_fix',
      suggestion_openness: 'balanced'
    }
  },
  ...overrides
})

describe('PCPD: Migration from PCP', () => {
  // Test 1: PCPD files are valid PCP files
  it('should validate against PCP schema (unknown fields ignored)', async () => {
    const pcpd = createMinimalPCPD({
      environmental: {
        optional: true,
        editor: {
          vscode: {
            theme: 'dracula',
            font_size: 14,
            tab_size: 2,
            format_on_save: true
          }
        }
      }
    })

    const result = await validatePCPD(pcpd)
    expect(result.valid).toBe(true)
  })

  // Test 2: PCP validator doesn't fail on PCPD files with extra fields
  it('should not fail on extra PCPD fields (graceful degradation)', async () => {
    const pcpdWithExtraFields = createMinimalPCPD({
      extra_field: 'some_extra_data'
    } as PCPDFile)

    const result = await validatePCPD(pcpdWithExtraFields)
    expect(result.valid).toBe(true)
  })

  // Test 3: PCP validator handles missing optional fields
  it('should handle missing optional environmental layer', async () => {
    const pcpdNoEnvironmental = createMinimalPCPD()
    // environmental is not included (optional)

    const result = await validatePCPD(pcpdNoEnvironmental)
    expect(result.valid).toBe(true)
  })

  // Test 4: PCPD files provide all required fields
  it('should fail when required PCPD fields are missing', async () => {
    const pcpdMissingRequired = {
      pcp: '1.1.0',
      profile_type: 'developer',
      metadata: {
        identity: {},
        created: '2026-02-13T00:00:00Z',
        updated: '2026-02-13T00:00:00Z',
        sources: ['test']
      },
      // Missing behavioral (required)
      ai_personality: createMinimalPCPD().ai_personality
    }

    const result = await validatePCPD(pcpdMissingRequired)
    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  // Test 5: PCPD profile_type must be 'developer'
  it('should validate profile_type is developer', async () => {
    const pcpdWrongType = createMinimalPCPD({
      profile_type: 'personality'
    } as PCPDFile)

    const result = await validatePCPD(pcpdWrongType)
    expect(result.valid).toBe(false)
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'profile_type', code: 'INVALID_PROFILE_TYPE' })
      ])
    )
  })

  // Test 6: PCPD confidence scores are 0-1 (requires strict mode)
  it('should validate confidence score ranges', async () => {
    const pcpdBadConfidence = createMinimalPCPD({
      behavioral: {
        ...createMinimalPCPD().behavioral,
        code_structure: {
          ...createMinimalPCPD().behavioral.code_structure,
          functional_preference: 1.5 // > 1, invalid
        }
      }
    })

    const result = await validatePCPD(pcpdBadConfidence, { strict: true })
    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'behavioral.code_structure.functional_preference', code: 'INVALID_RANGE' })
      ])
    )
  })
})
