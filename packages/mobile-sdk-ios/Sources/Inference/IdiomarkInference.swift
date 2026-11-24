/**
 * Idiomark Inference Client for iOS
 *
 * HTTP client for interacting with @idiomark/inference API
 * Generates personality responses using active Idiomark file
 */

import Foundation

// ============================================================================
// Inference Client Configuration
// ============================================================================

/**
 * Inference client configuration
 */
struct InferenceClientConfig {
    var baseURL: String
    var apiKey: String?
    var timeout: TimeInterval
    var enableCache: Bool

    init(
        baseURL: String,
        apiKey: String? = nil,
        timeout: TimeInterval = 60,
        enableCache: Bool = true
    ) {
        self.baseURL = baseURL
        self.apiKey = apiKey
        self.timeout = timeout
        self.enableCache = enableCache
    }
}

// ============================================================================
// Main Inference Client
// ============================================================================

/**
 * Main inference client class
 */
class IdiomarkInference {
    /**
     * Configuration
     */
    private var config: InferenceClientConfig

    /**
     * URL session
     */
    private var session: URLSession

    /**
     * Active personality for responses
     */
    private(set) var activePersonality: Personality?

    /**
     * Response cache
     */
    private var responseCache: NSCache<NSString, NSString>

    // MARK: - Initialization

    /**
     * Initialize inference client
     */
    init(config: IdiomarkConfig) {
        self.config = InferenceClientConfig(
            baseURL: config.baseURL,
            apiKey: config.apiKey,
            timeout: config.timeout,
            enableCache: true
        )

        let configuration = URLSessionConfiguration.default
        configuration.timeoutIntervalForRequest = self.config.timeout
        self.session = URLSession(configuration: configuration)

        // Initialize response cache
        self.responseCache = NSCache<NSString, NSString>()
        self.responseCache.totalCostLimit = 1024 * 1024 // 1MB
    }

    // MARK: - Personality Management

    /**
     * Set active personality
     */
    func setPersonality(_ personality: Personality) {
        self.activePersonality = personality
    }

    /**
     * Clear active personality
     */
    func clearPersonality() {
        self.activePersonality = nil
    }

    // MARK: - Inference Methods

    /**
     * Generate response with personality
     */
    func respond(
        message: String,
        personalityId: String
    ) async throws -> String {
        print("[IdiomarkInference] Generating response with personality: \(personalityId)")

        guard let personality = activePersonality else {
            throw IdiomarkInferenceError.noActivePersonality
        }

        guard let url = URL(string: config.baseURL + "/inference/respond") else {
            throw IdiomarkInferenceError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        configureHeaders(&request)

        let requestBody = InferenceRequest(
            message: message,
            personalityId: personalityId,
            personality: personality
        )

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        request.httpBody = try encoder.encode(requestBody)

        let (data, response) = try await session.data(for: request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkInferenceError.invalidResponse
        }

        guard httpResponse.statusCode == 200 else {
            throw IdiomarkInferenceError.httpError(statusCode: httpResponse.statusCode)
        }

        let decoded = try JSONDecoder().decode(InferenceResponse.self, from: data)
        return decoded.response
    }

    /**
     * Generate response with personality
     */
    func generate(
        message: String,
        personality: Personality?
    ) async throws -> String {
        print("[IdiomarkInference] Generating response")

        guard let url = URL(string: config.baseURL + "/inference/generate") else {
            throw IdiomarkInferenceError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        configureHeaders(&request)

        let requestBody = GenerateRequest(
            message: message,
            personality: personality ?? activePersonality
        )

        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        request.httpBody = try encoder.encode(requestBody)

        let (data, response) = try await session.data(for: request)

        guard let httpResponse = response as? HTTPURLResponse else {
            throw IdiomarkInferenceError.invalidResponse
        }

        guard httpResponse.statusCode == 200 else {
            throw IdiomarkInferenceError.httpError(statusCode: httpResponse.statusCode)
        }

        let decoded = try JSONDecoder().decode(InferenceResponse.self, from: data)
        return decoded.response
    }

    /**
     * Stream response generation
     */
    func streamResponse(
        message: String,
        personalityId: String
    ) -> AsyncThrowingStream<String> {
        return AsyncThrowingStream<String> { continuation in
            Task {
                do {
                    guard let personality = activePersonality else {
                        continuation.finish(throwing: IdiomarkInferenceError.noActivePersonality)
                        return
                    }

                    print("[IdiomarkInference] Starting response stream for personality: \(personalityId)")

                    // For now, return the standard response
                    // In a full implementation, this would use Server-Sent Events
                    let response = try await generate(
                        message: message,
                        personality: personality
                    )

                    continuation.yield(response)
                    continuation.finish()

                } catch {
                    continuation.finish(throwing: error)
                }
            }
        }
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
}

// ============================================================================
// Request/Response Models
// ============================================================================

/**
 * Inference request
 */
private struct InferenceRequest: Codable {
    var message: String
    var personalityId: String
    var personality: Personality?

    enum CodingKeys: String, CodingKey {
        case message
        case personalityId = "personality_id"
        case personality
    }
}

/**
 * Generate request
 */
private struct GenerateRequest: Codable {
    var message: String
    var personality: Personality?
}

/**
 * Inference response
 */
private struct InferenceResponse: Codable {
    var response: String
    var model: String?
    var tokensUsed: Int?

    enum CodingKeys: String, CodingKey {
        case response, model
        case tokensUsed = "tokens_used"
    }
}

// ============================================================================
// Errors
// ============================================================================

/**
 * Inference client errors
 */
enum IdiomarkInferenceError: Error, LocalizedError {
    case noActivePersonality
    case invalidURL
    case invalidResponse
    case httpError(statusCode: Int)

    var errorDescription: String? {
        switch self {
        case .noActivePersonality:
            return "No active personality. Call setPersonality() first."
        case .invalidURL:
            return "Invalid inference URL"
        case .invalidResponse:
            return "Invalid response from server"
        case .httpError(let code):
            return "HTTP error: \(code)"
        }
    }
}
