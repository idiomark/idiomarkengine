# Tor Hidden Service Setup for Idiomark Sync

This guide covers setting up Idiomark Sync as a Tor hidden service to prevent relay-level IP surveillance.

## What This Solves

| Threat | Before | After |
|--------|--------|-------|
| Server sees client IPs | ✅ Visible | ❌ Only .onion addresses |
| Clients reveal location | ✅ IP exposed | ❌ Routed through Tor |
| Metadata correlation | ✅ Easy | ❌ Much harder |

## Prerequisites

- Linux server (Ubuntu/Debian recommended)
- Root access
- Idiomark Sync Server already configured

## Server Setup

### 1. Install Tor

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install tor

# Start Tor
sudo systemctl start tor
sudo systemctl enable tor
```

### 2. Configure Tor Control Port

Edit `/etc/tor/torrc`:

```bash
sudo nano /etc/tor/torrc
```

Add or uncomment these lines:

```conf
# Enable control port for dynamic hidden service creation
ControlPort 9051

# Allow cookie authentication (more secure than password)
CookieAuthentication 1
CookieAuthFile /var/lib/tor/control_auth_cookie
CookieAuthFileGroupReadable 1

# Or use password authentication (easier for automation)
# HashedControlPassword 16:YOUR_HASHED_PASSWORD_HERE
```

Restart Tor:

```bash
sudo systemctl restart tor
```

### 3. Create Hidden Service (Method A: Manual)

Edit `/etc/tor/torrc`:

```conf
# Idiomark Sync Hidden Service
HiddenServiceDir /var/lib/tor/idiomark-sync/
HiddenServicePort 80 127.0.0.1:8080
```

Restart Tor:

```bash
sudo systemctl restart tor
```

Get your .onion address:

```bash
sudo cat /var/lib/tor/idiomark-sync/hostname
# Output: abc123xyz456.onion
```

### 4. Create Hidden Service (Method B: Programmatic)

Use the included TorController:

```typescript
import { TorHiddenSyncServer } from '@idiomark/sync/server/tor'
import { SyncServer } from '@idiomark/sync'

// Start sync server on localhost only
const syncServer = new SyncServer({
  port: 8080,
  host: '127.0.0.1'  // Important: localhost only!
})
await syncServer.start()

// Wrap with Tor
const torServer = new TorHiddenSyncServer(syncServer)
const info = await torServer.start()

console.log(`Sync server running at ${info.url}`)
// Output: Sync server running at http://abc123xyz456.onion
```

## Client Setup

### Option 1: Tor Browser (Easiest)

1. Install [Tor Browser](https://www.torproject.org/download/)
2. Tor Browser includes a SOCKS proxy on port 9150
3. Use the Tor client with port 9150:

```typescript
import { TorSyncClient } from '@idiomark/sync/client/tor-client'

const client = new TorSyncClient({
  proxyPort: 9150  // Tor Browser default
})

await client.connect('abc123xyz456.onion')
```

### Option 2: Tor Daemon (Background Service)

1. Install Tor:

```bash
# Linux
sudo apt install tor

# macOS
brew install tor

# Start Tor
tor --daemon
```

2. Use the default SOCKS port (9050):

```typescript
import { TorSyncClient } from '@idiomark/sync/client/tor-client'

const client = new TorSyncClient({
  proxyPort: 9050  // tor daemon default
})

await client.connect('abc123xyz456.onion')
```

### Option 3: Tails/Whonix (Maximum Privacy)

For maximum privacy, run the client on Tails or Whonix:

1. Boot Tails OS
2. All traffic is automatically routed through Tor
3. Connect normally - no configuration needed

## Anonymous Sessions (Optional)

Add anonymous sessions to prevent the server from building user profiles:

### Server Side

```typescript
import { AnonymousSessionManager } from '@idiomark/sync/server/anonymous-session'

const sessionManager = new AnonymousSessionManager({
  sessionDuration: 24 * 60 * 60 * 1000,  // 24 hours
  maxSessionsPerIP: 10
})

// In your auth middleware
app.use(async (req, res, next) => {
  if (req.path === '/session') {
    const token = await sessionManager.generateSessionToken(
      req.body.identityProof,
      req.ip
    )
    res.json(token)
    return
  }
  next()
})
```

### Client Side

```typescript
// Generate anonymous session
const identityProof = await generateZKProof(myIdentityKey)
const response = await fetch('http://abc123xyz456.onion/session', {
  method: 'POST',
  body: JSON.stringify({ identityProof })
})
const { sessionId, proof, expiresAt } = await response.json()

// Connect with session
const client = new TorSyncClient()
await client.connect(`abc123xyz456.onion?token=${sessionId}`)
```

## Testing

### Test Server

```bash
# Start the server
cd packages/sync
pnpm run dev

# Check if hidden service is active
curl --socks5 127.0.0.1:9050 http://YOUR_ONION_ADDRESS.onion
```

### Test Client

```typescript
import { TorSyncClient } from '@idiomark/sync/client/tor-client'

const client = new TorSyncClient()

client.on('connected', () => console.log('Connected via Tor!'))
client.on('message', (data) => console.log('Received:', data))

await client.connect('your-onion-address.onion')
console.log('Connected!')
```

## Troubleshooting

### "Tor SOCKS proxy not found"

```bash
# Check if Tor is running
sudo systemctl status tor

# Check if SOCKS proxy is listening
nc -z 127.0.0.1 9050 && echo "OK" || echo "Not running"
```

### "Connection timeout"

- Hidden services can be slow (30+ seconds to connect)
- Increase timeout in client config:

```typescript
const client = new TorSyncClient({ timeout: 60000 })
```

### "Control port authentication failed"

```bash
# Check cookie permissions
ls -la /var/lib/tor/control_auth_cookie

# Add your user to tor group
sudo usermod -a -G debian-tor $USER
# Log out and back in
```

### "Hidden service not reachable"

```bash
# Check Tor logs
sudo journalctl -u tor -f

# Verify hidden service files
sudo ls -la /var/lib/tor/idiomark-sync/
```

## Security Checklist

- [ ] Sync server binds to `127.0.0.1` only (not `0.0.0.0`)
- [ ] No identifying headers in server responses
- [ ] Firewall blocks all inbound except Tor
- [ ] Hidden service private key is backed up securely
- [ ] Regular security updates applied

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                          TOR NETWORK                              │
│                                                                  │
│   ┌─────────┐      ┌─────────┐      ┌─────────┐                │
│   │ Guard   │──────│ Middle  │──────│ Exit    │                │
│   │ Node    │      │ Node    │      │ Node    │                │
│   └─────────┘      └─────────┘      └─────────┘                │
│        ▲                                   │                     │
│        │                                   │                     │
│   ┌────┴────┐                        ┌────┴────┐               │
│   │ Client  │                        │ Hidden  │               │
│   │ (Tor)   │                        │ Service │               │
│   └─────────┘                        └────┬────┘               │
│        │                                   │                     │
└────────┼───────────────────────────────────┼─────────────────────┘
         │                                   │
         │  Encrypted through Tor            │  Localhost
         │  No IP visible                    │  Only
         │                                   ▼
         │                          ┌────────────────┐
         └──────────────────────────│  Idiomark Sync      │
                                    │  Server        │
                                    │  127.0.0.1:8080│
                                    └────────────────┘
```

## Files Created

| File | Purpose |
|------|---------|
| `server/tor.ts` | Tor hidden service wrapper |
| `client/tor-client.ts` | Tor SOCKS proxy client |
| `server/anonymous-session.ts` | Anonymous session management |

## Next Steps

1. **Add cover traffic** - Obscure timing patterns
2. **Implement blind relay** - Hide relationship graphs
3. **Add P2P mode** - Direct peer-to-peer as fallback
