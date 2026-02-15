'use client'

/**
 * Login Page
 *
 * User authentication with email/password and GitHub OAuth.
 * Part of the unified authentication system for PCP Protocol.
 */

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/app/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Mail, Lock, AlertCircle, Loader2, Eye, EyeOff, LogIn, Github, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function LoginPage() {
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

  // Redirect if already authenticated
  useEffect(() => {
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
      console.error('Login failed:', err)
      setError(err.message || 'Failed to sign in. Please check your credentials.')
      setIsLoading(false)
    }
  }

  const handleGitHubOAuth = () => {
    setIsOAuthLoading(true)

    // Store redirect URL for after OAuth
    if (redirectTo !== '/account') {
      sessionStorage.setItem('oauth_redirect', redirectTo)
    }

    // Redirect to GitHub OAuth
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
    const clientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID
    const redirectUri = `${apiBaseUrl}/api/v1/auth/oauth/github/callback`

    if (!clientId) {
      setError('GitHub OAuth is not configured. Please contact support.')
      setIsOAuthLoading(false)
      return
    }

    const githubAuthUrl = new URL('https://github.com/login/oauth/authorize')
    githubAuthUrl.searchParams.set('client_id', clientId)
    githubAuthUrl.searchParams.set('redirect_uri', redirectUri)
    githubAuthUrl.searchParams.set('scope', 'read:user user:email')
    githubAuthUrl.searchParams.set('state', crypto.randomUUID()) // CSRF protection

    window.location.href = githubAuthUrl.toString()
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-md mx-auto px-4 py-24">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center gap-3 p-4 bg-primary/10 archive-border rounded-lg mb-6">
            <LogIn className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-light mb-2">
            Welcome <span className="italic text-primary">Back</span>
          </h1>
          <p className="font-display text-muted-foreground">
            Sign in to access your PCP identity.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-md text-destructive text-sm">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* GitHub OAuth Button */}
        <Button
          type="button"
          onClick={handleGitHubOAuth}
          disabled={isOAuthLoading || isLoading}
          variant="outline"
          className="w-full border-border/50 hover:bg-card/50 font-mono-display text-sm px-6 py-4 rounded-lg mb-6 transition-all"
        >
          {isOAuthLoading ? (
            <>
              <Loader2 className="w-5 h-5 mr-3 animate-spin" />
              Connecting to GitHub...
            </>
          ) : (
            <>
              <Github className="w-5 h-5 mr-3" />
              Continue with GitHub
            </>
          )}
        </Button>

        {/* Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border/50"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground font-mono-display">
              Or_sign_in_with_email
            </span>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Field */}
          <div className="space-y-2">
            <label htmlFor="email" className="flex items-center gap-2 text-sm font-medium">
              <Mail className="w-4 h-4 text-muted-foreground" />
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={cn(
                'w-full px-4 py-3 bg-background/50 border rounded-md font-mono-display text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors',
                error && !email ? 'border-destructive/50 focus:border-destructive' : 'border-border/50 focus:border-primary/50'
              )}
              disabled={isLoading || isOAuthLoading}
            />
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <label htmlFor="password" className="flex items-center gap-2 text-sm font-medium">
              <Lock className="w-4 h-4 text-muted-foreground" />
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
                  'w-full px-4 py-3 pr-12 bg-background/50 border rounded-md font-mono-display text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors',
                  error && !password ? 'border-destructive/50 focus:border-destructive' : 'border-border/50 focus:border-primary/50'
                )}
                disabled={isLoading || isOAuthLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isLoading || isOAuthLoading}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="flex justify-end">
            <a
              href="/forgot-password"
              className="text-sm text-muted-foreground hover:text-primary transition-colors font-mono-display"
            >
              Forgot password?
            </a>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading || isOAuthLoading}
            className="w-full bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-4 rounded-lg archive-border hover-lift transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <ArrowRight className="w-5 h-5 mr-3" />
                Sign In
              </>
            )}
          </Button>
        </form>

        {/* Signup Link */}
        <p className="text-center text-sm text-muted-foreground mt-8">
          Don't have an account?{' '}
          <a href="/signup" className="text-primary hover:underline font-medium">
            Create one
          </a>
        </p>
      </main>

      <Footer />
    </div>
  )
}
