/**
 * Idiomark Storage Client for iOS
 *
 * HTTP client for interacting with @idiomark/storage API
 * Provides file CRUD operations with caching and retry
 */

import Foundation

// ============================================================================
// HTTP Method Enum
// ============================================================================

/**
 * HTTP methods supported by the storage client
 */
enum HTTPMethod: String {
    case get = "GET"
    case post = "POST"
    case put = "PUT"
    case delete = "DELETE"
}

// ============================================================================
// Storage Client Configuration
// ============================================================================

/**
 * Storage client configuration
 */
struct StorageClientConfig {
    var baseURL: String
    var apiKey: String?
    var enableCache: Bool
    var timeout: TimeInterval
    var maxRetries: Int

    init(
        baseURL: String,
        apiKey: String? = nil,
        enableCache: Bool = true,
        timeout: TimeInterval = 30,
        maxRetries: Int = 3
    ) {
        self.baseURL = baseURL
        self.apiKey = apiKey
        self.enableCache = enableCache
        self.timeout = timeout
        self.maxRetries = maxRetries
    }
}

// ============================================================================
// Main Storage Client
// ============================================================================

/**
 * Main storage client class
 */
class IdiomarkStorage {
    /**
     * Configuration
     */
    private var config: StorageClientConfig

    /**
     * URL session
     */
    private var session: URLSession

    /**
     * In-memory cache for ETags
     */
    private var etagCache: NSCache<NSString, NSString>

    // MARK: - Initialization

    /**
     * Initialize storage client
     */
    init(config: IdiomarkConfig) {
        self.config = StorageClientConfig(
            baseURL: config.baseURL,
            apiKey: config.apiKey,
            enableCache: true,
            timeout: config.timeout,
            maxRetries: config.maxRetries
        )

        let configuration = URLSessionConfiguration.default
        configuration.timeoutIntervalForRequest = self.config.timeout
        self.session = URLSession(configuration: configuration)

        // Initialize ETag cache
        self.etagCache = NSCache<NSString, NSString>()
        self.etagCache.totalCostLimit = 1024 * 1024 // 1MB
    }

    // MARK: - File Operations

    /**
     * List all Idiomark files
     */
    func list(limit: Int = 100, offset: Int = 0) async throws -> [IdiomarkFileListItem] {
        var components = URLComponents(string: config.baseURL + "/files")
        components?.queryItems = [
            URLQueryItem(name: "limit", value: String(limit)),
            URLQueryItem(name: "offset", value: String(offset))
        ]

        guard let url = components?.url else {
            throw IdiomarkStorageError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = HTTPMethod.get.rawValue
        configureHeaders(&request)

        let listResponse = try await fetchWithRetry(request, responseType: ListResponse.self)
        return listResponse.files
    }

    /**
     * Get a specific Idiomark file by ID
     */
    func get(id: String) async throws -> IdiomarkFile {
        guard let url = URL(string: config.baseURL + "/files/\(id)") else {
            throw IdiomarkStorageError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = HTTPMethod.get.rawValue
        configureHeaders(&request)

        let fileResponse = try await fetchWithRetry(request, responseType: FileResponse.self)
        return fileResponse.file
    }

    /**
     * Create a new Idiomark file
     */
    func create(file: IdiomarkFile) async throws -> IdiomarkFile {
        guard let url = URL(string: config.baseURL + "/files") else {
            throw IdiomarkStorageError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = HTTPMethod.post.rawValue
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        configureHeaders(&request)

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        request.httpBody = try encoder.encode(CreateFileRequest(file: file))

        let fileResponse = try await fetchWithRetry(request, responseType: FileResponse.self)
        return fileResponse.file
    }

    /**
     * Update an existing Idiomark file
     */
    func update(id: String, file: IdiomarkFile) async throws -> IdiomarkFile {
        guard let url = URL(string: config.baseURL + "/files/\(id)") else {
            throw IdiomarkStorageError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = HTTPMethod.put.rawValue
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        configureHeaders(&request)

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        request.httpBody = try encoder.encode(CreateFileRequest(file: file))

        let fileResponse = try await fetchWithRetry(request, responseType: FileResponse.self)
        return fileResponse.file
    }

    /**
     * Delete a Idiomark file by ID
     */
    func delete(id: String) async throws -> Bool {
        guard let url = URL(string: config.baseURL + "/files/\(id)") else {
            throw IdiomarkStorageError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = HTTPMethod.delete.rawValue
        configureHeaders(&request)

        _ = try await fetchWithRetry(request, expectedStatusCode: 204)
        return true
    }

    /**
     * Check if a file exists
     */
    func exists(id: String) async throws -> Bool {
        guard let url = URL(string: config.baseURL + "/files/\(id)") else {
            throw IdiomarkStorageError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = HTTPMethod.get.rawValue
        request.setValue("HEAD", forHTTPHeaderField: "X-HTTP-Method-Override")
        configureHeaders(&request)

        let (_, response) = try await fetchWithRetry(request, expectedStatusCode: 200)
        return response.statusCode == 200
    }

    // MARK: - Local Storage Operations

    /**
     * Read a Idiomark file from local storage
     */
    func read(id: String) async throws -> IdiomarkFile {
        guard let storagePath = getStoragePath() else {
            throw IdiomarkStorageError.storagePathNotAvailable
        }

        let fileURL = storagePath.appendingPathComponent("\(id).json")

        guard FileManager.default.fileExists(atPath: fileURL.path) else {
            throw IdiomarkError.fileNotFound(id)
        }

        let data = try Data(contentsOf: fileURL)
        return try JSONDecoder().decode(IdiomarkFile.self, from: data)
    }

    /**
     * Write a Idiomark file to local storage
     */
    func write(file: IdiomarkFile) async throws -> SaveResult {
        guard let storagePath = getStoragePath() else {
            throw IdiomarkStorageError.storagePathNotAvailable
        }

        // Create directory if it doesn't exist
        try FileManager.default.createDirectory(
            at: storagePath,
            withIntermediateDirectories: true
        )

        let fileURL = storagePath.appendingPathComponent("\(file.id).json")

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        let data = try encoder.encode(file)
        try data.write(to: fileURL)

        return SaveResult(
            id: file.id,
            version: file.idiomark,
            etag: UUID().uuidString,
            createdAt: file.created,
            updatedAt: file.updated
        )
    }

    // MARK: - Helper Methods

    /**
     * Configure request headers
     */
    private func configureHeaders(_ request: inout URLRequest) {
        if let apiKey = config.apiKey {
            request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        }
        request.setValue("application/json", forHTTPHeaderField: "Accept")
    }

    /**
     * Fetch with retry logic and exponential backoff
     * - Retries on server errors (5xx)
     * - Does not retry client errors (4xx)
     * - Uses exponential backoff between retries
     */
    private func fetchWithRetry<T: Decodable>(
        _ request: URLRequest,
        responseType: T.Type,
        validateSuccessStatus: Bool = true
    ) async throws -> T {
        var lastError: Error?

        for attempt in 0..<config.maxRetries {
            do {
                let (data, response) = try await session.data(for: request)

                guard let httpResponse = response as? HTTPURLResponse else {
                    throw IdiomarkStorageError.invalidResponse
                }

                // Check status code
                if validateSuccessStatus {
                    // Don't retry client errors (4xx)
                    if (400...499).contains(httpResponse.statusCode) {
                        throw IdiomarkStorageError.httpError(statusCode: httpResponse.statusCode)
                    }

                    // Throw error for server errors (5xx) to trigger retry
                    if !(200...299).contains(httpResponse.statusCode) {
                        throw IdiomarkStorageError.httpError(statusCode: httpResponse.statusCode)
                    }
                }

                // Success - decode and return
                return try JSONDecoder().decode(responseType, from: data)

            } catch {
                lastError = error

                // Don't retry if it's a client error
                if case .httpError(let code) = error as? IdiomarkStorageError,
                   (400...499).contains(code) {
                    throw error
                }

                // Don't retry on the last attempt
                if attempt < config.maxRetries - 1 {
                    // Exponential backoff: 2^attempt seconds (capped at 30s)
                    let delay = min(pow(2.0, Double(attempt)), 30.0)
                    print("[IdiomarkStorage] Retry \(attempt + 1)/\(config.maxRetries) after \(delay)s delay")
                    try await Task.sleep(nanoseconds: UInt64(delay * 1_000_000_000))
                }
            }
        }

        throw lastError ?? IdiomarkStorageError.invalidResponse
    }

    /**
     * Fetch with retry (no decoding)
     */
    private func fetchWithRetry(
        _ request: URLRequest,
        expectedStatusCode: Int
    ) async throws -> (data: Data, response: HTTPURLResponse) {
        var lastError: Error?

        for attempt in 0..<config.maxRetries {
            do {
                let (data, response) = try await session.data(for: request)

                guard let httpResponse = response as? HTTPURLResponse else {
                    throw IdiomarkStorageError.invalidResponse
                }

                // Check if status code matches
                if httpResponse.statusCode == expectedStatusCode {
                    return (data, httpResponse)
                }

                // Don't retry client errors (4xx)
                if (400...499).contains(httpResponse.statusCode) {
                    throw IdiomarkStorageError.httpError(statusCode: httpResponse.statusCode)
                }

                // Server error - will retry
                throw IdiomarkStorageError.httpError(statusCode: httpResponse.statusCode)

            } catch {
                lastError = error

                // Don't retry if it's a client error
                if case .httpError(let code) = error as? IdiomarkStorageError,
                   (400...499).contains(code) {
                    throw error
                }

                // Don't retry on the last attempt
                if attempt < config.maxRetries - 1 {
                    let delay = min(pow(2.0, Double(attempt)), 30.0)
                    print("[IdiomarkStorage] Retry \(attempt + 1)/\(config.maxRetries) after \(delay)s delay")
                    try await Task.sleep(nanoseconds: UInt64(delay * 1_000_000_000))
                }
            }
        }

        throw lastError ?? IdiomarkStorageError.invalidResponse
    }

    /**
     * Get the storage path for local files
     */
    private func getStoragePath() -> URL? {
        let paths = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)
        return paths.first?.appendingPathComponent("idiomark")
    }
}

// ============================================================================
// Request/Response Models
// ============================================================================

/**
 * List files response
 */
private struct ListResponse: Codable {
    var files: [IdiomarkFileListItem]
    var total: Int
}

/**
 * File response wrapper
 */
private struct FileResponse: Codable {
    var file: IdiomarkFile
}

/**
 * Create file request wrapper
 */
private struct CreateFileRequest: Codable {
    var file: IdiomarkFile
}

/**
 * Idiomark file list item
 */
public struct IdiomarkFileListItem: Codable {
    public var id: String
    public var idiomark: String
    public var created: Date
    public var updated: Date
    public var entity: IdiomarkEntity?
}

// ============================================================================
// Errors
// ============================================================================

/**
 * Storage client errors
 */
enum IdiomarkStorageError: Error, LocalizedError {
    case invalidURL
    case invalidResponse
    case httpError(statusCode: Int)
    case storagePathNotAvailable

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid storage URL"
        case .invalidResponse:
            return "Invalid response from server"
        case .httpError(let code):
            return "HTTP error: \(code)"
        case .storagePathNotAvailable:
            return "Storage path not available"
        }
    }
}
