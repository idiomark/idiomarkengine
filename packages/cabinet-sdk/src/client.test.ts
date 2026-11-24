import { describe, it, expect } from 'vitest'
import { Cabinet } from './client'
import { CabinetSDKError } from './types'
import type { Specimen } from './types'

describe('Cabinet SDK', () => {
  describe('Cabinet class', () => {
    it('should create a client with required options', () => {
      const cabinet = new Cabinet({ apiKey: 'test-key' })
      expect(cabinet).toBeDefined()
      expect(cabinet.specimens).toBeDefined()
      expect(cabinet.categories).toBeDefined()
      expect(cabinet.extract).toBeDefined()
      expect(cabinet.packs).toBeDefined()
    })

    it('should use default baseUrl if not provided', () => {
      const cabinet = new Cabinet({ apiKey: 'test-key' })
      // @ts-expect-error - accessing private for test
      expect(cabinet['baseUrl']).toBe('https://api.cabinet.idiomarkprotocol.com/v1')
    })

    it('should use custom baseUrl if provided', () => {
      const cabinet = new Cabinet({
        apiKey: 'test-key',
        baseUrl: 'http://localhost:3001/v1'
      })
      // @ts-expect-error - accessing private for test
      expect(cabinet['baseUrl']).toBe('http://localhost:3001/v1')
    })
  })

  describe('CabinetSDKError', () => {
    it('should create an error with code and message', () => {
      const error = new CabinetSDKError('TEST_ERROR', 'Test message')
      expect(error.code).toBe('TEST_ERROR')
      expect(error.message).toBe('Test message')
      expect(error.name).toBe('CabinetSDKError')
    })

    it('should include details if provided', () => {
      const error = new CabinetSDKError('TEST_ERROR', 'Test message', { foo: 'bar' })
      expect(error.details).toEqual({ foo: 'bar' })
    })
  })

  describe('SpecimenWrapper', () => {
    const mockSpecimen: Specimen = {
      id: 'zeus-greek-pantheon',
      name: 'Zeus',
      shortName: 'Zeus',
      image: 'https://example.com/zeus.jpg',
      color: '#4A90D9',
      era: 'Ancient Greece',
      title: 'King of the Gods',
      tagline: 'Thunder and lightning',
      quote: 'I am the thunder...',
      category: 'greek-pantheon',
      profile: {
        voice: {
          tone: 'commanding, powerful, regal',
          patterns: ['Speaks with authority', 'Uses thunder metaphors']
        },
        expertise: ['leadership', 'justice', 'weather']
      },
      fun: {
        spiciness: 75,
        roast: 'Daddy issues so big they created a pantheon',
        facts: ['Turned into a swan more times than is reasonable']
      }
    }

    it('should build a system prompt', async () => {
      const cabinet = new Cabinet({ apiKey: 'test-key' })
      // Get the SpecimenWrapper class
      const { SpecimenWrapper } = await import('./client')
      const wrapper = new SpecimenWrapper(mockSpecimen, cabinet)

      const prompt = wrapper.buildSystemPrompt()

      expect(prompt).toContain('Zeus')
      expect(prompt).toContain('King of the Gods')
      expect(prompt).toContain('commanding, powerful, regal')
      expect(prompt).toContain('leadership')
    })

    it('should expose specimen properties', async () => {
      const cabinet = new Cabinet({ apiKey: 'test-key' })
      const { SpecimenWrapper } = await import('./client')
      const wrapper = new SpecimenWrapper(mockSpecimen, cabinet)

      expect(wrapper.id).toBe('zeus-greek-pantheon')
      expect(wrapper.name).toBe('Zeus')
      expect(wrapper.category).toBe('greek-pantheon')
    })
  })
})
