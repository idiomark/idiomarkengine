# Loader - File I/O Operations Guide

**Last Updated:** 2026-02-12
**Component:** `@pcp/core`
**Source:** [loader.ts](src/loader.ts)

---

## Overview

The Loader module provides file I/O operations for PCP files:

- **Loading** - Read and parse PCP files from disk
- **Validation** - Optional schema validation during load
- **Listing** - Find all PCP files in directories
- **Saving** - Write PCP files with formatting options
- **Deleting** - Remove PCP files from disk
- **Batch Operations** - Load multiple files at once

---

## Quick Start

```typescript
import { loadPCPFile, writePCPFile } from '@pcp/core'

// Load a PCP file
const result = await loadPCPFile('./profile.pcp.json', {
  validate: true
})

if (result) {
  console.log('Loaded:', result.file.id)
  console.log('Validated:', result.validated)
}

// Write a PCP file
await writePCPFile('./output/profile.pcp.json', pcpFile, {
  format: true  // Pretty print
})
```

---

## Core API

### loadPCPFile()

Load a PCP file from disk with optional validation.

```typescript
async function loadPCPFile(
  path: string,
  options?: LoadOptions
): Promise<LoadResult | null>
```

#### Parameters

```typescript
interface LoadOptions {
  validate?: boolean          // Validate against schema (default: true)
  throwOnNotFound?: boolean  // Throw error if file missing (default: false)
}
```

**Behavior:**
1. Reads file from disk using `fs.readFile()`
2. Parses JSON content
3. Validates against schema if `validate: true`
4. Returns `LoadResult` on success
5. Returns `null` on file not found (if `throwOnNotFound: false`)

#### Returns

```typescript
interface LoadResult {
  file: PCPFile        // The parsed PCP file object
  path: string            // Absolute path to file
  validated: boolean      // Whether validation passed
}
```

**Example:**
```typescript
const result = await loadPCPFile('./my-personality.pcp.json')

console.log('PCP ID:', result.file.id)
console.log('Version:', result.file.pcp)
console.log('Sources:', result.file.metadata.entity.sources)
```

---

### loadPCPById()

Load a PCP file by ID from a directory.

```typescript
async function loadPCPById(
  directory: string,
  id: string,
  options?: LoadOptions
): Promise<LoadResult | null>
```

**Search Pattern:**

Searches for files in this order:
1. `{id}.pcp.json`
2. `{id}.pcp`
3. `{id}.json`

**Example:**
```typescript
const result = await loadPCPById('./personalities', 'pcp_abc123')
```

**Use case:** When you know the PCP file ID but not the exact path.

---

### listPCPFiles()

List all PCP files in a directory.

```typescript
const files = await listPCPFiles('./personalities')

console.log(files)  // ['profile1.pcp.json', 'profile2.pcp.json']
```

**Returns:** Array of filenames

**Extensions Matched:**
- `.pcp.json` - Full PCP format
- `.pcp` - PCP format without extension
- `.json` - JSON file (if also matches ID pattern)

---

### loadAllPCPFiles()

Load all PCP files from a directory.

```typescript
const results = await loadAllPCPFiles('./personalities', {
  validate: true
})

console.log(`Loaded ${results.length} PCP files`)

results.forEach(result => {
  if (result) {
    console.log(`- ${result.file.id}: ${result.file.personality.voice.tone.primary}`)
  }
})
```

**Returns:** Array of `LoadResult` objects

---

### writePCPFile()

Write a PCP file to disk.

```typescript
async function writePCPFile(
  path: string,
  file: PCPFile,
  options?: { format?: boolean }
): Promise<void>
```

**Parameters:**
- `path` - File path to write
- `file` - PCPFile object to write
- `options.format` - Pretty-print JSON if true (default: `true`)

**Behavior:**
1. Ensures directory exists (creates with `recursive: true`)
2. Writes file with UTF-8 encoding
3. Uses 2-space indentation if `format: true`

**Example:**
```typescript
await writePCPFile('./profiles/my-profile.pcp.json', personality, {
  format: true
})
```

---

### deletePCPFile()

Delete a PCP file from disk.

```typescript
async function deletePCPFile(path: string): Promise<boolean>
```

**Behavior:**
1. Attempts `fs.unlink()`
2. Returns `true` if successful
3. Returns `false` if file doesn't exist (ENOENT)

**Example:**
```typescript
const deleted = await deletePCPFile('./old-profile.pcp.json')

if (deleted) {
  console.log('File deleted successfully')
} else {
  console.log('File not found (already deleted?)')
}
```

---

## File Patterns

### Supported Extensions

The loader recognizes these PCP file extensions:

| Extension | Format | Description |
|-----------|--------|-------------|
| `.pcp.json` | Full | Complete PCP file format |
| `.pcp` | Short | PCP format without `.json` extension |
| `.json` | JSON | May be PCP file if matches ID pattern |

### ID Pattern Extraction

When loading by ID, the system looks for files matching:
- `{id}.pcp.json` - Preferred
- `{id}.pcp` - Alternative
- `{id}.json` - Fallback

### Path Handling

The loader uses Node.js `path` module:
- Joins directory and filename using platform-specific separators
- Creates parent directories if needed with `fs.mkdir()`

---

## Error Handling

### Common Errors

| Error | Cause | Solution |
|--------|--------|----------|
| `ENOENT` | File not found | Check file exists before loading |
| `EISDIR` | Path is directory | Use correct file path |
| `EACCES` | Permission denied | Check file permissions |
| `EJSON` | Invalid JSON | Verify PCP file format |
| `ENOSPC` | System limit | Check available disk space |

### Try-Catch Pattern

```typescript
try {
  const result = await loadPCPFile('./profile.pcp.json', {
    validate: true,
    throwOnNotFound: true
  })

  console.log('Loaded:', result.file.id)
} catch (error) {
  if (error.code === 'ENOENT') {
    console.error('File not found:', error.path)
  } else if (error.code === 'EJSON') {
    console.error('Invalid JSON format:', error.message)
  } else {
    console.error('Load failed:', error.message)
  }
}
```

---

## Best Practices

### 1. Always Validate

```typescript
// Always validate when loading
const result = await loadPCPFile('./profile.pcp.json', {
  validate: true  // Enable validation
})
```

**Why:** Catches malformed files early, prevents downstream errors.

### 2. Use Appropriate Paths

```typescript
// Use absolute paths for clarity
const path = '/Users/john/.pcp/profiles/my-profile.pcp.json'

// Or use relative to current working directory
const path = './personalities/profile.pcp.json'
```

### 3. Handle Not Found Gracefully

```typescript
const result = await loadPCPFile('./profile.pcp.json', {
  throwOnNotFound: false  // Don't throw, just return null
})

if (!result) {
  console.log('File not found, using defaults')
}
```

### 4. Check Before Write

```typescript
// Don't overwrite existing data
const exists = await fs.existsSync(path)
if (exists) {
  console.warn('File already exists, skipping')
  return
}

await writePCPFile(path, pcpFile)
```

### 5. Use Async Operations

```typescript
// All loader functions are async
await loadPCPFile(path)  // Returns promise
await writePCPFile(path, file)  // Returns promise
await deletePCPFile(path)   // Returns promise
```

**Why:** Prevents blocking I/O operations.

---

## Examples

### Basic Usage

```typescript
import { loadPCPFile, writePCPFile } from '@pcp/core'

async function savePersonality(personality: Personality, filename: string) {
  const path = `./profiles/${filename}.pcp.json`

  await writePCPFile(path, {
    pcp: personality,
    format: true
  })

  console.log('Saved to:', path)
}
```

### Batch Loading

```typescript
import { loadAllPCPFiles } from '@pcp/core'

async function loadAllProfiles(directory: string) {
  const results = await loadAllPCPFiles(directory, {
    validate: true
  })

  const profiles = results
    .filter(r => r !== null)
    .map(r => r.file)

  console.log(`Loaded ${profiles.length} profiles`)

  return profiles
}
```

### Safe Deletion

```typescript
import { deletePCPFile, listPCPFiles } from '@pcp/core'

async function cleanupOldProfiles(directory: string) {
  const files = await listPCPFiles(directory)

  for (const file of files) {
    // Confirm before deleting
    if (file.includes('old-')) {
      await deletePCPFile(`${directory}/${file}`)
    }
  }
}
```

---

## Integration Examples

### With Extraction

```typescript
import { extractFromPlatforms, writePCPFile } from '@pcp/core'

const result = await extractFromPlatforms({
  sources: ['github'],
  sampleSize: 500,
  auth: { github: { token: process.env.GITHUB_TOKEN } }
})

// Save the result
await result.save('./github-profile.pcp.json')
```

### With Validation

```typescript
import { loadPCPFile, PCPValidator } from '@pcp/core'

const validator = new PCPValidator()
const result = await loadPCPFile('./profile.pcp.json', {
  validate: true
})

if (!result.validated) {
  console.error('Validation failed:', result.file)
}
```

---

## See Also

- [API Reference](API_REFERENCE.md) - All exported APIs
- [PCPFile Type](API_REFERENCE.md#pcpfile-type) - Complete file structure
- [Validator Usage](API_REFERENCE.md#pcpvalidator) - Validation API
