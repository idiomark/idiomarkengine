/**
 * Tor Hidden Service for PCP Sync Server
 *
 * Creates a .onion address for the sync server, hiding the server's
 * real IP address and preventing relay-level IP surveillance.
 *
 * Requirements:
 *   - Tor daemon running locally (tor --daemon)
 *   - ControlPort enabled in /etc/tor/torrc (default 9051)
 *   - Cookie or password authentication for control port
 *
 * @module @pcp/sync/server/tor
 */

import { spawn, exec } from 'child_process'
import { promisify } from 'util'
import { readFile, access } from 'fs/promises'
import { join } from 'path'
import { EventEmitter } from 'events'

const execAsync = promisify(exec)

// ============================================================================
// Types
// ============================================================================

/**
 * Tor hidden service configuration
 */
export interface TorHiddenServiceConfig {
  /** Path to Tor control socket (default: /var/run/tor/control) */
  controlSocket?: string

  /** Tor control port (default: 9051) */
  controlPort?: number

  /** Local port the sync server listens on */
  localPort: number

  /** Port exposed via hidden service (default: 80) */
  hiddenServicePort?: number

  /** Directory to store hidden service keys */
  hiddenServiceDir?: string

  /** Authentication method */
  auth?: {
    method: 'cookie' | 'password'
    password?: string
  }
}

/**
 * Running hidden service info
 */
export interface HiddenServiceInfo {
  /** The .onion address */
  onionAddress: string

  /** Full URL including port */
  url: string

  /** Local port being forwarded */
  localPort: number

  /** Hidden service port */
  hiddenServicePort: number
}

/**
 * Tor controller events
 */
export interface TorControllerEvents {
  'service:created': (info: HiddenServiceInfo) => void
  'service:error': (error: Error) => void
  'tor:connected': () => void
  'tor:disconnected': () => void
}

// ============================================================================
// Tor Controller
// ============================================================================

/**
 * Controls a local Tor daemon via control port
 *
 * @example
 * ```typescript
 * const tor = new TorController()
 * await tor.connect()
 *
 * const service = await tor.createHiddenService({
 *   localPort: 8080,
 *   hiddenServicePort: 80
 * })
 *
 * console.log(`Sync server available at ${service.url}`)
 * ```
 */
export class TorController extends EventEmitter {
  private config: Required<Pick<TorHiddenServiceConfig, 'controlPort' | 'controlSocket'>>
  private socket: any = null
  private connected = false

  constructor(config?: Partial<Pick<TorHiddenServiceConfig, 'controlPort' | 'controlSocket'>>) {
    super()
    this.config = {
      controlPort: config?.controlPort ?? 9051,
      controlSocket: config?.controlSocket ?? '/var/run/tor/control'
    }
  }

  /**
   * Check if Tor daemon is running
   */
  async isTorRunning(): Promise<boolean> {
    try {
      // Try to connect to control port
      const { stdout } = await execAsync(
        `nc -z localhost ${this.config.controlPort} && echo "running" || echo "not running"`
      )
      return stdout.includes('running')
    } catch {
      // Fallback: check for tor process
      try {
        const { stdout } = await execAsync('pgrep -x tor || pgrep -x tor-browser')
        return stdout.trim().length > 0
      } catch {
        return false
      }
    }
  }

  /**
   * Start Tor daemon if not running
   */
  async ensureTorRunning(): Promise<void> {
    const running = await this.isTorRunning()
    if (running) {
      return
    }

    console.log('Starting Tor daemon...')

    // Try to start tor service
    try {
      await execAsync('tor --daemon --controlport ' + this.config.controlPort)
      // Wait for tor to initialize
      await this.waitForTor(30000)
    } catch (error) {
      throw new Error(
        'Failed to start Tor daemon. Please install tor and run: tor --daemon'
      )
    }
  }

  /**
   * Wait for Tor to be ready
   */
  private async waitForTor(timeoutMs: number): Promise<void> {
    const startTime = Date.now()

    while (Date.now() - startTime < timeoutMs) {
      if (await this.isTorRunning()) {
        // Additional check: wait for control port to be responsive
        try {
          await execAsync(`nc -z localhost ${this.config.controlPort}`)
          return
        } catch {
          // Control port not ready yet
        }
      }
      await new Promise(r => setTimeout(r, 500))
    }

    throw new Error('Timed out waiting for Tor to start')
  }

  /**
   * Create a hidden service
   *
   * This creates a new .onion address that forwards to the local port.
   */
  async createHiddenService(
    config: TorHiddenServiceConfig
  ): Promise<HiddenServiceInfo> {
    const { localPort, hiddenServicePort = 80, hiddenServiceDir } = config

    // Ensure Tor is running
    await this.ensureTorRunning()

    // Create hidden service directory if specified
    const serviceDir = hiddenServiceDir || `/var/lib/tor/pcp-sync-${localPort}`

    // Use tor control protocol to create hidden service
    // This is done via ADD_ONION command
    const onionAddress = await this.addOnion(serviceDir, localPort, hiddenServicePort)

    const info: HiddenServiceInfo = {
      onionAddress,
      url: `http://${onionAddress}:${hiddenServicePort}`,
      localPort,
      hiddenServicePort
    }

    this.emit('service:created', info)
    return info
  }

  /**
   * Add hidden service via Tor control protocol
   */
  private async addOnion(
    serviceDir: string,
    localPort: number,
    hiddenServicePort: number
  ): Promise<string> {
    // Check if we have an existing private key
    let privateKey: string | undefined
    const keyFile = join(serviceDir, 'private_key')

    try {
      await access(keyFile)
      privateKey = await readFile(keyFile, 'utf-8')
    } catch {
      // No existing key, will generate new one
    }

    // Build ADD_ONION command
    // Format: ADD_ONION {key} Port={virtport},{target}
    const key = privateKey ? privateKey.trim() : 'NEW:BEST'
    const command = `ADD_ONION ${key} Port=${hiddenServicePort},127.0.0.1:${localPort}`

    // Execute via tor-control CLI or direct socket
    const result = await this.sendControlCommand(command)

    // Parse response for ServiceID
    const match = result.match(/ServiceID=([a-z2-7]{56})/i)
    if (!match) {
      throw new Error(`Failed to create hidden service: ${result}`)
    }

    const onionAddress = `${match[1]}.onion`

    // Save private key if new
    if (!privateKey && result.includes('PrivateKey=')) {
      const keyMatch = result.match(/PrivateKey=([^\r\n]+)/)
      if (keyMatch) {
        // In production, save this securely
        console.log(`Private key for ${onionAddress}: ${keyMatch[1]}`)
        console.log('Save this key to regenerate the same .onion address')
      }
    }

    return onionAddress
  }

  /**
   * Send command to Tor control port
   */
  private async sendControlCommand(command: string): Promise<string> {
    // Use nc (netcat) to communicate with control port
    // In production, use a proper socket connection
    try {
      const { stdout } = await execAsync(
        `echo "${command}" | nc localhost ${this.config.controlPort}`
      )
      return stdout
    } catch (error: any) {
      // If nc fails, try using torify/torsocks
      throw new Error(
        `Failed to communicate with Tor control port: ${error.message}\n` +
        `Ensure Tor is running with ControlPort ${this.config.controlPort} enabled`
      )
    }
  }

  /**
   * Destroy a hidden service
   */
  async destroyHiddenService(onionAddress: string): Promise<void> {
    // Extract service ID (without .onion)
    const serviceId = onionAddress.replace('.onion', '')
    await this.sendControlCommand(`DEL_ONION ${serviceId}`)
  }
}

// ============================================================================
// Tor Hidden Service Server Wrapper
// ============================================================================

/**
 * Wraps the PCP Sync Server as a Tor hidden service
 *
 * @example
 * ```typescript
 * import { SyncServer } from '@pcp/sync'
 *
 * // Create sync server
 * const syncServer = new SyncServer({ port: 8080, host: '127.0.0.1' })
 * await syncServer.start()
 *
 * // Wrap with Tor
 * const torServer = new TorHiddenSyncServer(syncServer)
 * const info = await torServer.start()
 *
 * console.log(`Sync server running at ${info.url}`)
 * ```
 */
export class TorHiddenSyncServer {
  private syncServer: any // SyncServer type
  private torController: TorController
  private serviceInfo?: HiddenServiceInfo

  constructor(syncServer: any, torConfig?: Partial<TorHiddenServiceConfig>) {
    this.syncServer = syncServer
    this.torController = new TorController(torConfig)
  }

  /**
   * Start the hidden service
   *
   * This assumes the sync server is already listening on localhost.
   */
  async start(config?: Partial<TorHiddenServiceConfig>): Promise<HiddenServiceInfo> {
    // Get the port from the sync server
    const localPort = config?.localPort ?? this.syncServer.port ?? 8080

    this.serviceInfo = await this.torController.createHiddenService({
      localPort,
      hiddenServicePort: config?.hiddenServicePort ?? 80,
      hiddenServiceDir: config?.hiddenServiceDir
    })

    return this.serviceInfo
  }

  /**
   * Get the hidden service info
   */
  getServiceInfo(): HiddenServiceInfo | undefined {
    return this.serviceInfo
  }

  /**
   * Stop the hidden service (keeps sync server running)
   */
  async stop(): Promise<void> {
    if (this.serviceInfo) {
      await this.torController.destroyHiddenService(this.serviceInfo.onionAddress)
      this.serviceInfo = undefined
    }
  }
}

// ============================================================================
// Exports
// ============================================================================

export {
  TorController,
  TorHiddenSyncServer,
  type TorHiddenServiceConfig,
  type HiddenServiceInfo
}
