'use client'

import React, { useState } from 'react'
import { X, Gift, Lightbulb, Handshake, Repeat, Gamepad2, Info } from 'lucide-react'
import { CrystalTierDisplay, type CrystalType, CRYSTAL_TIERS } from './CrystalTierDisplay'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export type TransferType = 'gift' | 'tip' | 'payment' | 'trade' | 'challenge'

export interface TransferTypeOption {
  type: TransferType
  emoji: string
  label: string
  description: string
  placeholder: string
}

export const TRANSFER_TYPES: Record<TransferType, TransferTypeOption> = {
  gift: {
    type: 'gift',
    emoji: '🎁',
    label: 'Gift',
    description: '"Here, have some crystals"',
    placeholder: 'Thanks for being awesome!',
  },
  tip: {
    type: 'tip',
    emoji: '💡',
    label: 'Tip',
    description: '"This post helped me"',
    placeholder: 'Great contribution!',
  },
  payment: {
    type: 'payment',
    emoji: '🤝',
    label: 'Payment',
    description: '"For services rendered"',
    placeholder: 'Payment for...',
  },
  trade: {
    type: 'trade',
    emoji: '🔄',
    label: 'Trade',
    description: '"User-initiated exchange"',
    placeholder: 'Exchange for...',
  },
  challenge: {
    type: 'challenge',
    emoji: '🎮',
    label: 'Challenge',
    description: '"Bet you can\'t beat my score"',
    placeholder: 'I bet you...',
  },
}

interface TransferModalProps {
  isOpen: boolean
  onClose: () => void
  userBalance: Record<CrystalType, number>
  onTransfer?: (params: {
    to: string
    amount: number
    crystalType: CrystalType
    type: TransferType
    note?: string
    isPublic: boolean
  }) => Promise<void>
}

export function TransferModal({
  isOpen,
  onClose,
  userBalance,
  onTransfer,
}: TransferModalProps) {
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [crystalType, setCrystalType] = useState<CrystalType>('sparkle')
  const [transferType, setTransferType] = useState<TransferType>('gift')
  const [note, setNote] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reset form on open
  React.useEffect(() => {
    if (isOpen) {
      setTo('')
      setAmount('')
      setCrystalType('sparkle')
      setTransferType('gift')
      setNote('')
      setIsPublic(true)
      setError(null)
    }
  }, [isOpen])

  if (!isOpen) return null

  const currentBalance = userBalance[crystalType] || 0
  const transferTypeInfo = TRANSFER_TYPES[transferType]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Validation
    if (!to.trim()) {
      setError('Please enter a recipient')
      return
    }

    if (!amount || parseInt(amount) <= 0) {
      setError('Please enter a valid amount')
      return
    }

    const amountNum = parseInt(amount)
    if (amountNum > currentBalance) {
      setError(`Insufficient ${CRYSTAL_TIERS[crystalType].label}`)
      return
    }

    // Validate transfer-specific constraints
    if (transferType === 'gift' && amountNum < 10) {
      setError('Minimum gift amount is 10 ✨')
      return
    }

    if (note.length > 280) {
      setError('Note must be 280 characters or less')
      return
    }

    // Extract username (remove @ if present)
    const recipient = to.replace(/^@/, '').trim()

    if (!onTransfer) return

    setLoading(true)
    try {
      await onTransfer({
        to: recipient,
        amount: amountNum,
        crystalType,
        type: transferType,
        note: note.trim() || undefined,
        isPublic,
      })
      onClose()
    } catch (err: any) {
      setError(err.message || 'Transfer failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-card border border-border/30 archive-border-thick rounded-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/30 bg-muted/10">
          <div>
            <h3 className="font-display text-lg text-foreground">Send Crystals</h3>
            <p className="font-mono text-xs text-muted-foreground/60 uppercase tracking-wider">
              P2P Transfer
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted/20 rounded-sm transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-muted-foreground/60" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Recipient */}
          <div>
            <Label htmlFor="to" className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
              Recipient
            </Label>
            <div className="relative mt-1.5">
              <Input
                id="to"
                type="text"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="@username"
                className="font-mono text-sm"
                disabled={loading}
              />
            </div>
          </div>

          {/* Amount & Type */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount" className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
                Amount
              </Label>
              <Input
                id="amount"
                type="number"
                min="1"
                max={currentBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="50"
                className="font-mono text-sm mt-1.5"
                disabled={loading}
              />
              <p className="font-mono text-[10px] text-muted-foreground/40 mt-1">
                Available: {currentBalance.toLocaleString()} {CRYSTAL_TIERS[crystalType].shortLabel}
              </p>
            </div>

            <div>
              <Label htmlFor="type" className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
                Crystal Type
              </Label>
              <select
                id="type"
                value={crystalType}
                onChange={(e) => setCrystalType(e.target.value as CrystalType)}
                className="w-full mt-1.5 px-3 py-2 font-mono text-sm bg-background border border-border/30 rounded-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                disabled={loading}
              >
                {Object.entries(CRYSTAL_TIERS).map(([key, tier]) => (
                  <option key={key} value={key}>
                    {tier.emoji} {tier.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Transfer Type Selection */}
          <div>
            <Label className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
              Transfer Type
            </Label>
            <div className="grid grid-cols-5 gap-2 mt-1.5">
              {Object.entries(TRANSFER_TYPES).map(([key, info]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTransferType(key as TransferType)}
                  className={`p-2 rounded-sm border transition-all ${
                    transferType === key
                      ? 'bg-primary/20 border-primary/50 shadow-[0_0_10px_rgba(201,168,108,0.3)]'
                      : 'bg-muted/5 border-border/20 hover:bg-muted/10'
                  }`}
                  disabled={loading}
                  title={info.description}
                >
                  <span className="text-lg">{info.emoji}</span>
                </button>
              ))}
            </div>
            <p className="font-mono text-xs text-muted-foreground/60 mt-2 text-center">
              {transferTypeInfo.label}: {transferTypeInfo.description}
            </p>
          </div>

          {/* Note */}
          <div>
            <Label htmlFor="note" className="font-mono text-xs uppercase tracking-wider text-muted-foreground/60">
              Note <span className="text-muted-foreground/40">(optional)</span>
            </Label>
            <Input
              id="note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={transferTypeInfo.placeholder}
              maxLength={280}
              className="font-mono text-sm mt-1.5"
              disabled={loading}
            />
            <p className="font-mono text-[10px] text-muted-foreground/40 mt-1 text-right">
              {note.length}/280
            </p>
          </div>

          {/* Public Transfer Toggle */}
          <div className="flex items-center justify-between p-3 bg-muted/10 border border-border/20 rounded-sm">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-primary/60" />
              <span className="font-mono text-xs text-foreground">
                Public transfer
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="sr-only peer"
                disabled={loading}
              />
              <div className="w-9 h-5 bg-muted/30 peer-focus:outline-none peer-focus:ring-1 peer-focus:ring-primary/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary/50"></div>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-sm">
              <p className="font-mono text-xs text-destructive">{error}</p>
            </div>
          )}

          {/* Preview */}
          {amount && !error && (
            <div className="p-3 bg-muted/10 border border-border/20 rounded-sm">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60 mb-2">
                Preview
              </p>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-foreground">
                  {to ? `@${to.replace(/^@/, '')}` : '[recipient]'}
                </span>
                <CrystalTierDisplay type={crystalType} amount={parseInt(amount) || 0} compact />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="flex-1 font-mono text-xs uppercase tracking-wider"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !amount || !to}
              className="flex-1 font-mono text-xs uppercase tracking-wider"
              style={{
                backgroundColor: '#C9A86C',
                color: '#0F1115',
              }}
            >
              {loading ? 'Sending...' : `Send ${amount || 0} ${CRYSTAL_TIERS[crystalType].emoji}`}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
