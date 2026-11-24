'use client'

/**
 * Identity Page
 *
 * Matches the "Digital Archaeology" aesthetic of the homepage.
 * Digital identity vault with keys, proofs, and trust management.
 */

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { EarlyAccess } from "@/components/early-access"
import {
  Key,
  Shield,
  Zap,
  FileText,
  Plus,
  Copy,
  Check,
  Clock,
  Fingerprint,
  Trash2,
  RefreshCw,
  Download,
  Upload
} from "lucide-react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"

// Types
interface KeyPair {
  keyId: string
  publicKey: string
  keyType: string
  createdAt: string
}

interface ZKProof {
  proofId: string
  type: 'ownership' | 'timestamp' | 'authorship'
  publicInputs: Record<string, any>
  verified: boolean
  createdAt: string
}

interface TrustScore {
  subjectId: string
  score: number
  level: 'low' | 'medium' | 'high'
  factors: {
    platform: number
    age: number
    claims: number
    proof: number
    peer: number
  }
}

interface Claim {
  claimId: string
  fileId: string
  type: string
  status: 'active' | 'revoked'
  createdAt: string
}

export default function IdentityPage() {
  const [mounted, setMounted] = useState(false)
  const [keys, setKeys] = useState<KeyPair[]>([])
  const [proofs, setProofs] = useState<ZKProof[]>([])
  const [trustScore, setTrustScore] = useState<TrustScore | null>(null)
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    loadIdentityData()
  }, [])

  const loadIdentityData = async () => {
    try {
      // Load keys from localStorage
      const savedKeys = localStorage.getItem('idiomark_identity_keys')
      if (savedKeys) {
        setKeys(JSON.parse(savedKeys))
      }

      // Load proofs from localStorage
      const savedProofs = localStorage.getItem('idiomark_identity_proofs')
      if (savedProofs) {
        setProofs(JSON.parse(savedProofs))
      }

      // Load trust score
      const savedTrust = localStorage.getItem('idiomark_identity_trust')
      if (savedTrust) {
        setTrustScore(JSON.parse(savedTrust))
      }

      // Load claims
      const savedClaims = localStorage.getItem('idiomark_identity_claims')
      if (savedClaims) {
        setClaims(JSON.parse(savedClaims))
      }
    } catch (error) {
      console.error('Failed to load identity data:', error)
    }
  }

  const saveToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data))
  }

  const generateKeyPair = async () => {
    setLoading(prev => ({ ...prev, generate: true }))
    try {
      const response = await fetch('/api/identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate' })
      })

      const data = await response.json()
      const newKey: KeyPair = {
        keyId: data.keyId,
        publicKey: data.publicKey,
        keyType: data.keyType,
        createdAt: data.createdAt
      }

      const updatedKeys = [...keys, newKey]
      setKeys(updatedKeys)
      saveToLocalStorage('idiomark_identity_keys', updatedKeys)

      // Generate initial trust score
      const trustData = await fetchTrustScore(newKey.keyId)
      if (trustData) {
        setTrustScore(trustData)
        saveToLocalStorage('idiomark_identity_trust', trustData)
      }
    } catch (error) {
      console.error('Failed to generate key pair:', error)
    } finally {
      setLoading(prev => ({ ...prev, generate: false }))
    }
  }

  const generateZKProof = async (type: 'ownership' | 'timestamp' | 'authorship') => {
    setLoading(prev => ({ ...prev, [type]: true }))
    try {
      const response = await fetch('/api/identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'proof',
          type,
          inputs: { timestamp: Date.now() }
        })
      })

      const data = await response.json()
      const newProof: ZKProof = {
        proofId: data.proofId,
        type: data.type,
        publicInputs: data.publicInputs,
        verified: data.verified,
        createdAt: data.createdAt
      }

      const updatedProofs = [...proofs, newProof]
      setProofs(updatedProofs)
      saveToLocalStorage('idiomark_identity_proofs', updatedProofs)
    } catch (error) {
      console.error('Failed to generate proof:', error)
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }))
    }
  }

  const fetchTrustScore = async (keyId: string): Promise<TrustScore | null> => {
    try {
      const response = await fetch(`/api/identity/trust/${keyId}`)
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Failed to fetch trust score:', error)
      return null
    }
  }

  const revokeClaim = async (claimId: string) => {
    setLoading(prev => ({ ...prev, [claimId]: true }))
    try {
      await fetch(`/api/identity/claims/${claimId}`, {
        method: 'DELETE'
      })

      const updatedClaims = claims.map(c =>
        c.claimId === claimId ? { ...c, status: 'revoked' as const } : c
      )
      setClaims(updatedClaims)
      saveToLocalStorage('idiomark_identity_claims', updatedClaims)
    } catch (error) {
      console.error('Failed to revoke claim:', error)
    } finally {
      setLoading(prev => ({ ...prev, [claimId]: false }))
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const getTrustLevelColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-primary'
      case 'medium': return 'text-accent'
      case 'low': return 'text-destructive'
      default: return 'text-muted-foreground'
    }
  }

  const getTrustLevelBg = (level: string) => {
    switch (level) {
      case 'high': return 'bg-primary/10'
      case 'medium': return 'bg-accent/10'
      case 'low': return 'bg-destructive/10'
      default: return 'bg-muted'
    }
  }

  const getProofIcon = (type: string) => {
    switch (type) {
      case 'ownership': return <Key className="w-4 h-4" />
      case 'timestamp': return <Clock className="w-4 h-4" />
      case 'authorship': return <FileText className="w-4 h-4" />
      default: return <Shield className="w-4 h-4" />
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 archive-grid opacity-20" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="relative max-w-4xl mx-auto px-6 py-16 md:py-24">
            {/* Badge */}
            <div
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 mb-8 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <Shield className="w-3 h-3 text-primary" strokeWidth={1.5} />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-primary">Identity Vault</span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.05] tracking-tight transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Digital Identity
              <br />
              <span className="text-primary italic">Vault</span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Manage cryptographic keys, zero-knowledge proofs, and trust credentials.
              Your digital identity, secured and portable.
            </p>
          </div>
        </section>

        {/* Early Access */}
        <section className="mb-12">
          <EarlyAccess
            feature="identity"
            headline="Be first to prove your digital identity"
            benefits={[
              'Priority access at launch',
              'Founding member pricing',
              'Shape the identity verification features'
            ]}
          />
        </section>

        {/* Status Overview */}
        <section className="mb-12 animate-entry animate-entry-1">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="p-6 brutal-border sharp-shadow bg-card/50 aged-paper">
              <div className="flex items-center gap-3 mb-3">
                <Key className="w-5 h-5 text-primary" />
                <span className="font-catalog text-xs text-muted-foreground">KEY PAIRS</span>
              </div>
              <div className="font-display text-4xl text-primary">{keys.length}</div>
            </div>

            <div className="p-6 brutal-border sharp-shadow bg-card/50 aged-paper">
              <div className="flex items-center gap-3 mb-3">
                <Shield className="w-5 h-5 text-accent" />
                <span className="font-catalog text-xs text-muted-foreground">ZK PROOFS</span>
              </div>
              <div className="font-display text-4xl text-accent">{proofs.length}</div>
            </div>

            <div className="p-6 brutal-border sharp-shadow bg-card/50 aged-paper">
              <div className="flex items-center gap-3 mb-3">
                <Fingerprint className="w-5 h-5 text-primary" />
                <span className="font-catalog text-xs text-muted-foreground">CLAIMS</span>
              </div>
              <div className="font-display text-4xl text-primary">
                {claims.filter(c => c.status === 'active').length}
              </div>
            </div>

            <div className="p-6 brutal-border sharp-shadow bg-card/50 aged-paper">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="w-5 h-5 text-accent" />
                <span className="font-catalog text-xs text-muted-foreground">TRUST SCORE</span>
              </div>
              <div className={cn("font-display text-4xl", getTrustLevelColor(trustScore?.level || 'low'))}>
                {trustScore?.score || 0}
              </div>
            </div>
          </div>
        </section>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Key Management */}
          <section className="animate-entry animate-entry-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl font-light mb-2">Key Management</h2>
                <p className="font-mono-display text-xs text-muted-foreground">
                  Cryptographic keys for signing and verification
                </p>
              </div>
              <Button
                onClick={generateKeyPair}
                disabled={loading.generate}
                className="bg-primary text-background hover:bg-accent font-mono-display text-xs px-4 py-2 rounded-lg archive-border"
              >
                {loading.generate ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    GENERATING...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    GENERATE_KEY
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-4">
              {keys.length === 0 ? (
                <div className="p-12 brutal-border bg-card/30 text-center aged-paper">
                  <Key className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="font-display text-lg text-muted-foreground mb-2">No keys yet</p>
                  <p className="font-mono-display text-xs text-muted-foreground">
                    Generate your first cryptographic key pair to get started
                  </p>
                </div>
              ) : (
                keys.map((key) => (
                  <div
                    key={key.keyId}
                    className="p-6 brutal-border bg-card/50 aged-paper hover-lift"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Key className="w-4 h-4 text-primary" />
                          <span className="font-mono-display text-xs text-primary">
                            {key.keyId}
                          </span>
                        </div>
                        <span className="archive-badge">{key.keyType}</span>
                      </div>
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => copyToClipboard(key.publicKey, key.keyId)}
                        className="text-muted-foreground hover:text-primary"
                      >
                        {copied === key.keyId ? (
                          <Check className="w-3 h-3 text-primary" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <span className="font-catalog text-xs text-muted-foreground">PUBLIC KEY</span>
                        <p className="font-mono-display text-xs text-foreground break-all mt-1 p-2 bg-background/50 rounded border border-border/50">
                          {key.publicKey}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-display text-muted-foreground">
                          CREATED: {new Date(key.createdAt).toLocaleDateString()}
                        </span>
                        <span className="text-accent flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-accent rounded-full"></span>
                          ACTIVE
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* ZK Proofs */}
          <section className="animate-entry animate-entry-3">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-light mb-2">Zero-Knowledge Proofs</h2>
              <p className="font-mono-display text-xs text-muted-foreground">
                Cryptographic proofs without revealing underlying data
              </p>
            </div>

            <div className="space-y-4 mb-6">
              {[
                { type: 'ownership' as const, label: 'Ownership Proof', desc: 'Prove ownership of Idiomark files' },
                { type: 'timestamp' as const, label: 'Timestamp Proof', desc: 'Verify creation timestamps' },
                { type: 'authorship' as const, label: 'Authorship Proof', desc: 'Prove content authorship' }
              ].map((proofType) => (
                <div
                  key={proofType.type}
                  className="p-4 brutal-border bg-card/30 aged-paper flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      {getProofIcon(proofType.type)}
                    </div>
                    <div>
                      <h3 className="font-display text-sm">{proofType.label}</h3>
                      <p className="font-mono-display text-xs text-muted-foreground">{proofType.desc}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => generateZKProof(proofType.type)}
                    disabled={loading[proofType.type]}
                    className="bg-primary/10 text-primary hover:bg-primary/20 font-mono-display text-xs px-3 py-1.5 rounded-lg border border-primary/30"
                  >
                    {loading[proofType.type] ? (
                      <>
                        <RefreshCw className="w-3 h-3 mr-1.5 animate-spin" />
                        GENERATING
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3 mr-1.5" />
                        GENERATE
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>

            {/* Generated Proofs List */}
            {proofs.length > 0 && (
              <div className="space-y-3">
                <span className="font-catalog text-xs text-primary tracking-[0.2em]">
                  GENERATED PROOFS
                </span>
                {proofs.map((proof) => (
                  <div
                    key={proof.proofId}
                    className="p-4 brutal-border bg-card/50 aged-paper"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getProofIcon(proof.type)}
                        <span className="font-mono-display text-xs text-primary">
                          {proof.type}
                        </span>
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded",
                          proof.verified ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"
                        )}>
                          {proof.verified ? 'VERIFIED' : 'PENDING'}
                        </span>
                      </div>
                      <span className="font-mono-display text-xs text-muted-foreground">
                        {new Date(proof.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="font-mono-display text-xs text-muted-foreground">
                      ID: {proof.proofId}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="section-divider my-12"></div>

        {/* Trust Score Section */}
        <section className="mb-12 animate-entry animate-entry-4">
          <div className="p-8 brutal-border-thick bg-card/50 aged-paper">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-2xl font-light mb-2">Trust Score</h2>
                <p className="font-mono-display text-xs text-muted-foreground">
                  Composite reputation based on multiple factors
                </p>
              </div>
              {trustScore && (
                <div className={cn(
                  "text-center p-4 rounded-lg",
                  getTrustLevelBg(trustScore.level)
                )}>
                  <div className={cn("font-display text-5xl", getTrustLevelColor(trustScore.level))}>
                    {trustScore.score}
                  </div>
                  <span className={cn(
                    "font-catalog text-xs uppercase tracking-wider",
                    getTrustLevelColor(trustScore.level)
                  )}>
                    {trustScore.level} TRUST
                  </span>
                </div>
              )}
            </div>

            {trustScore && (
              <div className="grid md:grid-cols-5 gap-4">
                {[
                  { key: 'platform', label: 'Platform', icon: '🌐' },
                  { key: 'age', label: 'Account Age', icon: '📅' },
                  { key: 'claims', label: 'Claims', icon: '📋' },
                  { key: 'proof', label: 'Proofs', icon: '🔐' },
                  { key: 'peer', label: 'Peer', icon: '🤝' }
                ].map((factor) => (
                  <div key={factor.key} className="text-center">
                    <div className="text-2xl mb-2">{factor.icon}</div>
                    <span className="font-catalog text-xs text-muted-foreground block mb-2">
                      {factor.label}
                    </span>
                    <div className="h-2 bg-muted rounded-full overflow-hidden mb-1">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${(trustScore.factors[factor.key as keyof typeof trustScore.factors] || 0) * 100}%` }}
                      ></div>
                    </div>
                    <span className="font-mono-display text-xs text-primary">
                      {Math.round((trustScore.factors[factor.key as keyof typeof trustScore.factors] || 0) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Claims Section */}
        <section className="animate-entry animate-entry-5">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-light mb-2">Claims</h2>
            <p className="font-mono-display text-xs text-muted-foreground">
              Attributions and authorship claims for your Idiomark files
            </p>
          </div>

          <div className="space-y-4">
            {claims.length === 0 ? (
              <div className="p-12 brutal-border bg-card/30 text-center aged-paper">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="font-display text-lg text-muted-foreground mb-2">No claims yet</p>
                <p className="font-mono-display text-xs text-muted-foreground">
                  Claims will appear here when you create signed Idiomark files
                </p>
              </div>
            ) : (
              claims.map((claim) => (
                <div
                  key={claim.claimId}
                  className={cn(
                    "p-6 brutal-border bg-card/50 aged-paper",
                    claim.status === 'revoked' && "opacity-50"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <FileText className="w-4 h-4 text-primary" />
                        <span className="font-mono-display text-xs text-primary">
                          {claim.fileId}
                        </span>
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded",
                          claim.status === 'active'
                            ? "bg-accent/10 text-accent"
                            : "bg-destructive/10 text-destructive"
                        )}>
                          {claim.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="font-mono-display text-xs text-muted-foreground mb-2">
                        TYPE: {claim.type}
                      </div>
                      <div className="font-mono-display text-xs text-muted-foreground">
                        CREATED: {new Date(claim.createdAt).toLocaleString()}
                      </div>
                    </div>
                    {claim.status === 'active' && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        onClick={() => revokeClaim(claim.claimId)}
                        disabled={loading[claim.claimId]}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        {loading[claim.claimId] ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Import/Export Section */}
        <section className="mt-12 animate-entry animate-entry-5">
          <div className="section-divider mb-8"></div>
          <div className="p-8 brutal-border bg-card/30 aged-paper">
            <h3 className="font-display text-xl mb-4">Import / Export Identity</h3>
            <p className="font-display text-sm text-muted-foreground mb-6">
              Backup your cryptographic identity or restore from a previous backup
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  const data = { keys, proofs, claims, trustScore }
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `idiomark-identity-${Date.now()}.json`
                  a.click()
                  URL.revokeObjectURL(url)
                }}
                className="font-mono-display text-xs px-4 py-2 rounded-lg border-2"
              >
                <Download className="w-4 h-4 mr-2" />
                EXPORT_IDENTITY
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const input = document.createElement('input')
                  input.type = 'file'
                  input.accept = 'application/json'
                  input.onchange = async (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0]
                    if (file) {
                      const text = await file.text()
                      const data = JSON.parse(text)
                      if (data.keys) {
                        setKeys(data.keys)
                        saveToLocalStorage('idiomark_identity_keys', data.keys)
                      }
                      if (data.proofs) {
                        setProofs(data.proofs)
                        saveToLocalStorage('idiomark_identity_proofs', data.proofs)
                      }
                      if (data.claims) {
                        setClaims(data.claims)
                        saveToLocalStorage('idiomark_identity_claims', data.claims)
                      }
                      if (data.trustScore) {
                        setTrustScore(data.trustScore)
                        saveToLocalStorage('idiomark_identity_trust', data.trustScore)
                      }
                    }
                  }
                  input.click()
                }}
                className="font-mono-display text-xs px-4 py-2 rounded-lg border-2"
              >
                <Upload className="w-4 h-4 mr-2" />
                IMPORT_IDENTITY
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
