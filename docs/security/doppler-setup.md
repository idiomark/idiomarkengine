# Doppler Secrets Management Setup Guide

## Overview

This guide covers Phase 2 of the PCP Protocol secrets management strategy: migrating from `.env` files to Doppler for centralized secrets management.

**Prerequisites completed:**
- Phase 1: Gitleaks pre-commit hooks (see `~/.claude/projects/C--Users-jrnew/secrets-management.md`)

---

## 1. Prerequisites

### Doppler Account

1. Create a Doppler account at [doppler.com](https://doppler.com)
2. Choose a plan:
   - **Free:** Up to 3 projects, basic features
   - **Pro:** Unlimited projects, audit logs, SCIM (recommended for teams)
   - **Enterprise:** SOC2, HIPAA compliance

### CLI Installation (Windows)

Install via Scoop:

```powershell
scoop bucket add doppler https://github.com/DopplerHQ/scoop-doppler.git
scoop install doppler
```

Verify installation:

```powershell
doppler --version
```

### CLI Authentication

Login to Doppler:

```powershell
doppler login
```

This opens a browser window. Complete the OAuth flow to authenticate.

---

## 2. Project Setup

### Create Doppler Project

1. In the Doppler dashboard, create a new project named `pcp-protocol`
2. Or use the CLI:

```powershell
doppler projects create pcp-protocol
```

### Configure Environments

Create three environments to match your deployment stages:

```powershell
# Create environments (if not auto-created)
doppler environments create dev --project pcp-protocol
doppler environments create staging --project pcp-protocol
doppler environments create production --project pcp-protocol
```

### Environment Structure

```
pcp-protocol/
├── dev/           # Local development, feature branches
├── staging/       # Pre-production testing
└── production/    # Live environment
```

---

## 3. Secrets Configuration

### Import Existing Secrets

From `packages/api/.env.example`, these secrets need to be configured:

#### Development Environment (`dev`)

```powershell
# Set secrets one by one
doppler secrets set PORT=3000 --project pcp-protocol --config dev
doppler secrets set HOST=0.0.0.0 --project pcp-protocol --config dev
doppler secrets set NODE_ENV=development --project pcp-protocol --config dev
doppler secrets set LOG_LEVEL=debug --project pcp-protocol --config dev

# Authentication secrets
doppler secrets set JWT_SECRET=dev-jwt-secret-32-chars-minimum --project pcp-protocol --config dev
doppler secrets set COOKIE_SECRET=dev-cookie-secret-32-chars --project pcp-protocol --config dev
doppler secrets set SERVICE_SECRET=dev-service-secret-64-chars-hex --project pcp-protocol --config dev
doppler secrets set ENCRYPTION_KEY=64-character-hex-string --project pcp-protocol --config dev

# Database (use your actual dev credentials)
doppler secrets set DATABASE_URL=postgres://postgres:postgres@localhost:5432/pcp_cloud --project pcp-protocol --config dev
doppler secrets set POSTGRES_HOST=localhost --project pcp-protocol --config dev
doppler secrets set POSTGRES_PORT=5432 --project pcp-protocol --config dev
doppler secrets set POSTGRES_USER=postgres --project pcp-protocol --config dev
doppler secrets set POSTGRES_PASSWORD=postgres --project pcp-protocol --config dev
doppler secrets set POSTGRES_DB=pcp_cloud --project pcp-protocol --config dev

# Redis
doppler secrets set REDIS_HOST=localhost --project pcp-protocol --config dev
doppler secrets set REDIS_PORT=6379 --project pcp-protocol --config dev
doppler secrets set REDIS_ENABLED=false --project pcp-protocol --config dev

# OAuth Providers (use your actual dev credentials)
doppler secrets set GITHUB_CLIENT_ID=your-dev-github-client-id --project pcp-protocol --config dev
doppler secrets set GITHUB_CLIENT_SECRET=your-dev-github-client-secret --project pcp-protocol --config dev
doppler secrets set GOOGLE_CLIENT_ID=your-dev-google-client-id --project pcp-protocol --config dev
doppler secrets set GOOGLE_CLIENT_SECRET=your-dev-google-client-secret --project pcp-protocol --config dev
doppler secrets set DISCORD_CLIENT_ID=your-dev-discord-client-id --project pcp-protocol --config dev
doppler secrets set DISCORD_CLIENT_SECRET=your-dev-discord-client-secret --project pcp-protocol --config dev

# CORS
doppler secrets set FRONTEND_URL=http://localhost:3001 --project pcp-protocol --config dev
doppler secrets set ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001 --project pcp-protocol --config dev
```

#### Batch Import from .env File

If you have an existing `.env` file:

```powershell
# Navigate to packages/api directory
cd E:\dev\projects\pcp-protocol\packages\api

# Import all secrets at once
doppler secrets upload .env --project pcp-protocol --config dev
```

### Production Environment (`production`)

Generate secure production secrets:

```powershell
# Generate strong secrets
$jwtSecret = -join ((65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
$cookieSecret = -join ((65..90) + (97..122) | Get-Random -Count 64 | ForEach-Object {[char]$_})
$serviceSecret = -join (1..64 | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })
$encryptionKey = -join (1..64 | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })

# Set production secrets (use actual values, not these variables)
doppler secrets set JWT_SECRET=<secure-64-char-string> --project pcp-protocol --config production
doppler secrets set COOKIE_SECRET=<secure-64-char-string> --project pcp-protocol --config production
doppler secrets set SERVICE_SECRET=<64-char-hex> --project pcp-protocol --config production
doppler secrets set ENCRYPTION_KEY=<64-char-hex> --project pcp-protocol --config production
doppler secrets set NODE_ENV=production --project pcp-protocol --config production
doppler secrets set LOG_LEVEL=warn --project pcp-protocol --config production
```

---

## 4. Service Tokens for CI/CD

### Create Service Tokens

For GitHub Actions, create service tokens for each environment:

```powershell
# Development token (for PR builds, feature tests)
doppler tokens create github-actions-dev \
  --project pcp-protocol \
  --config dev \
  --plain

# Staging token (for staging deployments)
doppler tokens create github-actions-staging \
  --project pcp-protocol \
  --config staging \
  --plain

# Production token (for production deployments)
doppler tokens create github-actions-prod \
  --project pcp-protocol \
  --config production \
  --plain \
  --max-age 2592000  # 30 days, use shorter for production
```

### Store Tokens in GitHub Secrets

Add these tokens to your GitHub repository secrets:

1. Go to: `https://github.com/pcp-protocol/pcp-protocol/settings/secrets/actions`
2. Add the following repository secrets:

| Secret Name | Description |
|-------------|-------------|
| `DOPPLER_TOKEN_DEV` | Development environment service token |
| `DOPPLER_TOKEN_STAGING` | Staging environment service token |
| `DOPPLER_TOKEN_PRODUCTION` | Production environment service token |

---

## 5. GitHub Actions Integration

### Workflow Configuration

Update your GitHub Actions workflows to use Doppler. Example workflow:

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 10

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      # Install Doppler CLI
      - uses: dopplerhq/cli-action@v3

      # Install dependencies
      - run: pnpm install

      # Run tests with Doppler secrets
      - name: Run tests
        run: doppler run --token ${{ secrets.DOPPLER_TOKEN_DEV }} -- pnpm test

      # Build with Doppler secrets
      - name: Build
        run: doppler run --token ${{ secrets.DOPPLER_TOKEN_DEV }} -- pnpm build

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v4
      - uses: dopplerhq/cli-action@v3

      - name: Deploy to staging
        run: doppler run --token ${{ secrets.DOPPLER_TOKEN_STAGING }} -- pnpm deploy staging

  deploy-production:
    needs: deploy-staging
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: dopplerhq/cli-action@v3

      - name: Deploy to production
        run: doppler run --token ${{ secrets.DOPPLER_TOKEN_PRODUCTION }} -- pnpm deploy production
```

### Using Doppler Secrets Import Action

Alternative approach for importing secrets as environment variables:

```yaml
- name: Import Doppler secrets
  uses: dopplerhq/secrets-import-action@v1
  with:
    doppler-token: ${{ secrets.DOPPLER_TOKEN_DEV }}
```

---

## 6. Local Development Workflow

### Project Directory Setup

Create a `doppler.yaml` file in the repository root:

```yaml
# doppler.yaml
setup:
  project: pcp-protocol
  config: dev
```

Link the project:

```powershell
cd E:\dev\projects\pcp-protocol
doppler setup
```

### Running Commands with Secrets

#### Option 1: Wrap Individual Commands

```powershell
# Run the API in development
doppler run -- pnpm --filter @idiomark/api dev

# Run all dev servers
doppler run -- pnpm dev

# Run tests
doppler run -- pnpm test

# Run a specific package
doppler run -- pnpm --filter @idiomark/api test
```

#### Option 2: Use Fallback File (Transition Period)

During migration, you can use a fallback `.env` file:

```powershell
# Doppler will use Doppler secrets first, fall back to .env for missing values
doppler run --fallback packages/api/.env -- pnpm --filter @idiomark/api dev
```

### Package-Specific Secrets

For monorepo packages with different secret requirements:

```powershell
# Run API with API-specific secrets
cd E:\dev\projects\pcp-protocol\packages\api
doppler run -- pnpm dev

# Run from root with filter
doppler run -- pnpm --filter @idiomark/api dev
```

---

## 7. Package.json Script Updates

Update `packages/api/package.json` to use Doppler:

```json
{
  "scripts": {
    "dev": "doppler run -- tsx watch src/index.ts",
    "dev:test": "doppler run -- tsx watch src/test-server.ts",
    "build": "tsup",
    "start": "doppler run -- node dist/index.js",
    "test": "doppler run -- vitest",
    "test:server": "doppler run -- tsx src/test-server.ts",

    // Keep legacy scripts for transition period
    "dev:legacy": "dotenv -e .env -- tsx watch src/index.ts"
  }
}
```

Update root `package.json`:

```json
{
  "scripts": {
    "dev": "doppler run -- turbo run dev",
    "build": "doppler run -- turbo run build",
    "test": "doppler run -- turbo run test",
    "test:adapters": "doppler run -- tsx scripts/test-adapters.ts",
    "lint": "turbo run lint",
    "clean": "turbo run clean && rm -rf node_modules",

    // Production commands
    "start:api": "doppler run --config production -- pnpm --filter @idiomark/api start",
    "start:web": "doppler run --config production -- pnpm --filter @idiomark/web start"
  }
}
```

### Environment-Specific Scripts

Add scripts for different environments:

```json
{
  "scripts": {
    "dev:local": "doppler run --config dev -- turbo run dev",
    "dev:staging": "doppler run --config staging -- turbo run dev",
    "build:staging": "doppler run --config staging -- turbo run build",
    "build:production": "doppler run --config production -- turbo run build"
  }
}
```

---

## 8. Security Best Practices

### Access Control

#### Team Roles

| Role | Access Level | Who Should Have It |
|------|--------------|-------------------|
| **Owner** | Full access, billing | Project lead only |
| **Admin** | Manage secrets, tokens | DevOps, senior engineers |
| **Developer** | View/edit dev secrets | All developers |
| **Viewer** | Read-only access | QA, contractors |

#### Environment Access

```powershell
# Grant developer access to dev environment only
doppler projects users add developer@example.com \
  --project pcp-protocol \
  --role developer \
  --configs dev

# Grant admin access to all environments
doppler projects users add admin@example.com \
  --project pcp-protocol \
  --role admin \
  --configs dev,staging,production
```

### Secret Rotation Policy

#### Rotation Schedule

| Secret Type | Rotation Frequency | Method |
|-------------|-------------------|--------|
| `JWT_SECRET` | Every 90 days | Manual rotation with coordinated deploy |
| `COOKIE_SECRET` | Every 90 days | Manual rotation |
| `SERVICE_SECRET` | Every 30 days | Manual rotation |
| `ENCRYPTION_KEY` | Never (data loss risk) | Rotate only with data migration plan |
| OAuth Secrets | Every 6 months | Via provider dashboards |
| Database Passwords | Every 90 days | Via database admin |

#### Rotation Script

Create a rotation helper at `scripts/rotate-secrets.ps1`:

```powershell
# scripts/rotate-secrets.ps1
param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("dev", "staging", "production")]
    [string]$Environment,

    [Parameter(Mandatory=$false)]
    [switch]$DryRun
)

function Generate-Secret {
    param([int]$Length = 64)
    -join ((65..90) + (97..122) + (48..57) | Get-Random -Count $Length | ForEach-Object {[char]$_})
}

function Generate-HexSecret {
    param([int]$Length = 64)
    -join (1..$Length | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })
}

$secrets = @{
    "JWT_SECRET" = Generate-Secret -Length 64
    "COOKIE_SECRET" = Generate-Secret -Length 64
    "SERVICE_SECRET" = Generate-HexSecret -Length 64
}

foreach ($secret in $secrets.GetEnumerator()) {
    if ($DryRun) {
        Write-Host "[DRY RUN] Would set $($secret.Key) in $Environment"
    } else {
        doppler secrets set "$($secret.Key)=$($secret.Value)" --config $Environment
        Write-Host "Rotated $($secret.Key) in $Environment"
    }
}

if (-not $DryRun) {
    Write-Host "Secrets rotated. Redeploy all services to apply new secrets."
}
```

Usage:

```powershell
# Preview changes
.\scripts\rotate-secrets.ps1 -Environment dev -DryRun

# Execute rotation
.\scripts\rotate-secrets.ps1 -Environment dev
```

### Audit Logging

Enable and review audit logs (Pro plan and above):

```powershell
# View recent activity
doppler activity --project pcp-protocol

# Export audit log
doppler activity --project pcp-protocol --format json > audit-log.json
```

### Token Scoping

Use minimal scope for service tokens:

```powershell
# Read-only token for monitoring/observability
doppler tokens create observability \
  --project pcp-protocol \
  --config production \
  --access read

# Scoped to specific secrets only (Enterprise feature)
doppler tokens create ci-builder \
  --project pcp-protocol \
  --config staging \
  --secrets "DATABASE_URL,REDIS_HOST,REDIS_PORT"
```

### IP Allowlisting (Enterprise)

For production environments, restrict access by IP:

1. Go to Project Settings > Access Control
2. Enable IP Allowlisting
3. Add your CI/CD provider IP ranges

---

## 9. Migration Checklist

### Pre-Migration

- [ ] All team members have Doppler accounts
- [ ] Doppler project created (`pcp-protocol`)
- [ ] Environments configured (dev, staging, production)
- [ ] Service tokens created and stored in GitHub Secrets
- [ ] Local CLI installed and authenticated

### Migration Steps

1. [ ] Import existing secrets to Doppler dev environment
2. [ ] Create `doppler.yaml` in repository root
3. [ ] Update `package.json` scripts
4. [ ] Update GitHub Actions workflows
5. [ ] Test local development with `doppler run`
6. [ ] Test CI/CD pipeline
7. [ ] Migrate staging environment
8. [ ] Migrate production environment

### Post-Migration

- [ ] Delete `.env` files (keep `.env.example` for documentation)
- [ ] Add `.env` to `.gitignore` (if not already)
- [ ] Verify gitleaks is not flagging Doppler tokens
- [ ] Document new workflow in team wiki
- [ ] Schedule first secret rotation

### Cleanup

After successful migration:

```powershell
# Remove .env files (they should be in .gitignore already)
Remove-Item E:\dev\projects\pcp-protocol\packages\api\.env -ErrorAction SilentlyContinue

# Keep .env.example for documentation
# Update .env.example to reflect current secrets structure
```

---

## 10. Troubleshooting

### Common Issues

#### "No token provided"

```powershell
# Ensure you're logged in
doppler login

# Or specify token explicitly
doppler run --token dp.st.xxxx -- pnpm dev
```

#### "Config not found"

```powershell
# Check your current config
doppler configure

# Set the correct project/config
doppler setup --project pcp-protocol --config dev
```

#### Secrets not loading

```powershell
# Debug: View resolved secrets
doppler secrets

# Check which config is active
doppler configure
```

#### Monorepo subdirectory issues

```powershell
# Run from repository root
cd E:\dev\projects\pcp-protocol
doppler run -- pnpm --filter @idiomark/api dev
```

### Debug Mode

Enable verbose logging:

```powershell
# Enable debug output
DOPPLER_DEBUG=true doppler run -- pnpm dev

# View effective secrets (as JSON)
doppler secrets download --format json
```

---

## 11. Reference

### Useful Commands

```powershell
# List all secrets
doppler secrets

# Get a specific secret value
doppler secrets get JWT_SECRET

# Set a secret
doppler secrets set KEY=value

# Delete a secret
doppler secrets delete KEY

# Compare configs
doppler configs compare dev production

# Download secrets as .env file
doppler secrets download --format env > .env.doppler

# View token info
doppler token info
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DOPPLER_TOKEN` | Service token (auto-set by CI) |
| `DOPPLER_PROJECT` | Project name override |
| `DOPPLER_CONFIG` | Config/environment override |
| `DOPPLER_DEBUG` | Enable debug logging |

### Resources

- [Doppler Documentation](https://docs.doppler.com)
- [Doppler CLI Reference](https://docs.doppler.com/docs/cli)
- [GitHub Actions Integration](https://docs.doppler.com/docs/github-actions)
- [Secret Rotation Best Practices](https://docs.doppler.com/docs/secret-rotation)

---

## Appendix: Secrets Inventory

Current secrets in `packages/api/.env.example`:

| Secret | Environment | Rotation | Notes |
|--------|-------------|----------|-------|
| `PORT` | All | Never | Non-sensitive |
| `HOST` | All | Never | Non-sensitive |
| `NODE_ENV` | All | Never | Non-sensitive |
| `LOG_LEVEL` | All | As needed | Non-sensitive |
| `JWT_SECRET` | All | 90 days | **Sensitive** |
| `COOKIE_SECRET` | All | 90 days | **Sensitive** |
| `SERVICE_SECRET` | All | 30 days | **Sensitive** |
| `ENCRYPTION_KEY` | All | Never | **Critical** - rotation requires data migration |
| `FRONTEND_URL` | All | As needed | Non-sensitive |
| `DATABASE_URL` | All | 90 days | **Sensitive** |
| `POSTGRES_*` | All | 90 days | **Sensitive** |
| `REDIS_*` | All | 90 days | **Sensitive** |
| `GITHUB_CLIENT_*` | All | 6 months | **Sensitive** |
| `GOOGLE_CLIENT_*` | All | 6 months | **Sensitive** |
| `DISCORD_CLIENT_*` | All | 6 months | **Sensitive** |
| `ALLOWED_ORIGINS` | All | As needed | Non-sensitive |
