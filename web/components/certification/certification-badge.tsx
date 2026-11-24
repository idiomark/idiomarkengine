'use client'

import { HTMLAttributes } from 'react'
import { Shield, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type CertificationLevel = 'bronze' | 'silver' | 'gold' | 'official' | 'pending' | 'revoked' | 'not-found'

interface CertificationBadgeProps extends HTMLAttributes<HTMLDivElement> {
  level: CertificationLevel
  implementationName?: string
  version?: string
  showIcon?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'minimal' | 'full'
}

const LEVEL_CONFIG = {
  bronze: {
    label: 'Bronze Certified',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50 dark:bg-amber-950/30',
    borderColor: 'border-amber-200 dark:border-amber-800',
    badge: '🥉',
    gradient: 'from-amber-600 to-amber-800'
  },
  silver: {
    label: 'Silver Certified',
    color: 'text-gray-500',
    bgColor: 'bg-gray-50 dark:bg-gray-950/30',
    borderColor: 'border-gray-200 dark:border-gray-800',
    badge: '🥈',
    gradient: 'from-gray-400 to-gray-600'
  },
  gold: {
    label: 'Gold Certified',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50 dark:bg-yellow-950/30',
    borderColor: 'border-yellow-200 dark:border-yellow-800',
    badge: '🥇',
    gradient: 'from-yellow-500 to-yellow-700'
  },
  official: {
    label: 'Official Implementation',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50 dark:bg-violet-950/30',
    borderColor: 'border-violet-200 dark:border-violet-800',
    badge: '⭐',
    gradient: 'from-violet-500 to-purple-700'
  },
  pending: {
    label: 'Certification Pending',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    borderColor: 'border-blue-200 dark:border-blue-800',
    badge: '⏳',
    gradient: 'from-blue-500 to-blue-700'
  },
  revoked: {
    label: 'Certification Revoked',
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-950/30',
    borderColor: 'border-red-200 dark:border-red-800',
    badge: '❌',
    gradient: 'from-red-500 to-red-700'
  },
  'not-found': {
    label: 'Not Certified',
    color: 'text-gray-400',
    bgColor: 'bg-gray-50 dark:bg-gray-950/30',
    borderColor: 'border-gray-200 dark:border-gray-800',
    badge: '—',
    gradient: 'from-gray-400 to-gray-600'
  }
}

const SIZE_CLASSES = {
  sm: 'text-xs px-2 py-1 gap-1.5',
  md: 'text-sm px-3 py-1.5 gap-2',
  lg: 'text-base px-4 py-2 gap-2'
}

export function CertificationBadge({
  level,
  implementationName,
  version,
  showIcon = true,
  size = 'md',
  variant = 'default',
  className,
  ...props
}: CertificationBadgeProps) {
  const config = LEVEL_CONFIG[level]

  if (variant === 'minimal') {
    return (
      <div
        className={cn(
          'inline-flex items-center rounded-md font-medium',
          config.color,
          config.bgColor,
          className
        )}
        {...props}
      >
        <span className="mr-1">{config.badge}</span>
        <span>{config.label}</span>
      </div>
    )
  }

  if (variant === 'full') {
    return (
      <div
        className={cn(
          'flex items-center gap-4 p-4 rounded-lg border bg-gradient-to-r',
          config.bgColor,
          config.borderColor,
          'bg-gradient-to-r',
          config.gradient,
          'text-white shadow-lg',
          className
        )}
        {...props}
      >
        {showIcon && (
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            {level === 'revoked' || level === 'not-found' ? (
              <XCircle className="w-5 h-5" />
            ) : level === 'pending' ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
          </div>
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">{config.badge}</span>
            <span className="font-semibold">{implementationName || 'Idiomark'}</span>
          </div>
          <div className="text-sm opacity-90">{config.label}</div>
          {version && <div className="text-xs opacity-70 mt-0.5">Version {version}</div>}
        </div>
        <Shield className="w-6 h-6 opacity-50" />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border font-medium transition-colors',
        SIZE_CLASSES[size],
        config.color,
        config.bgColor,
        config.borderColor,
        className
      )}
      {...props}
    >
      {showIcon && (
        <span className="flex-shrink-0 text-sm">{config.badge}</span>
      )}
      <span>{config.label}</span>
      {version && <span className="text-xs opacity-60 ml-1">v{version}</span>}
    </div>
  )
}

// Hook for fetching certification status
export async function getCertificationStatus(
  implementationId: string
): Promise<{ level: CertificationLevel; data?: any }> {
  try {
    const response = await fetch(
      `https://idiomark.protocol/api/certification/verify/${implementationId}`
    )
    if (response.ok) {
      const data = await response.json()
      return { level: data.certification?.level || 'not-found', data }
    }
    return { level: 'not-found' }
  } catch {
    return { level: 'not-found' }
  }
}
