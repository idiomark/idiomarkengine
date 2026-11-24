/**
 * Idiomark Profile Manager
 *
 * Manages CRUD operations for Idiomark profiles
 * Handles local storage, cloud sync coordination, and profile validation
 */

import Foundation
import Combine

// MARK: - Profile Manager

/**
 * Main profile manager for Idiomark SDK
 *
 * Provides CRUD operations for personality profiles with automatic
 * cloud synchronization and local caching.
 */
@MainActor
public class IdiomarkProfileManager: ObservableObject {

    // MARK: - Published Properties

    /// All loaded profiles
    @Published public private(set) var profiles: [IdiomarkProfile] = []

    /// Currently active profile
    @Published public private(set) var activeProfileId: String?

    /// Loading state
    @Published public private(set) var isLoading: Bool = false

    /// Error state
    @Published public private(set) var lastError: IdiomarkProfileError?

    // MARK: - Dependencies

    private let storage: IdiomarkProfileStorage
    private let cloudSync: IdiomarkCloudSync?
    private let encryption: IdiomarkEncryptionService?

    // MARK: - Initialization

    /**
     * Initialize profile manager
     * - Parameters:
     *   - storage: Local storage implementation
     *   - cloudSync: Optional cloud sync client
     *   - encryption: Optional encryption service
     */
    public init(
        storage: IdiomarkProfileStorage = .default,
        cloudSync: IdiomarkCloudSync? = nil,
        encryption: IdiomarkEncryptionService? = nil
    ) {
        self.storage = storage
        self.cloudSync = cloudSync
        self.encryption = encryption

        // Load active profile ID from UserDefaults
        self.activeProfileId = UserDefaults.standard.string(forKey: "IdiomarkActiveProfileId")
    }

    // MARK: - CRUD Operations

    /**
     * Load all profiles from local storage
     * - Returns: Array of loaded profiles
     */
    public func loadProfiles() async throws -> [IdiomarkProfile] {
        isLoading = true
        defer { isLoading = false }

        do {
            let loadedProfiles = try await storage.loadAllProfiles()
            profiles = loadedProfiles.sorted { $0.updated > $1.updated }
            lastError = nil
            return profiles
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .loadFailed(error.localizedDescription)
            throw lastError!
        }
    }

    /**
     * Load a specific profile by ID
     * - Parameter id: Profile identifier
     * - Returns: The loaded profile
     */
    public func loadProfile(id: String) async throws -> IdiomarkProfile {
        isLoading = true
        defer { isLoading = false }

        do {
            let profile = try await storage.loadProfile(id: id)

            // Update in-memory array if present
            if let index = profiles.firstIndex(where: { $0.id == id }) {
                profiles[index] = profile
            } else {
                profiles.append(profile)
            }

            lastError = nil
            return profile
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .loadFailed(error.localizedDescription)
            throw lastError!
        }
    }

    /**
     * Save a profile (create or update)
     * - Parameter profile: Profile to save
     * - Returns: The saved profile with updated timestamps
     */
    @discardableResult
    public func saveProfile(_ profile: IdiomarkProfile) async throws -> IdiomarkProfile {
        isLoading = true
        defer { isLoading = false }

        // Validate profile
        guard profile.isValid else {
            let error = IdiomarkProfileError.validationFailed(
                profile.validationErrors ?? ["Unknown validation error"]
            )
            lastError = error
            throw error
        }

        do {
            // Encrypt if encryption is enabled
            var profileToSave = profile
            if let encryption = encryption {
                profileToSave = try await encryption.encryptProfile(profile)
            }

            // Save to local storage
            let savedProfile = try await storage.saveProfile(profileToSave)

            // Update in-memory array
            if let index = profiles.firstIndex(where: { $0.id == savedProfile.id }) {
                profiles[index] = savedProfile
            } else {
                profiles.append(savedProfile)
            }

            // Sync to cloud
            try await cloudSync?.syncProfile(savedProfile)

            lastError = nil
            return savedProfile
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .saveFailed(error.localizedDescription)
            throw lastError!
        }
    }

    /**
     * Delete a profile
     * - Parameter id: Profile identifier to delete
     */
    public func deleteProfile(id: String) async throws {
        isLoading = true
        defer { isLoading = false }

        do {
            // Delete from local storage
            try await storage.deleteProfile(id: id)

            // Remove from in-memory array
            profiles.removeAll { $0.id == id }

            // Clear active profile if this was it
            if activeProfileId == id {
                activeProfileId = nil
                UserDefaults.standard.removeObject(forKey: "IdiomarkActiveProfileId")
            }

            // Sync deletion to cloud
            try await cloudSync?.deleteProfile(id: id)

            lastError = nil
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .deleteFailed(error.localizedDescription)
            throw lastError!
        }
    }

    /**
     * Import a profile from JSON data
     * - Parameter data: JSON data containing profile
     * - Returns: Imported profile
     */
    @discardableResult
    public func importProfile(from data: Data) async throws -> IdiomarkProfile {
        isLoading = true
        defer { isLoading = false }

        do {
            let decoder = JSONDecoder()
            decoder.dateDecodingStrategy = .iso8601

            var profile = try decoder.decode(IdiomarkProfile.self, from: data)

            // Validate imported profile
            guard profile.isValid else {
                throw IdiomarkProfileError.validationFailed(
                    profile.validationErrors ?? ["Invalid profile data"]
                )
            }

            // Generate new ID if needed
            if profile.id.isEmpty {
                profile = IdiomarkProfile(
                    idiomark: profile.idiomark,
                    id: UUID().uuidString,
                    created: Date(),
                    updated: Date(),
                    metadata: profile.metadata,
                    personality: profile.personality,
                    personalityV2: profile.personalityV2,
                    signature: profile.signature
                )
            }

            // Save the imported profile
            return try await saveProfile(profile)
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .importFailed(error.localizedDescription)
            throw lastError!
        }
    }

    /**
     * Export a profile to JSON data
     * - Parameter id: Profile identifier to export
     * - Returns: JSON data representation of profile
     */
    public func exportProfile(id: String) async throws -> Data {
        isLoading = true
        defer { isLoading = false }

        do {
            let profile = try await loadProfile(id: id)

            let encoder = JSONEncoder()
            encoder.dateEncodingStrategy = .iso8601
            encoder.outputFormatting = [.prettyPrinted, .sortedKeys]

            return try encoder.encode(profile)
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .exportFailed(error.localizedDescription)
            throw lastError!
        }
    }

    // MARK: - Active Profile Management

    /**
     * Set the active profile
     * - Parameter id: Profile identifier to activate
     */
    public func setActiveProfile(id: String) throws {
        guard profiles.contains(where: { $0.id == id }) else {
            throw IdiomarkProfileError.profileNotFound(id)
        }

        activeProfileId = id
        UserDefaults.standard.set(id, forKey: "IdiomarkActiveProfileId")
    }

    /**
     * Get the currently active profile
     * - Returns: Active profile, or nil if none set
     */
    public func getActiveProfile() -> IdiomarkProfile? {
        guard let id = activeProfileId else { return nil }
        return profiles.first { $0.id == id }
    }

    /**
     * Clear the active profile
     */
    public func clearActiveProfile() {
        activeProfileId = nil
        UserDefaults.standard.removeObject(forKey: "IdiomarkActiveProfileId")
    }

    // MARK: - Cloud Sync

    /**
     * Sync all local profiles to cloud
     */
    public func syncToCloud() async throws {
        guard let cloudSync = cloudSync else {
            throw IdiomarkProfileError.syncNotAvailable
        }

        isLoading = true
        defer { isLoading = false }

        do {
            for profile in profiles {
                try await cloudSync.syncProfile(profile)
            }

            lastError = nil
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .syncFailed(error.localizedDescription)
            throw lastError!
        }
    }

    /**
     * Fetch profiles from cloud
     */
    public func fetchFromCloud() async throws -> [IdiomarkProfile] {
        guard let cloudSync = cloudSync else {
            throw IdiomarkProfileError.syncNotAvailable
        }

        isLoading = true
        defer { isLoading = false }

        do {
            let cloudProfiles = try await cloudSync.fetchProfiles()

            // Merge with local profiles
            for profile in cloudProfiles {
                if let index = profiles.firstIndex(where: { $0.id == profile.id }) {
                    // Update if cloud version is newer
                    if profile.updated > profiles[index].updated {
                        profiles[index] = profile
                        try await storage.saveProfile(profile)
                    }
                } else {
                    // Add new profile
                    profiles.append(profile)
                    try await storage.saveProfile(profile)
                }
            }

            lastError = nil
            return profiles
        } catch let error as IdiomarkProfileError {
            lastError = error
            throw error
        } catch {
            lastError = .syncFailed(error.localizedDescription)
            throw lastError!
        }
    }

    // MARK: - Search and Filter

    /**
     * Search profiles by name or entity
     * - Parameter query: Search query string
     * - Returns: Array of matching profiles
     */
    public func searchProfiles(query: String) -> [IdiomarkProfile] {
        let lowercasedQuery = query.lowercased()

        return profiles.filter { profile in
            (profile.entityName?.lowercased().contains(lowercasedQuery) ?? false) ||
            (profile.id.lowercased().contains(lowercasedQuery)) ||
            (profile.primaryTone?.lowercased().contains(lowercasedQuery) ?? false)
        }
    }

    /**
     * Filter profiles by entity type
     * - Parameter type: Entity type to filter by
     * - Returns: Array of matching profiles
     */
    public func filterProfiles(by type: EntityType) -> [IdiomarkProfile] {
        return profiles.filter { $0.entityType == type }
    }

    /**
     * Get profiles sorted by confidence
     * - Parameter ascending: Sort order (default: descending)
     * - Returns: Array of sorted profiles
     */
    public func sortByConfidence(ascending: Bool = false) -> [IdiomarkProfile] {
        return profiles.sorted {
            guard let confidence1 = $0.confidence,
                  let confidence2 = $1.confidence else {
                return false
            }
            return ascending ? confidence1 < confidence2 : confidence1 > confidence2
        }
    }
}

// MARK: - Profile Storage

/**
 * Local storage implementation for Idiomark profiles
 */
public actor IdiomarkProfileStorage {

    /// File manager for file operations
    private let fileManager: FileManager

    /// Storage directory URL
    private let storageDirectory: URL

    /// Default storage instance
    public static let `default` = IdiomarkProfileStorage()

    // MARK: - Initialization

    /**
     * Initialize storage with custom directory
     * - Parameter directory: Custom storage directory
     */
    public init(directory: URL? = nil) {
        self.fileManager = FileManager.default

        if let directory = directory {
            self.storageDirectory = directory
        } else {
            // Use default documents directory
            let documentsURL = fileManager.urls(
                for: .documentDirectory,
                in: .userDomainMask
            ).first!
            self.storageDirectory = documentsURL.appendingPathComponent("idiomark/profiles")
        }

        // Create directory if needed
        createDirectoryIfNeeded()
    }

    // MARK: - File Operations

    /**
     * Load all profiles from storage
     */
    public func loadAllProfiles() throws -> [IdiomarkProfile] {
        guard fileManager.fileExists(atPath: storageDirectory.path) else {
            return []
        }

        let files = try fileManager.contentsOfDirectory(
            at: storageDirectory,
            includingPropertiesForKeys: nil
        )

        var profiles: [IdiomarkProfile] = []

        for file in files where file.pathExtension == "json" {
            do {
                let profile = try loadProfileFromFile(file)
                profiles.append(profile)
            } catch {
                print("[IdiomarkStorage] Failed to load profile from \(file.lastPathComponent): \(error)")
            }
        }

        return profiles
    }

    /**
     * Load a specific profile by ID
     */
    public func loadProfile(id: String) throws -> IdiomarkProfile {
        let fileURL = storageDirectory.appendingPathComponent("\(id).json")

        guard fileManager.fileExists(atPath: fileURL.path) else {
            throw IdiomarkProfileError.profileNotFound(id)
        }

        return try loadProfileFromFile(fileURL)
    }

    /**
     * Save a profile to storage
     */
    public func saveProfile(_ profile: IdiomarkProfile) throws -> IdiomarkProfile {
        let fileURL = storageDirectory.appendingPathComponent("\(profile.id).json")

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]

        let data = try encoder.encode(profile)
        try data.write(to: fileURL, options: .atomic)

        return profile
    }

    /**
     * Delete a profile from storage
     */
    public func deleteProfile(id: String) throws {
        let fileURL = storageDirectory.appendingPathComponent("\(id).json")

        guard fileManager.fileExists(atPath: fileURL.path) else {
            throw IdiomarkProfileError.profileNotFound(id)
        }

        try fileManager.removeItem(at: fileURL)
    }

    /**
     * Check if a profile exists
     */
    public func profileExists(id: String) -> Bool {
        let fileURL = storageDirectory.appendingPathComponent("\(id).json")
        return fileManager.fileExists(atPath: fileURL.path)
    }

    // MARK: - Helper Methods

    private func loadProfileFromFile(_ url: URL) throws -> IdiomarkProfile {
        let data = try Data(contentsOf: url)

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601

        return try decoder.decode(IdiomarkProfile.self, from: data)
    }

    private func createDirectoryIfNeeded() {
        if !fileManager.fileExists(atPath: storageDirectory.path) {
            try? fileManager.createDirectory(
                at: storageDirectory,
                withIntermediateDirectories: true
            )
        }
    }
}

// MARK: - Profile Errors

/**
 * Profile manager errors
 */
public enum IdiomarkProfileError: Error, LocalizedError {

    case profileNotFound(String)
    case validationFailed([String])
    case loadFailed(String)
    case saveFailed(String)
    case deleteFailed(String)
    case importFailed(String)
    case exportFailed(String)
    case syncFailed(String)
    case syncNotAvailable
    case encryptionFailed(String)

    public var errorDescription: String? {
        switch self {
        case .profileNotFound(let id):
            return "Profile not found: \(id)"
        case .validationFailed(let errors):
            return "Validation failed: \(errors.joined(separator: ", "))"
        case .loadFailed(let message):
            return "Failed to load profile: \(message)"
        case .saveFailed(let message):
            return "Failed to save profile: \(message)"
        case .deleteFailed(let message):
            return "Failed to delete profile: \(message)"
        case .importFailed(let message):
            return "Failed to import profile: \(message)"
        case .exportFailed(let message):
            return "Failed to export profile: \(message)"
        case .syncFailed(let message):
            return "Sync failed: \(message)"
        case .syncNotAvailable:
            return "Cloud sync is not available"
        case .encryptionFailed(let message):
            return "Encryption failed: \(message)"
        }
    }
}
