/**
 * PCPD Migration Tests
 *
 * Test that PCPD maintains backward compatibility with PCP
 * Tests graceful degradation (unknown fields ignored)
 */

import { describe, it } from 'vitest'
import { validatePCPD } from '../validator-dev'
import type { PCPDFile } from '../types-dev'

describe('PCPD: Migration from PCP', () => {
  // Test 1: PCPD files are valid PCP files
  it('should validate against PCP schema (unknown fields ignored)', () => {
    const pcpd: PCPDFile = {
      pcp: '1.1.0',
      profile_type: 'developer',
      metadata: {
        identity: {
          name: 'Test Developer',
          role: 'Senior Full Stack Developer'
        },
        created: '2026-02-13T00:00:00Z',
        updated: '2026-02-13T00:00:00Z',
        sources: ['github', 'manual']
      },
      behavioral: {
        cognitive_style: {
          problem_solving: 'iterative_refinement',
          learning_style: 'experimentation',
          documentation_preference: 'code_first_comments_selective'
        },
        code_structure: {
          functional_preference: 0.7,
          max_function_length: 30,
          complexity_tolerance: 'moderate',
          file_organization: 'co-located'
        },
        naming: {
          philosophy: 'descriptive_over_brief',
          conventions: {
            variables: 'camelCase',
            types: 'PascalCase',
            constants: 'UPPER_SNAKE'
          },
          abbreviations: ['ctx', 'err', 'req'],
          anti_patterns: ['data', 'info']
        },
        error_handling: {
          philosophy: 'graceful_degradation',
          fail_fast: false,
          error_context: 'always_include_trace',
          logging_level: 'warn'
        },
        testing: {
          temperament: 'pragmatic_not_zealous',
          coverage_threshold: 0.7,
          test_external_dependencies: true,
          mock_strategy: 'external_only'
        },
        code_review: {
          style: 'collaborative_not_adversarial',
          focus_areas: ['architecture', 'maintainability', 'security'],
          nit_picks: ['inconsistency', 'no_tests', 'silent_failures']
        }
      },
      ai_personality: {
        voice: {
          tone: {
            primary: 'professional_but_casual',
            certainty: 'confident_with_edges'
          },
          formality: 0.6,
          humor: 0.4,
          sarcasm: 0.3,
          enthusiasm: 0.7,
          directness: 0.5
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
          suggestion_openness: 'high_but_skeptical'
        }
      },
      environmental: {
        optional: true,
        editor: {
          vscode: {
            theme: 'dracula',
            font_size: 14,
            tab_size: 2
          }
        }
      }
    }

    // Should validate successfully - PCP schema ignores unknown fields
    const result = validatePCPD(pcpd)

    expect(result.valid).toBe(true)
  })

  // Test 2: PCP validator doesn't fail on PCPD files with extra fields
  it('should not fail on extra PCPD fields (graceful degradation)', () => {
    const pcpdWithExtraFields: PCPDFile = {
      pcp: '1.1.0',
      profile_type: 'developer',
      // Extra field not in PCP
      extra_field: 'some_extra_data',
      behavioral: {
        cognitive_style: {
          problem_solving: 'iterative_refinement'
        }
      }
    }

    // Should validate successfully
    const result = validatePCPD(pcpdWithExtraFields)

    expect(result.valid).toBe(true)
  })

  // Test 3: PCP validator handles missing optional fields
  it('should handle missing optional environmental layer', () => {
    const pcpdNoEnvironmental: PCPDFile = {
      pcp: '1.1.0',
      profile_type: 'developer',
      behavioral: {
        cognitive_style: {
          problem_solving: 'iterative_refinement'
        }
      },
      ai_personality: {
        voice: {
          tone: {
            primary: 'professional_but_casual'
          }
        }
      }
      // Note: no environmental field (optional)
    }

    // Should validate successfully
    const result = validatePCPD(pcpdNoEnvironmental)

    expect(result.valid).toBe(true)
  })

  // Test 4: PCPD files provide all required fields
  it('should fail when required PCPD fields are missing', () => {
    const pcpdMissingRequired: PCPDFile = {
      pcp: '1.1.0',
      profile_type: 'developer',
      // Missing behavioral (required)
      ai_personality: {
        voice: {
          tone: {
            primary: 'professional_but_casual'
          }
        }
      }
    }

    // Should fail
    const result = validatePCPD(pcpdMissingRequired)

    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  // Test 5: PCPD profile_type must be 'developer'
  it('should validate profile_type is developer', () => {
    const pcpdWrongType: PCPDFile = {
      pcp: '1.1.0',
      profile_type: 'personality',  // Wrong type
      behavioral: {
        cognitive_style: {
          problem_solving: 'iterative_refinement'
        }
      }
    }

    // Should fail
    const result = validatePCPD(pcpdWrongType)

    expect(result.valid).toBe(false)
    expect(result.errors).toEqual(
      expect.arrayContaining(
        expect.objectContaining({ field: 'profile_type', code: 'INVALID_PROFILE_TYPE' })
      )
    )
  })

  // Test 6: PCPD confidence scores are 0-1
  it('should validate confidence score ranges', () => {
    const pcpdBadConfidence: PCPDFile = {
      pcp: '1.1.0',
      profile_type: 'developer',
      behavioral: {
        code_structure: {
          functional_preference: 1.5 // > 1, invalid
        }
      }
    }

    // Should fail
    const result = validatePCPD(pcpdBadConfidence)

    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
    expect(result.errors).toEqual(
      expect.arrayContaining(
        expect.objectContaining({ field: 'behavioral.code_structure.functional_preference', code: 'INVALID_RANGE' })
      )
    )
  })
})
