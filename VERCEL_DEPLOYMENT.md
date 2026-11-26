# Vercel Deployment Notes

> **Status: STALE DOC, CORRECTED 2026-11-25.** This guide previously described deploying `packages/web-v0` with a root `vercel.json`. Neither exists in this repo — there is no `packages/web-v0` package and no `vercel.json` at the root. The actual Next.js app is `web/`. Nothing in this repo is currently wired for Vercel deployment; the published site is hosted separately (Cloudflare Workers/Pages, separate repository).

## Prerequisites

1. **Install Vercel CLI** (if you intend to deploy):
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

## Deploying the `web/` app (not currently configured)

The `web/` app is a standard Next.js app (`next build` via pnpm). If you want to deploy it to Vercel you would need to:

1. Link the project: `vercel link`
2. Configure the build (`pnpm install`, build command `cd web && pnpm build`, output directory `web/.next`)
3. Add any required environment variables (OAuth credentials for the extract flow)
4. Deploy: `vercel --prod`

None of this configuration is committed to the repo today.

## Notes

- `pnpm-workspace.yaml` still lists a `web-v0` workspace entry; the directory does not exist. Harmless to pnpm, but it is dead configuration.
- The `web/` app depends on `@idiomark/core` from npm plus workspace packages (`@idiomark/storage`, `@idiomark/sync`, `@idiomark/identity`, `@idiomark/teams`).
