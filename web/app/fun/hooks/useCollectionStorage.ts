'use client'

import { useState, useEffect, useCallback } from 'react'
import type { PersonalityCategory } from '@/lib/personalities/schema'

interface CollectionStorage {
  stagedIds: string[]
  recentlyViewed: string[]
  filters: {
    categories: PersonalityCategory[]
    spicinessRange: [number, number]
    search: string
  }
}

const STORAGE_KEY = 'idiomark-collection-room'

const defaultStorage: CollectionStorage = {
  stagedIds: [],
  recentlyViewed: [],
  filters: {
    categories: [],
    spicinessRange: [0, 100],
    search: ''
  }
}

export function useCollectionStorage() {
  const [storage, setStorage] = useState<CollectionStorage>(defaultStorage)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        setStorage({ ...defaultStorage, ...parsed })
      }
    } catch {
      // Silently fail - use defaults if localStorage unavailable
    }
    setIsLoaded(true)
  }, [])

  // Save to localStorage on changes
  useEffect(() => {
    if (!isLoaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storage))
    } catch {
      // Silently fail - localStorage quota exceeded or unavailable
    }
  }, [storage, isLoaded])

  // Staging actions
  const stageId = useCallback((id: string) => {
    setStorage(prev => ({
      ...prev,
      stagedIds: prev.stagedIds.includes(id)
        ? prev.stagedIds.filter(i => i !== id)
        : prev.stagedIds.length >= 3
          ? [...prev.stagedIds.slice(1), id]
          : [...prev.stagedIds, id]
    }))
  }, [])

  const unstageId = useCallback((id: string) => {
    setStorage(prev => ({
      ...prev,
      stagedIds: prev.stagedIds.filter(i => i !== id)
    }))
  }, [])

  const clearStaging = useCallback(() => {
    setStorage(prev => ({ ...prev, stagedIds: [] }))
  }, [])

  // Recently viewed
  const addRecentlyViewed = useCallback((id: string) => {
    setStorage(prev => ({
      ...prev,
      recentlyViewed: [id, ...prev.recentlyViewed.filter(i => i !== id)].slice(0, 10)
    }))
  }, [])

  // Filter actions
  const setFilterCategories = useCallback((categories: PersonalityCategory[]) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, categories }
    }))
  }, [])

  const setFilterSpiciness = useCallback((range: [number, number]) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, spicinessRange: range }
    }))
  }, [])

  const setFilterSearch = useCallback((search: string) => {
    setStorage(prev => ({
      ...prev,
      filters: { ...prev.filters, search }
    }))
  }, [])

  return {
    storage,
    isLoaded,
    stageId,
    unstageId,
    clearStaging,
    addRecentlyViewed,
    setFilterCategories,
    setFilterSpiciness,
    setFilterSearch
  }
}
