'use client'

import React, { useState } from 'react'
import { CrystalTierDisplay, type CrystalType } from './CrystalTierDisplay'
import { ChevronDown, ChevronUp, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface CrystalTransaction {
  id: string
  type: 'earned' | 'spent' | 'received' | 'sent'
  crystalType: CrystalType
  amount: number
  source: string
  description?: string
  timestamp: Date
  txHash?: string
}

interface CrystalLedgerProps {
  transactions: CrystalTransaction[]
  loading?: boolean
  onLoadMore?: () => void
  hasMore?: boolean
}

export function CrystalLedger({
  transactions,
  loading = false,
  onLoadMore,
  hasMore = false,
}: CrystalLedgerProps) {
  const [filter, setFilter] = useState<'all' | 'earned' | 'spent' | 'transfers'>('all')
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

  // Group transactions by date
  const groupedTransactions = React.useMemo(() => {
    const groups: Record<string, CrystalTransaction[]> = {}

    transactions
      .filter((tx) => {
        if (filter === 'all') return true
        if (filter === 'earned') return tx.type === 'earned'
        if (filter === 'spent') return tx.type === 'spent'
        if (filter === 'transfers') return tx.type === 'received' || tx.type === 'sent'
        return true
      })
      .forEach((tx) => {
        const date = new Date(tx.timestamp)
        const today = new Date()
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)

        let dateKey: string
        if (date.toDateString() === today.toDateString()) {
          dateKey = 'Today'
        } else if (date.toDateString() === yesterday.toDateString()) {
          dateKey = 'Yesterday'
        } else {
          dateKey = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
          })
        }

        if (!groups[dateKey]) {
          groups[dateKey] = []
        }
        groups[dateKey].push(tx)
      })

    return groups
  }, [transactions, filter])

  // Calculate totals for each date group
  const getGroupTotal = (txs: CrystalTransaction[]) => {
    return txs.reduce((sum, tx) => {
      if (tx.type === 'earned' || tx.type === 'received') {
        return sum + tx.amount
      }
      return sum
    }, 0)
  }

  const toggleGroup = (dateKey: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(dateKey)) {
        next.delete(dateKey)
      } else {
        next.add(dateKey)
      }
      return next
    })
  }

  const getTransactionIcon = (tx: CrystalTransaction) => {
    switch (tx.type) {
      case 'earned':
        return '✓'
      case 'spent':
        return '−'
      case 'received':
        return '↓'
      case 'sent':
        return '↑'
      default:
        return '•'
    }
  }

  const getTransactionColor = (tx: CrystalTransaction) => {
    switch (tx.type) {
      case 'earned':
        return 'text-primary/60'
      case 'spent':
        return 'text-destructive/60'
      case 'received':
        return 'text-primary/60'
      case 'sent':
        return 'text-muted-foreground/40'
      default:
        return 'text-muted-foreground/40'
    }
  }

  return (
    <div className="border border-border/30 bg-card/70 backdrop-blur-sm p-6 rounded-sm archive-border">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-light text-lg text-foreground">
            Crystal Ledger
          </h3>
          <p className="font-mono text-xs text-muted-foreground/60 uppercase tracking-wider">
            Transaction History
          </p>
        </div>

        {/* Filter Button */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="font-mono text-xs uppercase tracking-wider"
            onClick={() => {
              const filters: Array<'all' | 'earned' | 'spent' | 'transfers'> = ['all', 'earned', 'spent', 'transfers']
              const currentIndex = filters.indexOf(filter)
              const nextIndex = (currentIndex + 1) % filters.length
              setFilter(filters[nextIndex])
            }}
          >
            <Filter className="w-3 h-3 mr-2" />
            {filter}
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {loading && transactions.length === 0 && (
        <div className="animate-pulse space-y-4">
          <div className="h-16 bg-muted/20 rounded-sm" />
          <div className="h-16 bg-muted/20 rounded-sm" />
          <div className="h-16 bg-muted/20 rounded-sm" />
        </div>
      )}

      {/* Empty State */}
      {!loading && transactions.length === 0 && (
        <div className="text-center py-12">
          <p className="font-mono text-sm text-muted-foreground/60">
            No transactions yet. Start earning crystals!
          </p>
        </div>
      )}

      {/* Transaction Groups */}
      {!loading && Object.entries(groupedTransactions).length > 0 && (
        <div className="space-y-6">
          {Object.entries(groupedTransactions).map(([dateKey, txs]) => {
            const isExpanded = expandedGroups.has(dateKey) || dateKey === 'Today'
            const groupTotal = getGroupTotal(txs)

            return (
              <div key={dateKey} className="border border-border/20 rounded-sm overflow-hidden">
                {/* Date Header */}
                <button
                  onClick={() => toggleGroup(dateKey)}
                  className="w-full flex items-center justify-between p-3 bg-muted/10 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-foreground">{dateKey}</span>
                    {groupTotal > 0 && (
                      <span className="font-mono text-xs" style={{ color: '#C9A86C' }}>
                        +{groupTotal}
                      </span>
                    )}
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground/40" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground/40" />
                  )}
                </button>

                {/* Transactions */}
                {isExpanded && (
                  <div className="divide-y divide-border/10">
                    {txs.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-3 hover:bg-muted/5 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className={`text-sm ${getTransactionColor(tx)}`}>
                            {getTransactionIcon(tx)}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="font-mono text-sm text-foreground truncate">
                              {tx.source}
                            </p>
                            {tx.description && (
                              <p className="font-mono text-xs text-muted-foreground/60 truncate">
                                {tx.description}
                              </p>
                            )}
                            <p className="font-mono text-[10px] text-muted-foreground/40">
                              {new Date(tx.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono text-sm ${
                              tx.type === 'spent' || tx.type === 'sent' ? 'text-destructive/80' : ''
                            }`}
                          >
                            {tx.type === 'spent' || tx.type === 'sent' ? '−' : '+'}
                            {tx.amount}
                          </span>
                          <CrystalTierDisplay type={tx.crystalType} amount={tx.amount} compact />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Load More */}
      {hasMore && onLoadMore && (
        <div className="mt-6 text-center">
          <Button
            variant="outline"
            size="sm"
            onClick={onLoadMore}
            disabled={loading}
            className="font-mono text-xs uppercase tracking-wider"
          >
            {loading ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}
    </div>
  )
}
