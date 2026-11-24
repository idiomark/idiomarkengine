'use client'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { EarlyAccess } from "@/components/early-access"
import {
  Users,
  UserPlus,
  Settings,
  Plus,
  Mail,
  Calendar,
  Shield,
  Crown,
  Check,
  X,
  MoreHorizontal,
  Search
} from "lucide-react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

// Types
interface Team {
  slug: string
  name: string
  owner: string
  createdAt: string
  memberCount: number
  settings?: {
    allowPublicSharing: boolean
  }
}

interface TeamMember {
  userId: string
  roles: string[]
  joinedAt: string
}

interface Invitation {
  token: string
  email: string
  roles: string[]
  createdAt: string
  expiresAt: string
  team: string
  teamName: string
}

interface TeamsResponse {
  teams: Team[]
  pagination: {
    limit: number
    offset: number
    total: number
    hasMore: boolean
  }
}

interface InvitationsResponse {
  invitations: Invitation[]
}

export default function TeamsPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  // Teams state
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    limit: 10,
    offset: 0,
    total: 0,
    hasMore: false
  })

  // Create team state
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newTeamName, setNewTeamName] = useState("")
  const [creating, setCreating] = useState(false)

  // Invitations state
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loadingInvitations, setLoadingInvitations] = useState(true)

  // Search state
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    setMounted(true)
    fetchTeams()
    fetchInvitations()
  }, [pagination.offset])

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (mounted) {
        fetchTeams()
      }
    }, 500)
    return () => clearTimeout(delayedSearch)
  }, [searchQuery])

  const fetchTeams = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        limit: pagination.limit.toString(),
        offset: pagination.offset.toString()
      })
      if (searchQuery) {
        params.append('search', searchQuery)
      }

      const response = await fetch(`/api/teams?${params}`)
      if (!response.ok) throw new Error('Failed to fetch teams')

      const data: TeamsResponse = await response.json()
      setTeams(data.teams)
      setPagination(data.pagination)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load teams')
    } finally {
      setLoading(false)
    }
  }

  const fetchInvitations = async () => {
    try {
      setLoadingInvitations(true)
      // Fetch pending invitations for current user
      const response = await fetch('/api/teams/invitations/pending')
      if (!response.ok) {
        // If endpoint doesn't exist or user has no invitations, set empty
        setInvitations([])
        return
      }

      const data: InvitationsResponse = await response.json()
      setInvitations(data.invitations)
    } catch (err) {
      // Silently fail - invitations are optional
      setInvitations([])
    } finally {
      setLoadingInvitations(false)
    }
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTeamName.trim() || newTeamName.length < 3 || newTeamName.length > 50) {
      setError('Team name must be between 3-50 characters')
      return
    }

    try {
      setCreating(true)
      const response = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTeamName.trim() })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create team')
      }

      const team: Team = await response.json()
      setNewTeamName("")
      setShowCreateForm(false)

      // Refresh teams list
      await fetchTeams()

      // Navigate to new team
      router.push(`/teams/${team.slug}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create team')
    } finally {
      setCreating(false)
    }
  }

  const handleAcceptInvitation = async (token: string) => {
    try {
      const response = await fetch(`/api/invitations/${token}/accept`, {
        method: 'POST'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to accept invitation')
      }

      // Remove from pending list
      setInvitations(prev => prev.filter(inv => inv.token !== token))

      // Refresh teams
      await fetchTeams()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept invitation')
    }
  }

  const handleDeclineInvitation = async (token: string) => {
    try {
      const response = await fetch(`/api/invitations/${token}/decline`, {
        method: 'POST'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to decline invitation')
      }

      // Remove from pending list
      setInvitations(prev => prev.filter(inv => inv.token !== token))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decline invitation')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-12">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 archive-border flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <span className="font-catalog text-xs text-primary tracking-[0.2em] block">COLLABORATION</span>
                  <h1 className="font-display text-4xl md:text-5xl font-light">
                    Research <span className="italic text-primary">Teams</span>
                  </h1>
                </div>
              </div>
              <p className="font-display text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Create teams, invite collaborators, and share Idiomark profiles with your research group.
              </p>
            </div>

            <Button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="group bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-4 rounded-lg hover:scale-[1.02] active:scale-[0.98] transition-all self-start"
            >
              <Plus className="w-4 h-4 mr-2" />
              <span className="tracking-wider">CREATE_TEAM()</span>
            </Button>
          </div>
        </section>

        {/* Early Access */}
        <section className="mb-12">
          <EarlyAccess
            feature="teams"
            headline="Be first to collaborate on AI personalities"
            benefits={[
              'Priority access at launch',
              'Founding member pricing for teams',
              'Shape the collaboration features'
            ]}
          />
        </section>

        {/* Section Divider */}
        <div className="section-divider mb-12"></div>

        {/* Quick Create Form */}
        {showCreateForm && (
          <section className="mb-12">
            <div className="p-6 border-2 border-primary/30 rounded-lg bg-muted/20 aged-paper archive-border">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-px bg-primary"></div>
                <span className="font-catalog text-xs text-primary tracking-[0.2em]">NEW_TEAM</span>
              </div>

              <form onSubmit={handleCreateTeam} className="max-w-2xl">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="team-name" className="font-mono-display text-xs text-muted-foreground mb-2 block tracking-wider">
                      TEAM_NAME
                    </label>
                    <Input
                      id="team-name"
                      type="text"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="Enter team name (3-50 characters)"
                      className="font-mono-display text-sm bg-background border-primary/30 focus:border-primary"
                      disabled={creating}
                      autoFocus
                    />
                    <p className="font-mono-display text-xs text-muted-foreground mt-2">
                      {newTeamName.length}/50 characters
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      type="submit"
                      disabled={creating || !newTeamName.trim() || newTeamName.length < 3}
                      className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-3 rounded-lg"
                    >
                      {creating ? (
                        <>
                          <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin mr-2" />
                          <span className="tracking-wider">CREATING...</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          <span className="tracking-wider">CREATE_TEAM</span>
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowCreateForm(false)
                        setNewTeamName("")
                        setError(null)
                      }}
                      disabled={creating}
                      className="font-mono-display text-sm px-6 py-3 rounded-lg border-2"
                    >
                      <X className="w-4 h-4 mr-2" />
                      <span className="tracking-wider">CANCEL</span>
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-8 p-4 border-2 border-destructive/50 rounded-lg bg-destructive/10 flex items-center gap-3">
            <div className="w-8 h-8 bg-destructive/20 rounded-full flex items-center justify-center flex-shrink-0">
              <X className="w-4 h-4 text-destructive" />
            </div>
            <div className="flex-1">
              <p className="font-mono-display text-sm text-destructive">{error}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setError(null)}
              className="flex-shrink-0"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        )}

        {/* Search Bar */}
        <section className="mb-8">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teams by name..."
              className="pl-10 font-mono-display text-sm bg-background border-primary/30 focus:border-primary"
            />
          </div>
        </section>

        {/* Pending Invitations */}
        {!loadingInvitations && invitations.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-px bg-accent"></div>
              <span className="font-catalog text-xs text-accent tracking-[0.2em]">PENDING_INVITATIONS</span>
              <div className="ml-2 px-2 py-0.5 bg-accent/10 rounded text-xs font-mono-display text-accent">
                {invitations.length}
              </div>
            </div>

            <div className="space-y-4">
              {invitations.map((invitation) => (
                <div
                  key={invitation.token}
                  className="p-5 border-2 border-accent/30 rounded-lg bg-muted/20 hover:border-accent/50 transition-all group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-accent" />
                        <span className="font-mono-display text-xs text-muted-foreground tracking-wider">
                          INVITATION_FROM_{invitation.teamName.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          <span className="font-mono-display text-xs text-muted-foreground">
                            Expires: {formatDate(invitation.expiresAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {invitation.roles.map((role) => (
                            <span
                              key={role}
                              className="px-2 py-0.5 bg-primary/10 border border-primary/30 rounded text-xs font-mono-display text-primary"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleAcceptInvitation(invitation.token)}
                        className="bg-primary text-background hover:bg-accent font-mono-display text-xs px-4 py-2 rounded"
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeclineInvitation(invitation.token)}
                        className="font-mono-display text-xs px-4 py-2 rounded border-2"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Decline
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Teams Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-px bg-primary"></div>
              <span className="font-catalog text-xs text-primary tracking-[0.2em]">YOUR_TEAMS</span>
              <div className="ml-2 px-2 py-0.5 bg-primary/10 rounded text-xs font-mono-display text-primary">
                {pagination.total}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-6 border-2 border-border/50 rounded-lg bg-muted/20 animate-pulse"
                >
                  <div className="h-6 bg-muted/50 rounded mb-4"></div>
                  <div className="h-4 bg-muted/30 rounded mb-2 w-3/4"></div>
                  <div className="h-4 bg-muted/30 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : teams.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed border-border/50 rounded-lg bg-muted/10">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl text-muted-foreground mb-2">
                {searchQuery ? 'No teams found' : 'No teams yet'}
              </h3>
              <p className="font-mono-display text-sm text-muted-foreground mb-6">
                {searchQuery
                  ? 'Try a different search term'
                  : 'Create your first team to start collaborating'}
              </p>
              {!searchQuery && (
                <Button
                  onClick={() => setShowCreateForm(true)}
                  className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-3 rounded-lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Team
                </Button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teams.map((team) => (
                <div
                  key={team.slug}
                  className="group p-6 border-2 border-border/50 rounded-lg bg-muted/20 hover:border-primary/50 hover:bg-muted/30 transition-all aged-paper archive-border"
                >
                  {/* Team Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-display text-xl font-light mb-1 group-hover:text-primary transition-colors">
                        {team.name}
                      </h3>
                      <p className="font-mono-display text-xs text-muted-foreground tracking-wider">
                        /{team.slug}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => router.push(`/teams/${team.slug}/settings`)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Settings className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Team Metadata */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-primary" />
                      <span className="font-mono-display text-xs text-muted-foreground">
                        {team.memberCount} {team.memberCount === 1 ? 'member' : 'members'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-mono-display text-xs text-muted-foreground">
                        Created {formatDate(team.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Crown className="w-4 h-4 text-accent" />
                      <span className="font-mono-display text-xs text-muted-foreground">
                        Owned by you
                      </span>
                    </div>
                  </div>

                  {/* Team Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-border/30">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/teams/${team.slug}`)}
                      className="flex-1 font-mono-display text-xs px-4 py-2 rounded border-2 hover:bg-muted"
                    >
                      View Team
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => router.push(`/teams/${team.slug}/invite`)}
                      className="archive-border hover:bg-primary/10"
                    >
                      <UserPlus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && teams.length > 0 && pagination.hasMore && (
            <div className="mt-8 text-center">
              <Button
                variant="outline"
                onClick={() => setPagination(prev => ({ ...prev, offset: prev.offset + prev.limit }))}
                className="font-mono-display text-sm px-8 py-3 rounded-lg border-2 hover:bg-muted"
              >
                Load More Teams
              </Button>
            </div>
          )}
        </section>

        {/* Info Section */}
        <section className="mt-16 pt-8 border-t border-border/30">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 border-2 border-border/50 rounded-lg bg-muted/10">
              <div className="w-10 h-10 bg-primary/10 archive-border flex items-center justify-center mb-4">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display text-lg font-light mb-2">Collaborative Research</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Share Idiomark profiles with your team and build collaborative personality models.
              </p>
            </div>

            <div className="p-6 border-2 border-border/50 rounded-lg bg-muted/10">
              <div className="w-10 h-10 bg-primary/10 archive-border flex items-center justify-center mb-4">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display text-lg font-light mb-2">Controlled Access</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Manage team permissions and control who can access shared personality data.
              </p>
            </div>

            <div className="p-6 border-2 border-border/50 rounded-lg bg-muted/10">
              <div className="w-10 h-10 bg-primary/10 archive-border flex items-center justify-center mb-4">
                <UserPlus className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-display text-lg font-light mb-2">Easy Invitations</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Send secure invitations to team members with role-based access control.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
