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
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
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

      <main className="max-w-md mx-auto px-6 pt-32 pb-24">
        {/* Header */}
        <div className="mb-10">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
            Create account
          </p>
          <h1 className="mt-3 font-display font-medium text-4xl leading-[1.05] tracking-tight">
            Your voice, portable<span className="text-sepia">.</span>
          </h1>
          <p className="mt-4 text-[15px] leading-[1.62] text-foreground/80">
            Create an account to keep your .idiomark files, synced and signed.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 border border-danger p-4 text-danger text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Consent Error */}
        {consentError && (
          <div className="mb-8 border border-warning p-4 text-warning text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{consentError}</span>
          </div>
        )}

        {/* Signup Form */}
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
                emailError ? 'border-danger focus:border-danger' : 'border-border focus:border-sepia'
              )}
              disabled={isLoading}
            />
            {emailError && (
              <p className="text-danger font-mono text-[10px] mt-1">{emailError}</p>
            )}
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
                placeholder="At least 8 characters"
                className={cn(
                  'w-full px-4 py-3 pr-12 bg-transparent border font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors rounded-none',
                  passwordError ? 'border-danger focus:border-danger' : 'border-border focus:border-sepia'
                )}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordError && (
              <p className="text-danger font-mono text-[10px] mt-1">{passwordError}</p>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Confirm password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className={cn(
                  'w-full px-4 py-3 pr-12 bg-transparent border font-mono text-sm placeholder:text-muted-foreground/40 focus:outline-none transition-colors rounded-none',
                  confirmPasswordError ? 'border-danger focus:border-danger' : 'border-border focus:border-sepia'
                )}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isLoading}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPasswordError && (
              <p className="text-danger font-mono text-[10px] mt-1">{confirmPasswordError}</p>
            )}
          </div>

          {/* GDPR Consents */}
          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
              Consent
            </h3>

            <div className="space-y-5">
              {/* Required: Data Processing Consent */}
              <div className="flex items-start gap-3">
                <input
                  id="dataProcessing"
                  type="checkbox"
                  checked={dataProcessing}
                  onChange={(e) => setDataProcessing(e.target.checked)}
                  className="w-4 h-4 rounded-none border-border bg-transparent mt-0.5 accent-[#9A6A34] dark:accent-[#D9A86A]"
                  disabled={isLoading}
                />
                <label htmlFor="dataProcessing" className={cn(
                  'text-sm cursor-pointer leading-[1.55]',
                  consentError && !dataProcessing && 'text-danger'
                )}>
                  <span className="font-medium">I consent to the processing of my personal data</span>
                  <span className="text-muted-foreground block text-xs mt-0.5">
                    Required to create an account. Your data will be encrypted and stored securely.{' '}
                    <a href="/privacy" className="text-sepia-deep dark:text-sepia hover:underline" target="_blank" rel="noopener noreferrer">
                      Learn more
                    </a>
                  </span>
                </label>
              </div>

              {/* Terms Agreement */}
              <div className="flex items-start gap-3">
                <input
                  id="agreeTerms"
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="w-4 h-4 rounded-none border-border bg-transparent mt-0.5 accent-[#9A6A34] dark:accent-[#D9A86A]"
                  disabled={isLoading}
                />
                <label htmlFor="agreeTerms" className={cn(
                  'text-sm cursor-pointer leading-[1.55]',
                  consentError && !agreedToTerms && 'text-danger'
                )}>
                  <span className="font-medium">I agree to the Terms of Service</span>
                  <span className="text-muted-foreground block text-xs mt-0.5">
                    <a href="/terms" className="text-sepia-deep dark:text-sepia hover:underline" target="_blank" rel="noopener noreferrer">
                      Read terms
                    </a>
                  </span>
                </label>
              </div>

              {/* Privacy Policy Agreement */}
              <div className="flex items-start gap-3">
                <input
                  id="agreePrivacy"
                  type="checkbox"
                  checked={agreedToPrivacy}
                  onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                  className="w-4 h-4 rounded-none border-border bg-transparent mt-0.5 accent-[#9A6A34] dark:accent-[#D9A86A]"
                  disabled={isLoading}
                />
                <label htmlFor="agreePrivacy" className={cn(
                  'text-sm cursor-pointer leading-[1.55]',
                  consentError && !agreedToPrivacy && 'text-danger'
                )}>
                  <span className="font-medium">I agree to the Privacy Policy</span>
                  <span className="text-muted-foreground block text-xs mt-0.5">
                    <a href="/privacy" className="text-sepia-deep dark:text-sepia hover:underline" target="_blank" rel="noopener noreferrer">
                      Read policy
                    </a>
                  </span>
                </label>
              </div>

              {/* Optional: Marketing Consent */}
              <div className="pt-5 border-t border-border">
                <div className="flex items-start gap-3">
                  <input
                    id="marketing"
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className="w-4 h-4 rounded-none border-border bg-transparent mt-0.5 accent-[#9A6A34] dark:accent-[#D9A86A]"
                    disabled={isLoading}
                  />
                  <label htmlFor="marketing" className="text-sm cursor-pointer leading-[1.55]">
                    <span className="font-medium">Send me product updates</span>
                    <span className="text-muted-foreground block text-xs mt-0.5">
                      Optional. You can unsubscribe at any time from your account settings.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] px-6 py-3.5 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isLoading ? 'Creating account…' : 'Create account →'}
          </button>
        </form>

        {/* Login Link */}
        <p className="text-sm text-muted-foreground mt-10">
          Already have an account?{' '}
          <a href="/login" className="text-sepia-deep dark:text-sepia hover:underline font-medium">
            Sign in
          </a>
        </p>
      </main>

      <Footer />
    </div>
  )
}
