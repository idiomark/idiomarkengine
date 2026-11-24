/**
 * Idiomark Inference Client
 *
 * HTTP client for @idiomark/inference API
 * Thread-safe with coroutines and response caching
 */

package xyz.idiomark.sdk.inference

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.sse.EventSource
import okhttp3.sse.EventSourceListener
import okhttp3.sse.EventSources
import com.google.gson.Gson
import com.google.gson.JsonSyntaxException
import xyz.idiomark.sdk.models.Personality
import java.io.IOException
import java.util.concurrent.TimeUnit

// ============================================================================
// Configuration
// ============================================================================

/**
 * Inference client configuration
 */
data class InferenceConfig(
    /** Base URL for inference API */
    val baseURL: String = "https://api.idiomark.protocol/inference",

    /** API key for authentication */
    val apiKey: String? = null,

    /** Enable response caching */
    val enableCache: Boolean = true,

    /** Request timeout in milliseconds */
    val timeout: Long = 60000L,

    /** Maximum retry attempts */
    val maxRetries: Int = 3,

    /** Enable debug logging */
    val debug: Boolean = false
)

// ============================================================================
// Request/Response Models
// ============================================================================

/**
 * Inference request
 */
data class InferenceRequest(
    val message: String,
    val personality: Personality,
    val context: List<ContextMessage>? = null,
    val stream: Boolean = false,
    val options: InferenceOptions? = null
)

/**
 * Context message for conversation history
 */
data class ContextMessage(
    val role: String, // "user" or "assistant"
    val content: String,
    val timestamp: Long = System.currentTimeMillis()
)

/**
 * Inference options
 */
data class InferenceOptions(
    val temperature: Double? = null,
    val maxTokens: Int? = null,
    val topP: Double? = null,
    val frequencyPenalty: Double? = null,
    val presencePenalty: Double? = null
)

/**
 * Inference response
 */
data class InferenceResponse(
    val response: String,
    val personalityId: String,
    val model: String,
    val tokensUsed: Int?,
    val timestamp: Long = System.currentTimeMillis()
)

/**
 * Streaming response chunk
 */
data class StreamChunk(
    val delta: String,
    val done: Boolean,
    val personalityId: String
)

// ============================================================================
// Client State
// ============================================================================

/**
 * Inference client state
 */
data class InferenceState(
    val activePersonalityId: String? = null,
    val isGenerating: Boolean = false,
    val cachedResponses: Int = 0
)

// ============================================================================
// Inference Errors
// ============================================================================

/**
 * Inference-specific errors
 */
sealed class InferenceError : Exception {
    data class NetworkError(val message: String, val cause: Throwable? = null) : InferenceError()
    data class AuthenticationError(val message: String) : InferenceError()
    data class ModelNotAvailable(val model: String) : InferenceError()
    data class RateLimitError(val retryAfter: Long? = null) : InferenceError()
    data class ServerError(val code: Int, val message: String) : InferenceError()
    data class ValidationError(val message: String) : InferenceError()
    data class ParseError(val message: String) : InferenceError()
}

// ============================================================================
// Main Inference Client
// ============================================================================

/**
 * Idiomark Inference client
 *
 * HTTP client for personality-aware response generation
 * Thread-safe with coroutines
 */
class IdiomarkInference(
    private val config: InferenceConfig = InferenceConfig()
) {
    // ========================================================================
    // HTTP Client Setup
    // ========================================================================

    private val gson = Gson()

    private val client: OkHttpClient by lazy {
        val builder = OkHttpClient.Builder()
            .connectTimeout(config.timeout, TimeUnit.MILLISECONDS)
            .readTimeout(config.timeout, TimeUnit.MILLISECONDS)
            .writeTimeout(config.timeout, TimeUnit.MILLISECONDS)

        // Add logging if debug enabled
        if (config.debug) {
            val logging = okhttp3.logging.HttpLoggingInterceptor().apply {
                level = okhttp3.logging.HttpLoggingInterceptor.Level.BODY
            }
            builder.addInterceptor(logging)
        }

        // Add auth interceptor
        builder.addInterceptor { chain ->
            val original = chain.request()
            val requestBuilder = original.newBuilder()

            // Add API key if provided
            config.apiKey?.let { key ->
                requestBuilder.header("Authorization", "Bearer $key")
            }

            chain.proceed(requestBuilder.build())
        }

        builder.build()
    }

    private val JSON_MEDIA_TYPE = "application/json".toMediaType()

    // ========================================================================
    // State
    // ========================================================================

    private val _state = MutableStateFlow(InferenceState())
    val state: StateFlow<InferenceState> = _state.asStateFlow()

    private var currentPersonality: Personality? = null

    // ========================================================================
    // Response Cache
    // ========================================================================

    private data class CacheEntry(
        val response: String,
        val timestamp: Long = System.currentTimeMillis()
    )

    private val cache = mutableMapOf<String, CacheEntry>()
    private val CACHE_TTL = 10 * 60 * 1000L // 10 minutes

    // ========================================================================
    // Public API
    // ========================================================================

    /**
     * Set active personality for responses
     */
    fun setPersonality(personality: Personality) {
        currentPersonality = personality
        _state.value = InferenceState(
            activePersonalityId = null, // Would need Personality.id field
            isGenerating = false,
            cachedResponses = cache.size
        )
    }

    /**
     * Clear active personality
     */
    fun clearPersonality() {
        currentPersonality = null
        _state.value = InferenceState()
    }

    /**
     * Generate response with personality
     */
    suspend fun respond(
        message: String,
        personality: Personality? = currentPersonality
    ): String {
        val personalityToUse = personality ?: currentPersonality
            ?: throw InferenceError.ValidationError("No personality set")

        return withContext(Dispatchers.IO) {
            updateState { it.copy(isGenerating = true) }

            try {
                // Check cache
                val cacheKey = generateCacheKey(message, personalityToUse)
                if (config.enableCache) {
                    cache[cacheKey]?.let { entry ->
                        if (System.currentTimeMillis() - entry.timestamp < CACHE_TTL) {
                            updateState { it.copy(isGenerating = false) }
                            return@withContext entry.response
                        }
                    }
                }

                val request = InferenceRequest(
                    message = message,
                    personality = personalityToUse,
                    stream = false
                )

                val body = gson.toJson(request)
                    .toRequestBody(JSON_MEDIA_TYPE)

                val httpRequest = Request.Builder()
                    .url("${config.baseURL}/generate")
                    .post(body)
                    .build()

                val response = executeWithRetry<InferenceResponse>(httpRequest)

                // Cache response
                if (config.enableCache) {
                    cache[cacheKey] = CacheEntry(response.response)
                    updateState { it.copy(cachedResponses = cache.size) }
                }

                response.response
            } finally {
                updateState { it.copy(isGenerating = false) }
            }
        }
    }

    /**
     * Generate streaming response with personality
     *
     * Returns a flow of response chunks
     */
    fun streamResponse(
        message: String,
        personality: Personality? = currentPersonality
    ): kotlinx.coroutines.flow.Flow<StreamChunk> {
        val personalityToUse = personality ?: currentPersonality
            ?: throw InferenceError.ValidationError("No personality set")

        return kotlinx.coroutines.flow.flow {
            emit(StreamChunk("", false, ""))

            val request = InferenceRequest(
                message = message,
                personality = personalityToUse,
                stream = true
            )

            val body = gson.toJson(request)
                .toRequestBody(JSON_MEDIA_TYPE)

            // SSE implementation would go here
            // For now, fall back to non-streaming
            val response = respond(message, personalityToUse)
            emit(StreamChunk(response, true, ""))
        }
    }

    /**
     * Generate response without personality (simulated)
     */
    suspend fun generateSimulatedResponse(message: String): String {
        return withContext(Dispatchers.IO) {
            delay(500) // Simulate network latency
            "I'm sorry, I don't have a personality loaded. Please set a personality first."
        }
    }

    /**
     * Clear response cache
     */
    fun clearCache() {
        cache.clear()
        updateState { it.copy(cachedResponses = 0) }
    }

    // ========================================================================
    // Private Helpers
    // ========================================================================

    /**
     * Execute HTTP request with retry logic
     */
    private suspend fun <T> executeWithRetry(request: Request): T {
        var lastError: Exception? = null

        repeat(config.maxRetries) { attempt ->
            try {
                return executeRequest(request).parseAs<T>()
            } catch (e: InferenceError.RateLimitError) {
                // Wait before retry on rate limit
                delay((e.retryAfter ?: 1000L) * (attempt + 1))
                lastError = e
            } catch (e: InferenceError.NetworkError) {
                // Exponential backoff for network errors
                delay(1000L * (attempt + 1))
                lastError = e
            } catch (e: InferenceError) {
                // Don't retry other errors
                throw e
            }
        }

        throw lastError ?: InferenceError.NetworkError("Max retries exceeded")
    }

    /**
     * Execute HTTP request and handle errors
     */
    private suspend fun executeRequest(request: Request): Response {
        return withContext(Dispatchers.IO) {
            try {
                withTimeout(config.timeout) {
                    client.newCall(request).execute()
                }
            } catch (e: IOException) {
                throw InferenceError.NetworkError("Network error: ${e.message}", e)
            }
        }.use { response ->
            when (response.code) {
                200, 201 -> response
                401 -> throw InferenceError.AuthenticationError("Invalid API key")
                404 -> throw InferenceError.ModelNotAvailable("Model not available")
                422 -> throw InferenceError.ValidationError("Invalid request")
                429 -> throw InferenceError.RateLimitError(
                    response.header("Retry-After")?.toLong()
                )
                in 500..599 -> throw InferenceError.ServerError(
                    response.code,
                    "Server error: ${response.message}"
                )
                else -> throw InferenceError.ServerError(
                    response.code,
                    "Unexpected response: ${response.message}"
                )
            }
        }
    }

    /**
     * Parse response body as type T
     */
    private fun <T> Response.parseAs(): T {
        val body = body?.string() ?: throw InferenceError.ParseError("Empty response body")

        return try {
            gson.fromJson(body, object : com.google.gson.reflect.TypeToken<T>() {}.type)
        } catch (e: JsonSyntaxException) {
            throw InferenceError.ParseError("Failed to parse response: $body")
        }
    }

    /**
     * Generate cache key from message and personality
     */
    private fun generateCacheKey(message: String, personality: Personality): String {
        // Simple hash based on message and personality voice
        val personalityHash = personality.voice?.tone?.primary ?: "default"
        val messageHash = message.hashCode()
        return "$personalityHash-$messageHash"
    }

    /**
     * Update state immutably
     */
    private inline fun updateState(block: (InferenceState) -> InferenceState) {
        _state.value = block(_state.value)
    }

    /**
     * Debug logging
     */
    private fun log(message: String) {
        if (config.debug) {
            println("[IdiomarkInference] $message")
        }
    }
}
