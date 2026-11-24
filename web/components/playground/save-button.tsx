'use client'

/**
 * Auth-Aware Save Button
 *
 * Smart save button that adapts based on authentication state:
 * - Guest: Shows download prompt and account creation CTA
 * - Logged-in: Saves to encrypted cloud storage
 * - Loading/Processing states
 */

import { useState, useEffect } from 'react'
import { Save, Cloud, Download, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuth } from '@/app/providers/auth-provider'
import { getGuestSession, setGuestSession } from '@/lib/guest-session'

export interface SaveButtonProps {
  /** Idiomark data to save */
  idiomarkData: any
  /** Optional filename for download */
  filename?: string
  /** Additional button classes */
  className?: string
  /** Button variant */
  variant?: 'default' | 'outline' | 'ghost'
  /** Button size */
  size?: 'default' | 'sm' | 'lg'
  /** Disabled state */
  disabled?: boolean
  /** Custom save handler (overrides default) */
  onSave?: (method: 'cloud' | 'download') => Promise<void>
}

type SaveState = 'idle' | 'saving' | 'success' | 'error'
type SaveMethod = 'cloud' | 'download'

export function SaveButton({
  idiomarkData,
  filename = 'personality.idiomark.json',
  className,
  variant = 'default',
  size = 'default',
  disabled: disabled,
  onSave,
}: SaveButtonProps) {
  const { isAuthenticated, user } = useAuth()
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [guestSession] = useState<ReturnType<typeof getGuestSession> | null>(null)

  // Check guest session on mount
  useEffect(() => {
    if (!isAuthenticated) {
      const session = getGuestSession()
      if (session) {
        setGuestSession(session)
      }
    }
  }, [isAuthenticated])

  const handleSave = async (method: SaveMethod) => {
    if (disabled || saveState === 'saving') return

    setSaveState('saving')
    setError(null)

    try {
      if (onSave) {
        await onSave(method)
        setSaveState('success')
        setTimeout(() => setSaveState('idle'), 2000)
        return
      }

      if (method === 'cloud' && isAuthenticated) {
        // Save to encrypted cloud storage
        await saveToCloud()
      } else if (method === 'download') {
        // Download as Idiomark file
        downloadAsFile()
      } else {
        // Guest trying to save to cloud - redirect to signup
        setSaveState('idle')
        window.location.href = '/signup?redirect=save'
        return
      }

      setSaveState('success')
      setTimeout(() => setSaveState('idle'), 2000)
    } catch (err: any) {
      console.error('Save failed:', err)
      setError(err.message || 'Failed to save')
      setSaveState('error')
      setTimeout(() => setSaveState('idle'), 3000)
    }
  }

  const saveToCloud = async () => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/v1/profiles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('idiomark_session_token')}`,
      },
      credentials: 'include',
      body: JSON.stringify({
        name: filename.replace('.idiomark.json', ''),
        idiomark_version: idiomarkData.idiomark || '1.0.0',
        personality: idiomarkData.personality || idiomarkData,
        is_public: false,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to save to cloud')
    }

    return await response.json()
  }

  const downloadAsFile = () => {
    const blob = new Blob([JSON.stringify(idiomarkData, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getStateIcon = () => {
    switch (saveState) {
      case 'saving':
        return <Loader2 className="w-4 h-4 animate-spin" />
      case 'success':
        return <CheckCircle className="w-4 h-4" />
      case 'error':
        return <AlertCircle className="w-4 h-4" />
      default:
        return isAuthenticated ? <Cloud className="w-4 h-4" /> : <Download className="w-4 h-4" />
    }
  }

  const getStateText = () => {
    switch (saveState) {
      case 'saving':
        return 'Saving...'
      case 'success':
        return isAuthenticated ? 'Saved to Cloud' : 'Downloaded'
      case 'error':
        return 'Failed'
      default:
        return isAuthenticated ? 'Save to Cloud' : 'Download'
    }
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {/* Primary Save Button */}
      <div className="flex gap-2">
        {/* Cloud Save - Authenticated users only */}
        {isAuthenticated && (
          <Button
            onClick={() => handleSave('cloud')}
            disabled={disabled || saveState === 'saving'}
            variant={variant}
            size={size}
            className={cn(
              'flex-1 gap-2 font-mono-display text-sm uppercase tracking-wider',
              saveState === 'success' && 'bg-primary text-background',
              saveState === 'error' && 'bg-destructive text-destructive-foreground'
            )}
          >
            {getStateIcon()}
            <span>{getStateText()}</span>
          </Button>
        )}

        {/* Download Button - Guests or optional for authenticated */}
        <Button
          onClick={() => handleSave('download')}
          disabled={disabled || saveState === 'saving'}
          variant={isAuthenticated ? 'outline' : variant}
          size={size}
          className={cn(
            'gap-2 font-mono-display text-sm uppercase tracking-wider',
            !isAuthenticated && saveState === 'success' && 'bg-primary text-background',
            !isAuthenticated && saveState === 'error' && 'bg-destructive text-destructive-foreground'
          )}
        >
          {isAuthenticated ? (
            <>
              <Download className="w-4 h-4" />
              {saveState === 'idle' && 'Download .Idiomark'}
            </>
          ) : (
            <>
              {getStateIcon()}
              <span>{getStateText()}</span>
            </>
          )}
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-2 px-3 py-2 bg-destructive/10 border border-destructive/30 rounded-md text-destructive text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Info Text - Guest mode */}
      {!isAuthenticated && saveState === 'idle' && (
        <div className="flex items-start gap-2 px-3 py-2 bg-accent/10 border border-accent/30 rounded-md">
          <Cloud className="w-4 h-4 flex-shrink-0 text-accent" />
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Create a free account</strong> to save your profile to encrypted cloud storage.
            Your data is protected with AES-256-GCM encryption only you can access.
          </p>
        </div>
      )}

      {/* Success Message */}
      {saveState === 'success' && (
        <div className="flex items-start gap-2 px-3 py-2 bg-primary/10 border border-primary/30 rounded-md text-primary text-sm">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>
            {isAuthenticated
              ? 'Profile saved to encrypted cloud storage. Access it anytime from your account.'
              : 'Profile downloaded. Keep this .idiomark file safe — it contains your digital personality.'}
          </span>
        </div>
      )}

      {/* Guest Session Info - For debugging */}
      {guestSession && !isAuthenticated && (
        <div className="text-xs text-muted-foreground mt-1">
          Guest session: {guestSession.id?.slice(0, 8)}...
          {guestSession.idiomarkData && ' • Has Idiomark data'}
          {guestSession.results && ' • Has results'}
        </div>
      )}
    </div>
  )
}
