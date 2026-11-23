/**
 * TOTP (Time-based One-Time Password) Utilities
 *
 * Implements RFC 6238 for Two-Factor Authentication
 * Compatible with Google Authenticator, Authy, etc.
 */

/**
 * Generate a TOTP secret key
 * @returns Base32-encoded secret key (20 bytes)
 */
export function generateTOTPSecret(): string {
  const secret = new Uint8Array(20)
  crypto.getRandomValues(secret)

  // Convert to base32 (RFC 4648)
  const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let secretKey = ''

  for (let i = 0; i < secret.length; i += 5) {
    const chunk = secret.slice(i, Math.min(i + 5, secret.length))
    const value = chunk.reduce((acc, byte) => (acc << 8) | byte, 0)

    for (let j = 0; j < 5; j++) {
      const index = (value >>> (35 - (j * 5))) & 31
      secretKey += base32Chars[index]
    }
  }

  return secretKey
}

/**
 * Generate TOTP code for a given secret and time
 * @param secret - Base32-encoded secret key
 * @param time - Current timestamp in seconds (default: now)
 * @param digits - Number of digits in code (default: 6)
 * @param period - Time period in seconds (default: 30)
 * @returns Current TOTP code
 */
export function generateTOTP(
  secret: string,
  time: number = Math.floor(Date.now() / 1000),
  digits: number = 6,
  period: number = 30
): string {
  // Decode base32 secret to bytes
  const base32Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const base32Lookup: { [key: string]: number } = {}
  for (let i = 0; i < base32Chars.length; i++) {
    base32Lookup[base32Chars[i]] = i
  }

  let secretKey = new Uint8Array(20)
  let bufferIndex = 0
  let bufferBits = 0

  for (let i = 0; i < secret.length; i++) {
    const value = base32Lookup[secret[i]]
    if (value === undefined) {
      throw new Error('Invalid secret key')
    }

    bufferBits = (bufferBits << 5) | value
    bufferIndex += 5

    if (bufferIndex >= 8) {
      bufferIndex -= 8
      secretKey[Math.floor(bufferIndex / 8)] |= (bufferBits >>> (bufferIndex % 8)) & 255
    }
  }

  // Calculate time step
  const counter = Math.floor(time / period)

  // Create HMAC-SHA1 hash
  const counterBuffer = new ArrayBuffer(8)
  const counterView = new DataView(counterBuffer)
  counterView.setUint32(0, counter)
  counterView.setUint32(4, 0)

  const key = await crypto.subtle.importKey(
    'raw',
    secretKey.buffer,
    { name: 'hmac', hash: 'SHA-1' },
    false,
    ['sign']
  )

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new Uint8Array(counterView.buffer)
  )

  // Get HMAC bytes
  const hmac = new Uint8Array(signature)

  // Dynamic truncation - take last 4 bits of HMAC and offset
  const offset = hmac[hmac.length - 1] & 0x0f
  const code = hmac.slice(offset, offset + 7)

  // Convert to binary string
  let binary = ''
  for (let i = 0; i < code.length; i++) {
    binary += code[i].toString(2).padStart(8, '0')
  }

  // Calculate starting offset based on counter
  const startIndex = (hmac[hmac.length - 1] & 0x0f) % 8

  // Extract digits
  let otp = ''
  for (let i = 0; i < digits; i++) {
    const byteIndex = Math.floor((startIndex + i) / 8)
    const bitOffset = (startIndex + i) % 8
    const digit = (code[byteIndex] >>> (7 - bitOffset)) & 0xff
    otp += digit.toString()
  }

  return otp.padStart(digits, '0')
}

/**
 * Verify TOTP code
 * @param secret - Base32-encoded secret key
 * @param token - Token to verify
 * @param window - Validity window in time steps (default: 1, allows +/- 30 seconds)
 * @param digits - Expected digit count (default: 6)
 * @param period - Time period in seconds (default: 30)
 * @returns True if token is valid (within time window)
 */
export function verifyTOTP(
  secret: string,
  token: string,
  window: number = 1,
  digits: number = 6,
  period: number = 30
): boolean {
  const time = Math.floor(Date.now() / 1000)

  // Check tokens in time window
  for (let i = -window; i <= window; i++) {
    const expectedToken = generateTOTP(secret, time + (i * period), digits, period)
    if (expectedToken === token) {
      return true
    }
  }

  return false
}

/**
 * Generate QR code URI for TOTP setup
 * Format: otpauth://totp/label:account?secret=secret&algorithm=SHA1&digits=6&period=30
 * @param secret - Base32-encoded secret key
 * @param label - Account label (e.g., email or username)
 * @param issuer - Service issuer (e.g., 'PCP Protocol')
 * @returns otpauth:// URI for QR code generation
 */
export function generateTOTPURI(
  secret: string,
  label: string,
  issuer: string = 'PCP Protocol'
): string {
  const params = new URLSearchParams()
  params.append('secret', secret)
  params.append('algorithm', 'SHA1')
  params.append('digits', '6')
  params.append('period', '30')

  return `otpauth://totp/${label}?${params.toString()}&issuer=${encodeURIComponent(issuer)}`
}

/**
 * TOTP Secret storage interface
 */
export interface TOTPSecret {
  id: string
  userId: string
  secretEncrypted: string // Encrypted with user's key
  uriEncrypted: string // Encrypted QR URI for backup
  verifiedAt: Date | null
  createdAt: Date
  backedUp: boolean // Whether user has saved backup codes
}

/**
 * Get time remaining until next TOTP code
 * @param period - Time period in seconds (default: 30)
 * @returns Seconds remaining (0-30)
 */
export function getTimeRemaining(period: number = 30): number {
  return period - (Math.floor(Date.now() / 1000) % period)
}
