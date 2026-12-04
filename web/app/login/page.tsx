'use client'

/**
 * Login Page
 *
 * User authentication with email/password and GitHub OAuth.
 * Part of the unified authentication system for Idiomark.
 */

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/app/providers/auth-provider'
import { initiateGitHubOAuth, checkOAuthCallback, getOAuthRedirect } from '@/lib/auth-session'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, isAuthenticated } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [isOAuthLoading, setIsOAuthLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  // Form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Get redirect URL from query params
  const redirectTo = searchParams.get('redirect') || '/account'

  // Check for OAuth error parameters
  useEffect(() => {
    const errorParam = searchParams.get('error')
    const messageParam = searchParams.get('message')
    if (errorParam && messageParam) {
      setError(decodeURIComponent(messageParam))
      // Clean up URL
      const newUrl = new URL(window.location.href)
      newUrl.searchParams.delete('error')
      newUrl.searchParams.delete('message')
      newUrl.searchParams.delete('detail')
      window.history.replaceState({}, '', newUrl.toString())
    }
  }, [searchParams])

  // Redirect if already authenticated
  useEffect(() => {
    // Check for OAuth callback first
    if (checkOAuthCallback()) {
      // OAuth callback was handled, redirect to stored location
      const redirectPath = getOAuthRedirect()
      router.push(redirectPath)
      return
    }

    if (isAuthenticated) {
      router.push(redirectTo)
    }
  }, [isAuthenticated, router, redirectTo])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError('Email is required')
      return
    }

    if (!password) {
      setError('Password is required')
      return
    }

    setIsLoading(true)

    try {
      await login(email, password)
      router.push(redirectTo)
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please check your credentials.')
      setIsLoading(false)
    }
  }

  const handleGitHubOAuth = () => {
    setIsOAuthLoading(true)
    setError(null)

    try {
      // Use centralized OAuth function
      initiateGitHubOAuth(redirectTo !== '/account' ? redirectTo : undefined)
    } catch (err: any) {
      setError(err.message || 'Failed to initiate GitHub OAuth. Please try again.')
      setIsOAuthLoading(false)
    }
  }

  return (
    <main className="max-w-md mx-auto px-6 pt-32 pb-24">
      {/* Header */}
      <div className="mb-10">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
          Sign in
        </p>
        <h1 className="mt-3 font-display font-medium text-4xl leading-[1.05] tracking-tight">
          Welcome back<span className="text-sepia">.</span>
        </h1>
        <p className="mt-4 text-[15px] leading-[1.62] text-foreground/80">
          Sign in to access your idiomark identity.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-8 border border-danger p-4 text-danger text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* GitHub OAuth Button */}
      <button
        type="button"
        onClick={handleGitHubOAuth}
        disabled={isOAuthLoading || isLoading}
        className="w-full border border-border font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] px-6 py-3.5 hover:border-sepia hover:bg-sepia-tint transition-colors disabled:opacity-50"
      >
        {isOAuthLoading ? (
          'Connecting to GitHub…'
        ) : (
          'Continue with GitHub'
        )}
      </button>

      {/* Divider */}
      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">
            or sign in with email
          </span>
        </div>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email Field */}
        <div className="space-y-2">
          <label htmlFor="email" className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={cn(
              'w-full px-4 py-3 bg-transparent border font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors rounded-none',
              error && !email ? 'border-danger focus:border-danger' : 'border-border focus:border-sepia'
            )}
            disabled={isLoading || isOAuthLoading}
          />
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label htmlFor="password" className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={cn(
                'w-full px-4 py-3 pr-12 bg-transparent border font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors rounded-none',
                error && !password ? 'border-danger focus:border-danger' : 'border-border focus:border-sepia'
              )}
              disabled={isLoading || isOAuthLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              disabled={isLoading || isOAuthLoading}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Forgot Password Link */}
        <div className="flex justify-end">
          <a
            href="/forgot-password"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep dark:hover:text-sepia transition-colors"
          >
            Forgot password?
          </a>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || isOAuthLoading}
          className="w-full bg-primary text-primary-foreground font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] px-6 py-3.5 hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isLoading ? (
            'Signing in…'
          ) : (
            'Sign in →'
          )}
        </button>
      </form>

      {/* Signup Link */}
      <p className="text-sm text-muted-foreground mt-10">
        Don&apos;t have an account?{' '}
        <a href="/signup" className="text-sepia-deep dark:text-sepia hover:underline font-medium">
          Create one
        </a>
      </p>
    </main>
  )
}

function LoginLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin text-sepia" />
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Suspense fallback={<LoginLoading />}>
        <LoginForm />
      </Suspense>
      <Footer />
    </div>
  )
}
