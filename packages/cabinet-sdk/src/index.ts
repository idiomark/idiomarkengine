/**
 * Idiomark Cabinet SDK
 *
 * Personality-as-a-Service SDK for games, chat apps, and AI products.
 *
 * @packageDocumentation
 */

// Types
export * from './types'

// Client
export {
  Cabinet,
  SpecimenWrapper,
  createCabinet,
  getSpecimen,
} from './client'

// Default export
export { Cabinet as default } from './client'
