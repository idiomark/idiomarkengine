'use client'

import { cn } from '@/lib/utils'

interface DomainData {
  name: string
  confidence: number
}

interface DomainBarChartProps {
  data: DomainData[]
  className?: string
}

export function DomainBarChart({ data, className }: DomainBarChartProps) {
  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-primary'
    if (confidence >= 0.6) return 'bg-primary/80'
    return 'bg-primary/60'
  }

  return (
    <div className={cn('space-y-4', className)}>
      {data.map((item) => (
        <div key={item.name} className="space-y-2">
          <div className="flex justify-between items-center font-mono-display text-sm">
            <span className="text-muted-foreground uppercase tracking-wide">{item.name}</span>
            <span className="text-primary">
              {Math.round(item.confidence * 100)}%
            </span>
          </div>
          <div className="relative h-2 bg-secondary/50 border border-primary/10 rounded-none overflow-hidden">
            <div
              className={cn(
                'absolute top-0 left-0 h-full transition-all duration-500 rounded-none',
                getConfidenceColor(item.confidence)
              )}
              style={{ width: `${item.confidence * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
