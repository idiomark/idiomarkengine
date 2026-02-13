/**
 * PCPD Behavioral Scenario Tests
 *
 * Tests that generated code matches specific behavioral preferences
 */

import { describe, it, expect } from 'vitest'
import { analyzeDeveloperBehavior, type BehavioralAnalysisResult } from '@pcp/core'

describe('PCPD: Behavioral Scenarios', () => {
  describe('Cognitive Style Scenarios', () => {
    it('should generate iterative code for iterative_refinement', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Iterative approach - build, test, refine
          function processData(data: any[]): any[] {
            const result = data
            for (let i = 0; i < data.length; i++) {
              const item = data[i]
              if (isValid(item)) {
                result.push(processItem(item))
              }
            }
            return result
          }

          function isValid(item: any): boolean {
            return item !== null && typeof item === 'object'
          }
        }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.cognitive_style.problem_solving).toBe('iterative_refinement')
    })

    it('should generate modular code for divide_conquer', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Divide and conquer - separate functions
          function processUser(user: User): User | null {
            return processUserData(user)
          }

          function processUserData(data: any): User | null {
            return processItem(data)
          }

          function processItem(item: any): any {
            return validateItem(item)
          }

          function validateItem(item: any): boolean {
            return item !== null && typeof item === 'object'
          }
        }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.cognitive_style.problem_solving).toBe('divide_conquer')
    })
  })

  describe('Code Structure Scenarios', () => {
    it('should generate functional code for high functional_preference', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Functional style - map, filter, reduce
          export const processData = (data: number[]) => {
            return data
              .map(x => x * 2)
              .filter(x => x > 10)
              .reduce((sum, x) => sum + x, 0)
          }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.code_structure.functional_preference).toBeGreaterThan(0.7)
    })

    it('should generate short functions for low max_function_length', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Short functions - < 20 lines
          export function add(a: number, b: number): number {
            return a + b
          }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.code_structure.max_function_length).toBeLessThan(20)
    })
  })

  describe('Naming Convention Scenarios', () => {
    it('should generate camelCase variables for camelCase convention', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // camelCase variables
          const userName = user.name
          const userId = user.id
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.naming.conventions.variables).toBe('camelCase')
    })

    it('should generate PascalCase types for PascalCase convention', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // PascalCase types
          interface UserService { }

          class DataProcessor { }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.naming.conventions.types).toBe('PascalCase')
    })
  })

  describe('Error Handling Scenarios', () => {
    it('should generate try-catch with graceful_degradation', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Graceful degradation - try-catch with error returns
          export function fetchData(url: string): Promise<any> {
            try {
              const response = await fetch(url)
              return await response.json()
            } catch (error) {
              console.error('Fetch failed:', error)
              return null
            }
          }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.error_handling.philosophy).toBe('graceful_degradation')
      expect(result.behavioral.error_handling.fail_fast).toBe(false)
    })

    it('should generate input validation for fail_fast', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Fail fast - validate early
          export function validateUser(user: any): boolean {
            if (!user || typeof user !== 'object') {
              throw new Error('Invalid user')
            }
            return true
          }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.error_handling.philosophy).toBe('fail_fast')
      expect(result.behavioral.error_handling.fail_fast).toBe(true)
    })
  })

  describe('Testing Approach Scenarios', () => {
    it('should generate test files for pragmatic_not_zealous', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Pragmatic testing - test important paths
          import { describe, it, expect } from 'vitest'

          describe('UserService', () => {
            it('should get user by id', async () => {
              const user = await userService.findById(1)
              expect(user).toBeDefined()
            })
          })
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.testing.temperament).toBe('pragmatic_not_zealous')
    })

    it('should generate extensive tests for tdd_zealot', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // TDD zealous - full coverage
          import { describe, it, expect } from 'vitest'

          describe('MathUtils', () => {
            describe('add', () => {
              it('should add two numbers', () => {
                expect(add(2, 3)).toBe(5)
              })

              it('should add negative numbers', () => {
                expect(add(-1, 1)).toBe(0)
              })

              it('should throw on non-numbers', () => {
                expect(() => add('1 as any, '2' as any)).toThrow()
              })
            })
          })
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.testing.temperament).toBe('tdd_zealot')
      expect(result.behavioral.testing.coverage_threshold).toBeGreaterThan(0.8)
    })
  })

  describe('Code Review Style Scenarios', () => {
    it('should generate collaborative comments for collaborative_not_adversarial', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Collaborative - explanatory comments
          // Process user data by mapping to standardized format
          function processUserData(users: any[]): User[] {
            return users.map(user => ({
              ...user,
              // Transform to standard format
              displayName: \`\${user.firstName} \${user.lastName}\`,
              createdAt: new Date().toISOString()
            }))
          }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.code_review.style).toBe('collaborative_not_adversarial')
    })

    it('should generate brief direct comments for direct style', async () => {
      const samples = [{
        filePath: 'test.ts',
        content: `
          // Direct - brief comments
          function processUserData(users: any[]): User[] {
            return users.map(u => ({id: u.id}))
          }
        `
      }]

      const result = await analyzeDeveloperBehavior(samples)

      expect(result.behavioral.code_review.style).toBe('direct')
    })
  })
})
