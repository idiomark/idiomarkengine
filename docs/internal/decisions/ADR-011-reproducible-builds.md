# ADR-011: Reproducible Builds

**Status**: Proposed
**Date**: 2026-02-17
**Authors**: @pcp-core-team
**Deciders**: Core Team
**Priority**: 🥇 1st (Quick Win / High Trust)

---

## Context

PCP Protocol is already open source, but users cannot independently verify that published npm packages match the source code. This creates a trust gap:

- **Supply chain attacks** are increasingly common in npm ecosystem
- **Users must trust** that published packages weren't tampered with
- **No verification mechanism** exists for release artifacts
- **Identity protocol** requires high trust guarantees

**Problem**: How can users verify that what they install matches the source code?

---

## Decision

Implement **reproducible builds** with cryptographic verification for all `@idiomark/*` packages.

### 1. Deterministic Build Configuration

Add to root `tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": false,
    "removeComments": false,
    "newLine": "lf"
  }
}
```

### 2. Deterministic tsup Configuration

Create `tsup.config.base.ts`:

```typescript
import type { Options } from 'tsup'

export const baseConfig: Options = {
  clean: true,
  dts: true,
  format: ['esm'],
  minify: false, // Never minify for reproducibility
  sourcemap: false,
  splitting: false,
  treeshake: false,
  platform: 'neutral',
  target: 'es2022',
  outExtension: () => ({ js: '.mjs' }),
  // Deterministic output
  esbuildOptions(options) {
    options.define = options.define || {}
    options.define['process.env.NODE_ENV'] = '"production"'
    // Remove timestamps from output
    options.banner = { js: '// @idiomark/build-hash: ${BUILD_HASH}' }
  },
  // Consistent chunk names
  chunkNames: 'chunks/[hash]'
}
```

### 3. Package.json Updates

For each package (e.g., `packages/core/package.json`):

```json
{
  "scripts": {
    "build": "tsup",
    "build:verify": "tsup && node scripts/verify-build.mjs",
    "prepublishOnly": "npm run build:verify"
  }
}
```

### 4. Build Verification Script

Create `scripts/verify-build.mjs`:

```typescript
#!/usr/bin/env node
import { createHash } from 'crypto'
import { readdir, readFile } from 'fs/promises'
import { join } from 'path'

interface BuildManifest {
  version: string
  timestamp: string
  packages: Record<string, PackageHashes>
}

interface PackageHashes {
  version: string
  files: Record<string, string>
}

async function hashFile(filepath: string): Promise<string> {
  const content = await readFile(filepath)
  return createHash('sha256').update(content).digest('hex')
}

async function hashPackage(pkgPath: string): Promise<PackageHashes> {
  const distPath = join(pkgPath, 'dist')
  const files: Record<string, string> = {}

  const entries = await readdir(distPath, { recursive: true, withFileTypes: true })

  for (const entry of entries) {
    if (entry.isFile() && (entry.name.endsWith('.mjs') || entry.name.endsWith('.d.ts'))) {
      const relativePath = entry.path.replace(distPath, '').replace(/^\/+/, '')
      const fullPath = join(entry.path, entry.name)
      files[join(relativePath, entry.name)] = await hashFile(fullPath)
    }
  }

  const pkgJson = JSON.parse(await readFile(join(pkgPath, 'package.json'), 'utf-8'))

  return {
    version: pkgJson.version,
    files: Object.keys(files).sort().reduce((acc, key) => {
      acc[key] = files[key]
      return acc
    }, {} as Record<string, string>)
  }
}

async function main() {
  const packages = ['packages/core', 'packages/sdk', 'packages/cli']
  const manifest: BuildManifest = {
    version: '1.0.0',
    timestamp: new Date().toISOString().split('T')[0],
    packages: {}
  }

  for (const pkg of packages) {
    console.log(`Hashing ${pkg}...`)
    manifest.packages[pkg] = await hashPackage(pkg)
  }

  const manifestPath = join(process.cwd(), 'build-manifest.json')
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2))
  console.log(`Build manifest written to ${manifestPath}`)
}

main().catch(console.error)
```

### 5. Release Manifest

Add `build-manifest.json` to git releases:

```json
{
  "version": "1.0.0",
  "timestamp": "2026-02-17",
  "commit": "abc123def456",
  "packages": {
    "@idiomark/core": {
      "version": "1.0.0",
      "files": {
        "dist/index.mjs": "sha256:a1b2c3...",
        "dist/index.d.ts": "sha256:d4e5f6..."
      }
    }
  }
}
```

### 6. CI/CD Verification

Add to `.github/workflows/release.yml`:

```yaml
- name: Build & Verify
  run: pnpm build:verify

- name: Generate Build Attestation
  uses: actions/attest-build-provenance@v1
  with:
    subject-path: |
      packages/*/dist/*.mjs
      packages/*/dist/*.d.ts

- name: Upload Build Manifest
  uses: actions/upload-artifact@v4
  with:
    name: build-manifest
    path: build-manifest.json
```

### 7. User Verification Command

Add to `packages/cli/src/commands/verify.ts`:

```typescript
import { createHash } from 'crypto'
import { readFile } from 'fs/promises'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)

export async function verifyPackage(packageName: string): Promise<VerificationResult> {
  // Fetch official manifest from GitHub releases
  const officialManifest = await fetch(
    `https://github.com/pcp-protocol/pcp/releases/latest/download/build-manifest.json`
  ).then(r => r.json())

  // Resolve installed package path
  const packagePath = require.resolve(`${packageName}/package.json`)
  const distPath = path.join(path.dirname(packagePath), 'dist')

  // Hash local files
  const localHashes = await hashDirectory(distPath)

  // Compare
  const officialHashes = officialManifest.packages[packageName].files
  const mismatches: string[] = []

  for (const [file, hash] of Object.entries(officialHashes)) {
    if (localHashes[file] !== hash) {
      mismatches.push(file)
    }
  }

  return {
    verified: mismatches.length === 0,
    mismatches,
    packageVersion: officialManifest.packages[packageName].version
  }
}
```

---

## Consequences

### Positive

- **Supply chain security**: Users can verify package integrity
- **Trust by default**: Published packages match source code exactly
- **Audit trail**: Every release has cryptographic proof
- **CI/CD integration**: Automatic verification on every release
- **Simple UX**: `npx @idiomark/cli verify @idiomark/core`

### Negative

- **No minification**: Larger bundle sizes (gzip still works)
- **Build complexity**: Additional scripts and configuration
- **Strict ordering**: Builds must happen in consistent environment
- **Hash sensitivity**: Any change invalidates manifest

**Mitigation**:
- Document exact build environment requirements
- Use Docker for CI builds to ensure consistency
- Provide fallback verification via SLSA attestations

---

## Alternatives Considered

### SLSA Provenance Only

**Pros**:
- Industry standard
- GitHub native support

**Cons**:
- Requires GitHub Actions
- Less user-accessible verification
- Complex setup

**Decision**: Use SLSA *plus* simple hash verification for maximum accessibility.

### Signed npm Packages

**Pros**:
- npm native
- Transparent to users

**Cons**:
- Requires signing key management
- Doesn't verify source match
- Trust npm infrastructure

**Decision**: Complementary, but doesn't replace reproducible builds.

### WebAssembly Distribution

**Pros**:
- Deterministic by nature
- Cross-platform

**Cons**:
- Different distribution model
- Larger file sizes
- Not suitable for all packages

**Rejected**: Overkill for current needs.

---

## Implementation Checklist

- [ ] Add `tsconfig.base.json` with deterministic settings
- [ ] Create `tsup.config.base.ts` with reproducible options
- [ ] Add `verify-build.mjs` script
- [ ] Update all `package.json` build scripts
- [ ] Add GitHub Actions workflow for attestations
- [ ] Create `build-manifest.json` generation
- [ ] Add `pcp verify` CLI command
- [ ] Document verification process in README
- [ ] Add to contributing guide

---

## Related Decisions

- [ADR-010](#adr-010): PCP File Format with Digital Signatures
- Future ADR: Key management for signing

## References

- [Reproducible Builds](https://reproducible-builds.org/)
- [SLSA Specification](https://slsa.dev/)
- [npm Package Signing](https://docs.npmjs.com/generating-software-bill-of-materials)
- [GitHub Attestations](https://docs.github.com/en/actions/security-guides/using-artifact-attestations-to-establish-provenance-for-builds)
