/**
 * Library Index
 *
 * Main export file for all library functions
 */

// API client
export * from './api'

// Idiomark types and utilities
export * from './idiomark'

// Fun authentication (optional auth with guest mode)
export { useFunAuth, getFunAuthUser } from './fun-auth'
export type { FunUser, FunAuthState } from './fun-auth'

// Utilities
export { cn } from './utils'
