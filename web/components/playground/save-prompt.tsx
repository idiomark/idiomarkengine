'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Save, X, ArrowRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getGuestSession } from '@/lib/guest-session'

export interface SavePromptProps {
  className?: string
}

/**
 * SavePrompt Component
 *
 * Shows a prompt to guest users to sign up and save their work.
 * Only displays when:
 * - User is not logged in (guest mode)
 * - User has generated results or uploaded data
 */
export function SavePrompt({ className }: SavePromptProps) {
  const router = useRouter()
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)
  const [guestSession, setGuestSession] = useState<any>(null)

  useEffect(() => {
    // Check guest session for results
    const session = getGuestSession()
    setGuestSession(session)

    // Only show if there are results or uploaded data
    const hasContent = session?.results || session?.idiomarkData

    if (hasContent && !isDismissed) {
      // Delay showing the prompt slightly
      const timer = setTimeout(() => setIsVisible(true), 1000)
      return () => clearTimeout(timer)
    }
  }, [isDismissed])

  const handleDismiss = () => {
    setIsVisible(false)
    setIsDismissed(true)
  }

  const handleDownload = () => {
    const session = getGuestSession()
    if (session?.idiomarkData) {
      // Create and download the Idiomark file
      const blob = new Blob([JSON.stringify(session.idiomarkData, null, 2)], {
        type: 'application/json'
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = session.uploadedFileName || 'personality.idiomark'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  // Don't render if no content or dismissed
  if (!isVisible || isDismissed) return null
  if (!guestSession?.results && !guestSession?.idiomarkData) return null

  return (
    <div className={cn('relative', className)}>
      <div className="archive-border-thick bg-primary/5 p-6 md:p-8 aged-paper emboss-raised relative overflow-hidden">
        {/* Close button */}
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-background/50 hover:bg-background flex items-center justify-center transition-all"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>

        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="dnaPatternSave" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#dnaPatternSave)"/>
          </svg>
        </div>

        {/* Corner decorations */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/20 pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/20 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/20 pointer-events-none"></div>

        <div className="relative z-0">
          {/* Icon */}
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Save className="w-6 h-6 text-primary" />
          </div>

          {/* Heading */}
          <h3 className="font-display text-2xl font-light mb-2">
            Save Your Digital Self
          </h3>

          {/* Description */}
          <p className="font-display text-muted-foreground mb-6 max-w-md">
            You've generated a personality profile. Create a free account to save it
            and access it from anywhere.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Link href="/signup">
              <Button
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-3 archive-border hover-lift"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>

            <Button
              variant="outline"
              onClick={handleDownload}
              className="font-mono-display text-sm px-6 py-3 archive-border hover-lift"
            >
              <Download className="w-4 h-4 mr-2" />
              Download .Idiomark
            </Button>
          </div>

          {/* Fine print */}
          <p className="font-mono-display text-xs text-muted-foreground mt-4">
            No credit card required • Free forever • Open source
          </p>
        </div>
      </div>

      {/* Glow effect */}
      <div className="absolute -inset-4 bg-primary/5 blur-2xl -z-10 rounded-full"></div>
    </div>
  )
}
