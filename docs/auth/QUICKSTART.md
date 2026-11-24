# Quick Start: Unified Authentication

Get the unified authentication system running in 5 steps.

## Prerequisites

- Node.js 20+
- npm or pnpm
- GitHub account

---

## Step 1: Create GitHub OAuth App

1. Go to [github.com/settings/developers](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in:
   - **Application name**: Idiomark (Dev)
   - **Homepage URL**: `http://localhost:3001`
   - **Authorization callback URL**: `http://localhost:3000/api/v1/auth/oauth/github/callback`
4. Click "Register application"
5. Copy the **Client ID**
6. Click "Generate a new client secret" and copy it

## Step 2: Set Up Neon Database

1. Go to [neon.tech](https://neon.tech) and sign up
2. Create a new project called "idiomark"
3. Copy the connection string (looks like `postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/idiomark_protocol?sslmode=require`)

## Step 3: Configure Environment Variables

### API Server (`packages/api/.env`)

```bash
# Database
DATABASE_URL=postgresql://user:pass@ep-xxx.neon.tech/idiomark_protocol?sslmode=require

# Secrets (generate with: openssl rand -base64 32)
JWT_SECRET=your-generated-jwt-secret-here
COOKIE_SECRET=your-generated-cookie-secret-here

# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Frontend
FRONTEND_URL=http://localhost:3001
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Web App (`web/.env.local`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_GITHUB_CLIENT_ID=your-github-client-id
```

## Step 4: Install Dependencies

```bash
# From repo root
pnpm install

# Or with npm
npm install
```

## Step 5: Start the Services

```bash
# Terminal 1: API Server
cd packages/api
npm run dev

# Terminal 2: Web App
cd web
npm run dev
```

## Verify

1. Open [localhost:3001/login](http://localhost:3001/login)
2. Click "Continue with GitHub"
3. Authorize on GitHub
4. You should be redirected back and logged in
5. Visit [localhost:3001/account](http://localhost:3001/account) to see your profile

---

## Troubleshooting

### "GitHub OAuth not configured"
- Check `NEXT_PUBLIC_GITHUB_CLIENT_ID` is set in `web/.env.local`
- Restart the web server after adding env vars

### "Database connection failed"
- Verify `DATABASE_URL` format
- Ensure Neon project is active (free tier pauses after inactivity)

### "Invalid state" error
- Clear browser cookies
- Ensure cookies are enabled

---

## Next Steps

- Visit [/dev](http://localhost:3001/dev) for the developer hub
- Check [UNIFIED_BACKEND.md](./UNIFIED_BACKEND.md) for full documentation
