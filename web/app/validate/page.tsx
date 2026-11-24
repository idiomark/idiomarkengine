'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  FileJson,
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
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="mb-12 animate-entry">
          <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
            <div className="archive-badge">
              <span>VALIDATE</span>
              <span className="w-1.5 h-1.5 bg-background rounded-full animate-pulse"></span>
              <span>MODULE</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              <span className="font-mono-display text-[10px] uppercase tracking-widest text-primary">V1 INFRASTRUCTURE</span>
            </div>
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-light mb-4 text-center">
            Validate Your<br />
            <span className="text-primary italic">Idiomark File</span>
          </h1>
          <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed text-center">
            Upload your .idiomark file to verify it conforms to the Idiomark v1.0.0 specification
          </p>
        </div>

        {/* Upload Area - Combined with Specimen Display */}
        {state === 'idle' && (
          <div className="animate-entry animate-entry-2">
            <div
              className={`relative specimen-card archive-border-thick bg-card/50 p-8 md:p-12 text-center transition-all aged-paper cursor-pointer overflow-hidden hover-lift ${
                dragActive ? 'emboss-raised' : 'emboss-raised'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {/* DNA Pattern Background */}
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <pattern id="dnaPatternDrop" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                      <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#dnaPatternDrop)"/>
                </svg>
              </div>

              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary pointer-events-none"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary pointer-events-none"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary pointer-events-none"></div>

              <input
                type="file"
                accept=".idiomark,.json"
                onChange={handleChange}
                aria-label="Upload Idiomark file"
                title="Upload Idiomark file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />

              <div className="relative z-0">
                {/* Specimen header */}
                <div className="font-catalog text-xs text-muted-foreground mb-6 tracking-widest">
                  ARCHIVAL SPECIMEN
                </div>

                {/* Specimen preview / Drop area */}
                <div className="relative aspect-square max-w-xs mx-auto bg-background/50 rounded-sm overflow-hidden mb-8 archive-border group">
                  {/* DNA-like visualization */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full opacity-20">
                      <defs>
                        <pattern id="dnaPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                          <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                          <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                        </pattern>
                      </defs>
                      <rect width="100" height="100" fill="url(#dnaPattern)"/>
                    </svg>
                  </div>

                  {/* Central label */}
                  <div className="absolute inset-0 flex items-center justify-center transition-all duration-300">
                    <div className="text-center space-y-3">
                      <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/30 transition-all duration-300 group-hover:bg-primary/20 group-hover:border-primary/50">
                        <FileText className="w-10 h-10 text-primary" />
                      </div>
                      <span className="font-catalog text-xs text-muted-foreground block">.Idiomark FILE</span>
                    </div>
                  </div>
                </div>

                {/* Metadata */}
                <div className="max-w-sm mx-auto space-y-3 font-mono-display text-xs mb-6">
                  <div className="flex justify-between border-b border-primary/20 pb-2">
                    <span className="text-muted-foreground">FORMAT</span>
                    <span className="text-primary">JSON 1.0.0</span>
                  </div>
                  <div className="flex justify-between border-b border-primary/20 pb-2">
                    <span className="text-muted-foreground">STATUS</span>
                    <span className="text-accent flex items-center gap-2 justify-end">
                      <span className="w-2 h-2 bg-accent rounded-full animate-pulse"></span>
                      STABLE
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">LICENSE</span>
                    <span>MIT</span>
                  </div>
                </div>

                <Badge className="bg-primary/10 text-primary archive-border font-mono-display text-xs border-primary/30">
                  SUPPORTS .Idiomark AND .JSON FILES
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* Validating State */}
        {state === 'validating' && (
          <div className="animate-entry">
            <div className="specimen-card archive-border-thick bg-card/50 p-8 md:p-12 text-center emboss-raised aged-paper relative overflow-hidden">
              {/* DNA Pattern Background */}
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <pattern id="dnaPatternValidating" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                      <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#dnaPatternValidating)"/>
                </svg>
              </div>

              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary pointer-events-none"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary pointer-events-none"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary pointer-events-none"></div>

              <div className="relative z-0">
                {/* Specimen header */}
                <div className="font-catalog text-xs text-muted-foreground mb-6 tracking-widest">
                  ARCHIVAL SPECIMEN
                </div>

                {/* Specimen preview with loading */}
                <div className="relative aspect-square max-w-xs mx-auto bg-background/50 rounded-sm overflow-hidden mb-8 archive-border">
                  {/* DNA-like visualization */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full opacity-20">
                      <defs>
                        <pattern id="dnaPatternLoading" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                          <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                          <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                        </pattern>
                      </defs>
                      <rect width="100" height="100" fill="url(#dnaPatternLoading)"/>
                    </svg>
                  </div>

                  {/* Central loading indicator */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-3">
                      <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/30">
                        <Loader2 className="w-10 h-10 text-primary animate-spin" />
                      </div>
                      <span className="font-catalog text-xs text-muted-foreground block animate-pulse">VALIDATING...</span>
                    </div>
                  </div>
                </div>

                <h3 className="font-display text-2xl md:text-3xl font-light mb-3">
                  Validating your <span className="text-primary italic">.idiomark file</span>
                </h3>
                <p className="font-mono-display text-sm text-muted-foreground">
                  Checking against Idiomark v1.0.0 specification
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success State */}
        {state === 'success' && validation && (
          <div className="space-y-6 animate-entry">
            {/* Success Banner */}
            <div className="archive-border-thick bg-accent/50 p-6 md:p-8 sharp-shadow-lg">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-primary/10 archive-border flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-light mb-1">
                    Valid Idiomark File
                  </h3>
                  <p className="font-mono-display text-sm">
                    Your file conforms to Idiomark {validation.version || '1.0.0'} specification
                  </p>
                </div>
              </div>
            </div>

            {/* File Info Card */}
            {file && (
              <div className="archive-border-thick bg-card/50 p-6 md:p-8 sharp-shadow aged-paper">
                <div className="flex items-center gap-3 mb-6">
                  <FileJson className="w-6 h-6 text-primary" />
                  <h3 className="font-display text-xl font-light">File Information</h3>
                </div>
                <div className="grid md:grid-cols-2 gap-4 font-mono-display text-sm">
                  <div className="flex justify-between border-b border-primary/20 pb-3">
                    <span className="text-muted-foreground">Filename</span>
                    <span className="font-semibold">{file.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-primary/20 pb-3">
                    <span className="text-muted-foreground">Size</span>
                    <span className="font-semibold">{(file.size / 1024).toFixed(2)} KB</span>
                  </div>
                  <div className="flex justify-between border-b border-primary/20 pb-3">
                    <span className="text-muted-foreground">Type</span>
                    <span className="font-semibold">{file.type || 'application/json'}</span>
                  </div>
                  {validation.version && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Idiomark Version</span>
                      <Badge className="bg-primary/10 text-primary archive-border font-mono-display text-xs border-primary/30">
                        {validation.version}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Profile Preview */}
            {fileContent && fileContent.metadata && (
              <div className="archive-border-thick bg-card/50 p-6 md:p-8 sharp-shadow aged-paper">
                <h3 className="font-display text-xl font-light mb-6">Profile Preview</h3>
                <div className="space-y-4">
                  {fileContent.metadata?.entity?.name && (
                    <div>
                      <p className="font-mono-display text-xs text-muted-foreground mb-1">ENTITY NAME</p>
                      <p className="font-display text-lg font-medium">{fileContent.metadata.entity.name}</p>
                    </div>
                  )}
                  {fileContent.metadata?.entity?.sources && (
                    <div>
                      <p className="font-mono-display text-xs text-muted-foreground mb-2">DATA SOURCES</p>
                      <div className="flex flex-wrap gap-2">
                        {fileContent.metadata.entity.sources.map((source: string, i: number) => (
                          <Badge key={i} className="bg-card/50 archive-border font-mono-display text-xs">
                            {source}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {fileContent.metadata?.extraction?.sample_size && (
                    <div>
                      <p className="font-mono-display text-xs text-muted-foreground mb-1">SAMPLE SIZE</p>
                      <p className="font-display text-lg font-medium">{fileContent.metadata.extraction.sample_size.toLocaleString()} posts</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Warnings */}
            {validation.warnings && validation.warnings.length > 0 && (
              <div className="archive-border-thick bg-card/50 p-6 md:p-8 sharp-shadow aged-paper">
                <div className="flex items-center gap-3 mb-6">
                  <AlertTriangle className="w-6 h-6 text-accent" />
                  <h3 className="font-display text-xl font-light">
                    Warnings ({validation.warnings.length})
                  </h3>
                </div>
                <div className="space-y-3">
                  {validation.warnings.map((warning, index) => (
                    <div key={index} className="archive-border bg-card/50 p-4">
                      <div className="flex items-start gap-3">
                        <Badge className="bg-card/50 archive-border font-mono-display text-xs">
                          {warning.path}
                        </Badge>
                        <p className="text-sm">{warning.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleReset}
                className="bg-transparent archive-border-thick font-mono-display text-sm px-8 py-4 hover:bg-card/50 hover-lift flex-1"
              >
                VALIDATE ANOTHER FILE
              </Button>
              <Button
                onClick={() => router.push('/extract')}
                className="bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-8 py-4 emboss-raised hover-lift flex-1"
              >
                CREATE NEW PROFILE
              </Button>
            </div>
          </div>
        )}

        {/* Error State */}
        {state === 'error' && validation && (
          <div className="space-y-6 animate-entry">
            {/* Error Banner */}
            <div className="archive-border-thick bg-destructive/10 border-destructive p-6 md:p-8 sharp-shadow-lg">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-destructive/20 border-2 border-destructive flex items-center justify-center flex-shrink-0">
                  <XCircle className="w-8 h-8 text-destructive" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-light mb-1 text-destructive">
                    Invalid Idiomark File
                  </h3>
                  <p className="font-mono-display text-sm text-muted-foreground">
                    Your file does not conform to Idiomark specification
                  </p>
                </div>
              </div>
            </div>

            {/* Errors */}
            {validation.errors && validation.errors.length > 0 && (
              <div className="archive-border-thick bg-card/50 p-6 md:p-8 sharp-shadow aged-paper">
                <div className="flex items-center gap-3 mb-6">
                  <XCircle className="w-6 h-6 text-destructive" />
                  <h3 className="font-display text-xl font-light">
                    Errors ({validation.errors.length})
                  </h3>
                </div>
                <div className="space-y-3">
                  {validation.errors.map((error, index) => (
                    <div key={index} className="archive-border border-destructive/50 bg-destructive/5 p-4">
                      <div className="flex items-start gap-3">
                        <Badge className="bg-destructive/20 text-destructive border-destructive/50 font-mono-display text-xs">
                          {error.path}
                        </Badge>
                        <p className="text-sm">{error.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Warnings */}
            {validation.warnings && validation.warnings.length > 0 && (
              <div className="archive-border-thick bg-card/50 p-6 md:p-8 sharp-shadow aged-paper">
                <div className="flex items-center gap-3 mb-6">
                  <AlertTriangle className="w-6 h-6" />
                  <h3 className="font-display text-xl font-light">
                    Warnings ({validation.warnings.length})
                  </h3>
                </div>
                <div className="space-y-3">
                  {validation.warnings.map((warning, index) => (
                    <div key={index} className="archive-border bg-card/50 p-4">
                      <div className="flex items-start gap-3">
                        <Badge className="bg-card/50 archive-border font-mono-display text-xs">
                          {warning.path}
                        </Badge>
                        <p className="text-sm">{warning.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleReset}
                className="bg-transparent archive-border-thick font-mono-display text-sm px-8 py-4 hover:bg-card/50 hover-lift flex-1"
              >
                TRY ANOTHER FILE
              </Button>
              <Button
                onClick={handleDownloadExample}
                className="bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-8 py-4 emboss-raised hover-lift flex-1"
              >
                <Download className="w-4 h-4 mr-2" />
                DOWNLOAD EXAMPLE
              </Button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
