'use client'

/**
 * Authentication Provider Context
 *
 * React Context provider for authentication state management.
 * Provides login, signup, logout functionality to all child components.
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  getAuthSession,
  getCurrentUser,
  isAuthenticated,
  login,
  signup,
  logout,
  AuthSession,
} from '@/lib/auth-session'

interface AuthContextType {
  session: AuthSession | null
  user: { id: string; email: string } | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<AuthSession>
  signup: (
    email: string,
    password: string,
    consents: { dataProcessing: boolean; marketing?: boolean }
  ) => Promise<AuthSession & { migratedData?: any }>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize session from storage on mount
  useEffect(() => {
    const currentSession = getAuthSession()
    setSession(currentSession)
    setIsLoading(false)

    // Initialize performance monitoring in development
    if (process.env.NODE_ENV === 'development') {
      import('@/lib/performance-monitor').then(({ initPerformanceMonitoring }) => {
        initPerformanceMonitoring()
      })
    }

    // Optional: Set up periodic session validation
    const interval = setInterval(() => {
      const validatedSession = getAuthSession()
      if (!validatedSession && session) {
        // Session expired or cleared
        setSession(null)
      }
    }, 60 * 1000) // Check every minute

    return () => clearInterval(interval)
  }, [])

  const loginHandler = async (email: string, password: string) => {
    const newSession = await login(email, password)
    setSession(newSession)
    return newSession
  }

  const signupHandler = async (
    email: string,
    password: string,
    consents: { dataProcessing: boolean; marketing?: boolean }
  ) => {
    const newSession = await signup(email, password, consents)
    setSession(newSession)
    return newSession
  }

  const logoutHandler = async () => {
    await logout()
    setSession(null)
  }

  const value: AuthContextType = {
    session,
    user: session?.user || null,
    isAuthenticated: isAuthenticated(),
    isLoading,
    login: loginHandler,
    signup: signupHandler,
    logout: logoutHandler,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
