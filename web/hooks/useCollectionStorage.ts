'use client'

import { useState, useEffect, useCallback } from 'react'
import type { PersonalityProfile, PersonalityCategory } from '@/lib/personalities/schema'

/**
 * Filter state for the collection room
 */
export interface CollectionFilters {
  searchQuery: string
  selectedCategories: PersonalityCategory[]
  spicinessRange: [number, number]
}

/**
 * Storage state persisted to localStorage
 */
export interface CollectionStorage {
  filters: CollectionFilters
  stagedIds: string[]
  extractedId: string | null
}

const STORAGE_KEY = 'idiomark-collection-room'

const defaultStorage: CollectionStorage = {
  filters: {
    searchQuery: '',
    selectedCategories: [],
    spicinessRange: [0, 100],
  },
  stagedIds: [],
  extractedId: null,
}

/**
 * Hook for managing collection room state with localStorage persistence
 */
export function useCollectionStorage() {
  const [storage, setStorage] = useState<CollectionStorage>(defaultStorage)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as CollectionStorage
        setStorage({
          filters: {
            ...defaultStorage.filters,
            ...parsed.filters,
          },
          stagedIds: parsed.stagedIds || [],
          extractedId: parsed.extractedId || null,
        })
      }
    } catch (error) {
      console.error('Failed to load collection storage:', error)
    }
    setIsLoaded(true)
  }, [])

  // Persist to localStorage on change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(storage))
      } catch (error) {
        console.error('Failed to save collection storage:', error)
      }
    }
  }, [storage, isLoaded])

  // Filter actions
  const setSearchQuery = useCallback((query: string) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, searchQuery: query },
    }))
  }, [])

  const toggleCategory = useCallback((category: PersonalityCategory) => {
    setStorage(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        selectedCategories: prev.filters.selectedCategories.includes(category)
          ? prev.filters.selectedCategories.filter(c => c !== category)
          : [...prev.filters.selectedCategories, category],
      },
    }))
  }, [])

  const setSpicinessRange = useCallback((range: [number, number]) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, spicinessRange: range },
    }))
  }, [])

  const clearFilters = useCallback(() => {
    setStorage(prev => ({
      ...prev,
      filters: defaultStorage.filters,
    }))
  }, [])

  // Staging actions
  const stageProfile = useCallback((profile: PersonalityProfile) => {
    setStorage(prev => {
      if (prev.stagedIds.includes(profile.id)) {
        // Unstage if already staged
        return {
          ...prev,
          stagedIds: prev.stagedIds.filter(id => id !== profile.id),
        }
      }
      // Max 3 staged - replace oldest
      const newStagedIds = prev.stagedIds.length >= 3
        ? [...prev.stagedIds.slice(1), profile.id]
        : [...prev.stagedIds, profile.id]
      return {
        ...prev,
        stagedIds: newStagedIds,
      }
    })
  }, [])

  const unstageProfile = useCallback((profileId: string) => {
    setStorage(prev => ({
      ...prev,
      stagedIds: prev.stagedIds.filter(id => id !== profileId),
    }))
  }, [])

  const clearStaging = useCallback(() => {
    setStorage(prev => ({ ...prev, stagedIds: [] }))
  }, [])

  // Extract actions
  const setExtractedProfile = useCallback((profile: PersonalityProfile | null) => {
    setStorage(prev => ({
      ...prev,
      extractedId: profile?.id || null,
    }))
  }, [])

  // Reset all
  const resetAll = useCallback(() => {
    setStorage(defaultStorage)
  }, [])

  return {
    storage,
    isLoaded,
    // Filter actions
    setSearchQuery,
    toggleCategory,
    setSpicinessRange,
    clearFilters,
    // Staging actions
    stageProfile,
    unstageProfile,
    clearStaging,
    // Extract actions
    setExtractedProfile,
    // Reset
    resetAll,
  }
}
