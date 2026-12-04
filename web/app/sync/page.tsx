'use client'

import { useState, useEffect, useRef } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { EarlyAccess } from '@/components/early-access'
import {
  Wifi,
  WifiOff,
  Users,
  Activity,
  Zap,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  Upload,
  Lock,
  Eye,
  EyeOff,
  Plus,
  Minus,
  RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SyncStatus {
  online: boolean
  connectionCount: number
  uptime: string
  serverStatus: 'operational' | 'degraded' | 'offline'
  lastSync?: string
}

interface PresenceStatus {
  status: 'online' | 'offline' | 'away' | 'busy'
  customMessage?: string
  showPresence: boolean
}

interface ActivityItem {
  id: string
  type: 'pull' | 'push' | 'join' | 'leave' | 'presence_change'
  user?: string
  timestamp: string
  description: string
  fileId?: string
}

interface Channel {
  id: string
  name: string
  subscribers: number
  active: boolean
  lastActivity: string
  subscribed: boolean
  encrypted: boolean
}

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default function SyncPage() {
  const [mounted, setMounted] = useState(false)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    online: true,
    connectionCount: 142,
    uptime: '99.97%',
    serverStatus: 'operational',
    lastSync: new Date().toISOString()
  })
  const [presence, setPresence] = useState<PresenceStatus>({
    status: 'online',
    showPresence: true
  })
  const [activities, setActivities] = useState<ActivityItem[]>([
    {
      id: '1',
      type: 'join',
      user: 'user_8x2k',
      timestamp: new Date(Date.now() - 30000).toISOString(),
      description: 'joined the collaboration session'
    },
    {
      id: '2',
      type: 'push',
      user: 'dev_master',
      timestamp: new Date(Date.now() - 120000).toISOString(),
      description: 'pushed changes to personality-profile.idiomark',
      fileId: 'personality-profile.idiomark'
    },
    {
      id: '3',
      type: 'pull',
      user: 'researcher_01',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      description: 'pulled latest changes from community'
    },
    {
      id: '4',
      type: 'presence_change',
      user: 'collaborator_x',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      description: 'changed status to away'
    }
  ])
  const [channels, setChannels] = useState<Channel[]>([
    {
      id: '1',
      name: 'global',
      subscribers: 1243,
      active: true,
      lastActivity: new Date(Date.now() - 5000).toISOString(),
      subscribed: true,
      encrypted: false
    },
    {
      id: '2',
      name: 'research',
      subscribers: 456,
      active: true,
      lastActivity: new Date(Date.now() - 15000).toISOString(),
      subscribed: true,
      encrypted: false
    },
    {
      id: '3',
      name: 'development',
      subscribers: 234,
      active: true,
      lastActivity: new Date(Date.now() - 30000).toISOString(),
      subscribed: false,
      encrypted: false
    },
    {
      id: '4',
      name: 'private-lab',
      subscribers: 12,
      active: false,
      lastActivity: new Date(Date.now() - 3600000).toISOString(),
      subscribed: false,
      encrypted: true
    }
  ])
  const [isPulling, setIsPulling] = useState(false)
  const [isPushing, setIsPushing] = useState(false)
  const [selectedFileId, setSelectedFileId] = useState('')
  const [newChannelName, setNewChannelName] = useState('')
  const [showNewChannelInput, setShowNewChannelInput] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    setMounted(true)

    // Simulate WebSocket connection for real-time updates
    const simulateWebSocket = () => {
      // Simulate periodic status updates
      const interval = setInterval(() => {
        setSyncStatus(prev => ({
          ...prev,
          connectionCount: Math.floor(Math.random() * 50) + 120,
          lastSync: new Date().toISOString()
        }))
      }, 5000)

      // Simulate new activities
      const activityInterval = setInterval(() => {
        const activityTypes: ActivityItem['type'][] = ['join', 'leave', 'push', 'pull', 'presence_change']
        const users = ['user_' + Math.random().toString(36).substring(7), 'dev_' + Math.random().toString(36).substring(7)]
        const type = activityTypes[Math.floor(Math.random() * activityTypes.length)]

        const descriptions: Record<ActivityItem['type'], string> = {
          join: 'joined the collaboration session',
          leave: 'left the collaboration session',
          push: 'pushed changes to profile.idiomark',
          pull: 'pulled latest changes',
          presence_change: 'updated their presence status'
        }

        const newActivity: ActivityItem = {
          id: Date.now().toString(),
          type,
          user: users[Math.floor(Math.random() * users.length)],
          timestamp: new Date().toISOString(),
          description: descriptions[type],
          fileId: (type === 'push' || type === 'pull') ? 'profile.idiomark' : undefined
        }

        setActivities(prev => [newActivity, ...prev].slice(0, 20))
      }, 15000)

      return () => {
        clearInterval(interval)
        clearInterval(activityInterval)
      }
    }

    const cleanup = simulateWebSocket()
    return cleanup
  }, [])

  const handlePull = async () => {
    setIsPulling(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))

    const newActivity: ActivityItem = {
      id: Date.now().toString(),
      type: 'pull',
      user: 'you',
      timestamp: new Date().toISOString(),
      description: 'pulled latest changes from server'
    }
    setActivities(prev => [newActivity, ...prev])
    setIsPulling(false)
  }

  const handlePush = async () => {
    setIsPushing(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2500))

    const newActivity: ActivityItem = {
      id: Date.now().toString(),
      type: 'push',
      user: 'you',
      timestamp: new Date().toISOString(),
      description: 'pushed local changes to server',
      fileId: 'local-profile.idiomark'
    }
    setActivities(prev => [newActivity, ...prev])
    setIsPushing(false)
  }

  const handlePresenceChange = async (newStatus: PresenceStatus['status']) => {
    setPresence(prev => ({ ...prev, status: newStatus }))

    // Simulate API call
    await fetch('/api/sync?action=presence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    }).catch(() => {})
  }

  const toggleChannelSubscription = async (channelId: string) => {
    setChannels(prev => prev.map(ch =>
      ch.id === channelId ? { ...ch, subscribed: !ch.subscribed } : ch
    ))

    // Simulate API call
    await fetch('/api/sync?action=subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channelId })
    }).catch(() => {})
  }

  const createChannel = async () => {
    if (!newChannelName.trim()) return

    const newChannel: Channel = {
      id: Date.now().toString(),
      name: newChannelName,
      subscribers: 1,
      active: true,
      lastActivity: new Date().toISOString(),
      subscribed: true,
      encrypted: false
    }

    setChannels(prev => [...prev, newChannel])
    setNewChannelName('')
    setShowNewChannelInput(false)

    // Simulate API call
    await fetch('/api/sync?action=subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channelName: newChannelName })
    }).catch(() => {})
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
    return date.toLocaleDateString()
  }

  const getPresenceDot = (status: PresenceStatus['status']) => {
    switch (status) {
      case 'online':
        return <span className="relative inline-flex w-2.5 h-2.5"><span className="w-2.5 h-2.5 rounded-full bg-success" /><span className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-success animate-ping opacity-50" /></span>
      case 'offline':
        return <span className="inline-flex w-2.5 h-2.5 rounded-full bg-muted-foreground/50" />
      case 'away':
        return <span className="inline-flex w-2.5 h-2.5 rounded-full bg-warning" />
      case 'busy':
        return <span className="inline-flex w-2.5 h-2.5 rounded-full bg-danger" />
    }
  }

  const getPresenceLabel = (status: PresenceStatus['status']) => {
    switch (status) {
      case 'online': return 'Online'
      case 'offline': return 'Offline'
      case 'away': return 'Away'
      case 'busy': return 'Busy'
    }
  }

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'pull':
        return <Download className="w-3.5 h-3.5 text-sepia-deep dark:text-sepia" />
      case 'push':
        return <Upload className="w-3.5 h-3.5 text-sepia-deep dark:text-sepia" />
      case 'join':
        return <Users className="w-3.5 h-3.5 text-success" />
      case 'leave':
        return <Users className="w-3.5 h-3.5 text-muted-foreground" />
      case 'presence_change':
        return <Activity className="w-3.5 h-3.5 text-warning" />
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Hero */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-3">
            <SectionKicker>Live collaboration</SectionKicker>
            <div className={cn(
              "inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]",
              syncStatus.online ? "text-success" : "text-danger"
            )}>
              {syncStatus.online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {syncStatus.online ? 'Connected' : 'Offline'}
            </div>
          </div>
          <h1 className="font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            Live <span className="text-sepia-deep dark:text-sepia">collaboration</span><span className="text-sepia">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
            Real-time sync, presence awareness, and collaborative features for your idiomark workflow.
            Connect with the community and keep your profiles synchronized.
          </p>
        </section>

        {/* Early Access */}
        <section className="mb-14">
          <EarlyAccess
            feature="sync"
            headline="Be first to sync across all your devices"
            benefits={[
              'Priority access at launch',
              'Founding member pricing',
              'Shape the real-time sync features'
            ]}
          />
        </section>

        {/* Connection status */}
        <div className="grid lg:grid-cols-3 gap-x-12 gap-y-10 mb-14">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <SectionKicker>Connection status</SectionKicker>
              <span className={cn(
                "font-mono text-[9px] uppercase tracking-[0.14em]",
                syncStatus.serverStatus === 'operational' ? "text-success" : "text-danger"
              )}>
                {syncStatus.serverStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border border border-border">
              {[
                {
                  label: 'Server',
                  value: (
                    <span className={cn("flex items-center gap-1.5", syncStatus.serverStatus === 'operational' ? "text-success" : "text-danger")}>
                      {syncStatus.serverStatus === 'operational' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                      {syncStatus.serverStatus === 'operational' ? 'Online' : 'Offline'}
                    </span>
                  )
                },
                { label: 'Connections', value: <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-muted-foreground" />{syncStatus.connectionCount}</span> },
                { label: 'Uptime', value: <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-muted-foreground" />{syncStatus.uptime}</span> },
                { label: 'Latency', value: <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-muted-foreground" />12ms</span> },
              ].map((item) => (
                <div key={item.label} className="bg-background p-4">
                  <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">{item.label}</span>
                  <div className="mt-1.5 font-mono text-[12px] text-foreground">{item.value}</div>
                </div>
              ))}
            </div>

            {/* Sync actions */}
            <div className="mt-6 flex flex-wrap items-center gap-7">
              <button
                onClick={handlePull}
                disabled={isPulling || !syncStatus.online}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors disabled:opacity-40 inline-flex items-center gap-2"
              >
                {isPulling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                {isPulling ? 'Pulling…' : 'Pull changes'}
              </button>
              <button
                onClick={handlePush}
                disabled={isPushing || !syncStatus.online}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40 inline-flex items-center gap-2"
              >
                {isPushing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                {isPushing ? 'Pushing…' : 'Push changes'}
              </button>
              <button
                onClick={() => {
                  setSyncStatus(prev => ({ ...prev, connectionCount: Math.floor(Math.random() * 50) + 120 }))
                }}
                className="ml-auto text-muted-foreground hover:text-foreground transition-colors"
                title="Refresh status"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Presence */}
          <div>
            <SectionKicker>Your presence</SectionKicker>

            <div className="mt-5">
              <div className="flex items-center justify-between border border-border p-4">
                <span className="font-mono text-[12px] text-foreground flex items-center gap-2.5">
                  {getPresenceDot(presence.status)}
                  {getPresenceLabel(presence.status)}
                </span>
                <button
                  onClick={() => setPresence(prev => ({ ...prev, showPresence: !prev.showPresence }))}
                  title={presence.showPresence ? 'Hide presence' : 'Show presence'}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {presence.showPresence ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="mt-6 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Set status</div>
              <div className="mt-2 grid grid-cols-2 gap-px bg-border border border-border">
                {(['online', 'away', 'busy', 'offline'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => handlePresenceChange(status)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2.5 font-mono text-[11px] capitalize transition-colors",
                      presence.status === status
                        ? "bg-sepia-tint text-foreground"
                        : "bg-background text-muted-foreground hover:text-foreground hover:bg-card"
                    )}
                  >
                    {getPresenceDot(status)}
                    {status}
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-border space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Show activity</span>
                  <button
                    onClick={() => setPresence(prev => ({ ...prev, showPresence: !prev.showPresence }))}
                    className={cn(
                      "w-9 h-[18px] border transition-colors relative",
                      presence.showPresence ? "bg-sepia-deep dark:bg-sepia border-sepia-deep dark:border-sepia" : "bg-border border-border"
                    )}
                  >
                    <span className={cn(
                      "absolute top-[2px] w-3 h-3 bg-background transition-transform",
                      presence.showPresence ? "translate-x-[19px]" : "translate-x-[2px]"
                    )} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Notifications</span>
                  <button className="w-9 h-[18px] bg-sepia-deep dark:bg-sepia border border-sepia-deep dark:border-sepia transition-colors relative">
                    <span className="absolute top-[2px] w-3 h-3 bg-background translate-x-[19px]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Activity + Channels */}
        <div className="grid lg:grid-cols-2 gap-x-12 gap-y-10">
          {/* Activity Feed */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <SectionKicker>Activity feed</SectionKicker>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-success">● Live</span>
            </div>

            <div className="divide-y divide-border border-y border-border max-h-[500px] overflow-y-auto">
              {activities.map((activity, index) => (
                <div
                  key={activity.id}
                  className={cn(
                    "flex items-start gap-3 py-3.5 px-2 -mx-2 transition-colors",
                    index === 0 && "bg-sepia-tint"
                  )}
                >
                  <span className="mt-0.5 flex-none">{getActivityIcon(activity.type)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] text-foreground">
                        {activity.user === 'you' ? 'You' : activity.user}
                      </span>
                      {activity.fileId && (
                        <span className="font-mono text-[9px] text-muted-foreground border border-border px-1.5 py-px">
                          {activity.fileId}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">{activity.description}</p>
                  </div>
                  <span className="font-mono text-[9px] text-muted-foreground whitespace-nowrap flex-none">
                    {formatTimestamp(activity.timestamp)}
                  </span>
                </div>
              ))}
            </div>

            {activities.length === 0 && (
              <div className="border-y border-border py-10 text-center">
                <Activity className="w-5 h-5 text-muted-foreground mx-auto mb-3 opacity-40" />
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">No recent activity</p>
              </div>
            )}
          </div>

          {/* Channels */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <SectionKicker>Channels</SectionKicker>
              <button
                onClick={() => setShowNewChannelInput(!showNewChannelInput)}
                title="Create channel"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {showNewChannelInput && (
              <div className="mb-5 border border-border p-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newChannelName}
                    onChange={(e) => setNewChannelName(e.target.value)}
                    placeholder="channel-name"
                    className="flex-1 bg-transparent border border-border px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-sepia rounded-none"
                    onKeyPress={(e) => e.key === 'Enter' && createChannel()}
                  />
                  <button
                    onClick={createChannel}
                    disabled={!newChannelName.trim()}
                    className="px-3 border border-sepia font-mono text-[10px] uppercase tracking-[0.14em] text-foreground hover:bg-sepia-tint transition-colors disabled:opacity-40"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => {
                      setShowNewChannelInput(false)
                      setNewChannelName('')
                    }}
                    className="px-2 border border-border text-muted-foreground hover:text-foreground transition-colors"
                    title="Cancel"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="divide-y divide-border border-y border-border max-h-[450px] overflow-y-auto">
              {channels.map((channel) => (
                <div key={channel.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="font-mono text-[12.5px] font-medium text-foreground truncate">#{channel.name}</h3>
                      {channel.encrypted && <Lock className="w-3 h-3 text-muted-foreground flex-none" />}
                      {channel.active && <span className="w-1.5 h-1.5 rounded-full bg-success flex-none" />}
                    </div>
                    <button
                      onClick={() => toggleChannelSubscription(channel.id)}
                      className={cn(
                        "font-mono text-[9px] uppercase tracking-[0.14em] px-2.5 py-1 border transition-colors flex-none",
                        channel.subscribed
                          ? "border-sepia text-sepia-deep dark:text-sepia"
                          : "border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {channel.subscribed ? '✓ Subscribed' : 'Subscribe'}
                    </button>
                  </div>
                  <div className="mt-1.5 flex items-center gap-4 font-mono text-[10px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Users className="w-3 h-3" />{channel.subscribers}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{formatTimestamp(channel.lastActivity)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Info */}
        <section className="mt-16 pt-12 border-t border-border">
          <div className="grid md:grid-cols-3 gap-x-12 gap-y-6">
            {[
              { t: 'End-to-end encrypted', d: 'All sync operations are encrypted. Your personality data stays private.' },
              { t: 'Real-time sync', d: 'Instant updates across all devices. WebSocket-powered for low latency.' },
              { t: 'Community channels', d: 'Join public channels or create private ones for your team.' },
            ].map((item) => (
              <div key={item.t} className="border-t border-border pt-4">
                <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em]">{item.t}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-muted-foreground">{item.d}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
