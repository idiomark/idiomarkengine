# Idiomark Cloud - User Documentation

Your identity, everywhere. Idiomark Cloud provides self-sovereign identity for AI personality profiles.

## Overview

Idiomark Cloud lets you create a single account using any OAuth provider, then use that identity across all AI platforms. Your personality profile travels with you.

### Key Features

- **One account, many adapters** - Connect via GitHub, X, Discord, or Bluesky
- **Self-sovereign identity** - You own your keys, not us
- **Passwordless** - Your connected account IS your identity
- **Portable profiles** - Export your personality to any AI

---

## Getting Started

### Create Your Account

1. Visit [cloud.idiomark.dev](https://cloud.idiomark.dev)
2. Click your preferred adapter (GitHub, X, Discord, etc.)
3. Authorize with the provider
4. Your identity is created automatically

> **Note:** Your private key is generated locally and sent ONLY once during signup. Save it securely - we cannot recover it.

---

## Dashboard

The main cloud page shows available adapters and lets you connect new accounts.

### Connecting Adapters

1. Click any adapter button
2. Complete OAuth authorization
3. Your adapter is now linked

---

## Profile Page

View and manage your personality profile at `/cloud/profile`.

### What You'll See

| Section | Description |
|---------|-------------|
| **Voice** | Your communication style (tone, formality, humor) |
| **Domains** | Your areas of expertise with confidence scores |
| **Values** | Topics you care about with sentiment |
| **Raw JSON** | Technical view (hidden by default) |

### Actions

- **Share** - Generate a shareable link to your profile
- **Download** - Export your profile as JSON

### Security

- Raw JSON is hidden by default (click "Show" to reveal)
- Think of it like viewing a password - only show when needed

---

## Account Page

Manage your identity and connected adapters at `/cloud/account`.

### Your Identity

Shows:
- Your unique user ID
- When your identity was created
- Your public key (safe to share)

### Connected Adapters

View which providers are linked to your account:
- See connection status
- Connect additional adapters
- Disconnect adapters

### Danger Zone

**Delete Identity** - Permanently removes your account and all data.

> **Warning:** This action is irreversible. You must type `DELETE MY IDENTITY` to confirm.

---

## Security Features

### Logout

Click **Logout** in the navigation bar to end your session.

### Delete Protection

Deleting your identity requires typing the exact phrase `DELETE MY IDENTITY` to prevent accidental deletion.

### Raw JSON Toggle

Profile data in JSON format is hidden by default. Click "Show" only when you need the technical view.

---

## Frequently Asked Questions

### What happens if I lose my private key?

Your private key is generated during signup and sent to you ONCE. If you lose it:
- You can still log in via your connected adapter
- You cannot prove ownership of your identity cryptographically
- Consider creating a new identity and transferring your profile

### Can I have multiple identities?

Yes, but each identity requires a separate account with a different adapter or email.

### Is my personality data encrypted?

Profile data is stored securely. For maximum privacy, consider running Idiomark locally.

### Which adapters are supported?

Currently supported:
- GitHub
- X (Twitter)
- Discord
- Bluesky
- Mastodon (coming soon)
- LinkedIn (coming soon)
- Reddit (coming soon)

---

## Need Help?

- [Documentation](/docs)
- [GitHub Issues](https://github.com/idiomark/idiomarkengine/issues)
- [Discord Community](https://discord.gg/idiomark)
