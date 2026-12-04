'use client'

import { cn } from '@/lib/utils'

interface ValueData {
  name: string
  sentiment: 'positive' | 'negative' | 'neutral'
  confidence: number
}

interface ValuesWordCloudProps {
  values: ValueData[]
  className?: string
}

export function ValuesWordCloud({ values, className }: ValuesWordCloudProps) {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return {
          bg: 'bg-sepia-tint hover:bg-sepia-tint',
          border: 'border-sepia hover:border-sepia',
          text: 'text-sepia-deep dark:text-sepia'
        }
      case 'negative':
        return {
          bg: 'bg-destructive/10 hover:bg-destructive/20',
          border: 'border-destructive/20 hover:border-destructive/40',
          text: 'text-destructive'
        }
      default:
        return {
          bg: 'bg-card hover:bg-card',
          border: 'border-border hover:border-muted-foreground/50',
          text: 'text-muted-foreground'
        }
    }
  }

  const getSize = (confidence: number) => {
    if (confidence >= 0.8) return 'text-lg px-4 py-2'
    if (confidence >= 0.6) return 'text-base px-3 py-1.5'
    return 'text-sm px-3 py-1'
  }

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {values.map((value) => {
        const colors = getSentimentColor(value.sentiment)
        return (
          <div
            key={value.name}
            className={cn(
              'rounded-none border transition-colors duration-200 cursor-default font-mono',
              colors.bg,
              colors.border,
              getSize(value.confidence)
            )}
          >
            <span className={cn('font-medium capitalize tracking-wide', colors.text)}>
              {value.name}
            </span>
            <span className={cn('ml-1 text-xs opacity-70', colors.text)}>
              {Math.round(value.confidence * 100)}%
            </span>
          </div>
        )
      })}
    </div>
  )
}
