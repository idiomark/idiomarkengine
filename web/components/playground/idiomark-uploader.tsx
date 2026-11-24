'use client'

import { useState, useCallback } from 'react'
import { Upload, FileText, X, Check, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { validateIdiomark, type ValidationResult } from '@/lib/api'
import { updateGuestSession } from '@/lib/guest-session'

export interface IdiomarkUploaderProps {
  onFileLoaded?: (data: any, fileName: string) => void
  onError?: (error: string) => void
  className?: string
}

export function IdiomarkUploader({ onFileLoaded, onError, className }: IdiomarkUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [validation, setValidation] = useState<ValidationResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleFile = useCallback(async (selectedFile: File) => {
    if (!selectedFile) return

    setIsLoading(true)
    setFile(selectedFile)
    setValidation(null)

    try {
      // Validate the Idiomark file
      const result = await validateIdiomark(selectedFile)
      setValidation(result)

      if (result.valid) {
        // Read and parse the file
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const content = e.target?.result as string
            const data = JSON.parse(content)

            // Update guest session with the loaded data
            void updateGuestSession({
              idiomarkData: data,
              uploadedFileName: selectedFile.name
            })

            onFileLoaded?.(data, selectedFile.name)
          } catch (error) {
            console.error('Failed to parse Idiomark file:', error)
            onError?.('Invalid Idiomark file format')
          } finally {
            setIsLoading(false)
          }
        }
        reader.onerror = () => {
          onError?.('Failed to read file')
          setIsLoading(false)
        }
        reader.readAsText(selectedFile)
      } else {
        setIsLoading(false)
        onError?.(result.errors?.map(e => e.message).join(', ') || 'Invalid Idiomark file')
      }
    } catch (error) {
      console.error('Validation error:', error)
      setValidation({ valid: false, errors: [{ path: 'file', message: 'Failed to validate file' }] })
      setIsLoading(false)
    }
  }, [onFileLoaded, onError])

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

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }, [handleFile])

  const handleClear = useCallback(() => {
    setFile(null)
    setValidation(null)
    void updateGuestSession({ idiomarkData: undefined, uploadedFileName: undefined })
  }, [])

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Upload className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-light">Upload Idiomark File</h2>
          <p className="font-mono-display text-xs text-muted-foreground">
            Load your personality profile for analysis
          </p>
        </div>
      </div>

      {!file ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={cn(
            'archive-border-thick bg-card/50 aged-paper p-12 transition-all relative overflow-hidden',
            dragActive ? 'border-primary bg-primary/5' : 'hover:border-primary/50 hover:bg-card',
            'cursor-pointer'
          )}
        >
          {/* DNA Pattern Background */}
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
              <defs>
                <pattern id="dnaPatternUpload" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                  <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#dnaPatternUpload)"/>
            </svg>
          </div>

          {/* Corner decorations */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-primary/30 pointer-events-none"></div>
          <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-primary/30 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-primary/30 pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-primary/30 pointer-events-none"></div>

          <div className="relative z-0 text-center">
            <input
              type="file"
              accept=".idiomark,.json"
              onChange={handleChange}
              className="hidden"
              id="idiomark-upload"
              disabled={isLoading}
            />
            <label
              htmlFor="idiomark-upload"
              className="flex flex-col items-center cursor-pointer"
            >
              <div className={cn(
                'w-16 h-16 mx-auto mb-6 rounded-lg flex items-center justify-center transition-all',
                dragActive ? 'bg-primary text-background' : 'bg-card/50 text-primary'
              )}>
                <Upload className="w-8 h-8" />
              </div>
              <p className="font-display text-lg mb-2">
                {dragActive ? 'Drop your Idiomark file' : 'Drag & drop your .idiomark file'}
              </p>
              <p className="font-mono-display text-xs text-muted-foreground mb-4">
                or click to browse
              </p>
              <div className="font-mono-display text-xs text-muted-foreground">
                <span className="text-primary">.Idiomark</span> or <span className="text-primary">.JSON</span> files only
              </div>
            </label>
          </div>
        </div>
      ) : (
        <div className="archive-border-thick bg-card/50 p-6 aged-paper">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-background archive-border flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-display text-lg mb-1">{file.name}</h3>
                <p className="font-mono-display text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(2)} KB
                </p>

                {validation && (
                  <div className={cn(
                    'mt-3 font-mono-display text-xs flex items-center gap-2',
                    validation.valid ? 'text-primary' : 'text-accent'
                  )}>
                    {validation.valid ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Valid Idiomark file (v{validation.version || '1.0.0'})</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4" />
                        <span>{validation.errors?.[0]?.message || 'Invalid file'}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleClear}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="text-center">
          <div className="inline-flex items-center gap-2 font-mono-display text-xs text-primary">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            Validating Idiomark file...
          </div>
        </div>
      )}
    </div>
  )
}
