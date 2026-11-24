'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { cn } from '@/lib/utils'
import { EarlyAccess } from '@/components/early-access'
import {
  FolderOpen,
  Upload,
  Download,
  Trash,
  FileText,
  Clock,
  HardDrive,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Eye,
  History,
  MoreVertical,
  Search,
  Filter,
  X,
  Calendar,
  SortAsc,
  SortDesc,
} from 'lucide-react'

interface IdiomarkFile {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  size: number
  version: string
  sources: string[]
  status: 'valid' | 'invalid' | 'processing'
}

interface StorageHealth {
  status: 'healthy' | 'warning' | 'error'
  totalStorage: number
  usedStorage: number
  fileCount: number
  lastSync: string
}

interface PaginationParams {
  limit: number
  offset: number
  total: number
}

export default function StoragePage() {
  const [mounted, setMounted] = useState(false)
  const [files, setFiles] = useState<IdiomarkFile[]>([])
  const [filteredFiles, setFilteredFiles] = useState<IdiomarkFile[]>([])
  const [health, setHealth] = useState<StorageHealth | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set())
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [sortField, setSortField] = useState<'name' | 'createdAt' | 'size'>('createdAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [pagination, setPagination] = useState<PaginationParams>({
    limit: 12,
    offset: 0,
    total: 0,
  })
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
    loadStorageData()
    loadHealthData()
  }, [])

  useEffect(() => {
    filterAndSortFiles()
  }, [files, searchQuery, sortField, sortDirection])

  const loadStorageData = async () => {
    try {
      const response = await fetch('/api/storage/files')
      if (response.ok) {
        const data = await response.json()
        setFiles(data.files || mockFiles)
        setPagination(prev => ({ ...prev, total: data.total || mockFiles.length }))
      } else {
        setFiles(mockFiles)
        setPagination(prev => ({ ...prev, total: mockFiles.length }))
      }
    } catch (error) {
      console.error('Failed to load files:', error)
      setFiles(mockFiles)
      setPagination(prev => ({ ...prev, total: mockFiles.length }))
    } finally {
      setIsLoading(false)
    }
  }

  const loadHealthData = async () => {
    try {
      const response = await fetch('/api/storage/health')
      if (response.ok) {
        const data = await response.json()
        setHealth(data)
      } else {
        setHealth(mockHealth)
      }
    } catch (error) {
      console.error('Failed to load health data:', error)
      setHealth(mockHealth)
    }
  }

  const filterAndSortFiles = () => {
    let filtered = [...files]

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(file =>
        file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name)
      } else if (sortField === 'createdAt') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      } else if (sortField === 'size') {
        comparison = a.size - b.size
      }
      return sortDirection === 'asc' ? comparison : -comparison
    })

    setFilteredFiles(filtered)
  }

  const handleFileUpload = async (uploadedFiles: FileList | null) => {
    if (!uploadedFiles || uploadedFiles.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)

    const file = uploadedFiles[0]

    try {
      const formData = new FormData()
      formData.append('file', file)

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const response = await fetch('/api/storage/files', {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (response.ok) {
        const newFile = await response.json()
        setFiles(prev => [newFile, ...prev])
        setTimeout(() => {
          setIsUploading(false)
          setUploadProgress(0)
        }, 500)
      } else {
        throw new Error('Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      setIsUploading(false)
      setUploadProgress(0)
      alert('Failed to upload file. Please try again.')
    }
  }

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/storage/files/${fileId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setFiles(prev => prev.filter(f => f.id !== fileId))
        setSelectedFiles(prev => {
          const newSet = new Set(prev)
          newSet.delete(fileId)
          return newSet
        })
      } else {
        throw new Error('Delete failed')
      }
    } catch (error) {
      console.error('Delete error:', error)
      alert('Failed to delete file. Please try again.')
    }
  }

  const handleDownloadFile = async (file: IdiomarkFile) => {
    try {
      const response = await fetch(`/api/storage/files/${file.id}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Download error:', error)
      alert('Failed to download file. Please try again.')
    }
  }

  const handleViewFile = (fileId: string) => {
    window.open(`/storage/files/${fileId}`, '_blank')
  }

  const toggleFileSelection = (fileId: string) => {
    setSelectedFiles(prev => {
      const newSet = new Set(prev)
      if (newSet.has(fileId)) {
        newSet.delete(fileId)
      } else {
        newSet.add(fileId)
      }
      return newSet
    })
  }

  const handleSelectAll = () => {
    if (selectedFiles.size === filteredFiles.length) {
      setSelectedFiles(new Set())
    } else {
      setSelectedFiles(new Set(filteredFiles.map(f => f.id)))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedFiles.size === 0) return
    if (!confirm(`Are you sure you want to delete ${selectedFiles.size} file(s)? This action cannot be undone.`)) {
      return
    }

    try {
      const deletePromises = Array.from(selectedFiles).map(fileId =>
        fetch(`/api/storage/files/${fileId}`, { method: 'DELETE' })
      )

      await Promise.all(deletePromises)
      setFiles(prev => prev.filter(f => !selectedFiles.has(f.id)))
      setSelectedFiles(new Set())
    } catch (error) {
      console.error('Bulk delete error:', error)
      alert('Failed to delete some files. Please try again.')
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
  }

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const getSortIcon = (field: 'name' | 'createdAt' | 'size') => {
    if (sortField !== field) return null
    return sortDirection === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />
  }

  const handleSort = (field: 'name' | 'createdAt' | 'size') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="max-w-7xl mx-auto px-6 py-24 flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 mx-auto mb-6 text-primary animate-spin" />
            <p className="font-mono-display text-sm text-muted-foreground">
              [ LOADING ARCHIVES ]
            </p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Hero Section */}
        <div className="mb-12 animate-entry">
          <div className="archive-badge mb-6">
            <span>STORAGE</span>
            <span className="w-1.5 h-1.5 bg-background rounded-full animate-pulse"></span>
            <span>MODULE</span>
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-light mb-4">
            Archival <span className="text-primary italic">Storage</span>
          </h1>
          <p className="font-display text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Manage your Idiomark files — upload, view, edit, delete, and sync your digital personality archives
          </p>
        </div>

        {/* Early Access */}
        <div className="mb-12">
          <EarlyAccess
            feature="storage"
            headline="Be first to store your personality in the cloud"
            benefits={[
              'Priority access at launch',
              'Founding member pricing',
              'Shape the cloud storage features'
            ]}
          />
        </div>

        {/* Storage Health Indicator */}
        {health && (
          <div className="archive-border-thick bg-card/50 p-6 aged-paper mb-8 animate-entry animate-entry-2">
            <div className="grid md:grid-cols-4 gap-6">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center",
                  health.status === 'healthy' ? "bg-accent/20 text-accent" : "bg-destructive/20 text-destructive"
                )}>
                  {health.status === 'healthy' ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                </div>
                <div>
                  <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">
                    Status
                  </p>
                  <p className="font-display text-lg font-semibold">
                    {health.status === 'healthy' ? 'Operational' : 'Warning'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <HardDrive className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">
                    Storage
                  </p>
                  <p className="font-display text-lg font-semibold">
                    {formatFileSize(health.usedStorage)} / {formatFileSize(health.totalStorage)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FolderOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">
                    Files
                  </p>
                  <p className="font-display text-lg font-semibold">
                    {health.fileCount}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">
                    Last Sync
                  </p>
                  <p className="font-display text-lg font-semibold">
                    {formatDate(health.lastSync)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upload Panel */}
        <div
          className={cn(
            "archive-border-thick bg-card/50 p-8 md:p-12 aged-paper mb-8 transition-all animate-entry animate-entry-3",
            isDragging && "border-primary bg-primary/5"
          )}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragging(false)
            handleFileUpload(e.dataTransfer.files)
          }}
        >
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 archive-border rounded-full flex items-center justify-center bg-card/50">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <h3 className="font-display text-2xl font-light mb-2">Upload Idiomark File</h3>
            <p className="font-mono-display text-sm text-muted-foreground mb-6">
              Drag & drop your .idiomark file here, or click to browse
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-4 archive-border-thick emboss-raised hover-lift"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    UPLOADING...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    SELECT FILE
                  </>
                )}
              </Button>
            </div>
            {isUploading && (
              <div className="mt-6 max-w-md mx-auto">
                <div className="h-2 archive-border bg-background overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="font-mono-display text-xs text-muted-foreground mt-2">
                  {uploadProgress}% COMPLETE
                </p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".idiomark,.json"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files)}
            />
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="archive-border-thick bg-card/50 p-6 aged-paper mb-8 animate-entry">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search files by name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-background archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                className="archive-border font-mono-display text-xs px-4 py-3"
              >
                {viewMode === 'grid' ? (
                  <>
                    <Filter className="w-4 h-4 mr-2" />
                    LIST VIEW
                  </>
                ) : (
                  <>
                    <FolderOpen className="w-4 h-4 mr-2" />
                    GRID VIEW
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* File Actions Bar */}
        {selectedFiles.size > 0 && (
          <div className="archive-border-thick bg-primary/10 p-4 aged-paper mb-8 animate-entry flex items-center justify-between">
            <p className="font-mono-display text-sm">
              {selectedFiles.size} FILE{selectedFiles.size > 1 ? 'S' : ''} SELECTED
            </p>
            <div className="flex items-center gap-3">
              <Button
                variant="destructive"
                onClick={handleBulkDelete}
                className="font-mono-display text-xs px-4 py-2"
              >
                <Trash className="w-4 h-4 mr-2" />
                DELETE SELECTED
              </Button>
              <Button
                variant="outline"
                onClick={() => setSelectedFiles(new Set())}
                className="font-mono-display text-xs px-4 py-2 archive-border"
              >
                CLEAR SELECTION
              </Button>
            </div>
          </div>
        )}

        {/* Sort Bar */}
        <div className="archive-border bg-card/30 p-4 mb-6 animate-entry">
          <div className="flex items-center gap-6">
            <span className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">
              Sort by:
            </span>
            <button
              onClick={() => handleSort('name')}
              className="flex items-center gap-2 font-mono-display text-xs hover:text-primary transition-colors"
            >
              NAME {getSortIcon('name')}
            </button>
            <button
              onClick={() => handleSort('createdAt')}
              className="flex items-center gap-2 font-mono-display text-xs hover:text-primary transition-colors"
            >
              DATE {getSortIcon('createdAt')}
            </button>
            <button
              onClick={() => handleSort('size')}
              className="flex items-center gap-2 font-mono-display text-xs hover:text-primary transition-colors"
            >
              SIZE {getSortIcon('size')}
            </button>
          </div>
        </div>

        {/* File Grid/List */}
        {filteredFiles.length === 0 ? (
          <div className="archive-border-thick bg-card/50 p-12 md:p-20 aged-paper text-center animate-entry">
            <FolderOpen className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
            <h3 className="font-display text-2xl font-light mb-4">No Files Found</h3>
            <p className="font-mono-display text-sm text-muted-foreground mb-8">
              {searchQuery ? 'Try adjusting your search query' : 'Upload your first Idiomark file to get started'}
            </p>
            {!searchQuery && (
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-4 archive-border-thick emboss-raised hover-lift"
              >
                <Upload className="w-4 h-4 mr-2" />
                UPLOAD FILE
              </Button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-entry">
            {filteredFiles.map((file) => (
              <div
                key={file.id}
                className={cn(
                  "archive-border-thick bg-card/50 aged-paper hover-lift transition-all relative overflow-hidden group",
                  selectedFiles.has(file.id) && "bg-primary/20 border-primary"
                )}
              >
                {/* Selection Checkbox */}
                <div className="absolute top-4 left-4 z-10">
                  <input
                    type="checkbox"
                    checked={selectedFiles.has(file.id)}
                    onChange={() => toggleFileSelection(file.id)}
                    className="w-5 h-5 archive-border bg-background cursor-pointer"
                  />
                </div>

                {/* Status Indicator */}
                <div className="absolute top-4 right-4">
                  <div className={cn(
                    "w-3 h-3 rounded-full",
                    file.status === 'valid' ? "bg-accent" : file.status === 'processing' ? "bg-yellow-500" : "bg-destructive"
                  )} />
                </div>

                {/* DNA Pattern Background */}
                <div className="absolute inset-0 opacity-5 pointer-events-none">
                  <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                    <defs>
                      <pattern id={`dnaPattern${file.id}`} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                        <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                        <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                      </pattern>
                    </defs>
                    <rect width="100" height="100" fill={`url(#dnaPattern${file.id})`}/>
                  </svg>
                </div>

                {/* Corner decorations */}
                <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-primary/30 pointer-events-none"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-primary/30 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-primary/30 pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-primary/30 pointer-events-none"></div>

                <div className="relative z-0 p-6">
                  {/* File Icon */}
                  <div className="flex items-center justify-center mb-6">
                    <div className="w-20 h-20 archive-border flex items-center justify-center bg-background/50">
                      <FileText className="w-10 h-10 text-primary" />
                    </div>
                  </div>

                  {/* File Name */}
                  <h3 className="font-display text-lg font-light mb-4 text-center truncate">
                    {file.name}
                  </h3>

                  {/* Metadata */}
                  <div className="space-y-2 font-mono-display text-xs mb-6">
                    <div className="flex justify-between border-b border-primary/20 pb-2">
                      <span className="text-muted-foreground">ID</span>
                      <span className="text-primary truncate ml-2">{file.id.slice(0, 8)}</span>
                    </div>
                    <div className="flex justify-between border-b border-primary/20 pb-2">
                      <span className="text-muted-foreground">SIZE</span>
                      <span className="text-primary">{formatFileSize(file.size)}</span>
                    </div>
                    <div className="flex justify-between border-b border-primary/20 pb-2">
                      <span className="text-muted-foreground">CREATED</span>
                      <span className="text-primary">{formatDate(file.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">VERSION</span>
                      <span className="text-primary">{file.version}</span>
                    </div>
                  </div>

                  {/* Sources */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {file.sources.map((source) => (
                      <span
                        key={source}
                        className="archive-badge text-xs"
                      >
                        {source}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-4 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewFile(file.id)}
                      className="font-mono-display text-xs archive-border"
                    >
                      <Eye className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadFile(file)}
                      className="font-mono-display text-xs archive-border"
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(`/storage/files/${file.id}/history`, '_blank')}
                      className="font-mono-display text-xs archive-border"
                    >
                      <History className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteFile(file.id)}
                      className="font-mono-display text-xs"
                    >
                      <Trash className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="archive-border-thick bg-card/50 aged-paper animate-entry">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-primary/20 font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
              <div className="col-span-1">
                <input
                  type="checkbox"
                  checked={selectedFiles.size === filteredFiles.length && filteredFiles.length > 0}
                  onChange={handleSelectAll}
                  className="w-4 h-4 archive-border bg-background cursor-pointer"
                />
              </div>
              <div className="col-span-4">Name</div>
              <div className="col-span-2">Size</div>
              <div className="col-span-2">Created</div>
              <div className="col-span-2">Sources</div>
              <div className="col-span-1">Actions</div>
            </div>

            {/* Table Rows */}
            {filteredFiles.map((file) => (
              <div
                key={file.id}
                className={cn(
                  "grid grid-cols-12 gap-4 p-4 border-b border-primary/10 hover:bg-primary/5 transition-colors items-center",
                  selectedFiles.has(file.id) && "bg-primary/10"
                )}
              >
                <div className="col-span-1">
                  <input
                    type="checkbox"
                    checked={selectedFiles.has(file.id)}
                    onChange={() => toggleFileSelection(file.id)}
                    className="w-4 h-4 archive-border bg-background cursor-pointer"
                  />
                </div>
                <div className="col-span-4">
                  <div className="flex items-center gap-3">
                    <FileText className={cn(
                      "w-5 h-5 flex-shrink-0",
                      file.status === 'valid' ? "text-accent" : file.status === 'processing' ? "text-yellow-500" : "text-destructive"
                    )} />
                    <div>
                      <p className="font-display text-sm truncate">{file.name}</p>
                      <p className="font-mono-display text-xs text-muted-foreground">{file.id.slice(0, 8)}</p>
                    </div>
                  </div>
                </div>
                <div className="col-span-2 font-mono-display text-sm">
                  {formatFileSize(file.size)}
                </div>
                <div className="col-span-2 font-mono-display text-sm">
                  {formatDate(file.createdAt)}
                </div>
                <div className="col-span-2">
                  <div className="flex flex-wrap gap-1">
                    {file.sources.slice(0, 2).map((source) => (
                      <span key={source} className="archive-badge text-xs">
                        {source}
                      </span>
                    ))}
                    {file.sources.length > 2 && (
                      <span className="font-mono-display text-xs text-muted-foreground">
                        +{file.sources.length - 2}
                      </span>
                    )}
                  </div>
                </div>
                <div className="col-span-1">
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => handleDownloadFile(file)}
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-destructive"
                    >
                      <Trash className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.total > pagination.limit && (
          <div className="flex items-center justify-between mt-8 archive-border bg-card/30 p-4 animate-entry">
            <p className="font-mono-display text-xs text-muted-foreground">
              Showing {Math.min(pagination.limit, filteredFiles.length)} of {pagination.total} files
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={pagination.offset === 0}
                onClick={() => setPagination(prev => ({ ...prev, offset: Math.max(0, prev.offset - prev.limit) }))}
                className="font-mono-display text-xs archive-border"
              >
                PREVIOUS
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={pagination.offset + pagination.limit >= pagination.total}
                onClick={() => setPagination(prev => ({ ...prev, offset: prev.offset + prev.limit }))}
                className="font-mono-display text-xs archive-border"
              >
                NEXT
              </Button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

// Mock data for development
const mockFiles: IdiomarkFile[] = [
  {
    id: 'idiomark-abc123',
    name: 'my-personality.idiomark',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    size: 256000,
    version: '1.0.0',
    sources: ['twitter', 'github'],
    status: 'valid',
  },
  {
    id: 'idiomark-def456',
    name: 'digital-twin.idiomark',
    createdAt: '2024-01-10T14:20:00Z',
    updatedAt: '2024-01-10T14:20:00Z',
    size: 512000,
    version: '1.0.0',
    sources: ['reddit', 'youtube'],
    status: 'valid',
  },
  {
    id: 'idiomark-ghi789',
    name: 'ai-profile.idiomark',
    createdAt: '2024-01-05T08:45:00Z',
    updatedAt: '2024-01-05T08:45:00Z',
    size: 128000,
    version: '1.0.0',
    sources: ['github'],
    status: 'valid',
  },
]

const mockHealth: StorageHealth = {
  status: 'healthy',
  totalStorage: 1073741824, // 1GB
  usedStorage: 134217728, // 128MB
  fileCount: 3,
  lastSync: '2024-01-15T10:30:00Z',
}
