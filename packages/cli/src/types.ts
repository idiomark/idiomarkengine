// CLI option types for each command

export interface ExtractOptions {
  twitter?: boolean
  github?: boolean
  reddit?: boolean
  output?: string
  sampleSize?: string
  verbose?: boolean
}

export interface ValidateOptions {
  strict?: boolean
}

export interface ServeOptions {
  port?: string
  model?: string
}
