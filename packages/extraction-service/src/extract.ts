/**
 * Extraction pipeline for the extraction service.
 *
 * adapter.fetchData() -> RawContent[]
 * adapter.normalize() -> NormalizedContent[]   (the adapter seam)
 * IdiomarkExtractor.extractFromContent() -> IdiomarkResult.file  (the engine)
 *
 * The analyzer runs with provider 'mock' — deterministic and fully offline,
 * no LLM keys required.
 */

import { GitHubAdapter } from '@idiomark/adapter-github'
import { RedditAdapter } from '@idiomark/adapter-reddit'
import { IdiomarkExtractor } from '@idiomark/core'
import type { IdiomarkFile } from '@idiomark/core'
import type { Platform } from './oauth'

export async function extractProfile(
  platform: Platform,
  accessToken: string
): Promise<IdiomarkFile> {
  const adapter =
    platform === 'github'
      ? new GitHubAdapter({ token: accessToken })
      : new RedditAdapter({ accessToken })

  const authenticated = await adapter.authenticate()
  if (!authenticated) {
    throw new Error(`${platform} authentication failed — the access token was rejected`)
  }

  const raw = await adapter.fetchData({ limit: 100 })
  if (raw.length === 0) {
    throw new Error(`No public content found for this ${platform} account`)
  }

  const content = raw.map(r => adapter.normalize(r))
  const extractor = new IdiomarkExtractor(
    { sources: [platform], sampleSize: 100, verbose: false },
    { provider: 'mock' }
  )
  const result = await extractor.extractFromContent(content)
  return result.file
}
