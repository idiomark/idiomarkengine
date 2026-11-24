# Idiomark Cloud - Security Notes

Security considerations and implemented protections.

## Threat Model

### What We Protect Against

| Threat | Mitigation |
|--------|------------|
| Account takeover | Self-sovereign keys, OAuth-only auth |
| Accidental data deletion | Type confirmation for destructive actions |
| Session hijacking | httpOnly cookies, secure flag |
| Unauthorized access | JWT expiration, logout functionality |
| Information disclosure | Sensitive data hidden by default |

### What We Don't Protect Against (Yet)

| Threat | Status | Plan |
|--------|--------|------|
| Compromised OAuth provider | Partial | Add 2FA |
| Physical device access | Not protected | Add device trust |
| Social engineering | Partial | User education |

---

## Implemented Security Measures

### 1. Self-Sovereign Identity

Users own their cryptographic keys:
- **Private key** generated client-side
- **Private key** sent to server ONCE during signup
- **Private key** stored in user's browser extension
- Server only stores **public key**

```
┌─────────────────────────────────────────────────┐
│                    SIGNUP                        │
│                                                  │
│  Browser generates Ed25519 key pair             │
│  Private key ──────────────────────────────┐    │
│                                             │    │
│  Public key ──► Sent to server             │    │
│  Private key ──► Returned to user ONCE     │    │
│                       │                        │
│                       ▼                        │
│  Server stores: public_key ONLY              │
│                                                  │
└─────────────────────────────────────────────────┘
```

### 2. Challenge-Response Authentication

Returning users prove identity without sending secrets:

```
1. Browser requests challenge
2. Server returns random string
3. Browser signs with private key
4. Server verifies with stored public key
5. JWT issued on success
```

**Why this matters:**
- No password transmitted
- Private key never leaves browser
- Challenge prevents replay attacks

### 3. Logout Button

Users can terminate their session:
- Located in navigation bar
- Clears session cookie
- Redirects to home
- Requires re-authentication

### 4. Delete Identity Protection

Deleting an identity requires:
1. Click "Delete Identity"
2. Type exactly: `DELETE MY IDENTITY`
3. Button enables only when text matches
4. Click "Delete Forever"

**Rationale:**
- Prevents accidental clicks
- Forces conscious decision
- Standard pattern (GitHub, AWS)

### 5. Raw JSON Hidden by Default

Profile data in JSON format:
- Hidden behind "Show/Hide" toggle
- Like viewing a password
- Reduces accidental data exposure

### 6. Input Validation

All user inputs are validated:
- OAuth provider whitelist
- Challenge string format
- Signature format

---

## Data Classification

### Public Data
- Profile personality data (voice, domains, values)
- Public key
- Username/display name

### Private Data
- Private key (user-owned, never stored server-side after signup)
- OAuth tokens
- Session cookies

### Sensitive Operations
- Delete identity
- Disconnect adapter
- Export profile

---

## Security Recommendations for Users

### Do
✅ Store your private key securely (password manager)
✅ Use a password manager for OAuth accounts
✅ Log out from shared computers
✅ Review connected adapters regularly

### Don't
❌ Share your private key
❌ Use on public/shared computers without logging out
❌ Connect OAuth accounts you don't trust
❌ Ignore suspicious activity

---

## Reporting Security Issues

Found a vulnerability? Please report responsibly:

1. **Do not** open a public issue
2. Email: security@idiomark.dev
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Your contact info

We respond within 48 hours and disclose fixes publicly after users have had time to update.

---

## Security Checklist

Before deploying to production:

- [ ] All endpoints require authentication (except public ones)
- [ ] JWT secrets are strong and rotated
- [ ] HTTPS only
- [ ] httpOnly cookies for sessions
- [ ] Rate limiting on auth endpoints
- [ ] Input validation on all endpoints
- [ ] Error messages don't leak information
- [ ] Logging for security events
- [ ] Session timeout configured
- [ ] 2FA available (future)

---

## Recent Security Improvements

| Date | Improvement |
|------|-------------|
| 2026-02-18 | Added logout button |
| 2026-02-18 | Delete requires typing confirmation |
| 2026-02-18 | Raw JSON hidden behind toggle |
| 2026-02-18 | Challenge-response authentication |

---

## Security Roadmap

### Q1 2026
- [ ] Two-factor authentication
- [ ] Device trust/tracking
- [ ] Session management UI
- [ ] Audit log

### Q2 2026
- [ ] Hardware key support (YubiKey)
- [ ] Biometric authentication
- [ ] Suspicious activity detection
