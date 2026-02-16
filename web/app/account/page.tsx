'use client'

/**
 * Account Management Page
 *
 * Protected page for authenticated users to manage:
 * - Profile settings (email, password)
 * - Billing information (tier, usage)
 * - Handles OAuth callback redirects
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/providers/auth-provider'
import { checkOAuthCallback } from '@/lib/auth-session'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  Settings,
  CreditCard,
  User,
  Mail,
  Shield,
  Activity,
  Zap,
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  Download,
} from 'lucide-react'

type TabType = 'settings' | 'billing'

interface UsageStats {
  extracts: { used: number; limit: number; reset: string }
  chatRequests: { used: number; limit: number; reset: string }
  storage: { used: number; limit: number; unit: string }
}

interface AccountSettings {
  email: string
  currentPassword: string
  newPassword: string
  confirmPassword: string
  marketingConsent: boolean
}

export default function AccountPage() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>('settings')
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle')

  // Settings form state
  const [settings, setSettings] = useState<AccountSettings>({
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    marketingConsent: false,
  })

  // Billing state (mock data - will come from API)
  const [usage, setUsage] = useState<UsageStats>({
    extracts: { used: 12, limit: 100, reset: '2025-03-01' },
    chatRequests: { used: 847, limit: 1000, reset: '2025-02-13' },
    storage: { used: 2.4, limit: 10, unit: 'GB' },
  })

  // Handle OAuth callback or redirect to home if not authenticated
  useEffect(() => {
    // Check for OAuth callback first
    const wasOAuthCallback = checkOAuthCallback()
    if (wasOAuthCallback) {
      // OAuth callback was processed, page will re-render with authenticated state
      return
    }

    if (!isLoading && !isAuthenticated) {
      router.push('/')
    }
  }, [isLoading, isAuthenticated, router])

  // Still loading auth state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  // Not authenticated (will redirect)
  if (!isAuthenticated) {
    return null
  }

  const handleSaveSettings = async () => {
    setIsSaving(true)
    setSaveStatus('idle')

    try {
      // Validate password confirmation
      if (settings.newPassword && settings.newPassword !== settings.confirmPassword) {
        setSaveStatus('error')
        setIsSaving(false)
        return
      }

      // TODO: Call API to update settings
      // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/settings`, {
      //   method: 'PATCH',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${getSessionToken()}`,
      //   },
      //   body: JSON.stringify({
      //     currentPassword: settings.currentPassword,
      //     newPassword: settings.newPassword,
      //     marketingConsent: settings.marketingConsent,
      //   }),
      // })

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      setSaveStatus('success')
      setSettings({
        ...settings,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })

      // Clear success message after 3 seconds
      setTimeout(() => setSaveStatus('idle'), 3000)
    } catch (error) {
      console.error('Failed to save settings:', error)
      setSaveStatus('error')
    } finally {
      setIsSaving(false)
    }
  }

  const getUsagePercentage = (used: number, limit: number) => {
    return Math.min((used / limit) * 100, 100)
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-destructive'
    if (percentage >= 70) return 'text-accent'
    return 'text-primary'
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-16">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="w-20 h-20 bg-primary/10 archive-border flex items-center justify-center">
              <User className="w-10 h-10 text-primary" strokeWidth={1} />
            </div>
            <div className="text-center">
              <h1 className="font-display text-3xl md:text-4xl font-light mb-2">
                Account <span className="italic text-primary">Settings</span>
              </h1>
              <p className="font-mono-display text-xs text-muted-foreground tracking-wider">
                {user?.email}
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center">
            <div className="inline-flex gap-1 p-1 bg-card/50 rounded-lg archive-border">
              <button
                onClick={() => setActiveTab('settings')}
                className={`
                  flex items-center gap-2 px-6 py-2.5 rounded-md font-mono-display text-xs uppercase tracking-wider transition-all duration-300
                  ${activeTab === 'settings'
                    ? 'bg-primary text-background shadow-lg'
                    : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                  }
                `}
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>
              <button
                onClick={() => setActiveTab('billing')}
                className={`
                  flex items-center gap-2 px-6 py-2.5 rounded-md font-mono-display text-xs uppercase tracking-wider transition-all duration-300
                  ${activeTab === 'billing'
                    ? 'bg-primary text-background shadow-lg'
                    : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                  }
                `}
              >
                <CreditCard className="w-4 h-4" />
                Billing
              </button>
            </div>
          </div>
        </div>

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Profile Information Card */}
            <div className="p-6 border-2 border-border/50 rounded-lg bg-card/30 aged-paper">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-primary/20">
                <div className="w-8 h-8 bg-primary/10 archive-border flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-light">Profile Information</h2>
                  <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
                    MANAGE_YOUR_IDENTITY
                  </p>
                </div>
              </div>

              {/* Email (read-only for now) */}
              <div className="space-y-2 mb-4">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  Email Address
                </label>
                <div className="px-4 py-2.5 bg-background/50 border border-border/50 rounded-md font-mono-display text-sm">
                  {settings.email}
                </div>
              </div>

              {/* Current Password */}
              <div className="space-y-2 mb-4">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4" />
                  Current Password
                </label>
                <input
                  type="password"
                  value={settings.currentPassword}
                  onChange={(e) => setSettings({ ...settings, currentPassword: e.target.value })}
                  placeholder="Enter current password to save changes"
                  className="w-full px-4 py-2.5 bg-background/50 border border-border/50 rounded-md font-mono-display text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50 transition-colors"
                />
              </div>

              {/* New Password */}
              <div className="space-y-2 mb-4">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4" />
                  New Password
                </label>
                <input
                  type="password"
                  value={settings.newPassword}
                  onChange={(e) => setSettings({ ...settings, newPassword: e.target.value })}
                  placeholder="Leave empty to keep current password"
                  className="w-full px-4 py-2.5 bg-background/50 border border-border/50 rounded-md font-mono-display text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50 transition-colors"
                />
              </div>

              {/* Confirm Password */}
              <div className="space-y-2 mb-6">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4" />
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={settings.confirmPassword}
                  onChange={(e) => setSettings({ ...settings, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                  className="w-full px-4 py-2.5 bg-background/50 border border-border/50 rounded-md font-mono-display text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50 transition-colors"
                />
                {settings.newPassword && settings.confirmPassword && settings.newPassword !== settings.confirmPassword && (
                  <p className="text-destructive text-xs font-mono-display mt-1">Passwords do not match</p>
                )}
              </div>

              {/* Marketing Consent */}
              <div className="flex items-center gap-3 p-3 bg-background/30 rounded-md border border-border/30 mb-6">
                <input
                  type="checkbox"
                  id="marketing"
                  checked={settings.marketingConsent}
                  onChange={(e) => setSettings({ ...settings, marketingConsent: e.target.checked })}
                  className="w-4 h-4 rounded border-border bg-background text-primary focus:ring-2 focus:ring-primary/50"
                />
                <label htmlFor="marketing" className="text-sm text-muted-foreground cursor-pointer">
                  Receive product updates and marketing communications
                </label>
              </div>

              {/* Save Button & Status */}
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleSaveSettings}
                  disabled={isSaving || !settings.currentPassword}
                  className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-2.5 rounded-lg archive-border"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>

                {saveStatus === 'success' && (
                  <div className="flex items-center gap-2 text-primary text-sm font-mono-display">
                    <CheckCircle className="w-4 h-4" />
                    Settings saved successfully
                  </div>
                )}

                {saveStatus === 'error' && (
                  <div className="flex items-center gap-2 text-destructive text-sm font-mono-display">
                    <XCircle className="w-4 h-4" />
                    Failed to save settings
                  </div>
                )}
              </div>
            </div>

            {/* Danger Zone Card */}
            <div className="p-6 border-2 border-destructive/30 rounded-lg bg-destructive/5">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                <div>
                  <h3 className="font-display text-base font-light text-destructive">Danger Zone</h3>
                  <p className="font-mono-display text-[10px] text-destructive/70 uppercase tracking-wider">
                    IRREVERSIBLE_ACTIONS
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <Button
                variant="outline"
                className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground font-mono-display text-sm px-6 py-2.5 rounded-lg transition-all"
              >
                Delete Account
              </Button>
            </div>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === 'billing' && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Current Plan Card */}
            <div className="p-6 border-2 border-primary/30 rounded-lg bg-primary/5 aged-paper">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/10 archive-border flex items-center justify-center">
                    <Zap className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-light">Current Plan</h2>
                    <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
                      SUBSCRIPTION_STATUS
                    </p>
                  </div>
                </div>
                <div className="px-4 py-1.5 bg-primary/10 archive-border rounded-md">
                  <span className="font-mono-display text-xs text-primary uppercase tracking-wider">Free Tier</span>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div className="p-3 bg-background/50 rounded-md border border-border/30">
                  <div className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                    Extracts
                  </div>
                  <div className="font-display text-2xl font-light text-primary">
                    {usage.extracts.used}<span className="text-muted-foreground">/{usage.extracts.limit}</span>
                  </div>
                  <div className="font-mono-display text-[10px] text-muted-foreground mt-1">
                    Resets {usage.extracts.reset}
                  </div>
                </div>

                <div className="p-3 bg-background/50 rounded-md border border-border/30">
                  <div className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                    Chat Requests
                  </div>
                  <div className="font-display text-2xl font-light text-primary">
                    {usage.chatRequests.used}<span className="text-muted-foreground">/{usage.chatRequests.limit}</span>
                  </div>
                  <div className="font-mono-display text-[10px] text-muted-foreground mt-1">
                    Resets {usage.chatRequests.reset}
                  </div>
                </div>

                <div className="p-3 bg-background/50 rounded-md border border-border/30">
                  <div className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                    Storage
                  </div>
                  <div className="font-display text-2xl font-light text-primary">
                    {usage.storage.used}<span className="text-muted-foreground">/{usage.storage.limit}{usage.storage.unit}</span>
                  </div>
                  <div className="font-mono-display text-[10px] text-muted-foreground mt-1">
                    Encrypted profiles
                  </div>
                </div>
              </div>
            </div>

            {/* Usage Progress Bars */}
            <div className="p-6 border-2 border-border/50 rounded-lg bg-card/30">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-accent/10 brutal-border flex items-center justify-center">
                  <Activity className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h3 className="font-display text-base font-light">Usage This Month</h3>
                  <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
                    TRACKING_YOUR_ACTIVITY
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Extracts Usage */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                      Personality Extractions
                    </span>
                    <span className={`
                      font-mono-display text-xs uppercase tracking-wider
                      ${getUsageColor(getUsagePercentage(usage.extracts.used, usage.extracts.limit))}
                    `}>
                      {getUsagePercentage(usage.extracts.used, usage.extracts.limit).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 bg-background rounded-full overflow-hidden border border-border/30">
                    <div
                      className={`h-full transition-all duration-500 ${
                        getUsagePercentage(usage.extracts.used, usage.extracts.limit) >= 90
                          ? 'bg-destructive'
                          : getUsagePercentage(usage.extracts.used, usage.extracts.limit) >= 70
                          ? 'bg-accent'
                          : 'bg-primary'
                      }`}
                      style={{ width: `${getUsagePercentage(usage.extracts.used, usage.extracts.limit)}%` }}
                    />
                  </div>
                </div>

                {/* Chat Requests Usage */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                      Chat Requests
                    </span>
                    <span className={`
                      font-mono-display text-xs uppercase tracking-wider
                      ${getUsageColor(getUsagePercentage(usage.chatRequests.used, usage.chatRequests.limit))}
                    `}>
                      {getUsagePercentage(usage.chatRequests.used, usage.chatRequests.limit).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 bg-background rounded-full overflow-hidden border border-border/30">
                    <div
                      className={`h-full transition-all duration-500 ${
                        getUsagePercentage(usage.chatRequests.used, usage.chatRequests.limit) >= 90
                          ? 'bg-destructive'
                          : getUsagePercentage(usage.chatRequests.used, usage.chatRequests.limit) >= 70
                          ? 'bg-accent'
                          : 'bg-primary'
                      }`}
                      style={{ width: `${getUsagePercentage(usage.chatRequests.used, usage.chatRequests.limit)}%` }}
                    />
                  </div>
                </div>

                {/* Storage Usage */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                      Profile Storage
                    </span>
                    <span className={`
                      font-mono-display text-xs uppercase tracking-wider
                      ${getUsageColor(getUsagePercentage(usage.storage.used, usage.storage.limit))}
                    `}>
                      {getUsagePercentage(usage.storage.used, usage.storage.limit).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 bg-background rounded-full overflow-hidden border border-border/30">
                    <div
                      className={`h-full transition-all duration-500 ${
                        getUsagePercentage(usage.storage.used, usage.storage.limit) >= 90
                          ? 'bg-destructive'
                          : getUsagePercentage(usage.storage.used, usage.storage.limit) >= 70
                          ? 'bg-accent'
                          : 'bg-primary'
                      }`}
                      style={{ width: `${getUsagePercentage(usage.storage.used, usage.storage.limit)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Upgrade CTA */}
            <div className="p-6 border-2 border-accent/30 rounded-lg bg-accent/5 aged-paper">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-light mb-2">
                    Upgrade to <span className="italic text-accent">Preserve</span> Tier
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-md">
                    Get unlimited extractions, encrypted profile storage, and priority processing.
                    Preserve your digital personality forever.
                  </p>
                </div>
                <Button
                  className="bg-accent text-background hover:bg-primary font-mono-display text-sm px-8 py-3 rounded-lg brutal-border-thick emboss-raised hover-lift transition-all"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Upgrade Now
                </Button>
              </div>
            </div>

            {/* Billing History Card */}
            <div className="p-6 border-2 border-border/50 rounded-lg bg-card/30">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary/10 archive-border flex items-center justify-center">
                    <Download className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-light">Billing History</h3>
                    <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
                      INVOICES_AND_RECEIPTS
                    </p>
                  </div>
                </div>
              </div>

              {/* Empty State */}
              <div className="text-center py-8 px-4 bg-background/30 rounded-md border border-border/30">
                <p className="text-sm text-muted-foreground mb-4">
                  No billing history available for free tier accounts.
                </p>
                <p className="font-mono-display text-xs text-muted-foreground">
                  Upgrade to a paid tier to view detailed billing records
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
