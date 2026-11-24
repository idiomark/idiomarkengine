/**
 * Idiomark Cloud Sync Client
 *
 * HTTP client for interacting with Idiomark Cloud API
 * Handles authentication, profile sync, and error recovery
 */

import Foundation
import Combine

// MARK: - Cloud Sync Configuration

/**
 * Configuration for cloud sync client
 */
public struct IdiomarkCloudConfig {

    /// Base URL for the Idiomark Cloud API
    public var baseURL: String

    /// API version (default: v1)
    public var apiVersion: String

    /// Request timeout in seconds
    public var timeout: TimeInterval

    /// Maximum number of retry attempts
    public var maxRetries: Int

    /// Enable debug logging
    public var debug: Bool

    /**
     * Default configuration
     */
    public static let `default` = IdiomarkCloudConfig(
        baseURL: "https://api.idiomark.protocol",
        apiVersion: "v1",
        timeout: 30,
        maxRetries: 3,
        debug: false
    )

    /**
     * Full base URL with API version
     */
    var fullBaseURL: String {
        return "\(baseURL)/api/\(apiVersion)"
    }
}

// MARK: - Cloud Sync Client

/**
 * Main cloud sync client for Idiomark profiles
 *
 * Provides REST API interaction for profile synchronization
 * with the Idiomark Cloud service.
 */
@MainActor
public class IdiomarkCloudSync: ObservableObject {

    // MARK: - Published Properties

    /// Connection state
    @Published public private(set) var isConnected: Bool = false

    /// Sync state
    @Published public private(set) var isSyncing: Bool = false

    /// Last sync timestamp
    @Published public private(set) var lastSyncTime: Date?

    /// Last error
    @Published public private(set) var lastError: IdiomarkCloudError?

    // MARK: - Properties

    private let config: IdiomarkCloudConfig
    private let keychain: IdiomarkKeychainService
    private var session: URLSession
    private var authToken: String?

    // MARK: - Initialization

    /**
     * Initialize cloud sync client
     * - Parameters:
     *   - config: Cloud configuration
     *   - keychain: Keychain service for token storage
     */
    public init(
        config: IdiomarkCloudConfig = .default,
        keychain: IdiomarkKeychainService = .default
    ) {
        self.config = config
        self.keychain = keychain

        // Configure URL session
        let configuration = URLSessionConfiguration.default
        configuration.timeoutIntervalForRequest = config.timeout
        configuration.timeoutIntervalForResource = config.timeout * 2
        self.session = URLSession(configuration: configuration)

        // Load stored auth token
        self.authToken = try? keychain.get(key: .authToken)
    }

    // MARK: - Authentication

    /**
     * Authenticate with email and password
     * - Parameters:
     *   - email: User email
     *   - password: User password
     * - Returns: Authentication response with token
     */
    public func authenticate(email: String, password: String) async throws -> AuthResponse {
        guard let url = URL(string: "\(config.fullBaseURL)/auth/login") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        let loginRequest = LoginRequest(email: email, password: password)
        request.httpBody = try JSONEncoder().encode(loginRequest)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 200:
            let authResponse = try JSONDecoder().decode(AuthResponse.self, from: data)
            self.authToken = authResponse.token

            // Store token securely
            try? keychain.set(key: .authToken, value: authResponse.token)
            isConnected = true
            lastError = nil

            return authResponse

        case 401:
            throw IdiomarkCloudError.authenticationFailed("Invalid credentials")

        case 422:
            throw IdiomarkCloudError.validationFailed("Invalid email or password format")

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Register a new account
     * - Parameters:
     *   - email: User email
     *   - password: User password
     *   - name: Display name
     * - Returns: Authentication response with token
     */
    public func register(email: String, password: String, name: String) async throws -> AuthResponse {
        guard let url = URL(string: "\(config.fullBaseURL)/auth/register") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        let registerRequest = RegisterRequest(email: email, password: password, name: name)
        request.httpBody = try JSONEncoder().encode(registerRequest)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 201:
            let authResponse = try JSONDecoder().decode(AuthResponse.self, from: data)
            self.authToken = authResponse.token

            // Store token securely
            try? keychain.set(key: .authToken, value: authResponse.token)
            isConnected = true
            lastError = nil

            return authResponse

        case 409:
            throw IdiomarkCloudError.authenticationFailed("Email already registered")

        case 422:
            throw IdiomarkCloudError.validationFailed("Invalid input format")

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Logout and clear credentials
     */
    public func logout() async throws {
        guard let url = URL(string: "\(config.fullBaseURL)/auth/logout") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        try addAuthHeaders(to: &request)

        let _ = try await performRequest(request)

        // Clear stored token
        try? keychain.delete(key: .authToken)
        authToken = nil
        isConnected = false
    }

    /**
     * Refresh authentication token
     */
    public func refreshToken() async throws -> AuthResponse {
        guard let url = URL(string: "\(config.fullBaseURL)/auth/refresh") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        try addAuthHeaders(to: &request)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 200:
            let authResponse = try JSONDecoder().decode(AuthResponse.self, from: data)
            self.authToken = authResponse.token

            // Update stored token
            try? keychain.set(key: .authToken, value: authResponse.token)

            return authResponse

        case 401:
            // Token refresh failed, need to re-authenticate
            throw IdiomarkCloudError.tokenExpired

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    // MARK: - Profile Operations

    /**
     * Fetch all profiles from cloud
     * - Returns: Array of cloud profiles
     */
    public func fetchProfiles() async throws -> [IdiomarkProfile] {
        guard let url = URL(string: "\(config.fullBaseURL)/profiles") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        try addAuthHeaders(to: &request)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 200:
            let listResponse = try JSONDecoder().decode(ProfileListResponse.self, from: data)
            isSyncing = false
            lastSyncTime = Date()
            lastError = nil

            return listResponse.profiles

        case 401:
            throw IdiomarkCloudError.authenticationFailed("Session expired")

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Fetch a specific profile from cloud
     * - Parameter id: Profile identifier
     * - Returns: The requested profile
     */
    public func fetchProfile(id: String) async throws -> IdiomarkProfile {
        guard let url = URL(string: "\(config.fullBaseURL)/profiles/\(id)") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        try addAuthHeaders(to: &request)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 200:
            let profileResponse = try JSONDecoder().decode(ProfileResponse.self, from: data)
            lastError = nil

            return profileResponse.profile

        case 401:
            throw IdiomarkCloudError.authenticationFailed("Session expired")

        case 404:
            throw IdiomarkCloudError.profileNotFound(id)

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Sync a profile to cloud (create or update)
     * - Parameter profile: Profile to sync
     * - Returns: Synced profile from server
     */
    public func syncProfile(_ profile: IdiomarkProfile) async throws -> IdiomarkProfile {
        isSyncing = true
        defer { isSyncing = false }

        // Determine if this is an update or create
        let profileExists = try? await fetchProfile(id: profile.id)

        if profileExists != nil {
            return try await updateProfile(profile)
        } else {
            return try await createProfile(profile)
        }
    }

    /**
     * Create a new profile in cloud
     * - Parameter profile: Profile to create
     * - Returns: Created profile
     */
    private func createProfile(_ profile: IdiomarkProfile) async throws -> IdiomarkProfile {
        guard let url = URL(string: "\(config.fullBaseURL)/profiles") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        try addAuthHeaders(to: &request)

        let createRequest = CreateProfileRequest(
            name: profile.entityName ?? profile.id,
            idiomarkVersion: profile.idiomark,
            personality: profile.personality
        )
        request.httpBody = try JSONEncoder().encode(createRequest)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 201:
            let profileResponse = try JSONDecoder().decode(ProfileResponse.self, from: data)
            lastSyncTime = Date()
            lastError = nil

            return profileResponse.profile

        case 401:
            throw IdiomarkCloudError.authenticationFailed("Session expired")

        case 422:
            throw IdiomarkCloudError.validationFailed("Invalid profile data")

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Update an existing profile in cloud
     * - Parameter profile: Profile to update
     * - Returns: Updated profile
     */
    private func updateProfile(_ profile: IdiomarkProfile) async throws -> IdiomarkProfile {
        guard let url = URL(string: "\(config.fullBaseURL)/profiles/\(profile.id)") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "PUT"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        try addAuthHeaders(to: &request)

        let updateRequest = UpdateProfileRequest(
            name: profile.entityName,
            personality: profile.personality,
            isPublic: false
        )
        request.httpBody = try JSONEncoder().encode(updateRequest)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 200:
            let profileResponse = try JSONDecoder().decode(ProfileResponse.self, from: data)
            lastSyncTime = Date()
            lastError = nil

            return profileResponse.profile

        case 401:
            throw IdiomarkCloudError.authenticationFailed("Session expired")

        case 404:
            throw IdiomarkCloudError.profileNotFound(profile.id)

        case 422:
            throw IdiomarkCloudError.validationFailed("Invalid profile data")

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Delete a profile from cloud
     * - Parameter id: Profile identifier to delete
     */
    public func deleteProfile(id: String) async throws {
        guard let url = URL(string: "\(config.fullBaseURL)/profiles/\(id)") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "DELETE"
        try addAuthHeaders(to: &request)

        let (_, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 204:
            lastSyncTime = Date()
            lastError = nil

        case 401:
            throw IdiomarkCloudError.authenticationFailed("Session expired")

        case 404:
            throw IdiomarkCloudError.profileNotFound(id)

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Generate a share token for a profile
     * - Parameter id: Profile identifier
     * - Returns: Share token response
     */
    public func generateShareToken(id: String, expiresIn: Int? = nil) async throws -> ShareTokenResponse {
        guard let url = URL(string: "\(config.fullBaseURL)/profiles/\(id)/share") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        try addAuthHeaders(to: &request)

        var body: [String: Any] = [:]
        if let expiresIn = expiresIn {
            body["expires_in"] = expiresIn
        }
        request.httpBody = try JSONSerialization.data(withJSONObject: body)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 200:
            return try JSONDecoder().decode(ShareTokenResponse.self, from: data)

        case 401:
            throw IdiomarkCloudError.authenticationFailed("Session expired")

        case 404:
            throw IdiomarkCloudError.profileNotFound(id)

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    /**
     * Import a profile using a share token
     * - Parameter token: Share token
     * - Returns: Imported profile
     */
    public func importProfile(token: String) async throws -> IdiomarkProfile {
        guard let url = URL(string: "\(config.fullBaseURL)/profiles/import/\(token)") else {
            throw IdiomarkCloudError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        try addAuthHeaders(to: &request)

        let (data, response) = try await performRequest(request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkCloudError.invalidResponse
        }

        switch httpResponse.statusCode {
        case 200:
            let profileResponse = try JSONDecoder().decode(ProfileResponse.self, from: data)
            lastError = nil

            return profileResponse.profile

        case 404:
            throw IdiomarkCloudError.invalidShareToken

        case 410:
            throw IdiomarkCloudError.expiredShareToken

        default:
            throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
        }
    }

    // MARK: - Helper Methods

    /**
     * Add authentication headers to request
     */
    private func addAuthHeaders(to request: inout URLRequest) throws {
        guard let token = authToken else {
            throw IdiomarkCloudError.notAuthenticated
        }
        request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    }

    /**
     * Perform request with retry logic
     */
    private func performRequest(_ request: URLRequest) async throws -> (Data, URLResponse) {
        var lastError: Error?

        for attempt in 0..<config.maxRetries {
            do {
                if config.debug {
                    print("[IdiomarkCloud] Request: \(request.httpMethod ?? "GET") \(request.url?.absoluteString ?? "unknown")")
                }

                let (data, response) = try await session.data(for: request)

                if let httpResponse = response as? HTTPURLResponse {
                    if config.debug {
                        print("[IdiomarkCloud] Response: \(httpResponse.statusCode)")
                    }

                    // Check for token expiration
                    if httpResponse.statusCode == 401 && attempt < config.maxRetries - 1 {
                        // Try to refresh token
                        do {
                            _ = try await refreshToken()
                            // Retry with new token
                            continue
                        } catch {
                            lastError = error
                            throw error
                        }
                    }

                    // Don't retry client errors (4xx)
                    if (400...499).contains(httpResponse.statusCode) {
                        return (data, response)
                    }

                    // Don't retry if successful
                    if (200...299).contains(httpResponse.statusCode) {
                        return (data, response)
                    }

                    // Server error, will retry
                    throw IdiomarkCloudError.httpError(statusCode: httpResponse.statusCode)
                }

                return (data, response)

            } catch {
                lastError = error

                // Don't retry if this is the last attempt
                if attempt < config.maxRetries - 1 {
                    // Exponential backoff
                    let delay = min(pow(2.0, Double(attempt)), 30.0)
                    try await Task.sleep(nanoseconds: UInt64(delay * 1_000_000_000))
                }
            }
        }

        throw lastError ?? IdiomarkCloudError.requestFailed
    }
}

// MARK: - Request/Response Models

/**
 * Login request
 */
private struct LoginRequest: Codable {
    var email: String
    var password: String
}

/**
 * Register request
 */
private struct RegisterRequest: Codable {
    var email: String
    var password: String
    var name: String
}

/**
 * Authentication response
 */
public struct AuthResponse: Codable {
    public let token: String
    public let user: User

    public struct User: Codable {
        public let id: String
        public let email: String
        public let name: String
    }
}

/**
 * Create profile request
 */
private struct CreateProfileRequest: Codable {
    var name: String
    var idiomarkVersion: String
    var personality: Personality?

    enum CodingKeys: String, CodingKey {
        case name
        case idiomarkVersion = "idiomark_version"
        case personality
    }
}

/**
 * Update profile request
 */
private struct UpdateProfileRequest: Codable {
    var name: String?
    var personality: Personality?
    var isPublic: Bool?

    enum CodingKeys: String, CodingKey {
        case name
        case personality
        case isPublic = "is_public"
    }
}

/**
 * Profile list response
 */
private struct ProfileListResponse: Codable {
    var profiles: [IdiomarkProfile]
    var count: Int
}

/**
 * Profile response
 */
private struct ProfileResponse: Codable {
    var profile: IdiomarkProfile
}

/**
 * Share token response
 */
public struct ShareTokenResponse: Codable {
    public let shareToken: String
    public let expiresAt: Date?
    public let importURL: String

    enum CodingKeys: String, CodingKey {
        case shareToken = "share_token"
        case expiresAt = "expires_at"
        case importURL = "import_url"
    }
}

// MARK: - Cloud Errors

/**
 * Cloud sync errors
 */
public enum IdiomarkCloudError: Error, LocalizedError {

    case invalidURL
    case invalidResponse
    case requestFailed
    case notAuthenticated
    case tokenExpired
    case authenticationFailed(String)
    case profileNotFound(String)
    case validationFailed(String)
    case invalidShareToken
    case expiredShareToken
    case httpError(statusCode: Int)

    public var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid cloud URL"
        case .invalidResponse:
            return "Invalid response from server"
        case .requestFailed:
            return "Request failed after retries"
        case .notAuthenticated:
            return "Not authenticated. Please login first."
        case .tokenExpired:
            return "Session expired. Please login again."
        case .authenticationFailed(let message):
            return "Authentication failed: \(message)"
        case .profileNotFound(let id):
            return "Profile not found: \(id)"
        case .validationFailed(let message):
            return "Validation failed: \(message)"
        case .invalidShareToken:
            return "Invalid share token"
        case .expiredShareToken:
            return "Share token has expired"
        case .httpError(let code):
            return "HTTP error: \(code)"
        }
    }
}
