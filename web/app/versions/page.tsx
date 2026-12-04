'use client';

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { cn } from '@/lib/utils'
import {
  GitBranch,
  GitCommit,
  History,
  RotateCcw,
  Save,
  Eye,
  GitCompare,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
  Clock,
  User,
  Hash,
  X,
  Loader2,
  Download,
  Copy,
  Check,
  GitMerge
} from 'lucide-react'
import { versionsApi, type Commit, type Branch, type Snapshot, type RepoStatus, type DiffResult } from '@/lib/versions-api'

type ViewMode = 'commits' | 'branches' | 'snapshots' | 'diff'

interface DiffView {
  from: string | null
  to: string | null
  showDiff: boolean
}

function VersionsContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const fileIdParam = searchParams.get('file')
  const [mounted, setMounted] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('commits')
  const [selectedFile, setSelectedFile] = useState<string>(fileIdParam || 'personality.idiomark')
  const [isLoading, setIsLoading] = useState(false)

  // Data state
  const [commits, setCommits] = useState<Commit[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [snapshots, setSnapshots] = useState<Snapshot[]>([])
  const [repoStatus, setRepoStatus] = useState<RepoStatus | null>(null)
  const [diffResult, setDiffResult] = useState<DiffResult | null>(null)
  const [selectedCommit, setSelectedCommit] = useState<Commit | null>(null)

  // Diff view state
  const [diffView, setDiffView] = useState<DiffView>({
    from: null,
    to: null,
    showDiff: false
  })

  // Form state
  const [newBranchName, setNewBranchName] = useState('')
  const [showBranchForm, setShowBranchForm] = useState(false)
  const [snapshotName, setSnapshotName] = useState('')
  const [snapshotDescription, setSnapshotDescription] = useState('')
  const [showSnapshotForm, setShowSnapshotForm] = useState(false)
  const [copiedSha, setCopiedSha] = useState<string | null>(null)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
    loadData()
  }, [selectedFile])

  const loadData = async () => {
    if (!selectedFile) return

    setIsLoading(true)
    try {
      const [commitsData, branchesData, snapshotsData, statusData] = await Promise.all([
        versionsApi.getCommitHistory(selectedFile, { limit: 50, order: 'desc' }),
        versionsApi.getBranches(selectedFile),
        versionsApi.getSnapshots(selectedFile),
        versionsApi.getRepoStatus(selectedFile)
      ])

      setCommits(commitsData)
      setBranches(branchesData)
      setSnapshots(snapshotsData)
      setRepoStatus(statusData)

      if (commitsData.length > 0) {
        setSelectedCommit(commitsData[0])
        setDiffView(prev => ({ ...prev, to: commitsData[0].sha }))
      }
    } catch (error) {
      console.error('Failed to load version data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewCommit = async (commit: Commit) => {
    try {
      const version = await versionsApi.getVersion(selectedFile, commit.sha)
      console.log('View version:', version)
      // In a real app, this would open a modal or navigate to a version view
    } catch (error) {
      console.error('Failed to view commit:', error)
    }
  }

  const handleRestore = async (commit: Commit) => {
    if (!confirm(`Restore to version ${commit.shortSha}? This will create a new commit.`)) {
      return
    }

    setIsLoading(true)
    try {
      const newCommit = await versionsApi.rollbackToVersion(
        selectedFile,
        commit.sha,
        `Restore to ${commit.shortSha}: ${commit.message}`
      )
      await loadData()
      alert('Successfully restored to version ' + commit.shortSha)
    } catch (error) {
      console.error('Failed to restore:', error)
      alert('Failed to restore version')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCompare = async () => {
    if (!diffView.from || !diffView.to) return

    setIsLoading(true)
    try {
      const result = await versionsApi.getDiff(selectedFile, diffView.from, diffView.to)
      setDiffResult(result)
      setViewMode('diff')
    } catch (error) {
      console.error('Failed to get diff:', error)
      alert('Failed to get diff')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateBranch = async () => {
    if (!newBranchName.trim()) return

    setIsLoading(true)
    try {
      const fromSha = selectedCommit?.sha || commits[0]?.sha
      const newBranch = await versionsApi.createBranch(selectedFile, newBranchName, fromSha)
      await loadData()
      setNewBranchName('')
      setShowBranchForm(false)
      alert('Branch created successfully')
    } catch (error) {
      console.error('Failed to create branch:', error)
      alert('Failed to create branch')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateSnapshot = async () => {
    if (!snapshotName.trim()) return

    setIsLoading(true)
    try {
      const fromSha = selectedCommit?.sha || commits[0]?.sha
      const snapshot = await versionsApi.createSnapshot(
        selectedFile,
        snapshotName,
        fromSha,
        snapshotDescription
      )
      await loadData()
      setSnapshotName('')
      setSnapshotDescription('')
      setShowSnapshotForm(false)
      alert('Snapshot created successfully')
    } catch (error) {
      console.error('Failed to create snapshot:', error)
      alert('Failed to create snapshot')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteSnapshot = async (snapshotId: string) => {
    if (!confirm('Delete this snapshot?')) return

    setIsLoading(true)
    try {
      await versionsApi.deleteSnapshot(snapshotId)
      await loadData()
    } catch (error) {
      console.error('Failed to delete snapshot:', error)
      alert('Failed to delete snapshot')
    } finally {
      setIsLoading(false)
    }
  }

  const handleMergeBranch = async (branchName: string) => {
    if (!confirm(`Merge branch "${branchName}" into main?`)) return

    setIsLoading(true)
    try {
      await versionsApi.mergeBranch(selectedFile, branchName, 'main')
      await loadData()
      alert('Branch merged successfully')
    } catch (error) {
      console.error('Failed to merge branch:', error)
      alert('Failed to merge branch')
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    setCopiedSha(label)
    setTimeout(() => setCopiedSha(null), 2000)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getFileIcon = () => {
    return <FileText className="w-5 h-5" />
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 archive-grid opacity-20" />
          <div className="absolute top-0 left-0 right-0 h-px bg-border" />

          <div className="relative max-w-4xl mx-auto px-6 py-16 md:py-24">
            {/* Badge */}
            <div
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 mb-8 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <History className="w-3 h-3 text-primary" strokeWidth={1.5} />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-primary">Temporal Archive</span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.05] tracking-tight transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Version
              <br />
              <span className="text-primary italic">History</span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Explore commits, manage branches, and restore previous versions.
            </p>
          </div>
        </section>

        {/* File Selector */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-300",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-8">
            <div className="p-5 border border-border/50 bg-muted/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 border border-primary/40 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-primary" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-display text-base">{selectedFile}</h3>
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {commits.length} versions · {branches.length} branches · {snapshots.length} snapshots
                    </p>
                  </div>
                </div>

                {repoStatus && (
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 border border-primary/20">
                      <GitBranch className="w-3 h-3 text-primary" />
                      <span className="font-mono text-[10px] text-primary">{repoStatus.branch}</span>
                    </div>
                    {repoStatus.ahead > 0 && (
                      <span className="font-mono text-xs text-accent">↑ {repoStatus.ahead}</span>
                    )}
                    {repoStatus.behind > 0 && (
                      <span className="font-mono text-xs text-destructive">↓ {repoStatus.behind}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* View Mode Tabs */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-400",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-6">
            <div className="flex justify-center">
              <div className="inline-flex border border-border/50">
                {[
                  { mode: 'commits' as ViewMode, label: 'Commits', icon: GitCommit },
                  { mode: 'branches' as ViewMode, label: 'Branches', icon: GitBranch },
                  { mode: 'snapshots' as ViewMode, label: 'Snapshots', icon: Save },
                  { mode: 'diff' as ViewMode, label: 'Diff', icon: GitCompare }
                ].map((tab) => (
                  <button
                    key={tab.mode}
                    type="button"
                    onClick={() => setViewMode(tab.mode)}
                    className={cn(
                      "px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all flex items-center gap-2",
                      viewMode === tab.mode
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted/20 text-muted-foreground"
                    )}
                  >
                    <tab.icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Content Area */}
        {isLoading && (
          <div className="flex items-center justify-center py-24 animate-entry">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="font-mono text-sm text-muted-foreground ml-4">
              [ LOADING ARCHIVE ]
            </p>
          </div>
        )}

        {!isLoading && (
          <div className="animate-entry animate-entry-3">
            {/* Commits View */}
            {viewMode === 'commits' && (
              <div className="space-y-6">
                {commits.map((commit, index) => (
                  <div
                    key={commit.sha}
                    className={cn(
                      "border border-border bg-card/50 p-6 transition-all relative",
                      selectedCommit?.sha === commit.sha && "border-primary"
                    )}
                  >
                    {/* Connection line */}
                    {index < commits.length - 1 && (
                      <div className="absolute left-8 top-16 bottom-0 w-px bg-primary/20"></div>
                    )}

                    <div className="flex items-start gap-6">
                      {/* Commit Marker */}
                      <div className="relative">
                        <div className={cn(
                          "w-12 h-12 border border-border flex items-center justify-center font-mono text-sm bg-primary/10",
                          selectedCommit?.sha === commit.sha && "bg-primary text-primary-foreground"
                        )}>
                          {index === 0 ? (
                            <GitCommit className="w-5 h-5" />
                          ) : (
                            <Hash className="w-5 h-5" />
                          )}
                        </div>
                      </div>

                      {/* Commit Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div>
                            <h3 className="font-display text-xl font-light mb-1">
                              {commit.message}
                            </h3>
                            <div className="flex items-center gap-4 font-mono text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {commit.author.name}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDate(commit.timestamp)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-border font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground cursor-pointer hover:bg-accent" onClick={() => copyToClipboard(commit.sha, commit.shortSha)}>
                              <span>{commit.shortSha}</span>
                              {copiedSha === commit.shortSha ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewCommit(commit)}
                            className="font-mono text-xs"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setDiffView(prev => ({ ...prev, from: commit.sha, to: commits[0]?.sha || null }))
                              setViewMode('diff')
                            }}
                            className="font-mono text-xs"
                          >
                            <GitCompare className="w-3 h-3 mr-1" />
                            Compare
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRestore(commit)}
                            className="font-mono text-xs text-accent border-accent hover:bg-sepia-tint"
                          >
                            <RotateCcw className="w-3 h-3 mr-1" />
                            Restore
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Branches View */}
            {viewMode === 'branches' && (
              <div className="space-y-6">
                {/* Create Branch Form */}
                {showBranchForm && (
                  <div className="border border-border bg-primary/10 p-6 mb-6">
                    <h3 className="font-display text-lg mb-4">Create New Branch</h3>
                    <div className="flex gap-4">
                      <input
                        type="text"
                        value={newBranchName}
                        onChange={(e) => setNewBranchName(e.target.value)}
                        placeholder="branch-name"
                        className="flex-1 px-4 py-3 bg-background border border-border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                      <Button onClick={handleCreateBranch} className="bg-primary text-primary-foreground font-mono text-sm">
                        <Plus className="w-4 h-4 mr-2" />
                        Create
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowBranchForm(false)
                          setNewBranchName('')
                        }}
                        className="font-mono text-sm"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Branches List */}
                <div className="grid gap-4">
                  {branches.map((branch) => (
                    <div
                      key={branch.name}
                      className="border border-border bg-card/50 p-6 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 border border-border flex items-center justify-center bg-primary/10">
                            <GitBranch className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <div className="flex items-center gap-3">
                              <h3 className="font-display text-lg">{branch.name}</h3>
                              {branch.isDefault && (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-border font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">DEFAULT</span>
                              )}
                            </div>
                            <p className="font-mono text-xs text-muted-foreground mt-1">
                              SHA: {branch.sha.slice(0, 7)} · Created {formatDate(branch.createdAt)}
                            </p>
                          </div>
                        </div>

                        {!branch.isDefault && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleMergeBranch(branch.name)}
                            className="font-mono text-xs"
                          >
                            <GitMerge className="w-3 h-3 mr-1" />
                            Merge to Main
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Create Branch Button */}
                <Button
                  onClick={() => setShowBranchForm(true)}
                  className="w-full bg-primary text-primary-foreground font-mono text-sm py-4 border border-border"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Branch
                </Button>
              </div>
            )}

            {/* Snapshots View */}
            {viewMode === 'snapshots' && (
              <div className="space-y-6">
                {/* Create Snapshot Form */}
                {showSnapshotForm && (
                  <div className="border border-border bg-primary/10 p-6 mb-6">
                    <h3 className="font-display text-lg mb-4">Create Snapshot</h3>
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={snapshotName}
                        onChange={(e) => setSnapshotName(e.target.value)}
                        placeholder="Snapshot name"
                        className="w-full px-4 py-3 bg-background border border-border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                      <textarea
                        value={snapshotDescription}
                        onChange={(e) => setSnapshotDescription(e.target.value)}
                        placeholder="Description (optional)"
                        rows={2}
                        className="w-full px-4 py-3 bg-background border border-border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                      <div className="flex gap-3">
                        <Button onClick={handleCreateSnapshot} className="bg-primary text-primary-foreground font-mono text-sm">
                          <Save className="w-4 h-4 mr-2" />
                          Save Snapshot
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setShowSnapshotForm(false)
                            setSnapshotName('')
                            setSnapshotDescription('')
                          }}
                          className="font-mono text-sm"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Snapshots List */}
                <div className="grid md:grid-cols-2 gap-4">
                  {snapshots.map((snapshot) => (
                    <div
                      key={snapshot.id}
                      className="border border-border bg-card/50 p-6 transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 border border-border flex items-center justify-center bg-accent/10">
                            <Save className="w-4 h-4 text-accent" />
                          </div>
                          <div>
                            <h3 className="font-display text-base">{snapshot.name}</h3>
                            <p className="font-mono text-xs text-muted-foreground">
                              {formatDate(snapshot.createdAt)}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => handleDeleteSnapshot(snapshot.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>

                      {snapshot.description && (
                        <p className="font-display text-sm text-muted-foreground mb-3">
                          {snapshot.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => handleRestore({ sha: snapshot.sha, shortSha: snapshot.sha.slice(0, 7), message: snapshot.name, author: { name: '', email: '' }, timestamp: snapshot.createdAt } as Commit)}
                          className="font-mono text-xs"
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Restore
                        </Button>
                        <span className="font-mono text-xs text-muted-foreground">
                          SHA: {snapshot.sha.slice(0, 7)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Create Snapshot Button */}
                <Button
                  onClick={() => setShowSnapshotForm(true)}
                  className="w-full bg-primary text-primary-foreground font-mono text-sm py-4 border border-border"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Snapshot
                </Button>
              </div>
            )}

            {/* Diff View */}
            {viewMode === 'diff' && (
              <div className="space-y-6">
                {/* Version Selector */}
                <div className="border border-border bg-card/50 p-6">
                  <h3 className="font-display text-lg mb-4">Select Versions to Compare</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="font-mono text-xs text-muted-foreground mb-2 block">
                        FROM VERSION
                      </label>
                      <select
                        value={diffView.from || ''}
                        onChange={(e) => setDiffView(prev => ({ ...prev, from: e.target.value || null }))}
                        className="w-full px-4 py-3 bg-background border border-border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      >
                        <option value="">Select version...</option>
                        {commits.map((commit) => (
                          <option key={commit.sha} value={commit.sha}>
                            {commit.shortSha} - {commit.message}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="font-mono text-xs text-muted-foreground mb-2 block">
                        TO VERSION
                      </label>
                      <select
                        value={diffView.to || ''}
                        onChange={(e) => setDiffView(prev => ({ ...prev, to: e.target.value || null }))}
                        className="w-full px-4 py-3 bg-background border border-border font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      >
                        <option value="">Select version...</option>
                        {commits.map((commit) => (
                          <option key={commit.sha} value={commit.sha}>
                            {commit.shortSha} - {commit.message}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end mt-6">
                    <Button
                      onClick={handleCompare}
                      disabled={!diffView.from || !diffView.to}
                      className="bg-primary text-primary-foreground font-mono text-sm"
                    >
                      <GitCompare className="w-4 h-4 mr-2" />
                      Compare Versions
                    </Button>
                  </div>
                </div>

                {/* Diff Results */}
                {diffResult && (
                  <div className="border border-border bg-card/50 p-6">
                    <h3 className="font-display text-lg mb-6">Changes Found</h3>
                    <div className="space-y-4">
                      {diffResult.changes.map((change, index) => (
                        <div
                          key={index}
                          className={cn(
                            "border border-border p-4 bg-background",
                            change.type === 'added' && "border-l-4 border-l-accent",
                            change.type === 'removed' && "border-l-4 border-l-destructive",
                            change.type === 'modified' && "border-l-4 border-l-primary"
                          )}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-mono text-sm">{change.path}</span>
                            <span className={cn(
                              "inline-flex items-center gap-1.5 px-2 py-0.5 border border-border font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground",
                              change.type === 'added' && "bg-success text-primary-foreground",
                              change.type === 'removed' && "bg-destructive text-background",
                              change.type === 'modified' && "bg-sepia-deep text-primary-foreground"
                            )}>
                              {change.type.toUpperCase()}
                            </span>
                          </div>
                          {change.type === 'modified' && (
                            <div className="grid md:grid-cols-2 gap-4 mt-4">
                              <div>
                                <p className="font-mono text-xs text-muted-foreground mb-2">BEFORE</p>
                                <pre className="bg-destructive/10 p-3 rounded text-xs overflow-x-auto">
                                  {JSON.stringify(change.before, null, 2)}
                                </pre>
                              </div>
                              <div>
                                <p className="font-mono text-xs text-muted-foreground mb-2">AFTER</p>
                                <pre className="bg-accent/10 p-3 rounded text-xs overflow-x-auto">
                                  {JSON.stringify(change.after, null, 2)}
                                </pre>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
       </main>

      <Footer />
    </div>
  )
}

export default function VersionsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    }>
      <VersionsContent />
    </Suspense>
  )
}
