'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Loader2,
  FileText
} from 'lucide-react'
import { validateIdiomark, type ValidationResult } from '@/lib/api'

type UploadState = 'idle' | 'uploading' | 'validating' | 'success' | 'error'

export default function ValidatePage() {
  const router = useRouter()
  const [state, setState] = useState<UploadState>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [validation, setValidation] = useState<ValidationResult | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [fileContent, setFileContent] = useState<any>(null)

  const validateFile = async (selectedFile: File) => {
    setState('validating')

    // Read file content for preview
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = JSON.parse(e.target?.result as string)
        setFileContent(content)
      } catch (err) {
        // Invalid JSON, but we'll still show validation results
      }
    }
    reader.readAsText(selectedFile)

    try {
      const result = await validateIdiomark(selectedFile)
      setValidation(result)
      setState(result.valid ? 'success' : 'error')
    } catch (err) {
      setState('error')
      setValidation({
        valid: false,
        errors: [{ path: 'file', message: err instanceof Error ? err.message : 'Unknown error' }]
      })
    }
  }

  const handleFile = useCallback((selectedFile: File) => {
    // Check if it's a .idiomark file
    if (!selectedFile.name.endsWith('.idiomark') && !selectedFile.name.endsWith('.json')) {
      alert('Please select a .idiomark or .json file')
      return
    }

    setFile(selectedFile)
    validateFile(selectedFile)
  }, [])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [handleFile])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleReset = () => {
    setState('idle')
    setFile(null)
    setValidation(null)
    setFileContent(null)
  }

  const handleDownloadExample = () => {
    const example = {
      idiomark: '1.0.0',
      id: 'idiomark_example_valid',
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      metadata: {
        entity: {
          name: 'Example User',
          type: 'individual',
          sources: ['twitter', 'github']
        },
        extraction: {
          date: new Date().toISOString(),
          sample_size: 1000,
          timeframe: {
            from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
            to: new Date().toISOString()
          }
        }
      },
      personality: {
        voice: {
          tone: {
            primary: 'casual',
            confidence: 0.85
          },
          formality: 0.3,
          humor: 0.7,
          sarcasm: 0.4,
          enthusiasm: 0.75,
          directness: 0.6
        },
        patterns: {
          sentence_length: {
            mean: 12.5,
            stddev: 4.2
          },
          emoji_usage: {
            frequency: 'medium',
            top_emojis: ['🚀', '💻', '👍'],
            position: 'mixed'
          },
          punctuation: {
            exclamation_frequency: 0.15,
            question_frequency: 0.08,
            ellipsis_usage: 'low'
          }
        },
        domains: [
          { name: 'javascript', confidence: 0.92 },
          { name: 'web development', confidence: 0.88 }
        ],
        values: [
          { name: 'open source', sentiment: 'positive', confidence: 0.9 },
          { name: 'innovation', sentiment: 'positive', confidence: 0.85 }
        ],
        knowledge: {
          frequent_terms: ['react', 'typescript', 'node'],
          mentions: {
            people: ['Linus Torvalds'],
            projects: ['Linux', 'Git']
          },
          topics: {
            primary: ['programming', 'technology'],
            secondary: ['open source']
          }
        }
      }
    }

    const blob = new Blob([JSON.stringify(example, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'example-valid.idiomark'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Header */}
        <div className="mb-12">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
            Validate
          </p>
          <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            If it doesn&apos;t validate, it isn&apos;t a <span className="whitespace-nowrap">.idiomark file</span><span className="text-sepia">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
            Upload your .idiomark file to verify it conforms to the versioned JSON Schema (spec v1).
          </p>
        </div>

        {/* Upload Area */}
        {state === 'idle' && (
          <div
            className={`relative border border-border bg-card text-center cursor-pointer transition-colors ${
              dragActive ? 'border-sepia bg-sepia-tint' : 'hover:border-muted-foreground/40'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".idiomark,.json"
              onChange={handleChange}
              aria-label="Upload Idiomark file"
              title="Upload Idiomark file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />

            <div className="py-16 px-8">
              <div className="w-14 h-14 mx-auto mb-6 border border-border flex items-center justify-center">
                <FileText className="w-7 h-7 text-muted-foreground" />
              </div>

              <h2 className="font-display text-xl font-medium">
                Drop your file here<span className="text-sepia">.</span>
              </h2>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                or click to browse
              </p>

              {/* Metadata */}
              <div className="max-w-sm mx-auto mt-10 space-y-0 font-mono text-[11px] text-left">
                <div className="flex justify-between border-b border-border py-2.5">
                  <span className="text-muted-foreground">Format</span>
                  <span className="text-sepia-deep dark:text-sepia">JSON 1.0.0</span>
                </div>
                <div className="flex justify-between border-b border-border py-2.5">
                  <span className="text-muted-foreground">Status</span>
                  <span className="text-success">Stable</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted-foreground">License</span>
                  <span className="text-foreground">MIT</span>
                </div>
              </div>

              <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                Supports .idiomark and .json files
              </p>
            </div>
          </div>
        )}

        {/* Validating State */}
        {state === 'validating' && (
          <div className="border border-border bg-card text-center py-16 px-8">
            <Loader2 className="w-8 h-8 mx-auto mb-8 text-sepia animate-spin" />
            <h2 className="font-display text-2xl font-medium tracking-tight">Validating<span className="text-sepia">.</span></h2>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
              Checking against spec v1
            </p>
          </div>
        )}

        {/* Success State */}
        {state === 'success' && validation && (
          <div className="space-y-10">
            {/* Success Banner */}
            <div className="border-y border-success py-8 flex items-center gap-5">
              <CheckCircle2 className="w-8 h-8 text-success flex-none" />
              <div>
                <h2 className="font-display text-2xl font-medium tracking-tight">Valid .idiomark file</h2>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  Conforms to spec {validation.version || '1.0.0'}
                </p>
              </div>
            </div>

            {/* File Info */}
            {file && (
              <div>
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
                  File information
                </h3>
                <div className="grid md:grid-cols-2 gap-x-12 font-mono text-[12.5px]">
                  <div className="flex justify-between border-b border-border py-2.5">
                    <span className="text-muted-foreground">Filename</span>
                    <span className="text-foreground truncate max-w-[60%]">{file.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-border py-2.5">
                    <span className="text-muted-foreground">Size</span>
                    <span className="text-foreground">{(file.size / 1024).toFixed(2)} KB</span>
                  </div>
                  <div className="flex justify-between border-b border-border py-2.5">
                    <span className="text-muted-foreground">Type</span>
                    <span className="text-foreground">{file.type || 'application/json'}</span>
                  </div>
                  {validation.version && (
                    <div className="flex justify-between border-b border-border py-2.5">
                      <span className="text-muted-foreground">Idiomark version</span>
                      <span className="text-sepia-deep dark:text-sepia">{validation.version}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Profile Preview */}
            {fileContent && fileContent.metadata && (
              <div>
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
                  Profile preview
                </h3>
                <div className="space-y-5">
                  {fileContent.metadata?.entity?.name && (
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-1">Entity name</p>
                      <p className="font-display text-lg font-medium">{fileContent.metadata.entity.name}</p>
                    </div>
                  )}
                  {fileContent.metadata?.entity?.sources && (
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-2">Data sources</p>
                      <div className="flex flex-wrap gap-2">
                        {fileContent.metadata.entity.sources.map((source: string, i: number) => (
                          <span key={i} className="font-mono text-[10px] uppercase tracking-[0.12em] border border-border px-3 py-1 text-muted-foreground">
                            {source}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {fileContent.metadata?.extraction?.sample_size && (
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-1">Sample size</p>
                      <p className="font-display text-lg font-medium">{fileContent.metadata.extraction.sample_size.toLocaleString()} posts</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Warnings */}
            {validation.warnings && validation.warnings.length > 0 && (
              <div>
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
                  Warnings ({validation.warnings.length})
                </h3>
                <div className="divide-y divide-border border-y border-border">
                  {validation.warnings.map((warning, index) => (
                    <div key={index} className="flex items-start gap-3 py-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-warning flex-none pt-0.5">{warning.path}</span>
                      <p className="text-sm text-foreground/80">{warning.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-7 pt-4">
              <button
                onClick={handleReset}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
              >
                Validate another file
              </button>
              <button
                onClick={() => router.push('/extract')}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
              >
                Create new profile →
              </button>
            </div>
          </div>
        )}

        {/* Error State */}
        {state === 'error' && validation && (
          <div className="space-y-10">
            {/* Error Banner */}
            <div className="border-y border-danger py-8 flex items-center gap-5">
              <XCircle className="w-8 h-8 text-danger flex-none" />
              <div>
                <h2 className="font-display text-2xl font-medium tracking-tight text-danger">Invalid .idiomark file</h2>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  Does not conform to spec
                </p>
              </div>
            </div>

            {/* Errors */}
            {validation.errors && validation.errors.length > 0 && (
              <div>
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
                  Errors ({validation.errors.length})
                </h3>
                <div className="divide-y divide-border border-y border-border">
                  {validation.errors.map((error, index) => (
                    <div key={index} className="flex items-start gap-3 py-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-danger flex-none pt-0.5">{error.path}</span>
                      <p className="text-sm text-foreground/80">{error.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Warnings */}
            {validation.warnings && validation.warnings.length > 0 && (
              <div>
                <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
                  Warnings ({validation.warnings.length})
                </h3>
                <div className="divide-y divide-border border-y border-border">
                  {validation.warnings.map((warning, index) => (
                    <div key={index} className="flex items-start gap-3 py-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-warning flex-none pt-0.5">{warning.path}</span>
                      <p className="text-sm text-foreground/80">{warning.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-7 pt-4">
              <button
                onClick={handleReset}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
              >
                Try another file
              </button>
              <button
                onClick={handleDownloadExample}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                Download a valid example
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
