'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { EarlyAccess } from "@/components/early-access"
import {
  Users,
  UserPlus,
  Plus,
  Mail,
  Calendar,
  Shield,
  Crown,
  Check,
  X,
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

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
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

      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Hero */}
        <section className="mb-14">
          <SectionKicker>Teams</SectionKicker>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
                Shared voice<span className="text-sepia">.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
                Create teams, invite collaborators, and share idiomark profiles with your group.
              </p>
            </div>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border border-sepia px-4 py-2.5 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors self-start inline-flex items-center gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              New team
            </button>
          </div>
        </section>

        {/* Early Access */}
        <section className="mb-14">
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

        {/* Quick Create Form */}
        {showCreateForm && (
          <section className="mb-14">
            <div className="border border-border bg-card p-6">
              <SectionKicker>New team</SectionKicker>

              <form onSubmit={handleCreateTeam} className="mt-6 max-w-2xl">
                <div className="space-y-5">
                  <div>
                    <label htmlFor="team-name" className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
                      Team name
                    </label>
                    <input
                      id="team-name"
                      type="text"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="Enter team name (3-50 characters)"
                      className="w-full font-mono text-sm bg-transparent border border-border focus:border-sepia focus:outline-none px-4 py-3 rounded-none"
                      disabled={creating}
                      autoFocus
                    />
                    <p className="font-mono text-[10px] text-muted-foreground mt-2">
                      {newTeamName.length}/50 characters
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <button
                      type="submit"
                      disabled={creating || !newTeamName.trim() || newTeamName.length < 3}
                      className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {creating ? 'Creating…' : 'Create team →'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false)
                        setNewTeamName("")
                        setError(null)
                      }}
                      disabled={creating}
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-10 border border-danger flex items-center gap-3 px-4 py-3">
            <X className="w-4 h-4 text-danger flex-shrink-0" />
            <p className="font-mono text-[12px] text-danger flex-1">{error}</p>
            <button
              onClick={() => setError(null)}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground flex-shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search */}
        <section className="mb-10">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teams by name…"
              className="w-full pl-10 pr-4 py-3 font-mono text-sm bg-transparent border border-border focus:border-sepia focus:outline-none rounded-none"
            />
          </div>
        </section>

        {/* Pending Invitations */}
        {!loadingInvitations && invitations.length > 0 && (
          <section className="mb-14">
            <SectionKicker>Pending invitations ({invitations.length})</SectionKicker>

            <div className="mt-6 divide-y divide-border border-y border-border">
              {invitations.map((invitation) => (
                <div key={invitation.token} className="py-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-sepia-deep dark:text-sepia" />
                        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-foreground">
                          Invitation from {invitation.teamName}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 flex-wrap">
                        <span className="font-mono text-[10px] text-muted-foreground">
                          Expires: {formatDate(invitation.expiresAt)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {invitation.roles.map((role) => (
                            <span
                              key={role}
                              className="px-2 py-0.5 border border-sepia text-sepia-deep dark:text-sepia font-mono text-[9px] uppercase tracking-[0.12em]"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-5">
                      <button
                        onClick={() => handleAcceptInvitation(invitation.token)}
                        className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[3px] hover:text-sepia-deep transition-colors inline-flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineInvitation(invitation.token)}
                        className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-danger transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Teams */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <SectionKicker>Your teams</SectionKicker>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {pagination.total} total
            </span>
          </div>

          {loading ? (
            <div className="divide-y divide-border border-y border-border">
              {[1, 2, 3].map((i) => (
                <div key={i} className="py-5 animate-pulse">
                  <div className="h-5 bg-muted rounded-sm mb-2 w-1/3" />
                  <div className="h-3 bg-muted rounded-sm w-1/4" />
                </div>
              ))}
            </div>
          ) : teams.length === 0 ? (
            <div className="py-16 border-y border-border text-center">
              <Users className="w-8 h-8 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl font-medium text-muted-foreground">
                {searchQuery ? 'No teams found' : 'No teams yet'}
              </h3>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {searchQuery ? 'Try a different search term' : 'Create your first team to start collaborating'}
              </p>
              {!searchQuery && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="mt-6 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
                >
                  Create team →
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border border-y border-border">
              {teams.map((team) => (
                <div key={team.slug} className="group py-5 hover:bg-card transition-colors px-2 -mx-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <button
                        onClick={() => router.push(`/teams/${team.slug}`)}
                        className="font-display text-xl font-medium hover:text-sepia-deep dark:hover:text-sepia transition-colors"
                      >
                        {team.name}
                      </button>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        /{team.slug}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        {team.memberCount} {team.memberCount === 1 ? 'member' : 'members'}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground hidden md:inline">
                        Created {formatDate(team.createdAt)}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-sepia-deep dark:text-sepia inline-flex items-center gap-1">
                        <Crown className="w-3 h-3" />
                        Owner
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 mt-3">
                    <button
                      onClick={() => router.push(`/teams/${team.slug}/invite`)}
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep dark:hover:text-sepia transition-colors inline-flex items-center gap-1.5"
                    >
                      <UserPlus className="w-3 h-3" />
                      Invite
                    </button>
                    <button
                      onClick={() => router.push(`/teams/${team.slug}/settings`)}
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Settings
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && teams.length > 0 && pagination.hasMore && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setPagination(prev => ({ ...prev, offset: prev.offset + prev.limit }))}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
              >
                Load more →
              </button>
            </div>
          )}
        </section>

        {/* Info */}
        <section className="mt-16 pt-10 border-t border-border">
          <div className="grid md:grid-cols-3 gap-x-12 gap-y-6">
            {[
              { t: 'Collaborative research', d: 'Share idiomark profiles with your team and build collaborative personality models.' },
              { t: 'Controlled access', d: 'Manage team permissions and control who can access shared personality data.' },
              { t: 'Easy invitations', d: 'Send secure invitations to team members with role-based access control.' },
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
