/**
 * Idiomark SDK for iOS
 *
 * Main SDK interface for personality storage, sync, and inference
 * Thread-safe, actor-based for async operations
 */

import Foundation
import Combine

// ============================================================================
// Main SDK Actor
// ============================================================================

/**
 * Main actor providing singleton access to Idiomark functionality
 *
 * Uses an internal actor for I/O operations to avoid blocking the main thread.
 * UI state remains on @MainActor for SwiftUI integration.
 */
@MainActor
public class IdiomarkSDK: ObservableObject {
    /**
     * Shared SDK instance
     */
    public static let shared = IdiomarkSDK()

    /**
     * SDK configuration
     */
    public private(set) var config: IdiomarkConfig = .default

    /**
     * Internal actor for all I/O operations (runs off main thread)
     */
    private let actor: IdiomarkActor

    /**
     * Sync manager instance (kept on MainActor for state publishing)
     */
    private var sync: IdiomarkSync?

    /**
     * Connected state
     */
    @Published public private(set) var isConnected: Bool = false

    // MARK: - Initialization

    /// Initialize the SDK (private for singleton)
    private init() {
        self.actor = IdiomarkActor()
    }

    /// Cleanup when SDK is deallocated
    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    /**
     * Initialize the SDK with configuration
     * - Sets up all service managers
     * - Registers for state changes
     */
    public func initialize(config: IdiomarkConfig = .default) async {
        self.config = config

        // Initialize internal actor with storage and inference
        await actor.initialize(config: config)

        // Initialize sync (kept on MainActor for state publishing)
        sync = IdiomarkSync(config: config)

        // Register for background sync notifications
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleSyncComplete),
            name: NSNotification.Name("IdiomarkSyncCompleted"),
            object: nil
        )

        print("[Idiomark] SDK initialized")
    }

    /**
     * Handle sync complete notification
     */
    @objc private func handleSyncComplete(_ notification: Notification) {
        if let result = notification.userInfo?["result"] as? SyncResult {
            onSyncComplete?(result)
        }
    }

    // MARK: - Personality Loading

    /**
     * Load a Idiomark file by ID
     * - Returns cached or fetched file
     * - Thread-safe async operation (runs off main thread via internal actor)
     */
    public func load(id: String) async throws -> IdiomarkFile {
        print("[Idiomark] Loading file: \(id)")
        return try await actor.read(id: id)
    }

    /**
     * Save a Idiomark file
     * - Writes to storage and triggers sync
     * - Thread-safe operation (runs off main thread via internal actor)
     */
    public func save(file: IdiomarkFile) async throws -> SaveResult {
        print("[Idiomark] Saving file: \(file.id)")

        let result = try await actor.write(file: file)

        // Trigger background sync
        sync?.sync(file: result)

        return result
    }

    // MARK: - Inference

    /**
     * Generate a response with personality
     * - Takes a message and uses active personality for inference
     * - Returns generated response string
     * - Runs off main thread via internal actor
     */
    public func respond(
        message: String,
        personalityId: String
    ) async throws -> String {
        print("[Idiomark] Generating response with personality: \(personalityId)")

        // Load personality file via internal actor
        let file = try await actor.read(id: personalityId)

        // Generate response using inference via internal actor
        return try await actor.generate(
            message: message,
            personality: file.personality
        )
    }

    // MARK: - Sync Control

    /**
     * Start automatic synchronization
     * - Begins background sync process
     */
    public func startSync() async throws {
        print("[Idiomark] Starting sync")

        guard let sync = sync else {
            throw IdiomarkError.syncNotAvailable
        }

        try await sync.connect()
        isConnected = true
    }

    /**
     * Stop automatic synchronization
     * - Ends background sync process
     */
    public func stopSync() async {
        print("[Idiomark] Stopping sync")

        guard let sync = sync else {
            return
        }

        await sync.disconnect()
        isConnected = false
    }

    // MARK: - Connection State

    /**
     * Check if connected to sync service
     */
    public var isSyncing: Bool {
        return sync?.isConnected ?? false
    }

    // MARK: - Callbacks

    /**
     * File change callback
     * - Called when a Idiomark file changes
     */
    public var onFileChanged: ((IdiomarkFile) -> Void)?

    /**
     * Sync complete callback
     * - Called when sync completes
     */
    public var onSyncComplete: ((SyncResult) -> Void)?

    /**
     * Error callback
     * - Called on any SDK error
     */
    public var onError: ((Error) -> Void)?
}

// ============================================================================
// Internal Actor (for non-blocking I/O)
// ============================================================================

/**
 * Internal actor for all I/O operations.
 *
 * Actor isolation ensures thread-safe access to shared mutable state
 * without blocking the main thread. All heavy I/O runs here.
 */
actor IdiomarkActor {
    /**
     * Storage manager instance
     */
    private var storage: IdiomarkStorage?

    /**
     * Inference manager instance
     */
    private var inference: IdiomarkInference?

    // MARK: - Initialization

    /**
     * Initialize the actor with configuration
     */
    func initialize(config: IdiomarkConfig) {
        self.storage = IdiomarkStorage(config: config)
        self.inference = IdiomarkInference(config: config)
    }

    // MARK: - File Operations

    /**
     * Read a Idiomark file by ID
     */
    func read(id: String) async throws -> IdiomarkFile {
        guard let storage = storage else {
            throw IdiomarkError.storageNotAvailable
        }
        return try await storage.read(id: id)
    }

    /**
     * Write a Idiomark file to storage
     */
    func write(file: IdiomarkFile) async throws -> SaveResult {
        guard let storage = storage else {
            throw IdiomarkError.storageNotAvailable
        }
        return try await storage.write(file: file)
    }

    // MARK: - Inference

    /**
     * Generate a response with personality
     */
    func generate(message: String, personality: Personality?) async throws -> String {
        guard let inference = inference else {
            throw IdiomarkError.inferenceNotAvailable
        }
        return try await inference.generate(message: message, personality: personality)
    }
}

// ============================================================================
// Configuration
// ============================================================================

/**
 * SDK configuration options
 */
public struct IdiomarkConfig {
    /**
     * Storage API base URL
     * Default: https://api.idiomark.protocol
     */
    public var baseURL: String

    /**
     * API key for authentication
     * Can be loaded from Keychain in production
     */
    public var apiKey: String?

    /**
     * Path to store Idiomark files locally
     * Default: Documents/idiomark
     */
    public var storagePath: URL?

    /**
     * Enable automatic sync
     * Default: true
     */
    public var enableSync: Bool

    /**
     * Enable client-side encryption
     * Default: true
     */
    public var enableEncryption: Bool

    /**
     * Sync interval in seconds
     * Default: 300 (5 minutes)
     */
    public var syncInterval: TimeInterval

    /**
     * Heartbeat interval in seconds
     * Default: 60
     */
    public var heartbeatInterval: TimeInterval

    /**
     * Maximum number of retries for network operations
     * Default: 3
     */
    public var maxRetries: Int

    /**
     * Connection timeout in seconds
     * Default: 30
     */
    public var timeout: TimeInterval

    /**
     * Enable debug logging
     * Default: false
     */
    public var debug: Bool

    /**
     * Default configuration
     */
    public static let `default` = IdiomarkConfig(
        baseURL: "https://api.idiomark.protocol",
        storagePath: FileManager.default.urls(
            for: .documentDirectory,
            in: .userDomainMask
        ).first?.appendingPathComponent("idiomark"),
        enableSync: true,
        enableEncryption: true,
        syncInterval: 300,
        heartbeatInterval: 60,
        maxRetries: 3,
        timeout: 30,
        debug: false
    )

    /**
     * Validate configuration
     */
    public var isValid: Bool {
        return !baseURL.isEmpty
    }
}

// ============================================================================
// Models
// ============================================================================

import SwiftUI

/**
 * Idiomark file model matching protocol specification
 * Conforms to Identifiable for SwiftUI List/ForEach support
 */
public struct IdiomarkFile: Codable, Identifiable {
    /**
     * Idiomark protocol version
     */
    public let idiomark: String

    /**
     * Unique file identifier
     */
    public let id: String

    /**
     * Creation timestamp
     */
    public let created: Date

    /**
     * Last update timestamp
     */
    public let updated: Date

    /**
     * File metadata
     */
    public var metadata: IdiomarkMetadata?

    /**
     * Personality analysis
     */
    public var personality: Personality?

    /**
     * Optional digital signature
     */
    public var signature: String?

    /**
     * Validate all confidence scores in the file
     * - Returns true if all confidence values are between 0 and 1
     * - Returns true if personality is nil (no validation needed)
     */
    public var isValid: Bool {
        guard let personality = personality else {
            return true
        }

        // Validate voice confidence
        guard personality.voice.isValid else { return false }
        guard personality.voice.tone.isValid else { return false }

        // Validate all domain confidences
        guard personality.domains.allSatisfy({ $0.isValid }) else { return false }

        // Validate all value confidences
        guard personality.values.allSatisfy({ $0.isValid }) else { return false }

        return true
    }

    /**
     * Validation errors (if any)
     * - Returns nil if file is valid
     * - Returns array of error descriptions if invalid
     */
    public var validationErrors: [String]? {
        guard let personality = personality else {
            return nil
        }

        var errors: [String] = []

        if !personality.voice.isValid {
            errors.append("Voice confidence out of range: \(personality.voice.confidence)")
        }
        if !personality.voice.tone.isValid {
            errors.append("Tone confidence out of range: \(personality.voice.tone.confidence)")
        }

        for (index, domain) in personality.domains.enumerated() {
            if !domain.isValid {
                errors.append("Domain[\(index)] confidence out of range: \(domain.confidence)")
            }
        }

        for (index, value) in personality.values.enumerated() {
            if !value.isValid {
                errors.append("Value[\(index)] confidence out of range: \(value.confidence)")
            }
        }

        return errors.isEmpty ? nil : errors
    }
}

/**
 * File metadata
 */
public struct IdiomarkMetadata: Codable {
    /**
     * Entity the file represents
     */
    public var entity: IdiomarkEntity?

    /**
     * Sources used for extraction
     */
    public var sources: [String]?

    /**
     * Extraction timestamp
     */
    public var extractedAt: Date?

    /**
     * Sample size used for extraction
     */
    public var sampleSize: Int?

    /**
     * Extractor that created this file
     */
    public var extractor: String?

    private enum CodingKeys: String, CodingKey {
        case entity, sources, sampleSize, extractor
        case extractedAt = "extracted_at"
    }
}

/**
 * Entity information
 */
public struct IdiomarkEntity: Codable {
    /**
     * Entity type
     */
    public var type: EntityType

    /**
     * Entity name/identifier
     */
    public var name: String
}

/**
 * Entity types
 */
public enum EntityType: String, Codable {
    case human
    case brand
    case bot
    case fictional
}

/**
 * Personality model
 */
public struct Personality: Codable {
    /**
     * Voice characteristics
     */
    public var voice: Voice

    /**
     * Communication patterns
     */
    public var patterns: Patterns

    /**
     * Domain expertise
     */
    public var domains: [Domain]

    /**
     * Values and beliefs
     */
    public var values: [Value]

    /**
     * Knowledge base
     */
    public var knowledge: Knowledge
}

/**
 * Voice characteristics
 */
public struct Voice: Codable {
    /**
     * Primary tone
     */
    public var tone: Tone

    /**
     * Secondary tone (optional)
     */
    public var secondary: String?

    /**
     * Confidence score (0.0 - 1.0)
     */
    public var confidence: Double

    /**
     * Validate confidence score is within valid range
     */
    public var isValid: Bool {
        return confidence >= 0 && confidence <= 1
    }
}

/**
 * Tone classification
 */
public struct Tone: Codable {
    /**
     * Tone name
     */
    public var primary: String

    /**
     * Confidence in tone classification
     */
    public var confidence: Double

    /**
     * Validate confidence score is within valid range
     */
    public var isValid: Bool {
        return confidence >= 0 && confidence <= 1
    }
}

/**
 * Communication patterns
 */
public struct Patterns: Codable {
    /**
     * Sentence length statistics
     */
    public var sentenceLength: SentenceLength

    /**
     * Emoji usage
     */
    public var emojiUsage: EmojiUsage

    /**
     * Punctuation frequency
     */
    public var punctuation: Punctuation

    /**
     * Capitalization patterns
     */
    public var capitalization: Capitalization?

    private enum CodingKeys: String, CodingKey {
        case sentenceLength = "sentence_length"
        case emojiUsage = "emoji_usage"
        case punctuation, capitalization
    }
}

/**
 * Sentence length statistics
 */
public struct SentenceLength: Codable {
    /**
     * Mean sentence length
     */
    public var mean: Double

    /**
     * Standard deviation
     */
    public var stddev: Double
}

/**
 * Emoji usage patterns
 */
public struct EmojiUsage: Codable {
    /**
     * Usage frequency
     */
    public var frequency: Frequency

    /**
     * Top emojis used
     */
    public var topEmojis: [String]

    private enum CodingKeys: String, CodingKey {
        case frequency, topEmojis = "top_emojis"
    }
}

/**
 * Usage frequency levels
 */
public enum Frequency: String, Codable {
    case none
    case low
    case medium
    case high
}

/**
 * Punctuation frequency
 */
public struct Punctuation: Codable {
    /**
     * Exclamation mark frequency (0-1)
     */
    public var exclamationFrequency: Double

    /**
     * Question mark frequency (0-1)
     */
    public var questionFrequency: Double

    /**
     * Ellipsis usage
     */
    public var ellipsisUsage: EllipsisUsage

    private enum CodingKeys: String, CodingKey {
        case exclamationFrequency = "exclamation_frequency"
        case questionFrequency = "question_frequency"
        case ellipsisUsage = "ellipsis_usage"
    }
}

/**
 * Ellipsis usage levels
 */
public enum EllipsisUsage: String, Codable {
    case none
    case low
    case medium
    case high
}

/**
 * Capitalization patterns
 */
public struct Capitalization: Codable {
    /**
     * All caps frequency
     */
    public var allCapsFrequency: Double

    /**
     * Random caps usage
     */
    public var randomCaps: Bool

    private enum CodingKeys: String, CodingKey {
        case allCapsFrequency = "all_caps_frequency"
        case randomCaps = "random_caps"
    }
}

/**
 * Domain expertise
 */
public struct Domain: Codable {
    /**
     * Domain name
     */
    public var name: String

    /**
     * Confidence score (0.0 - 1.0)
     */
    public var confidence: Double

    /**
     * Validate confidence score is within valid range
     */
    public var isValid: Bool {
        return confidence >= 0 && confidence <= 1
    }
}

/**
 * Value or belief
 */
public struct Value: Codable {
    /**
     * Value name
     */
    public var name: String

    /**
     * Sentiment (positive, negative, neutral)
     */
    public var sentiment: ValueSentiment

    /**
     * Confidence score (0.0 - 1.0)
     */
    public var confidence: Double

    /**
     * Validate confidence score is within valid range
     */
    public var isValid: Bool {
        return confidence >= 0 && confidence <= 1
    }
}

/**
 * Value sentiment
 */
public enum ValueSentiment: String, Codable {
    case positive
    case negative
    case neutral
}

/**
 * Knowledge base
 */
public struct Knowledge: Codable {
    /**
     * Frequent terms
     */
    public var frequentTerms: [String]

    /**
     * Mentions of people
     */
    public var mentions: MentionCollection?

    /**
     * Primary topics
     */
    public var topics: TopicCollection

    private enum CodingKeys: String, CodingKey {
        case frequentTerms = "frequent_terms"
        case mentions, topics
    }
}

/**
 * Mention collection
 */
public struct MentionCollection: Codable {
    /**
     * People mentioned
     */
    public var people: [String]

    /**
     * Projects mentioned
     */
    public var projects: [String]?

    /**
     * Organizations mentioned
     */
    public var organizations: [String]?
}

/**
 * Topic collection
 */
public struct TopicCollection: Codable {
    /**
     * Primary topics
     */
    public var primary: [String]

    /**
     * Secondary topics
     */
    public var secondary: [String]?
}

/**
 * Save result from storage operation
 */
public struct SaveResult {
    /**
     * File ID
     */
    public let id: String

    /**
     * Storage version
     */
    public let version: String

    /**
     * ETag for cache validation
     */
    public let etag: String

    /**
     * Timestamp of operation
     */
    public let createdAt: Date

    /**
     * Timestamp of operation
     */
    public let updatedAt: Date
}

/**
 * Sync result from background operation
 */
public struct SyncResult {
    /**
     * Success status
     */
    public let success: Bool

    /**
     * Error message if failed
     */
    public let error: String?

    /**
     * Number of files synced
     */
    public let fileCount: Int
}

// ============================================================================
// Errors
// ============================================================================

/**
 * Idiomark SDK errors
 */
public enum IdiomarkError: Error, LocalizedError {
    /**
     * File not found
     */
    case fileNotFound(String)

    /**
     * Sync not available
     */
    case syncNotAvailable

    /**
     * Storage not available
     */
    case storageNotAvailable

    /**
     * Inference not available
     */
    case inferenceNotAvailable

    /**
     * Invalid configuration
     */
    case invalidConfig

    /**
     * Network error
     */
    case network(Error)

    /**
     * Authentication failed
     */
    case authenticationFailed(String)

    public var errorDescription: String? {
        switch self {
        case .fileNotFound(let id):
            return "File not found: \(id)"
        case .syncNotAvailable:
            return "Sync service not available"
        case .storageNotAvailable:
            return "Storage service not available"
        case .inferenceNotAvailable:
            return "Inference service not available"
        case .invalidConfig:
            return "Invalid configuration"
        case .network(let error):
            return "Network error: \(error.localizedDescription)"
        case .authenticationFailed(let message):
            return "Authentication failed: \(message)"
        }
    }
}
