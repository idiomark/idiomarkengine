'use client'

import { useState, useEffect, useRef } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { EarlyAccess } from '@/components/early-access'
import {
  Wifi,
  WifiOff,
  Users,
  Activity,
  Zap,
  Radio,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  Upload,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Plus,
  Minus,
  RefreshCw,
  Settings,
  Bell,
  BellOff
} from 'lucide-react'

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

  const getPresenceIcon = (status: PresenceStatus['status']) => {
    switch (status) {
      case 'online':
        return <div className="relative">
          <div className="w-3 h-3 bg-accent rounded-full"></div>
          <div className="absolute inset-0 w-3 h-3 bg-accent rounded-full animate-ping opacity-50"></div>
        </div>
      case 'offline':
        return <div className="w-3 h-3 bg-muted-foreground/50 rounded-full"></div>
      case 'away':
        return <div className="w-3 h-3 bg-yellow-600 rounded-full"></div>
      case 'busy':
        return <div className="w-3 h-3 bg-destructive rounded-full"></div>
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
        return <Download className="w-4 h-4 text-primary" />
      case 'push':
        return <Upload className="w-4 h-4 text-accent" />
      case 'join':
        return <Users className="w-4 h-4 text-green-500" />
      case 'leave':
        return <Users className="w-4 h-4 text-muted-foreground" />
      case 'presence_change':
        return <Activity className="w-4 h-4 text-yellow-600" />
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-16">
        {/* Hero Section */}
        <section className="mb-16 animate-entry">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <span className="font-mono-display text-xs text-primary tracking-[0.3em]">COLLABORATION</span>
                <div className="h-px flex-1 bg-primary/30 max-w-[200px]"></div>
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-light leading-tight">
                Live <span className="text-primary italic">Collaboration</span>
              </h1>
            </div>

            {/* Connection Status Indicator */}
            <div className="flex items-center gap-3 px-4 py-2 bg-card/50 brutal-border rounded-lg">
              {syncStatus.online ? (
                <>
                  <Wifi className="w-5 h-5 text-accent" />
                  <span className="font-mono-display text-sm text-accent">CONNECTED</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-5 h-5 text-destructive" />
                  <span className="font-mono-display text-sm text-destructive">OFFLINE</span>
                </>
              )}
            </div>
          </div>

          <p className="font-display text-lg text-muted-foreground max-w-2xl">
            Real-time sync, presence awareness, and collaborative features for your Idiomark workflow.
            Connect with the community and keep your profiles synchronized.
          </p>
        </section>

        {/* Early Access */}
        <section className="mb-12">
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

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          {/* Connection Status Card */}
          <div className="lg:col-span-2 animate-entry-1">
            <div className="bg-card/30 brutal-border-thick p-6 aged-paper relative overflow-hidden">
              {/* Corner decoration */}
              <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-primary/50 pointer-events-none"></div>

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Radio className="w-6 h-6 text-primary" />
                  <h2 className="font-display text-xl">Connection Status</h2>
                </div>
                <Badge
                  variant={syncStatus.serverStatus === 'operational' ? 'default' : 'destructive'}
                  className="font-mono-display text-xs"
                >
                  {syncStatus.serverStatus.toUpperCase()}
                </Badge>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="font-catalog text-xs text-muted-foreground tracking-wider">SERVER</div>
                  <div className="flex items-center gap-2">
                    {syncStatus.serverStatus === 'operational' ? (
                      <CheckCircle2 className="w-4 h-4 text-accent" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-destructive" />
                    )}
                    <span className="font-mono-display text-sm">
                      {syncStatus.serverStatus === 'operational' ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-catalog text-xs text-muted-foreground tracking-wider">CONNECTIONS</div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="font-mono-display text-sm">{syncStatus.connectionCount}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-catalog text-xs text-muted-foreground tracking-wider">UPTIME</div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="font-mono-display text-sm">{syncStatus.uptime}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-catalog text-xs text-muted-foreground tracking-wider">LATENCY</div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent" />
                    <span className="font-mono-display text-sm">12ms</span>
                  </div>
                </div>
              </div>

              {/* Sync Actions */}
              <div className="section-divider my-6"></div>

              <div className="flex flex-wrap gap-4">
                <Button
                  onClick={handlePull}
                  disabled={isPulling || !syncStatus.online}
                  className="font-mono-display text-sm gap-2"
                >
                  {isPulling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      PULLING...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      PULL_CHANGES
                    </>
                  )}
                </Button>

                <Button
                  onClick={handlePush}
                  disabled={isPushing || !syncStatus.online}
                  variant="outline"
                  className="font-mono-display text-sm gap-2"
                >
                  {isPushing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      PUSHING...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      PUSH_CHANGES
                    </>
                  )}
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSyncStatus(prev => ({ ...prev, connectionCount: Math.floor(Math.random() * 50) + 120 }))
                  }}
                  className="ml-auto"
                  title="Refresh status"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Presence Control Card */}
          <div className="animate-entry-2">
            <div className="bg-card/30 brutal-border-thick p-6 aged-paper h-full">
              <div className="flex items-center gap-3 mb-6">
                <Eye className="w-6 h-6 text-primary" />
                <h2 className="font-display text-xl">Your Presence</h2>
              </div>

              <div className="space-y-4">
                {/* Current Status Display */}
                <div className="flex items-center justify-between p-4 bg-background/50 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getPresenceIcon(presence.status)}
                    <span className="font-mono-display text-sm">{getPresenceLabel(presence.status)}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setPresence(prev => ({ ...prev, showPresence: !prev.showPresence }))}
                    title={presence.showPresence ? 'Hide presence' : 'Show presence'}
                  >
                    {presence.showPresence ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </Button>
                </div>

                {/* Status Selector */}
                <div className="space-y-2">
                  <div className="font-catalog text-xs text-muted-foreground tracking-wider">SET STATUS</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['online', 'away', 'busy', 'offline'] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => handlePresenceChange(status)}
                        className={`flex items-center gap-2 px-3 py-2 rounded border transition-all font-mono-display text-xs ${
                          presence.status === status
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-background/50 border-border hover:border-primary/50'
                        }`}
                      >
                        {getPresenceIcon(status)}
                        <span className="capitalize">{status}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Presence Settings */}
                <div className="pt-4 border-t border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-display text-xs text-muted-foreground">SHOW_ACTIVITY</span>
                    <button
                      onClick={() => setPresence(prev => ({ ...prev, showPresence: !prev.showPresence }))}
                      className={`w-10 h-5 rounded-full transition-all ${
                        presence.showPresence ? 'bg-primary' : 'bg-muted'
                      }`}
                    >
                      <div className={`w-4 h-4 bg-background rounded-full transition-transform ${
                        presence.showPresence ? 'translate-x-5' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-display text-xs text-muted-foreground">NOTIFICATIONS</span>
                    <button className="w-10 h-5 rounded-full bg-primary">
                      <div className="w-4 h-4 bg-background rounded-full translate-x-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Feed & Channels */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Activity Feed */}
          <div className="animate-entry-3">
            <div className="bg-card/30 brutal-border-thick p-6 aged-paper">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Activity className="w-6 h-6 text-primary" />
                  <h2 className="font-display text-xl">Activity Feed</h2>
                </div>
                <Badge variant="outline" className="font-mono-display text-xs">
                  LIVE
                </Badge>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                {activities.map((activity, index) => (
                  <div
                    key={activity.id}
                    className={`flex items-start gap-3 p-3 rounded-lg transition-all ${
                      index === 0 ? 'bg-primary/5 border border-primary/20' : 'hover:bg-background/30'
                    }`}
                  >
                    <div className="mt-0.5">{getActivityIcon(activity.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono-display text-xs text-foreground">
                          {activity.user === 'you' ? 'You' : activity.user}
                        </span>
                        {activity.fileId && (
                          <Badge variant="outline" className="font-mono-display text-[10px] px-1 py-0">
                            {activity.fileId}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                    </div>
                    <span className="font-mono-display text-[10px] text-muted-foreground whitespace-nowrap">
                      {formatTimestamp(activity.timestamp)}
                    </span>
                  </div>
                ))}
              </div>

              {activities.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p className="font-mono-display text-sm">No recent activity</p>
                </div>
              )}
            </div>
          </div>

          {/* Channels */}
          <div className="animate-entry-4">
            <div className="bg-card/30 brutal-border-thick p-6 aged-paper h-full">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Globe className="w-6 h-6 text-primary" />
                  <h2 className="font-display text-xl">Channels</h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setShowNewChannelInput(!showNewChannelInput)}
                  title="Create channel"
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>

              {/* New Channel Input */}
              {showNewChannelInput && (
                <div className="mb-4 p-3 bg-background/50 border border-primary/30 rounded-lg">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newChannelName}
                      onChange={(e) => setNewChannelName(e.target.value)}
                      placeholder="channel-name"
                      className="flex-1 bg-background border border-border rounded px-3 py-2 font-mono-display text-sm focus:outline-none focus:border-primary"
                      onKeyPress={(e) => e.key === 'Enter' && createChannel()}
                    />
                    <Button
                      onClick={createChannel}
                      size="sm"
                      disabled={!newChannelName.trim()}
                      className="font-mono-display text-xs"
                    >
                      CREATE
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowNewChannelInput(false)
                        setNewChannelName('')
                      }}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-2">
                {channels.map((channel) => (
                  <div
                    key={channel.id}
                    className={`p-4 rounded-lg border transition-all ${
                      channel.active && channel.subscribed
                        ? 'bg-primary/5 border-primary/30'
                        : 'bg-background/30 border-border'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-mono-display text-sm font-semibold">#{channel.name}</h3>
                        {channel.encrypted && (
                          <Lock className="w-3 h-3 text-muted-foreground" />
                        )}
                        {channel.active && (
                          <div className="relative">
                            <div className="w-2 h-2 bg-accent rounded-full"></div>
                            <div className="absolute inset-0 w-2 h-2 bg-accent rounded-full animate-ping opacity-50"></div>
                          </div>
                        )}
                      </div>
                      <Button
                        variant={channel.subscribed ? 'default' : 'outline'}
                        size="xs"
                        onClick={() => toggleChannelSubscription(channel.id)}
                        className="font-mono-display text-[10px]"
                      >
                        {channel.subscribed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
                      </Button>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span className="font-mono-display">{channel.subscribers}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span className="font-mono-display">{formatTimestamp(channel.lastActivity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <section className="mt-16 animate-entry-5">
          <div className="section-divider mb-12"></div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 border border-border/50 rounded-lg hover:border-primary/50 transition-all">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg mb-2">End-to-End Encrypted</h3>
              <p className="text-sm text-muted-foreground">
                All sync operations are encrypted. Your personality data stays private.
              </p>
            </div>

            <div className="text-center p-6 border border-border/50 rounded-lg hover:border-primary/50 transition-all">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg mb-2">Real-time Sync</h3>
              <p className="text-sm text-muted-foreground">
                Instant updates across all devices. WebSocket-powered for low latency.
              </p>
            </div>

            <div className="text-center p-6 border border-border/50 rounded-lg hover:border-primary/50 transition-all">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg mb-2">Community Channels</h3>
              <p className="text-sm text-muted-foreground">
                Join public channels or create private ones for your team.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
