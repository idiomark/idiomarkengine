/**
 * Idiomark Keychain Service
 *
 * Secure storage for sensitive data using iOS Keychain
 * Handles authentication tokens, encryption keys, and credentials
 */

import Foundation
import Security

// MARK: - Keychain Keys

/**
 * Keys stored in keychain
 */
public enum IdiomarkKeychainKey: String {

    /// Authentication token for cloud API
    case authToken = "idiomark.auth.token"

    /// Refresh token for cloud API
    case refreshToken = "idiomark.auth.refresh_token"

    /// User email
    case userEmail = "idiomark.auth.email"

    /// User ID
    case userId = "idiomark.auth.user_id"

    /// Encryption key for local profiles
    case encryptionKey = "idiomark.encryption.key"

    /// API key for Idiomark services
    case apiKey = "idiomark.api.key"

    /// Biometric enabled flag
    case biometricEnabled = "idiomark.security.biometric"

    /// Last sync timestamp
    case lastSync = "idiomark.sync.last"
}

// MARK: - Keychain Service

/**
 * Main keychain service for secure storage
 *
 * Provides thread-safe access to iOS Keychain for
 * storing sensitive data like tokens and encryption keys.
 */
public class IdiomarkKeychainService {

    /// Default keychain service instance
    public static let `default` = IdiomarkKeychainService()

    /// Keychain access group
    private let accessGroup: String?

    /// Service identifier for keychain items
    private let service: String

    // MARK: - Initialization

    /**
     * Initialize keychain service
     * - Parameters:
     *   - service: Service identifier (default: com.idiomark.protocol)
     *   - accessGroup: Keychain access group for app sharing (optional)
     */
    public init(
        service: String = "com.idiomark.protocol",
        accessGroup: String? = nil
    ) {
        self.service = service
        self.accessGroup = accessGroup
    }

    // MARK: - Public API

    /**
     * Store a value in keychain
     * - Parameters:
     *   - key: Key to store under
     *   - value: Value to store (as Data)
     *   - accessibleWhenPasscodeSetOnly: Restrict access when passcode is set
     */
    public func set(
        key: IdiomarkKeychainKey,
        value: Data,
        accessibleWhenPasscodeSetOnly: Bool = false
    ) throws {
        guard !value.isEmpty else {
            throw IdiomarkKeychainError.emptyValue
        }

        // Build query
        var query = baseQuery(for: key)
        query[kSecValueData as String] = value

        // Set accessibility
        if accessibleWhenPasscodeSetOnly {
            query[kSecAttrAccessible as String] = kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly
        } else {
            query[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        }

        // Add to keychain or update existing
        let status = SecItemAdd(query as CFDictionary, nil)

        if status == errSecDuplicateItem {
            // Item exists, update it
            let updateStatus = SecItemUpdate(query as CFDictionary, query as CFDictionary)

            guard updateStatus == errSecSuccess else {
                throw IdiomarkKeychainError.unableToStore(status: updateStatus)
            }
        } else if status != errSecSuccess {
            throw IdiomarkKeychainError.unableToStore(status: status)
        }
    }

    /**
     * Store a string value in keychain
     * - Parameters:
     *   - key: Key to store under
     *   - value: String value to store
     */
    public func set(key: IdiomarkKeychainKey, value: String) throws {
        guard let data = value.data(using: .utf8) else {
            throw IdiomarkKeychainError.invalidDataFormat
        }

        try set(key: key, value: data)
    }

    /**
     * Retrieve a value from keychain
     * - Parameter key: Key to retrieve
     * - Returns: Stored data
     */
    public func get(key: IdiomarkKeychainKey) throws -> Data {
        var query = baseQuery(for: key)
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne

        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)

        guard status == errSecSuccess else {
            if status == errSecItemNotFound {
                throw IdiomarkKeychainError.notFound
            }
            throw IdiomarkKeychainError.unableToRetrieve(status: status)
        }

        guard let data = result as? Data else {
            throw IdiomarkKeychainError.invalidDataFormat
        }

        return data
    }

    /**
     * Retrieve a string value from keychain
     * - Parameter key: Key to retrieve
     * - Returns: Stored string value
     */
    public func getString(key: IdiomarkKeychainKey) throws -> String {
        let data = try get(key: key)

        guard let string = String(data: data, encoding: .utf8) else {
            throw IdiomarkKeychainError.invalidDataFormat
        }

        return string
    }

    /**
     * Check if a key exists in keychain
     * - Parameter key: Key to check
     * - Returns: True if key exists
     */
    public func exists(key: IdiomarkKeychainKey) -> Bool {
        var query = baseQuery(for: key)
        query[kSecReturnData as String] = false

        let status = SecItemCopyMatching(query as CFDictionary, nil)

        return status == errSecSuccess
    }

    /**
     * Delete a value from keychain
     * - Parameter key: Key to delete
     */
    public func delete(key: IdiomarkKeychainKey) throws {
        let query = baseQuery(for: key)

        let status = SecItemDelete(query as CFDictionary)

        guard status == errSecSuccess || status == errSecItemNotFound else {
            throw IdiomarkKeychainError.unableToDelete(status: status)
        }
    }

    /**
     * Delete all Idiomark keychain items
     */
    public func deleteAll() throws {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service
        ]

        let status = SecItemDelete(query as CFDictionary)

        guard status == errSecSuccess || status == errSecItemNotFound else {
            throw IdiomarkKeychainError.unableToDelete(status: status)
        }
    }

    /**
     * Update an existing value in keychain
     * - Parameters:
     *   - key: Key to update
     *   - value: New value
     */
    public func update(key: IdiomarkKeychainKey, value: Data) throws {
        let query = baseQuery(for: key)

        let attributes: [String: Any] = [
            kSecValueData as String: value
        ]

        let status = SecItemUpdate(query as CFDictionary, attributes as CFDictionary)

        guard status == errSecSuccess else {
            if status == errSecItemNotFound {
                throw IdiomarkKeychainError.notFound
            }
            throw IdiomarkKeychainError.unableToUpdate(status: status)
        }
    }

    // MARK: - Convenience Methods

    /**
     * Store authentication token
     */
    public func storeAuthToken(_ token: String) throws {
        try set(key: .authToken, value: token)
    }

    /**
     * Retrieve authentication token
     */
    public func getAuthToken() throws -> String {
        return try getString(key: .authToken)
    }

    /**
     * Clear authentication token
     */
    public func clearAuthToken() throws {
        try delete(key: .authToken)
    }

    /**
     * Store refresh token
     */
    public func storeRefreshToken(_ token: String) throws {
        try set(key: .refreshToken, value: token)
    }

    /**
     * Retrieve refresh token
     */
    public func getRefreshToken() throws -> String {
        return try getString(key: .refreshToken)
    }

    /**
     * Store user credentials
     */
    public func storeCredentials(email: String, userId: String) throws {
        try set(key: .userEmail, value: email)
        try set(key: .userId, value: userId)
    }

    /**
     * Retrieve user email
     */
    public func getUserEmail() throws -> String {
        return try getString(key: .userEmail)
    }

    /**
     * Retrieve user ID
     */
    public func getUserId() throws -> String {
        return try getString(key: .userId)
    }

    /**
     * Check if user is logged in
     */
    public var isLoggedIn: Bool {
        return (try? exists(key: .authToken)) ?? false
    }

    /**
     * Store API key
     */
    public func storeAPIKey(_ key: String) throws {
        try set(key: .apiKey, value: key)
    }

    /**
     * Retrieve API key
     */
    public func getAPIKey() throws -> String {
        return try getString(key: .apiKey)
    }

    // MARK: - Helper Methods

    /**
     * Build base query for keychain operations
     */
    private func baseQuery(for key: IdiomarkKeychainKey) -> [String: Any] {
        var query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: key.rawValue
        ]

        if let accessGroup = accessGroup {
            query[kSecAttrAccessGroup as String] = accessGroup
        }

        return query
    }
}

// MARK: - Biometric Authentication

/**
 * Biometric authentication extension for keychain access
 */
public extension IdiomarkKeychainService {

    /**
     * Store value with biometric protection
     * - Parameters:
     *   - key: Key to store under
     *   - value: Value to store
     *   - prompt: Biometric prompt message
     */
    public func setWithBiometrics(
        key: IdiomarkKeychainKey,
        value: Data,
        prompt: String = "Authenticate to access secure data"
    ) throws {
        guard !value.isEmpty else {
            throw IdiomarkKeychainError.emptyValue
        }

        var query = baseQuery(for: key)
        query[kSecValueData as String] = value
        query[kSecAttrAccessible as String] = kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly

        // Add access control for biometric authentication
        let accessControl = SecAccessControlCreateWithFlags(
            kCFAllocatorDefault,
            kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly,
            .userPresence,
            nil
        )

        guard let accessControlRef = accessControl else {
            throw IdiomarkKeychainError.biometricNotAvailable
        }

        query[kSecAttrAccessControl as String] = accessControlRef

        // Delete existing item first
        try? delete(key: key)

        // Add new item with biometric protection
        let status = SecItemAdd(query as CFDictionary, nil)

        guard status == errSecSuccess else {
            throw IdiomarkKeychainError.unableToStore(status: status)
        }
    }

    /**
     * Retrieve value with biometric authentication
     * - Parameters:
     *   - key: Key to retrieve
     *   - prompt: Biometric prompt message
     * - Returns: Stored data
     */
    public func getWithBiometrics(
        key: IdiomarkKeychainKey,
        prompt: String = "Authenticate to access secure data"
    ) throws -> Data {
        var query = baseQuery(for: key)
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        query[kSecUseOperationPrompt as String] = prompt

        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)

        guard status == errSecSuccess, let data = result as? Data else {
            if status == errSecItemNotFound {
                throw IdiomarkKeychainError.notFound
            } else if status == errSecUserCanceled {
                throw IdiomarkKeychainError.userCanceled
            } else if status == errSecAuthFailed {
                throw IdiomarkKeychainError.authenticationFailed
            }
            throw IdiomarkKeychainError.unableToRetrieve(status: status)
        }

        return data
    }

    /**
     * Check if biometric authentication is available
     */
    public var isBiometricAvailable: Bool {
        var error: NSError?
        let context = LAContext()
        return context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error)
    }

    /**
     * Get biometric type (Face ID or Touch ID)
     */
    public var biometricType: BiometricType {
        let context = LAContext()

        if #available(iOS 11.0, *) {
            switch context.biometryType {
            case .faceID:
                return .faceID
            case .touchID:
                return .touchID
            default:
                return .none
            }
        }

        return .none
    }
}

// MARK: - Biometric Types

/**
 * Available biometric authentication types
 */
public enum BiometricType {
    case faceID
    case touchID
    case none
}

// MARK: - Keychain Errors

/**
 * Keychain service errors
 */
public enum IdiomarkKeychainError: Error, LocalizedError {

    case notFound
    case unableToStore(status: OSStatus)
    case unableToRetrieve(status: OSStatus)
    case unableToUpdate(status: OSStatus)
    case unableToDelete(status: OSStatus)
    case emptyValue
    case invalidDataFormat
    case userCanceled
    case authenticationFailed
    case biometricNotAvailable

    public var errorDescription: String? {
        switch self {
        case .notFound:
            return "Item not found in keychain"
        case .unableToStore(let status):
            return "Unable to store in keychain: \(status)"
        case .unableToRetrieve(let status):
            return "Unable to retrieve from keychain: \(status)"
        case .unableToUpdate(let status):
            return "Unable to update keychain item: \(status)"
        case .unableToDelete(let status):
            return "Unable to delete from keychain: \(status)"
        case .emptyValue:
            return "Cannot store empty value"
        case .invalidDataFormat:
            return "Invalid data format"
        case .userCanceled:
            return "User canceled authentication"
        case .authenticationFailed:
            return "Authentication failed"
        case .biometricNotAvailable:
            return "Biometric authentication is not available"
        }
    }
}

// MARK: - LocalAuthentication Import

import LocalAuthentication

/**
 * LocalAuthentication context for biometric operations
 */
private typealias LAContext = LocalAuthentication.LAContext
