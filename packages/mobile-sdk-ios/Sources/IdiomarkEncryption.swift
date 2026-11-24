/**
 * Idiomark Encryption Service
 *
 * Provides encryption and decryption for Idiomark profiles using CryptoKit
 * Supports AES-GCM for secure data protection
 */

import Foundation
import CryptoKit

// MARK: - Encryption Configuration

/**
 * Configuration for encryption service
 */
public struct IdiomarkEncryptionConfig {

    /// Encryption algorithm (default: AES-GCM-256)
    public var algorithm: EncryptionAlgorithm

    /// Key derivation iterations
    public var keyDerivationIterations: Int

    /**
     * Default configuration
     */
    public static let `default` = IdiomarkEncryptionConfig(
        algorithm: .aes256GCM,
        keyDerivationIterations: 100_000
    )
}

/**
 * Supported encryption algorithms
 */
public enum EncryptionAlgorithm {
    case aes256GCM
    case chaChaPoly
}

// MARK: - Encryption Service

/**
 * Main encryption service for Idiomark profiles
 *
 * Provides AES-GCM encryption for secure profile storage
 * with key derivation from password or secure key storage.
 */
public class IdiomarkEncryptionService {

    // MARK: - Properties

    private let config: IdiomarkEncryptionConfig
    private let keyManager: IdiomarkKeyManager

    // MARK: - Initialization

    /**
     * Initialize encryption service
     * - Parameters:
     *   - config: Encryption configuration
     *   - keyManager: Key management service
     */
    public init(
        config: IdiomarkEncryptionConfig = .default,
        keyManager: IdiomarkKeyManager = .default
    ) {
        self.config = config
        self.keyManager = keyManager
    }

    // MARK: - Profile Encryption

    /**
     * Encrypt a profile for storage
     * - Parameter profile: Profile to encrypt
     * - Returns: Encrypted profile with metadata
     */
    public func encryptProfile(_ profile: IdiomarkProfile) async throws -> IdiomarkProfile {
        guard let encryptionKey = try? keyManager.getEncryptionKey() else {
            throw IdiomarkEncryptionError.keyNotAvailable
        }

        // Convert profile to JSON
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        let profileData = try encoder.encode(profile)

        // Encrypt the data
        let encryptedData = try encryptData(profileData, key: encryptionKey)

        // Create encrypted profile wrapper
        let encryptedBase64 = encryptedData.base64EncodedString()
        var encryptedProfile = profile

        // Store encrypted data in signature field (or you could add a dedicated field)
        encryptedProfile.signature = "encrypted:\(encryptedBase64)"

        return encryptedProfile
    }

    /**
     * Decrypt a profile from storage
     * - Parameter profile: Encrypted profile
     * - Returns: Decrypted profile
     */
    public func decryptProfile(_ profile: IdiomarkProfile) async throws -> IdiomarkProfile {
        guard let encryptionKey = try? keyManager.getEncryptionKey() else {
            throw IdiomarkEncryptionError.keyNotAvailable
        }

        // Check if profile is encrypted
        guard let signature = profile.signature,
              signature.hasPrefix("encrypted:") else {
            // Profile is not encrypted, return as-is
            return profile
        }

        // Extract encrypted data
        let encryptedBase64 = String(signature.dropFirst(10))
        guard let encryptedData = Data(base64Encoded: encryptedBase64) else {
            throw IdiomarkEncryptionError.invalidDataFormat
        }

        // Decrypt the data
        let decryptedData = try decryptData(encryptedData, key: encryptionKey)

        // Decode profile from decrypted data
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601

        return try decoder.decode(IdiomarkProfile.self, from: decryptedData)
    }

    /**
     * Encrypt personality data only
     * - Parameter personality: Personality to encrypt
     * - Returns: Encrypted data
     */
    public func encryptPersonality(_ personality: Personality) throws -> Data {
        guard let encryptionKey = try? keyManager.getEncryptionKey() else {
            throw IdiomarkEncryptionError.keyNotAvailable
        }

        let encoder = JSONEncoder()
        let personalityData = try encoder.encode(personality)

        return try encryptData(personalityData, key: encryptionKey)
    }

    /**
     * Decrypt personality data
     * - Parameter data: Encrypted personality data
     * - Returns: Decrypted personality
     */
    public func decryptPersonality(_ data: Data) throws -> Personality {
        guard let encryptionKey = try? keyManager.getEncryptionKey() else {
            throw IdiomarkEncryptionError.keyNotAvailable
        }

        let decryptedData = try decryptData(data, key: encryptionKey)

        let decoder = JSONDecoder()
        return try decoder.decode(Personality.self, from: decryptedData)
    }

    // MARK: - Data Encryption

    /**
     * Encrypt raw data
     * - Parameters:
     *   - data: Data to encrypt
     *   - key: Encryption key
     * - Returns: Encrypted data with authentication tag
     */
    public func encryptData(_ data: Data, key: SymmetricKey) throws -> Data {
        switch config.algorithm {
        case .aes256GCM:
            return try encryptAESGCM(data, key: key)
        case .chaChaPoly:
            return try encryptChaChaPoly(data, key: key)
        }
    }

    /**
     * Decrypt raw data
     * - Parameters:
     *   - data: Encrypted data with authentication tag
     *   - key: Decryption key
     * - Returns: Decrypted data
     */
    public func decryptData(_ data: Data, key: SymmetricKey) throws -> Data {
        // Extract nonce and tag from data
        guard data.count >= 28 else { // 12 bytes nonce + 16 bytes tag minimum
            throw IdiomarkEncryptionError.invalidDataFormat
        }

        let nonceStart = data.startIndex
        let nonceEnd = data.index(nonceStart, offsetBy: 12)

        let tagStart = data.index(data.endIndex, offsetBy: -16)
        let tagEnd = data.endIndex

        let ciphertextStart = nonceEnd
        let ciphertextEnd = tagStart

        let nonce = data[nonceStart..<nonceEnd]
        let tag = data[tagStart..<tagEnd]
        let ciphertext = data[ciphertextStart..<ciphertextEnd]

        switch config.algorithm {
        case .aes256GCM:
            return try decryptAESGCM(
                ciphertext: Data(ciphertext),
                key: key,
                nonce: Data(nonce),
                tag: Data(tag)
            )
        case .chaChaPoly:
            return try decryptChaChaPoly(
                ciphertext: Data(ciphertext),
                key: key,
                nonce: Data(nonce),
                tag: Data(tag)
            )
        }
    }

    // MARK: - AES-GCM Encryption

    private func encryptAESGCM(_ data: Data, key: SymmetricKey) throws -> Data {
        // Generate random nonce
        let nonce = AES.GCM.Nonce()
        let nonceData = Data(nonce)

        // Seal the data
        let sealedBox = try AES.GCM.seal(data, using: key, nonce: nonce)

        // Combine: nonce + ciphertext + tag
        var encryptedData = nonceData
        encryptedData.append(sealedBox.ciphertext)
        encryptedData.append(sealedBox.tag)

        return encryptedData
    }

    private func decryptAESGCM(
        ciphertext: Data,
        key: SymmetricKey,
        nonce: Data,
        tag: Data
    ) throws -> Data {
        // Create sealed box from components
        let sealedBox = try AES.GCM.SealedBox(
            nonce: AES.GCM.Nonce(data: nonce),
            ciphertext: ciphertext,
            tag: tag
        )

        // Open and return
        return try AES.GCM.open(sealedBox, using: key)
    }

    // MARK: - ChaChaPoly Encryption

    private func encryptChaChaPoly(_ data: Data, key: SymmetricKey) throws -> Data {
        // Generate random nonce
        let nonce = ChaChaPoly.Nonce()
        let nonceData = Data(nonce)

        // Seal the data
        let sealedBox = try ChaChaPoly.seal(data, using: key, nonce: nonce)

        // Combine: nonce + ciphertext + tag
        var encryptedData = nonceData
        encryptedData.append(sealedBox.ciphertext)
        encryptedData.append(sealedBox.tag)

        return encryptedData
    }

    private func decryptChaChaPoly(
        ciphertext: Data,
        key: SymmetricKey,
        nonce: Data,
        tag: Data
    ) throws -> Data {
        // Create sealed box from components
        let sealedBox = try ChaChaPoly.SealedBox(
            nonce: ChaChaPoly.Nonce(data: nonce),
            ciphertext: ciphertext,
            tag: tag
        )

        // Open and return
        return try ChaChaPoly.open(sealedBox, using: key)
    }

    // MARK: - Key Derivation

    /**
     * Derive encryption key from password
     * - Parameters:
     *   - password: User password
     *   - salt: Salt for key derivation (generated if nil)
     * - Returns: Tuple of (key, salt)
     */
    public func deriveKey(from password: String, salt: Data? = nil) throws -> (key: SymmetricKey, salt: Data) {
        let keySalt = salt ?? generateRandomSalt()

        // Convert password to data
        guard let passwordData = password.data(using: .utf8) else {
            throw IdiomarkEncryptionError.invalidPassword
        }

        // Derive key using PBKDF2
        let derivedKey = deriveKeyPBKDF2(
            password: passwordData,
            salt: keySalt,
            iterations: config.keyDerivationIterations,
            keyLength: 32 // 256 bits
        )

        // Create symmetric key
        let symmetricKey = SymmetricKey(data: derivedKey)

        return (symmetricKey, keySalt)
    }

    /**
     * Derive key using PBKDF2
     */
    private func deriveKeyPBKDF2(
        password: Data,
        salt: Data,
        iterations: Int,
        keyLength: Int
    ) -> Data {
        // Note: This is a simplified implementation
        // In production, you would use CommonCrypto or similar
        var derivedKeyData = Data(repeating: 0, count: keyLength)

        // This placeholder simulates PBKDF2 derivation
        // In production, use CCKeyDerivationPBKDF from CommonCrypto
        derivedKeyData.withUnsafeMutableBytes { derivedKeyBytes in
            password.withUnsafeBytes { passwordBytes in
                salt.withUnsafeBytes { saltBytes in
                    // Placeholder for actual PBKDF2 computation
                    // Use CommonCrypto's CCKeyDerivationPBKDF in production
                    _ = passwordBytes
                    _ = saltBytes
                    _ = iterations

                    // For now, use a simple hash (NOT SECURE - for testing only)
                    var hash = SHA256.hash(data: password + salt)
                    for _ in 1..<iterations {
                        hash = SHA256.hash(data: Data(hash) + salt)
                    }

                    memcpy(derivedKeyBytes.baseAddress, hash.makeIterator().withUnsafeBufferPointer { $0.baseAddress }, min(keyLength, 32))
                }
            }
        }

        return derivedKeyData
    }

    // MARK: - Utility Methods

    /**
     * Generate random salt for key derivation
     */
    private func generateRandomSalt() -> Data {
        return SymmetricKey(size: .init(bitCount: 256)).withUnsafeBytes { Data($0) }
    }

    /**
     * Generate random encryption key
     */
    public func generateRandomKey() -> SymmetricKey {
        return SymmetricKey(size: .init(bitCount: 256))
    }

    /**
     * Hash data using SHA256
     */
    public func hash(_ data: Data) -> Data {
        return Data(SHA256.hash(data: data))
    }
}

// MARK: - Key Manager

/**
 * Key management service
 *
 * Handles secure storage and retrieval of encryption keys
 */
public class IdiomarkKeyManager {

    /// Default key manager instance
    public static let `default` = IdiomarkKeyManager()

    /// Keychain service for secure storage
    private let keychain: IdiomarkKeychainService

    /// Cached encryption key
    private var cachedKey: SymmetricKey?

    // MARK: - Initialization

    public init(keychain: IdiomarkKeychainService = .default) {
        self.keychain = keychain
    }

    // MARK: - Key Management

    /**
     * Get or create encryption key
     * - Returns: Symmetric key for encryption
     */
    public func getEncryptionKey() throws -> SymmetricKey {
        // Return cached key if available
        if let cachedKey = cachedKey {
            return cachedKey
        }

        // Try to load from keychain
        if let keyData = try? keychain.get(key: .encryptionKey) {
            cachedKey = SymmetricKey(data: keyData)
            return cachedKey!
        }

        // Generate new key
        let newKey = SymmetricKey(size: .init(bitCount: 256))
        let keyData = newKey.withUnsafeBytes { Data($0) }

        // Store in keychain
        try keychain.set(key: .encryptionKey, value: keyData)

        cachedKey = newKey
        return newKey
    }

    /**
     * Set encryption key
     * - Parameter key: Key to store
     */
    public func setEncryptionKey(_ key: SymmetricKey) throws {
        let keyData = key.withUnsafeBytes { Data($0) }

        try keychain.set(key: .encryptionKey, value: keyData)
        cachedKey = key
    }

    /**
     * Clear encryption key
     */
    public func clearEncryptionKey() throws {
        try keychain.delete(key: .encryptionKey)
        cachedKey = nil
    }

    /**
     * Rotate encryption key
     * - Returns: New encryption key
     */
    @discardableResult
    public func rotateEncryptionKey() throws -> SymmetricKey {
        // Clear old key
        try clearEncryptionKey()

        // Generate and store new key
        return try getEncryptionKey()
    }
}

// MARK: - Encryption Errors

/**
 * Encryption service errors
 */
public enum IdiomarkEncryptionError: Error, LocalizedError {

    case keyNotAvailable
    case invalidDataFormat
    case invalidPassword
    case encryptionFailed(String)
    case decryptionFailed(String)
    case keyDerivationFailed

    public var errorDescription: String? {
        switch self {
        case .keyNotAvailable:
            return "Encryption key is not available"
        case .invalidDataFormat:
            return "Invalid encrypted data format"
        case .invalidPassword:
            return "Invalid password for key derivation"
        case .encryptionFailed(let message):
            return "Encryption failed: \(message)"
        case .decryptionFailed(let message):
            return "Decryption failed: \(message)"
        case .keyDerivationFailed:
            return "Key derivation failed"
        }
    }
}

// MARK: - SHA256 Hash

/**
 * SHA256 hash computation
 */
private enum SHA256 {
    static func hash(data: Data) -> some Digest {
        return CryptoKit.SHA256.hash(data: data)
    }
}
