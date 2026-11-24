# Idiomark Adapter Testing Guide

This guide explains how to test Idiomark adapters locally with your own credentials, **without exposing them to the web or production environment**.

## 🎯 Why Test Locally?

1. **Verify adapters work** before deploying
2. **Test with your own accounts** to see real data
3. **No production risk** - credentials stay on your machine
4. **Debug issues** in real-time with console output

## 🚀 Quick Start

```bash
# 1. Navigate to the project root
cd idiomark

# 2. Install dependencies (if needed)
pnpm install

# 3. Test an adapter with your token
GITHUB_TOKEN=ghp_your_token_here pnpm test:adapter github
```

## 📊 Two Types of Tests

### 1. Structural Tests (`test:adapters` - plural)
Tests **all adapters** for code structure compliance:
- ✅ Module loading (can adapter be imported?)
- ✅ Interface compliance (implements `PlatformAdapter`?)
- ✅ Type exports (proper TypeScript types?)
- ✅ Package.json (valid metadata?)

**Run:** `pnpm test:adapters`

**No credentials needed** - runs without API access.

### 2. Live API Tests (`test:adapter` - singular)
Tests **one adapter** with real platform API:
- ✅ Authentication (valid credentials?)
- ✅ Data fetching (API calls work?)
- ✅ Content extraction (real data returned?)
- ✅ Error handling (graceful failures?)

**Run:** `PLATFORM_TOKEN=xxx pnpm test:adapter <name>`

**Requires credentials** - makes actual API calls.

## 📋 Getting Test Credentials

### GitHub (Easiest)

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Select scopes:
   - ✅ `public_repo` - For public repositories
   - ✅ `read:org` - For organization repos (if needed)
4. Generate and copy the token
5. Test:
   ```bash
   GITHUB_TOKEN=ghp_xxx npx tsx scripts/test-adapters/test-adapter.ts github
   ```

### Twitter (Requires Developer Account)

1. Apply for access: https://developer.twitter.com/en/portal/dashboard
2. Create a Project & App
3. Get Bearer Token from the app keys
4. Test:
   ```bash
   TWITTER_BEARER=xxxxx npx tsx scripts/test-adapters/test-adapter.ts twitter
   ```

### Reddit (Easy - No dev account needed)

1. Go to https://www.reddit.com/prefs/apps
2. Click "create app" or "create another app"
3. Select "script" type
4. Fill in:
   - name: `idiomark-test`
   - redirect uri: `http://localhost:8080`
5. Note the client ID (under the app name) and secret
6. Create/test:
   ```bash
   REDDIT_CLIENT_ID=xxxxx \
   REDDIT_CLIENT_SECRET=xxxxx \
   REDDIT_USERNAME=your_reddit_username \
   REDDIT_PASSWORD=your_reddit_password \
   npx tsx scripts/test-adapters/test-adapter.ts reddit
   ```

### Discord (Get your token)

1. Open Discord in browser
2. Open DevTools (F12)
3. Go to Application → Local Storage → https://discord.com
4. Find "token" value
5. Or use Discord's built-in developer mode to get user ID
6. Test:
   ```bash
   DISCORD_TOKEN=xxxxx npx tsx scripts/test-adapters/test-adapter.ts discord
   ```

### Bluesky (Easiest - App Password)

1. Go to https://bsky.app/settings/app-passwords
2. Create an App Password
3. Use your handle as identifier
4. Test:
   ```bash
   BLUESKY_IDENTIFIER=your.bsky.social \
   BLUESKY_PASSWORD=xxxxx-xxxxx-xxxxx \
   npx tsx scripts/test-adapters/test-adapter.ts bluesky
   ```

### Mastodon (Instance-specific)

1. Go to your instance's settings → Development → Create new access token
2. Or use OAuth flow manually
3. Test:
   ```bash
   MASTODON_ACCESS_TOKEN=xxxxx \
   MASTODON_INSTANCE=mastodon.social \
   npx tsx scripts/test-adapters/test-adapter.ts mastodon
   ```

### Spotify (Requires Developer Account)

1. Go to https://developer.spotify.com/dashboard
2. Create an app
3. Get your Client ID and Secret
4. Use OAuth 2.0 to get access token, or use existing one
5. Test:
   ```bash
   SPOTIFY_ACCESS_TOKEN=xxxxx npx tsx scripts/test-adapters/test-adapter.ts spotify
   ```

### Steam (Web API Key)

1. Login to Steam
2. Go to https://steamcommunity.com/dev/apikey
3. Register your domain (can be localhost)
4. Copy the key
5. Find your Steam ID: https://steamid.io/
6. Test:
   ```bash
   STEAM_API_KEY=xxxxx \
   STEAM_USER_ID=765611xxxxxxxxxx \
   npx tsx scripts/test-adapters/test-adapter.ts steam
   ```

### YouTube (Google Cloud)

1. Go to https://console.cloud.google.com/
2. Create a project
3. Enable YouTube Data API v3
4. Create credentials → API Key
5. Restrict key to YouTube Data API v3
6. Test:
   ```bash
   YOUTUBE_API_KEY=xxxxx npx tsx scripts/test-adapters/test-adapter.ts youtube
   ```

## 🔒 Security Best Practices

### DO:
- ✅ Use `.env.local` for local testing (already in `.gitignore`)
- ✅ Create **separate test accounts** when possible
- ✅ Use tokens with **minimum required scopes**
- ✅ Revoke test tokens when done

### DON'T:
- ❌ Commit `.env` files with real tokens
- ❌ Use production credentials for testing
- ❌ Share test tokens in issues/PRs
- ❌ Leave test tokens active indefinitely

## 📦 `.env.local` Template

Create `.env.local` in the project root:

```bash
# GitHub
GITHUB_TOKEN=ghp_your_github_token_here
GITHUB_USERNAME=your_github_username

# Twitter
TWITTER_BEARER=your_twitter_bearer_token_here
TWITTER_USERNAME=your_twitter_username

# Reddit
REDDIT_CLIENT_ID=your_reddit_client_id
REDDIT_CLIENT_SECRET=your_reddit_client_secret
REDDIT_USERNAME=your_reddit_username
REDDIT_PASSWORD=your_reddit_password

# Bluesky
BLUESKY_IDENTIFIER=your.bsky.social
BLUESKY_PASSWORD=xxxxx-xxxxx-xxxxx

# Add more as needed...
```

Then load and test:

```bash
# Load all env vars from .env.local
source .env.local 2>/dev/null || true

# Or use dotenv
npx dotenv-cli -- npx tsx scripts/test-adapters/test-adapter.ts github
```

## 🧪 Testing Multiple Adapters

Create a test script:

```bash
#!/bin/bash
# test-all.sh

echo "Testing all configured adapters..."

GITHUB_TOKEN=ghp_xxx npx tsx scripts/test-adapters/test-adapter.ts github
TWITTER_BEARER=xxxxx npx tsx scripts/test-adapters/test-adapter.ts twitter
# ... add more
```

Or using a `.env.local` file:

```bash
#!/bin/bash
# test-all-env.sh

export $(grep -v '^#' .env.local | xargs)

npx tsx scripts/test-adapters/test-adapter.ts github
npx tsx scripts/test-adapters/test-adapter.ts twitter
# ... add more
```

## 🐛 Debugging

### "Authentication failed"
- Check your token is valid and not expired
- Verify required scopes are granted
- Ensure username/handle is correct

### "Rate limit exceeded"
- Wait for the rate limit to reset (check error message)
- Use authenticated tokens (higher limits)
- Reduce the `limit` parameter in the test

### "No data found"
- Verify your account has public activity
- Check the date range (defaults to last 90 days)
- Some platforms require specific permissions

### "Adapter class not found"
- Ensure the adapter package is installed
- Check the adapter name is correct (lowercase)
- Verify `@idiomark/adapter-${name}` is in package.json

## 📊 Test Results

Successful test output:

```
🔍 Testing github adapter...
  → Authenticating...
  ✓ Authenticated
  → Fetching data (limit: 5)...
  ✓ Fetched 5 items
  📊 Sources: profile, commit, issue

==================================================
📋 Test Results for github
==================================================
Status:      ✅ PASSED
Authenticated: ✓
Data fetched: ✓
Items found:  5
Sources:      profile, commit, issue
Duration:     1234ms
```

## 🔄 Continuous Testing

Add to your development workflow:

```bash
# Before committing changes
git add .
git commit -m "test: verify adapters work"

# Run adapter tests
pnpm test:adapters

# Or run specific adapter tests
pnpm test:adapter github
pnpm test:adapter twitter
```

## 📚 Additional Resources

- [OAuth 2.0 Explained](https://oauth.net/2/)
- [GitHub REST API](https://docs.github.com/en/rest)
- [Twitter API v2](https://developer.twitter.com/en/docs/twitter-api)
- [Reddit OAuth Wiki](https://github.com/reddit-archive/reddit/wiki/OAuth2)

## 🆘 Need Help?

- Check adapter README: `packages/adapters/{name}/README.md`
- Review adapter source: `packages/adapters/{name}/src/index.ts`
- Open an issue: https://github.com/idiomark/idiomarkengine/issues
