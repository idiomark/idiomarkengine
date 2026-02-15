'use client'

/**
 * Signup Page
 *
 * User registration with email/password authentication.
 * Includes GDPR consent checkboxes for data processing and marketing communications.
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Mail, Lock, CheckCircle, AlertCircle, Loader2, Eye, EyeOff, User, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SignupPage() {
  const router = useRouter()
  const { signup, isAuthenticated } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [dataProcessing, setDataProcessing] = useState(false)
  const [marketing, setMarketing] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false)

  // Validation errors
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmPasswordError, setConfirmPasswordError] = useState('')
  const [consentError, setConsentError] = useState('')

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/account')
    }
  }, [isAuthenticated, router])

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePassword = (password: string): boolean => {
    // Minimum 8 characters
    if (password.length < 8) {
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setEmailError('')
    setPasswordError('')
    setConfirmPasswordError('')
    setConsentError('')

    // Validate email
    if (!email.trim()) {
      setEmailError('Email is required')
      return
    }
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address')
      return
    }

    // Validate password
    if (!password) {
      setPasswordError('Password is required')
      return
    }
    if (!validatePassword(password)) {
      setPasswordError('Password must be at least 8 characters long')
      return
    }

    // Validate confirm password
    if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match')
      return
    }

    // Validate GDPR consents
    if (!dataProcessing) {
      setConsentError('You must agree to data processing to continue')
      return
    }

    if (!agreedToTerms) {
      setConsentError('You must agree to the terms of service')
      return
    }

    if (!agreedToPrivacy) {
      setConsentError('You must agree to the privacy policy')
      return
    }

    setIsLoading(true)

    try {
      await signup(email, password, {
        dataProcessing: true,
        marketing: marketing || undefined,
      })

      // Clear form
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setDataProcessing(false)
      setMarketing(false)

      // Redirect to account page on success
      router.push('/account')
    } catch (err: any) {
      console.error('Signup failed:', err)
      setError(err.message || 'Failed to create account. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-md mx-auto px-4 py-24">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center gap-3 p-4 bg-primary/10 archive-border rounded-lg mb-6">
            <User className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-light mb-2">
            Create <span className="italic text-primary">Account</span>
          </h1>
          <p className="font-display text-muted-foreground">
            Join thousands preserving their digital personality.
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

        {/* Consent Error */}
        {consentError && (
          <div className="mb-6 p-4 bg-accent/10 border border-accent/30 rounded-md text-accent text-sm">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{consentError}</span>
            </div>
          </div>
        )}

        {/* Signup Form */}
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
                emailError ? 'border-destructive/50 focus:border-destructive' : 'border-border/50 focus:border-primary/50'
              )}
              disabled={isLoading}
            />
            {emailError && (
              <p className="text-destructive text-xs font-mono-display mt-1">{emailError}</p>
            )}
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
                placeholder="At least 8 characters"
                className={cn(
                  'w-full px-4 py-3 pr-12 bg-background/50 border rounded-md font-mono-display text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors',
                  passwordError ? 'border-destructive/50 focus:border-destructive' : 'border-border/50 focus:border-primary/50'
                )}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {passwordError && (
              <p className="text-destructive text-xs font-mono-display mt-1">{passwordError}</p>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="flex items-center gap-2 text-sm font-medium">
              <Lock className="w-4 h-4 text-muted-foreground" />
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className={cn(
                  'w-full px-4 py-3 pr-12 bg-background/50 border rounded-md font-mono-display text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors',
                  confirmPasswordError ? 'border-destructive/50 focus:border-destructive' : 'border-border/50 focus:border-primary/50'
                )}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isLoading}
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {confirmPasswordError && (
              <p className="text-destructive text-xs font-mono-display mt-1">{confirmPasswordError}</p>
            )}
          </div>

          <div className="h-px bg-border/50 my-6"></div>

          {/* GDPR Consents */}
          <div className="space-y-4 p-6 bg-card/30 border border-border/50 rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <div>
                <h3 className="font-display text-base font-light">GDPR Consent</h3>
                <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">
                  PRIVACY_AND_DATA_PROTECTION
                </p>
              </div>
            </div>

            {/* Required: Data Processing Consent */}
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <input
                  id="dataProcessing"
                  type="checkbox"
                  checked={dataProcessing}
                  onChange={(e) => setDataProcessing(e.target.checked)}
                  className={cn(
                    'w-5 h-5 rounded border-border bg-background mt-0.5',
                    'focus:ring-2 focus:ring-primary/50 focus:ring-offset-0'
                  )}
                  disabled={isLoading}
                />
                <label htmlFor="dataProcessing" className={cn(
                  'text-sm cursor-pointer',
                  consentError && !dataProcessing && 'text-destructive'
                )}>
                  <span className="font-medium">I consent to the processing of my personal data</span>
                  <span className="text-muted-foreground block text-xs mt-0.5">
                    Required to create an account. Your data will be encrypted and stored securely.
                    {' '}
                    <a href="/privacy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                      Learn more
                    </a>
                  </span>
                </label>
              </div>
            </div>

            {/* Terms Agreement */}
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <input
                  id="agreeTerms"
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className={cn(
                    'w-5 h-5 rounded border-border bg-background mt-0.5',
                    'focus:ring-2 focus:ring-primary/50 focus:ring-offset-0'
                  )}
                  disabled={isLoading}
                />
                <label htmlFor="agreeTerms" className={cn(
                  'text-sm cursor-pointer',
                  consentError && !agreedToTerms && 'text-destructive'
                )}>
                  <span className="font-medium">I agree to the Terms of Service</span>
                  <span className="text-muted-foreground block text-xs mt-0.5">
                    {' '}
                    <a href="/terms" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                      Read terms
                    </a>
                  </span>
                </label>
              </div>
            </div>

            {/* Privacy Policy Agreement */}
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <input
                  id="agreePrivacy"
                  type="checkbox"
                  checked={agreedToPrivacy}
                  onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                  className={cn(
                    'w-5 h-5 rounded border-border bg-background mt-0.5',
                    'focus:ring-2 focus:ring-primary/50 focus:ring-offset-0'
                  )}
                  disabled={isLoading}
                />
                <label htmlFor="agreePrivacy" className={cn(
                  'text-sm cursor-pointer',
                  consentError && !agreedToPrivacy && 'text-destructive'
                )}>
                  <span className="font-medium">I agree to the Privacy Policy</span>
                  <span className="text-muted-foreground block text-xs mt-0.5">
                    {' '}
                    <a href="/privacy" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                      Read policy
                    </a>
                  </span>
                </label>
              </div>
            </div>

            {/* Optional: Marketing Consent */}
            <div className="pt-4 border-t border-border/50">
              <div className="space-y-2">
                <div className="flex items-start gap-3">
                  <input
                    id="marketing"
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className={cn(
                      'w-5 h-5 rounded border-border bg-background mt-0.5',
                      'focus:ring-2 focus:ring-primary/50 focus:ring-offset-0'
                    )}
                    disabled={isLoading}
                  />
                  <label htmlFor="marketing" className="text-sm cursor-pointer">
                    <span className="font-medium">I want to receive product updates and marketing communications</span>
                    <span className="text-muted-foreground block text-xs mt-0.5">
                      Optional. You can unsubscribe at any time from your account settings.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-4 rounded-lg archive-border hover-lift transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-3" />
                Create Account
              </>
            )}
          </Button>
        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-muted-foreground mt-8">
          Already have an account?{' '}
          <a href="/login" className="text-primary hover:underline font-medium">
            Sign in
          </a>
        </p>
      </main>

      <Footer />
    </div>
  )
}
