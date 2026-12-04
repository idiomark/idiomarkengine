'use client'

/**
 * Identity Page — Signature System
 *
 * Digital identity vault with keys, proofs, and trust management.
 */

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { EarlyAccess } from "@/components/early-access"
import {
  Key,
  Shield,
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

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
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
      case 'high': return 'text-success'
      case 'medium': return 'text-warning'
      case 'low': return 'text-danger'
      default: return 'text-muted-foreground'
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
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-[1152px] px-6">
          {/* Hero */}
          <div
            className={cn(
              "mb-14 transition-all duration-700",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <SectionKicker>Identity vault</SectionKicker>
            <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
              Your identity, secured<span className="text-sepia">.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-[1.62] text-foreground/80">
              Manage cryptographic keys, zero-knowledge proofs, and trust credentials.
              Your digital identity, portable.
            </p>
          </div>

          {/* Early Access */}
          <section className="mb-14">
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

          {/* Status Overview — stats row */}
          <section className="mb-14">
            <div className="flex flex-wrap items-center gap-x-10 gap-y-6 border-y border-border py-8">
              {[
                { n: keys.length, l: 'Key pairs' },
                { n: proofs.length, l: 'ZK proofs' },
                { n: claims.filter(c => c.status === 'active').length, l: 'Active claims' },
                { n: trustScore?.score || 0, l: 'Trust score' },
              ].map((s, i) => (
                <div key={s.l} className="flex items-center gap-10">
                  {i > 0 && <span className="w-1 h-1 rounded-full bg-sepia" aria-hidden />}
                  <div>
                    <div className="font-display text-3xl font-medium">{s.n}</div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">{s.l}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="grid lg:grid-cols-2 gap-x-12 gap-y-14">
            {/* Key Management */}
            <section>
              <div className="flex items-start justify-between mb-2">
                <SectionKicker>Key management</SectionKicker>
                <button
                  onClick={generateKeyPair}
                  disabled={loading.generate}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-foreground border border-sepia px-3 py-1.5 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors disabled:opacity-40"
                >
                  {loading.generate ? 'Generating…' : '+ Generate key'}
                </button>
              </div>
              <p className="font-mono text-[10px] text-muted-foreground mb-6">
                Cryptographic keys for signing and verification
              </p>

              {keys.length === 0 ? (
                <div className="border-t border-border pt-10 text-center">
                  <Key className="w-6 h-6 text-muted-foreground mx-auto mb-3" />
                  <p className="font-display text-lg text-muted-foreground">No keys yet</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Generate your first key pair
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border border-b border-border">
                  {keys.map((key) => (
                    <div key={key.keyId} className="py-5">
                      <div className="flex items-start justify-between mb-3">
                        <span className="font-mono text-[11px] text-sepia-deep dark:text-sepia">{key.keyId}</span>
                        <button
                          onClick={() => copyToClipboard(key.publicKey, key.keyId)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          title="Copy public key"
                        >
                          {copied === key.keyId ? (
                            <Check className="w-3.5 h-3.5 text-success" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="font-mono text-[11px] text-muted-foreground break-all bg-card p-2.5 border border-border">
                        {key.publicKey}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        <span>{key.keyType} · Created {new Date(key.createdAt).toLocaleDateString()}</span>
                        <span className="text-success inline-flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-success" /> Active
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ZK Proofs */}
            <section>
              <SectionKicker>Zero-knowledge proofs</SectionKicker>
              <p className="font-mono text-[10px] text-muted-foreground mt-2 mb-6">
                Cryptographic proofs without revealing underlying data
              </p>

              <div className="divide-y divide-border border-y border-border mb-8">
                {[
                  { type: 'ownership' as const, label: 'Ownership proof', desc: 'Prove ownership of idiomark files' },
                  { type: 'timestamp' as const, label: 'Timestamp proof', desc: 'Verify creation timestamps' },
                  { type: 'authorship' as const, label: 'Authorship proof', desc: 'Prove content authorship' }
                ].map((proofType) => (
                  <div key={proofType.type} className="flex items-center justify-between py-4 gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-muted-foreground">{getProofIcon(proofType.type)}</span>
                      <div className="min-w-0">
                        <h3 className="font-display text-[15px] font-medium">{proofType.label}</h3>
                        <p className="font-mono text-[10px] text-muted-foreground truncate">{proofType.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => generateZKProof(proofType.type)}
                      disabled={loading[proofType.type]}
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-foreground border border-sepia px-3 py-1.5 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors disabled:opacity-40 flex-none inline-flex items-center gap-1.5"
                    >
                      {loading[proofType.type] ? (
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      ) : (
                        <Plus className="w-3 h-3" />
                      )}
                      Generate
                    </button>
                  </div>
                ))}
              </div>

              {/* Generated Proofs */}
              {proofs.length > 0 && (
                <div>
                  <SectionKicker>Generated proofs</SectionKicker>
                  <div className="mt-4 divide-y divide-border border-b border-border">
                    {proofs.map((proof) => (
                      <div key={proof.proofId} className="py-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-[11px] text-foreground">{proof.type}</span>
                          <span className={cn(
                            "font-mono text-[9px] uppercase tracking-[0.12em]",
                            proof.verified ? "text-success" : "text-muted-foreground"
                          )}>
                            {proof.verified ? '✓ Verified' : 'Pending'}
                          </span>
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                          {proof.proofId} · {new Date(proof.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Trust Score */}
          <section className="mt-16 pt-12 border-t border-border">
            <div className="flex items-start justify-between gap-8 flex-wrap">
              <div>
                <SectionKicker>Trust score</SectionKicker>
                <p className="font-mono text-[10px] text-muted-foreground mt-2">
                  Composite reputation based on multiple factors
                </p>
              </div>
              {trustScore && (
                <div className="text-right">
                  <div className={cn("font-display text-5xl font-medium", getTrustLevelColor(trustScore.level))}>
                    {trustScore.score}
                  </div>
                  <span className={cn("font-mono text-[9px] uppercase tracking-[0.15em]", getTrustLevelColor(trustScore.level))}>
                    {trustScore.level} trust
                  </span>
                </div>
              )}
            </div>

            {trustScore && (
              <div className="mt-10 grid md:grid-cols-5 gap-x-10 gap-y-8">
                {[
                  { key: 'platform', label: 'Platform' },
                  { key: 'age', label: 'Account age' },
                  { key: 'claims', label: 'Claims' },
                  { key: 'proof', label: 'Proofs' },
                  { key: 'peer', label: 'Peer' },
                ].map((factor) => (
                  <div key={factor.key}>
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground block mb-2">
                      {factor.label}
                    </span>
                    <div className="h-[3px] bg-border overflow-hidden mb-1.5">
                      <div
                        className="h-full bg-sepia transition-all duration-500"
                        style={{ width: `${(trustScore.factors[factor.key as keyof typeof trustScore.factors] || 0) * 100}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-foreground">
                      {Math.round((trustScore.factors[factor.key as keyof typeof trustScore.factors] || 0) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Claims */}
          <section className="mt-16 pt-12 border-t border-border">
            <SectionKicker>Claims</SectionKicker>
            <p className="font-mono text-[10px] text-muted-foreground mt-2 mb-6">
              Attributions and authorship claims for your idiomark files
            </p>

            {claims.length === 0 ? (
              <div className="border-y border-border py-10 text-center">
                <FileText className="w-6 h-6 text-muted-foreground mx-auto mb-3" />
                <p className="font-display text-lg text-muted-foreground">No claims yet</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Claims appear when you create signed files
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border border-y border-border">
                {claims.map((claim) => (
                  <div
                    key={claim.claimId}
                    className={cn(
                      "py-4 flex items-start justify-between gap-4",
                      claim.status === 'revoked' && "opacity-50"
                    )}
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-foreground">{claim.fileId}</span>
                        <span className={cn(
                          "font-mono text-[9px] uppercase tracking-[0.12em]",
                          claim.status === 'active' ? "text-success" : "text-danger"
                        )}>
                          {claim.status}
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {claim.type} · Created {new Date(claim.createdAt).toLocaleString()}
                      </div>
                    </div>
                    {claim.status === 'active' && (
                      <button
                        onClick={() => revokeClaim(claim.claimId)}
                        disabled={loading[claim.claimId]}
                        className="text-muted-foreground hover:text-danger transition-colors disabled:opacity-40 flex-none"
                        title="Revoke claim"
                      >
                        {loading[claim.claimId] ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Import/Export */}
          <section className="mt-16 pt-12 border-t border-border">
            <SectionKicker>Import / export identity</SectionKicker>
            <p className="font-mono text-[10px] text-muted-foreground mt-2 mb-6">
              Backup your cryptographic identity or restore from a previous backup
            </p>
            <div className="flex flex-wrap items-center gap-7">
              <button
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
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                Export identity
              </button>
              <button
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
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors inline-flex items-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" />
                Import identity
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
