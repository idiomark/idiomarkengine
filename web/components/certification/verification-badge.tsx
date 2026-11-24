'use client'

import { useState, useEffect } from 'react'
import { CertificationBadge, CertificationLevel } from './certification-badge'
import { CheckCircle2, XCircle, AlertCircle, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VerificationBadgeProps {
  implementationId: string
  implementationName?: string
  showLink?: boolean
  className?: string
}

export function VerificationBadge({
  implementationId,
  implementationName,
  showLink = true,
  className
}: VerificationBadgeProps) {
  const [status, setStatus] = useState<{
    level: CertificationLevel
    loading: boolean
    data?: any
  }>({
    level: 'pending',
    loading: true
  })

  useEffect(() => {
    async function verify() {
      try {
        const response = await fetch(`/api/certification/verify/${implementationId}`)
        if (response.ok) {
          const data = await response.json()
          setStatus({
            level: data.certification?.level || 'not-found',
            loading: false,
            data
          })
        } else {
          setStatus({ level: 'not-found', loading: false })
        }
      } catch {
        setStatus({ level: 'not-found', loading: false })
      }
    }

    verify()
  }, [implementationId])

  if (status.loading) {
    return (
      <div className={cn('inline-flex items-center gap-2 text-sm text-muted-foreground', className)}>
        <AlertCircle className="w-4 h-4 animate-pulse" />
        <span>Verifying certification...</span>
      </div>
    )
  }

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <CertificationBadge
        level={status.level}
        implementationName={implementationName}
        version={status.data?.certification?.version}
        variant="minimal"
      />
      {showLink && status.level !== 'not-found' && (
        <a
          href={`/certification/${implementationId}`}
          target="_blank"
          rel="noopener"
          className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
        >
          <ExternalLink className="w-3 h-3" />
          Verify
        </a>
      )}
    </div>
  )
}

// Static badge for README usage (returns markdown)
export function CertificationMarkdown(id: string, level: CertificationLevel) {
  const badgeUrl = `https://idiomark.protocol/api/badges/${id}`
  const linkUrl = `https://idiomark.protocol/certification/${id}`

  return `[![Idiomark Certified](${badgeUrl})](${linkUrl})`
}
