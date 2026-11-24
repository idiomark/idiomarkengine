'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  CrystalBalanceCard,
  StreakTracker,
  CrystalLedger,
  TransferModal,
  type CrystalBalance,
  type CrystalTransaction,
  type StreakInfo,
  type TodayEarning,
} from '@/components/crystals'
import type { CrystalType } from '@/components/crystals'
import { ArrowLeft, Sparkles, Flame, Trophy, Zap } from 'lucide-react'

// Mock data for demonstration
const mockBalances: CrystalBalance = {
  sparkle: 5420,
  crystal: 125,
  prism: 12,
  orb: 2,
  star: 1,
}

const mockStreak: StreakInfo = {
  current: 7,
  longest: 14,
  frozen: false,
  nextCheckIn: new Date(Date.now() + 12 * 60 * 60 * 1000),
  canCheckIn: true,
}

const mockTodayEarnings: TodayEarning[] = [
  { amount: 50, crystalType: 'sparkle', source: 'Daily check-in' },
  { amount: 25, crystalType: 'sparkle', source: 'Forum post' },
  { amount: 100, crystalType: 'sparkle', source: 'Helped a user' },
]

const mockTransactions: CrystalTransaction[] = [
  {
    id: '1',
    type: 'earned',
    crystalType: 'sparkle',
    amount: 50,
    source: 'Daily check-in',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    type: 'earned',
    crystalType: 'sparkle',
    amount: 25,
    source: 'Forum post contribution',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: '3',
    type: 'received',
    crystalType: 'sparkle',
    amount: 100,
    source: 'Gift from @alice',
    description: 'Thanks for the help!',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: '4',
    type: 'earned',
    crystalType: 'crystal',
    amount: 50,
    source: 'Daily check-in',
    timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
  },
  {
    id: '5',
    type: 'sent',
    crystalType: 'sparkle',
    amount: 25,
    source: 'Tip to @bob',
    description: 'Great post!',
    timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000),
  },
]

export default function CrystalDemoPage() {
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false)
  const [transactions, setTransactions] = useState<CrystalTransaction[]>(mockTransactions)

  const handleCheckIn = async () => {
    // Simulate check-in API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    console.log('Check-in successful!')
  }

  const handleTransfer = async (params: {
    to: string
    amount: number
    crystalType: CrystalType
    type: string
    note?: string
    isPublic: boolean
  }) => {
    // Simulate transfer API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Add to transactions
    const newTx: CrystalTransaction = {
      id: Date.now().toString(),
      type: 'sent',
      crystalType: params.crystalType,
      amount: params.amount,
      source: `Sent to @${params.to}`,
      description: params.note,
      timestamp: new Date(),
    }

    setTransactions([newTx, ...transactions])
    console.log('Transfer successful!', params)
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      {/* Navigation */}
      <nav className="relative z-20 border-b border-border/40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-xs uppercase tracking-wider">Back to Idiomark</span>
          </Link>
          <div className="font-mono text-xs text-muted-foreground/60 uppercase tracking-wider">
            Protocol Demo
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Hero Header with Value Prop */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="font-mono text-xs text-primary uppercase tracking-wider">
              Proof of Contribution Protocol
            </span>
          </div>

          <h1 className="font-display font-light text-5xl md:text-6xl text-foreground mb-6 tracking-tight">
            Crystal Protocol
          </h1>

          <p className="font-body text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
            Earn crystals through meaningful contributions. Build streaks. Unlock rewards.
            <span className="text-primary"> The economic layer for the Idiomark ecosystem.</span>
          </p>

          {/* Value Proposition Cards */}
          <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            <div className="p-4 rounded-sm border border-border/40 bg-background/50 backdrop-blur-sm">
              <Flame className="w-6 h-6 text-orange-500 mx-auto mb-2" />
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-1">Daily Check-ins</h3>
              <p className="text-sm text-muted-foreground">Build streaks and earn milestone rewards</p>
            </div>
            <div className="p-4 rounded-sm border border-border/40 bg-background/50 backdrop-blur-sm">
              <Trophy className="w-6 h-6 text-primary mx-auto mb-2" />
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-1">5 Crystal Tiers</h3>
              <p className="text-sm text-muted-foreground">From Sparkles to Stars, collect them all</p>
            </div>
            <div className="p-4 rounded-sm border border-border/40 bg-background/50 backdrop-blur-sm">
              <Zap className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-1">P2P Transfers</h3>
              <p className="text-sm text-muted-foreground">Gift, tip, and trade with others</p>
            </div>
          </div>
        </div>

        {/* Demo Dashboard */}
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-1 h-px bg-border/40" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Interactive Demo
            </h2>
            <div className="flex-1 h-px bg-border/40" />
          </div>

          {/* Main Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Balance Card */}
            <CrystalBalanceCard
              balances={mockBalances}
              streak={mockStreak}
              todayEarnings={mockTodayEarnings}
            />

            {/* Streak Tracker */}
            <StreakTracker
              streak={mockStreak}
              onCheckIn={handleCheckIn}
            />
          </div>

          {/* Ledger */}
          <div className="mb-8">
            <CrystalLedger transactions={transactions} />
          </div>

        {/* Transfer Button */}
        <div className="text-center">
          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="px-6 py-3 rounded-sm bg-primary text-background font-mono text-xs uppercase tracking-wider hover:shadow-[0_0_20px_rgba(201,168,108,0.4)] hover:scale-[1.02] transition-all duration-300"
          >
            Send Crystals
          </button>
        </div>
      </div>

        {/* Getting Started Section */}
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-12">
            <div className="flex-1 h-px bg-border/40" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Getting Started
            </h2>
            <div className="flex-1 h-px bg-border/40" />
          </div>

          {/* Crystal Tiers Explanation */}
          <div className="mb-12">
            <h3 className="font-display text-2xl text-foreground mb-6 text-center">The Crystal Hierarchy</h3>
            <div className="grid grid-cols-5 gap-4">
              {[
                { emoji: '✨', name: 'Sparkle', value: '1×', color: '#E8D5A8', desc: 'Base unit' },
                { emoji: '💎', name: 'Crystal', value: '1K', color: '#C9A86C', desc: '1,000 Sparkles' },
                { emoji: '◇', name: 'Prism', value: '10K', color: '#8B7355', desc: '10,000 Sparkles' },
                { emoji: '🔮', name: 'Orb', value: '100K', color: '#5C7A6C', desc: '100,000 Sparkles' },
                { emoji: '⭐', name: 'Star', value: '1M', color: '#D4A574', desc: '1,000,000 Sparkles' },
              ].map((tier) => (
                <div
                  key={tier.name}
                  className="text-center p-4 rounded-sm border border-border/40 bg-background/50 hover:border-primary/30 transition-colors"
                >
                  <div className="text-3xl mb-2">{tier.emoji}</div>
                  <div className="font-mono text-xs uppercase tracking-wider text-foreground mb-1">{tier.name}</div>
                  <div className="font-mono text-xs text-primary mb-2">{tier.value}</div>
                  <div className="text-xs text-muted-foreground">{tier.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Ways to Earn */}
          <div className="mb-12">
            <h3 className="font-display text-2xl text-foreground mb-6 text-center">Ways to Earn Crystals</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { title: 'Daily Check-in', reward: '50 Sparkles', icon: '🔥', desc: 'Log in daily to build your streak' },
                { title: 'Forum Contributions', reward: '25-100 Sparkles', icon: '💬', desc: 'Help others, share knowledge' },
                { title: 'Code Review', reward: '100-500 Sparkles', icon: '👁️', desc: 'Review pull requests' },
                { title: 'Bug Reports', reward: '200-1000 Sparkles', icon: '🐛', desc: 'Find and report issues' },
                { title: 'Documentation', reward: '50-250 Sparkles', icon: '📚', desc: 'Improve guides and docs' },
                { title: 'Milestone Bonuses', reward: 'Varies', icon: '🏆', desc: 'Unlock achievements' },
              ].map((way) => (
                <div
                  key={way.title}
                  className="flex items-start gap-4 p-4 rounded-sm border border-border/40 bg-background/50"
                >
                  <span className="text-2xl">{way.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-mono text-xs uppercase tracking-wider text-foreground">{way.title}</h4>
                      <span className="font-mono text-xs text-primary">{way.reward}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{way.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transfer Types */}
          <div className="mb-12">
            <h3 className="font-display text-2xl text-foreground mb-6 text-center">P2P Transfer Types</h3>
            <div className="grid md:grid-cols-5 gap-4">
              {[
                { emoji: '🎁', type: 'Gift', desc: 'Here, have some crystals' },
                { emoji: '💡', type: 'Tip', desc: 'This post helped me' },
                { emoji: '🤝', type: 'Payment', desc: 'For services rendered' },
                { emoji: '🔄', type: 'Trade', desc: 'User-initiated exchange' },
                { emoji: '🎮', type: 'Challenge', desc: "Bet you can't beat my score" },
              ].map((transfer) => (
                <div
                  key={transfer.type}
                  className="text-center p-4 rounded-sm border border-border/40 bg-background/50 hover:border-primary/30 transition-colors"
                >
                  <div className="text-2xl mb-2">{transfer.emoji}</div>
                  <div className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">{transfer.type}</div>
                  <div className="text-xs text-muted-foreground italic">"{transfer.desc}"</div>
                </div>
              ))}
            </div>
          </div>

          {/* Streak Milestones */}
          <div>
            <h3 className="font-display text-2xl text-foreground mb-6 text-center">Streak Milestones</h3>
            <div className="p-6 rounded-sm border border-border/40 bg-background/50">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { days: 7, reward: '💎 +100 Crystals', frozen: '+1 Freeze Token' },
                  { days: 14, reward: '◇ +1 Prism', frozen: '+2 Freeze Tokens' },
                  { days: 30, reward: '🔮 +1 Orb', frozen: '+3 Freeze Tokens' },
                  { days: 100, reward: '⭐ +1 Star', frozen: '+5 Freeze Tokens' },
                ].map((milestone) => (
                  <div key={milestone.days} className="text-center">
                    <div className="font-display text-3xl text-primary mb-1">{milestone.days}</div>
                    <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-2">Days</div>
                    <div className="text-sm text-foreground mb-1">{milestone.reward}</div>
                    <div className="text-xs text-muted-foreground">{milestone.frozen}</div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-border/40 text-center">
                <p className="text-sm text-muted-foreground">
                  <span className="text-primary font-mono">Freeze Tokens</span> let you preserve your streak
                  when you miss a day. Use them wisely!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="relative z-10 border-t border-border/40 mt-16">
          <div className="max-w-6xl mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left">
                <p className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
                  Crystal Protocol • Proof of Contribution
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  The economic layer for Idiomark
                </p>
              </div>
              <div className="flex items-center gap-6">
                <Link href="/" className="font-mono text-xs text-muted-foreground hover:text-foreground transition-colors">
                  Idiomark Home
                </Link>
                <a href="https://docs.idiomark.xyz" target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-muted-foreground hover:text-foreground transition-colors">
                  Documentation
                </a>
                <a href="https://github.com/idiomark/idiomarkengine" target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-muted-foreground hover:text-foreground transition-colors">
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Transfer Modal */}
      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        userBalance={mockBalances}
        onTransfer={handleTransfer}
      />
    </div>
  )
}
