/**
 * Idiomark Storage Client
 *
 * HTTP client for @idiomark/storage API
 * Thread-safe with coroutines and retry logic
 */

package xyz.idiomark.sdk.storage

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.logging.HttpLoggingInterceptor
import java.io.IOException
import java.util.concurrent.TimeUnit
import com.google.gson.Gson
import com.google.gson.JsonSyntaxException
import xyz.idiomark.sdk.models.IdiomarkFile

// ============================================================================
// Configuration
// ============================================================================

/**
 * Storage client configuration
 */
data class StorageConfig(
    /** Base URL for storage API */
    val baseURL: String = "https://api.idiomark.protocol/storage",

    /** API key for authentication */
    val apiKey: String? = null,

    /** Enable in-memory caching */
    val enableCache: Boolean = true,

    /** Request timeout in milliseconds */
    val timeout: Long = 30000L,

    /** Maximum retry attempts */
    val maxRetries: Int = 3,

    /** Enable debug logging */
    val debug: Boolean = false
)

// ============================================================================
// Request/Response Models
// ============================================================================

/**
 * List files request
 */
data class ListRequest(
    val limit: Int = 100,
    val offset: Int = 0,
    val sortBy: String = "created",
    val order: String = "desc"
)

/**
 * List files response
 */
data class ListResponse(
    val files: List<IdiomarkFile>,
    val total: Int,
    val limit: Int,
    val offset: Int
)

/**
 * Storage result from write operation
 */
data class StorageResult(
    val id: String,
    val version: String,
    val etag: String,
    val createdAt: java.util.Date,
    val updatedAt: java.util.Date
)

/**
 * Generic API response wrapper
 */
data class APIResponse<T>(
    val data: T?,
    val error: String?
)

// ============================================================================
// Storage Errors
// ============================================================================

/**
 * Storage-specific errors
 */
sealed class StorageError : Exception {
    data class NetworkError(val message: String, val cause: Throwable? = null) : StorageError()
    data class AuthenticationError(val message: String) : StorageError()
    data class NotFoundError(val id: String) : StorageError()
    data class ValidationError(val message: String) : StorageError()
    data class RateLimitError(val retryAfter: Long? = null) : StorageError()
    data class ServerError(val code: Int, val message: String) : StorageError()
    data class ParseError(val message: String) : StorageError()
}

// ============================================================================
// Main Storage Client
// ============================================================================

/**
 * Idiomark Storage client
 *
 * Provides HTTP access to @idiomark/storage API
 * Thread-safe with coroutines
 */
class IdiomarkStorage(
    private val config: StorageConfig = StorageConfig()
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
            val logging = HttpLoggingInterceptor().apply {
                level = HttpLoggingInterceptor.Level.BODY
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
    // In-Memory Cache
    // ========================================================================

    private data class CacheEntry<T>(
        val data: T,
        val etag: String,
        val timestamp: Long = System.currentTimeMillis()
    )

    private val cache = mutableMapOf<String, CacheEntry<Any>>()
    private val CACHE_TTL = 5 * 60 * 1000L // 5 minutes

    // ========================================================================
    // Public API
    // ========================================================================

    /**
     * List all Idiomark files
     */
    suspend fun list(options: ListRequest = ListRequest()): List<IdiomarkFile> {
        return withContext(Dispatchers.IO) {
            val url = "${config.baseURL}/files".toHttpUrl()
                .newBuilder()
                .addQueryParameter("limit", options.limit.toString())
                .addQueryParameter("offset", options.offset.toString())
                .addQueryParameter("sortBy", options.sortBy)
                .addQueryParameter("order", options.order)
                .build()

            val request = Request.Builder()
                .url(url)
                .get()
                .build()

            val response = executeWithRetry<ListResponse>(request)
            response.files
        }
    }

    /**
     * Get a specific Idiomark file by ID
     */
    suspend fun get(id: String): IdiomarkFile {
        return withContext(Dispatchers.IO) {
            // Check cache first
            if (config.enableCache) {
                val cached = cache[id]
                if (cached != null && System.currentTimeMillis() - cached.timestamp < CACHE_TTL) {
                    return@withContext cached.data as IdiomarkFile
                }
            }

            val url = "${config.baseURL}/files/$id"

            val request = Request.Builder()
                .url(url)
                .get()
                .build()

            val file = executeWithRetry<IdiomarkFile>(request)

            // Cache the result
            if (config.enableCache) {
                cache[id] = CacheEntry(file, "", System.currentTimeMillis())
            }

            file
        }
    }

    /**
     * Create a new Idiomark file
     */
    suspend fun create(file: IdiomarkFile): StorageResult {
        return withContext(Dispatchers.IO) {
            val body = gson.toJson(file)
                .toRequestBody(JSON_MEDIA_TYPE)

            val request = Request.Builder()
                .url("${config.baseURL}/files")
                .post(body)
                .build()

            val result = executeWithRetry<StorageResult>(request)

            // Invalidate cache for this file
            cache.remove(file.id)

            result
        }
    }

    /**
     * Update an existing Idiomark file
     */
    suspend fun update(file: IdiomarkFile): StorageResult {
        return withContext(Dispatchers.IO) {
            val body = gson.toJson(file)
                .toRequestBody(JSON_MEDIA_TYPE)

            val request = Request.Builder()
                .url("${config.baseURL}/files/${file.id}")
                .put(body)
                .build()

            val result = executeWithRetry<StorageResult>(request)

            // Invalidate cache for this file
            cache.remove(file.id)

            result
        }
    }

    /**
     * Delete a Idiomark file
     */
    suspend fun delete(id: String): Boolean {
        return withContext(Dispatchers.IO) {
            val request = Request.Builder()
                .url("${config.baseURL}/files/$id")
                .delete()
                .build()

            val response = executeRequest(request)
            response.isSuccessful
        }
    }

    /**
     * Check if a file exists
     */
    suspend fun exists(id: String): Boolean {
        return withContext(Dispatchers.IO) {
            val request = Request.Builder()
                .url("${config.baseURL}/files/$id")
                .head()
                .build()

            try {
                val response = executeRequest(request)
                response.isSuccessful
            } catch (e: StorageError.NotFoundError) {
                false
            }
        }
    }

    /**
     * Trigger sync for a file
     */
    suspend fun sync(file: IdiomarkFile): Unit {
        return withContext(Dispatchers.IO) {
            val body = gson.toJson(file)
                .toRequestBody(JSON_MEDIA_TYPE)

            val request = Request.Builder()
                .url("${config.baseURL}/sync")
                .post(body)
                .build()

            executeRequest(request)
        }
    }

    /**
     * Clear the in-memory cache
     */
    fun clearCache() {
        cache.clear()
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
            } catch (e: StorageError.RateLimitError) {
                // Wait before retry on rate limit
                delay((e.retryAfter ?: 1000L) * (attempt + 1))
                lastError = e
            } catch (e: StorageError.NetworkError) {
                // Exponential backoff for network errors
                delay(1000L * (attempt + 1))
                lastError = e
            } catch (e: StorageError) {
                // Don't retry other errors
                throw e
            }
        }

        throw lastError ?: StorageError.NetworkError("Max retries exceeded")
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
                throw StorageError.NetworkError("Network error: ${e.message}", e)
            }
        }.use { response ->
            when (response.code) {
                200, 201 -> response
                401 -> throw StorageError.AuthenticationError("Invalid API key")
                404 -> throw StorageError.NotFoundError(request.url.encodedPath.removePrefix("/files/"))
                422 -> throw StorageError.ValidationError("Validation error")
                429 -> throw StorageError.RateLimitError(
                    response.header("Retry-After")?.toLong()
                )
                in 500..599 -> throw StorageError.ServerError(
                    response.code,
                    "Server error: ${response.message}"
                )
                else -> throw StorageError.ServerError(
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
        val body = body?.string() ?: throw StorageError.ParseError("Empty response body")

        return try {
            gson.fromJson(body, APIResponse::class.java).let { apiResponse ->
                @Suppress("UNCHECKED_CAST")
                when {
                    apiResponse.data != null -> apiResponse.data as T
                    apiResponse.error != null -> throw StorageError.ServerError(500, apiResponse.error)
                    else -> throw StorageError.ParseError("Invalid response: $body")
                }
            }
        } catch (e: JsonSyntaxException) {
            // Try direct parsing for non-wrapped responses
            try {
                gson.fromJson(body, object : com.google.gson.reflect.TypeToken<T>() {}.type)
            } catch (inner: JsonSyntaxException) {
                throw StorageError.ParseError("Failed to parse response: $body")
            }
        }
    }
}

// ============================================================================
// Extensions
// ============================================================================

/**
 * Extension to build URL with query parameters
 */
private fun String.toHttpUrl(): HttpUrl {
    return HttpUrl.parse(this) ?: throw IllegalArgumentException("Invalid URL: $this")
}
