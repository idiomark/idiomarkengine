# Vercel Deployment Guide - Idiomark-Fun V0

## Prerequisites

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

## Deployment Steps

### 1. Link Project to Vercel

```bash
cd e:/dev/projects/idiomark
vercel link
```

This will prompt you to:
- Create a new project or link to existing one
- Set project name (e.g., `idiomark-fun-v0`)
- Choose team (if applicable)

### 2. Deploy to Production

```bash
vercel --prod
```

This will:
- Install dependencies using `pnpm install`
- Build the Next.js app in `packages/web-v0`
- Deploy to Vercel's infrastructure
- Provide a production URL

### 3. Verify Deployment

After deployment completes, verify:

1. **Web UI**: Visit the provided production URL
2. **API Endpoints**: Check that API routes respond correctly
3. **Static Assets**: Ensure images, fonts, and styles load

## Configuration Details

The `vercel.json` file at the project root contains:

- **Build Command**: `cd packages/web-v0 && pnpm build`
- **Output Directory**: `packages/web-v0/.next`
- **Framework**: Next.js
- **Install Command**: `pnpm install`
- **Region**: `iad1` (US East)
- **Function Duration**: 30 seconds max for API routes

## Environment Variables

If your application requires environment variables, add them via:

```bash
vercel env add
```

Or configure them in the Vercel dashboard under:
Project Settings > Environment Variables

## Troubleshooting

### Build Failures

If the build fails:

1. Check the build logs in Vercel dashboard
2. Ensure all dependencies are in `package.json`
3. Verify the build command works locally: `cd packages/web-v0 && pnpm build`

### API Function Timeouts

If API functions timeout:

1. The current max duration is set to 30 seconds
2. Consider optimizing long-running operations
3. For very long operations, consider background jobs or webhooks

### Monorepo Issues

Vercel handles monorepos, but if you encounter issues:

1. Ensure `vercel.json` is at the project root
2. The `buildCommand` navigates to the correct subdirectory
3. All necessary dependencies are in the workspace `package.json`

## Post-Deployment

1. **Set up custom domain** (optional):
   - Vercel Dashboard > Domains > Add Domain

2. **Configure analytics** (optional):
   - Vercel Analytics can be enabled in the dashboard

3. **Set up preview deployments** (optional):
   - Every push to a branch will create a preview URL
   - Great for testing before production

## Deploy Script

The `deploy` script has been added to `packages/web-v0/package.json`:
```bash
cd packages/web-v0
pnpm deploy
```

This will deploy the production build to Vercel.

## Continuous Deployment

Vercel automatically deploys when you push to your main branch. No additional configuration needed if you've connected your Git repository to Vercel.
