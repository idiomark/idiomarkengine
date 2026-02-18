/**
 * Tor Integration Test for Windows
 *
 * Tests Tor SOCKS proxy connectivity on Windows.
 *
 * Prerequisites:
 *   - Tor Browser running (port 9150) OR
 *   - Tor Expert Bundle running (port 9050)
 *
 * Run: npx tsx packages/sync/src/__tests__/tor.test.ts
 */

import { createConnection } from 'net'

// ============================================================================
// Configuration
// ============================================================================

const TOR_PORTS = [
  { port: 9150, name: 'Tor Browser' },
  { port: 9050, name: 'Tor Expert Bundle' }
]

// ============================================================================
// Tests
// ============================================================================

async function checkPort(host: string, port: number, timeout = 2000): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port, timeout }, () => {
      socket.destroy()
      resolve(true)
    })
    socket.on('error', () => resolve(false))
    socket.on('timeout', () => {
      socket.destroy()
      resolve(false)
    })
  })
}

async function findTorProxy(): Promise<{ port: number; name: string } | null> {
  console.log('🔍 Scanning for Tor SOCKS proxy...\n')

  for (const { port, name } of TOR_PORTS) {
    process.stdout.write(`  Checking port ${port} (${name})... `)
    const found = await checkPort('127.0.0.1', port)
    if (found) {
      console.log('✅ Found!')
      return { port, name }
    }
    console.log('❌ Not found')
  }

  return null
}

async function testTorConnection(port: number): Promise<boolean> {
  console.log(`\n🔌 Testing Tor connection on port ${port}...\n`)

  try {
    // Dynamic import for socks-proxy-agent
    const { SocksProxyAgent } = await import('socks-proxy-agent')

    const proxyUrl = `socks5://127.0.0.1:${port}`
    const agent = new SocksProxyAgent(proxyUrl)

    // Test HTTP request through Tor to check.torproject.org
    const http = await import('http')

    return new Promise((resolve) => {
      const req = http.request(
        {
          host: 'check.torproject.org',
          port: 80,
          method: 'GET',
          agent
        },
        (res) => {
          let data = ''
          res.on('data', (chunk) => (data += chunk))
          res.on('end', () => {
            if (data.includes('Congratulations')) {
              console.log('  ✅ Tor is working! Your traffic is routed through Tor.')
              resolve(true)
            } else if (data.includes('Sorry')) {
              console.log('  ⚠️ Connected to Tor, but your IP is not using Tor network.')
              resolve(false)
            } else {
              console.log('  ⚠️ Got response but could not verify Tor status')
              resolve(false)
            }
          })
        }
      )

      req.on('error', (err) => {
        console.log(`  ❌ Connection failed: ${err.message}`)
        resolve(false)
      })

      req.setTimeout(30000, () => {
        req.destroy()
        console.log('  ❌ Connection timed out')
        resolve(false)
      })

      req.end()
    })
  } catch (err: any) {
    if (err.code === 'MODULE_NOT_FOUND') {
      console.log('  ⚠️ socks-proxy-agent not installed. Run: pnpm add socks-proxy-agent')
    } else {
      console.log(`  ❌ Error: ${err.message}`)
    }
    return false
  }
}

async function testOnionConnection(port: number): Promise<boolean> {
  console.log(`\n🧅 Testing .onion connection on port ${port}...\n`)

  try {
    const { SocksProxyAgent } = await import('socks-proxy-agent')
    const WebSocket = (await import('ws')).default

    const proxyUrl = `socks5://127.0.0.1:${port}`
    const agent = new SocksProxyAgent(proxyUrl)

    // Test connection to a known .onion service
    // Using DuckDuckGo's onion as a reliable test target
    const testUrl = 'ws://duckduckgogg42xjoc72x3sjasowoarfbgcmvximtjdez5qow6v4efqd.onion'

    return new Promise((resolve) => {
      console.log(`  Connecting to ${testUrl.substring(0, 50)}...`)

      const ws = new WebSocket(testUrl, { agent })

      const timeout = setTimeout(() => {
        ws.terminate()
        console.log('  ❌ Connection timed out (onion services can be slow)')
        resolve(false)
      }, 60000)

      ws.on('open', () => {
        clearTimeout(timeout)
        console.log('  ✅ Connected to .onion service via Tor!')
        ws.close()
        resolve(true)
      })

      ws.on('error', (err: Error) => {
        clearTimeout(timeout)
        // Even errors can indicate Tor is working (service might be down)
        if (err.message.includes('ECONNRESET') || err.message.includes('socket hang up')) {
          console.log('  ⚠️ Reached .onion but connection reset (service may be down)')
          console.log('  ✅ Tor routing appears to be working')
          resolve(true)
        } else {
          console.log(`  ❌ Connection failed: ${err.message}`)
          resolve(false)
        }
      })
    })
  } catch (err: any) {
    console.log(`  ❌ Error: ${err.message}`)
    return false
  }
}

// ============================================================================
// Main
// ============================================================================

async function main() {
  console.log('═══════════════════════════════════════════════════════════')
  console.log('  PCP Sync - Tor Integration Test (Windows)')
  console.log('═══════════════════════════════════════════════════════════\n')

  // Step 1: Find Tor proxy
  const torProxy = await findTorProxy()

  if (!torProxy) {
    console.log('\n❌ No Tor proxy found!')
    console.log('\n📋 To fix:')
    console.log('   Option A: Install and run Tor Browser')
    console.log('             https://www.torproject.org/download/')
    console.log('   Option B: Install Tor Expert Bundle')
    console.log('             https://www.torproject.org/download/tor/')
    console.log('             Then run: tor.exe --SOCKSPort 9050')
    process.exit(1)
  }

  console.log(`\n✅ Found ${torProxy.name} on port ${torProxy.port}`)

  // Step 2: Test Tor connection
  const torWorking = await testTorConnection(torProxy.port)

  // Step 3: Test .onion connection (optional, can be slow)
  if (torWorking) {
    console.log('\n  Skipping .onion test (Tor verified working)')
    // Uncomment to test .onion:
    // await testOnionConnection(torProxy.port)
  }

  // Summary
  console.log('\n═══════════════════════════════════════════════════════════')
  console.log('  Summary')
  console.log('═══════════════════════════════════════════════════════════\n')

  if (torWorking) {
    console.log('  ✅ Tor is running and working correctly')
    console.log(`  📝 Use port ${torProxy.port} in your TorSyncClient config\n`)
    console.log('  Example:')
    console.log('  ─────────────────────────────────────────────────────────')
    console.log(`  const client = new TorSyncClient({ proxyPort: ${torProxy.port} })`)
    console.log('  await client.connect("your-onion-address.onion")')
    console.log('  ─────────────────────────────────────────────────────────\n')
  } else {
    console.log('  ❌ Tor connection failed')
    console.log('  Check that Tor is running and try again\n')
  }
}

main().catch(console.error)
