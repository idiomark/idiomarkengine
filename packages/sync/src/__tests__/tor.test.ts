/**
 * Tor Integration Test for Windows
 *
 * Tests Tor SOCKS proxy connectivity on Windows.
 *
 * Prerequisites (any one):
 *   - Tor Browser running (SOCKS port 9150) OR
 *   - Tor Expert Bundle running (SOCKS port 9050)
 *
 * When no local Tor SOCKS proxy is found, the suite SKIPS cleanly (via
 * vitest's dynamic `ctx.skip()`) instead of failing, so it never breaks
 * CI on machines without Tor.
 *
 * Run: pnpm exec vitest run packages/sync
 */

import { createConnection } from 'node:net'
import { describe, it, expect } from 'vitest'

// ============================================================================
// Configuration
// ============================================================================

const TOR_PORTS = [
  { port: 9150, name: 'Tor Browser' },
  { port: 9050, name: 'Tor Expert Bundle' }
] as const

export interface TorProxyInfo {
  port: number
  name: string
}

// ============================================================================
// Helpers (exported so scripts/other tests can reuse the same checks)
// ============================================================================

export async function checkPort(host: string, port: number, timeout = 2000): Promise<boolean> {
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

export async function findTorProxy(): Promise<TorProxyInfo | null> {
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

export async function testTorConnection(port: number): Promise<boolean> {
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
    if (err.code === 'MODULE_NOT_FOUND' || err.code === 'ERR_MODULE_NOT_FOUND') {
      console.log('  ⚠️ socks-proxy-agent not installed. Run: pnpm add socks-proxy-agent')
    } else {
      console.log(`  ❌ Error: ${err.message}`)
    }
    return false
  }
}

export async function testOnionConnection(port: number): Promise<boolean> {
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

/**
 * Lazily memoized proxy probe: the port scan runs at most once per worker
 * and only when a test actually needs it (no import-time side effects).
 */
let torProxyPromise: Promise<TorProxyInfo | null> | null = null

function getTorProxy(): Promise<TorProxyInfo | null> {
  torProxyPromise ??= findTorProxy()
  return torProxyPromise
}

// ============================================================================
// Tests
// ============================================================================

describe('Tor SOCKS proxy integration', () => {
  it('discovers a local Tor SOCKS proxy (9150 or 9050)', async (ctx) => {
    const torProxy = await getTorProxy()

    // Same guard the old standalone script had: without a local Tor proxy
    // there is nothing to test — skip instead of failing.
    if (!torProxy) {
      console.log('\n📋 No Tor proxy found. Start Tor Browser (9150) or tor.exe --SOCKSPort 9050 (9050) to run these tests.')
      ctx.skip()
      return
    }

    console.log(`\n✅ Found ${torProxy.name} on port ${torProxy.port}`)
    expect(TOR_PORTS.some((p) => p.port === torProxy.port)).toBe(true)
  })

  it(
    'routes HTTP traffic through the Tor network (check.torproject.org)',
    { timeout: 60_000 },
    async (ctx) => {
      const torProxy = await getTorProxy()

      if (!torProxy) {
        ctx.skip()
        return
      }

      // The original script verified the Tor circuit by requesting
      // check.torproject.org and asserting the "Congratulations" response;
      // testTorConnection() encapsulates exactly that check.
      const torWorking = await testTorConnection(torProxy.port)

      expect(torWorking).toBe(true)
    }
  )

  // NOTE: the .onion connectivity check (testOnionConnection) was already
  // disabled in the original script ("Skipping .onion test"); the helper
  // stays exported for manual/on-demand use. Enable with:
  //   it('connects to a .onion service via Tor', { timeout: 90_000 }, async (ctx) => {
  //     const torProxy = await getTorProxy()
  //     if (!torProxy) { ctx.skip(); return }
  //     expect(await testOnionConnection(torProxy.port)).toBe(true)
  //   })
})
