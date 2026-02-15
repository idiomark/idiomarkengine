/**
 * PCP SDK for Android
 *
 * Main SDK entry point providing access to personality storage, sync, and inference
 * Thread-safe, singleton pattern with coroutines
 */

package xyz.pcp.sdk

// ============================================================================
// Imports
// ============================================================================

import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import xyz.pcp.sdk.models.PCPFile
import xyz.pcp.sdk.models.Personality
import xyz.pcp.sdk.storage.PCPStorage
import xyz.pcp.sdk.storage.StorageConfig
import xyz.pcp.sdk.storage.StorageResult
import xyz.pcp.sdk.sync.PCPSync
import xyz.pcp.sdk.sync.SyncConfig
import xyz.pcp.sdk.inference.PCPInference
import xyz.pcp.sdk.inference.InferenceConfig
import java.util.Date

// ============================================================================
// Configuration
// ============================================================================

/**
 * SDK configuration
 */
data class PCPConfig(
    /** Storage API base URL */
    val baseURL: String = "https://api.pcp.protocol/storage",

    /** API key for authentication */
    val apiKey: String? = null,

    /** Local storage path */
    val storagePath: String? = null,

    /** Sync WebSocket URL */
    val syncURL: String = "wss://api.pcp.protocol/ws",

    /** Enable automatic sync */
    val enableSync: Boolean = true,

    /** Enable client-side encryption */
    val enableEncryption: Boolean = true,

    /** Timeout in milliseconds */
    val timeout: Long? = null,

    /** Sync interval in milliseconds */
    val syncInterval: Long? = null,

    /** Heartbeat interval in milliseconds */
    val heartbeatInterval: Long? = null,

    /** Enable reconnection on failure */
    val enableReconnect: Boolean? = null,

    /** Enable offline event queue */
    val enableOfflineQueue: Boolean? = null,

    /** Enable caching */
    val enableCache: Boolean? = null,

    /** Maximum retry attempts */
    val maxRetries: Int = 3,

    /** Enable debug logging */
    val debug: Boolean = false
)

// ============================================================================
// Main SDK Class
// ============================================================================

/**
 * Main PCP SDK class
 *
 * Provides singleton access to PCP functionality
 * Thread-safe with StateFlow for reactive state
 */
object PCPSDK {

    // ========================================================================
    // Configuration
    // ========================================================================

    /**
     * SDK configuration
     */
    private val config: PCPConfig = PCPConfig()

    /**
     * Coroutine scope for SDK operations
     */
    private val sdkScope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    /**
     * Mutable state flow for SDK state
     */
    private val _stateFlow = MutableStateFlow(
        PCPState(
            connected = false,
            reconnecting = false,
            pendingEvents = 0,
            activePersonalityId = null
        )
    )

    /**
     * Update SDK state
     */
    private fun updateState(block: PCPState.() -> PCPState) {
        _stateFlow.value = _stateFlow.value.block()
    }

    // ========================================================================
    // Service Managers
    // ========================================================================

    /**
     * Storage manager (lazy initialized)
     */
    val storage: PCPStorage by lazy {
        synchronized(this) {
            PCPStorage(config = config.toStorageConfig())
        }
    }

    /**
     * Sync manager (lazy initialized)
     */
    val sync: PCPSync by lazy {
        synchronized(this) {
            PCPSync(
                config = config.toSyncConfig(),
                coroutineScope = sdkScope
            )
        }
    }

    /**
     * Inference manager (lazy initialized)
     */
    val inference: PCPInference by lazy {
        synchronized(this) {
            PCPInference(config = config.toInferenceConfig())
        }
    }

    // ========================================================================
    // Public API
    // ========================================================================

    /**
     * Get current SDK state
     */
    val state: StateFlow<PCPState> = _stateFlow.asStateFlow()

    /**
     * Load a PCP file by ID
     */
    suspend fun load(id: String): PCPFile? {
        return try {
            storage.get(id)
        } catch (e: Exception) {
            onError?.invoke(e)
            null
        }
    }

    /**
     * Save a PCP file
     */
    suspend fun save(file: PCPFile): SaveResult {
        return try {
            // Try update first, fall back to create
            val result = try {
                storage.update(file)
            } catch (e: Exception) {
                storage.create(file)
            }

            // Trigger sync
            sync.sync(file)

            SaveResult(
                id = result.id,
                version = result.version,
                etag = result.etag,
                createdAt = result.createdAt,
                updatedAt = result.updatedAt
            )
        } catch (e: Exception) {
            onError?.invoke(e)
            throw e
        }
    }

    /**
     * Generate response with personality
     */
    suspend fun respond(
        message: String,
        personalityId: String
    ): String {
        return try {
            val file = load(personalityId)
            if (file == null || file.personality == null) {
                return respondWithoutPersonality(message)
            }

            inference.respond(
                message = message,
                personality = file.personality
            )
        } catch (e: Exception) {
            onError?.invoke(e)
            "Error generating response: ${e.message}"
        }
    }

    /**
     * Generate response without personality
     */
    private suspend fun respondWithoutPersonality(message: String): String {
        return inference.generateSimulatedResponse(message)
    }

    /**
     * Start automatic synchronization
     */
    fun startSync() {
        sdkScope.launch {
            try {
                sync.connect()
                updateState {
                    it.copy(connected = true)
                }
            } catch (e: Exception) {
                onError?.invoke(e)
            }
        }
    }

    /**
     * Stop automatic synchronization
     */
    fun stopSync() {
        sdkScope.launch {
            try {
                sync.disconnect()
                updateState {
                    it.copy(connected = false)
                }
            } catch (e: Exception) {
                onError?.invoke(e)
            }
        }
    }

    /**
     * Set active personality for responses
     */
    fun setPersonality(personality: Personality) {
        inference.setPersonality(personality)
        updateState {
            it.copy(activePersonalityId = null) // Would need Personality.id field
        }
    }

    /**
     * Clear active personality
     */
    fun clearPersonality() {
        inference.clearPersonality()
        updateState {
            it.copy(activePersonalityId = null)
        }
    }

    // ========================================================================
    // Callbacks
    // ========================================================================

    /**
     * File change callback
     */
    var onFileChanged: ((PCPFile) -> Unit)? = null

    /**
     * Sync complete callback
     */
    var onSyncComplete: ((SyncResult) -> Unit)? = null

    /**
     * Error callback
     */
    var onError: ((Exception) -> Unit)? = null

    // ========================================================================
    // Private Helpers
    // ========================================================================

    /**
     * Convert config to storage config
     */
    private fun toStorageConfig(): StorageConfig {
        return StorageConfig(
            baseURL = config.baseURL,
            apiKey = config.apiKey,
            enableCache = config.enableCache ?: true,
            timeout = config.timeout ?: 30000L,
            maxRetries = config.maxRetries,
            debug = config.debug
        )
    }

    /**
     * Convert config to sync config
     */
    private fun toSyncConfig(): SyncConfig {
        return SyncConfig(
            serverURL = config.syncURL,
            token = config.apiKey,
            reconnect = config.enableReconnect ?: true,
            heartbeatInterval = config.heartbeatInterval ?: 30000L,
            queueOfflineEvents = config.enableOfflineQueue ?: true,
            timeout = config.timeout ?: 10000L,
            debug = config.debug
        )
    }

    /**
     * Convert config to inference config
     */
    private fun toInferenceConfig(): InferenceConfig {
        return InferenceConfig(
            baseURL = config.baseURL.replace("/storage", "/inference"),
            apiKey = config.apiKey,
            enableCache = config.enableCache ?: true,
            timeout = config.timeout ?: 60000L,
            maxRetries = config.maxRetries,
            debug = config.debug
        )
    }

    // ========================================================================
    // Inner Classes
    // ========================================================================

    /**
     * Save result data class
     */
    data class SaveResult(
        val id: String,
        val version: String,
        val etag: String,
        val createdAt: Date,
        val updatedAt: Date
    )

    /**
     * Sync result data class
     */
    data class SyncResult(
        val success: Boolean,
        val fileCount: Int,
        val error: String?
    )

    /**
     * SDK state data class
     */
    data class PCPState(
        val connected: Boolean,
        val reconnecting: Boolean,
        val pendingEvents: Int,
        val activePersonalityId: String?
    )
}

// ============================================================================
// Coroutine Extensions
// ============================================================================

/**
 * Launch coroutine extension
 */
private fun CoroutineScope.launch(
    context: kotlinx.coroutines.CoroutineDispatcher = Dispatchers.IO,
    block: suspend kotlinx.coroutines.CoroutineScope.() -> Unit
): kotlinx.coroutines.Job {
    return kotlinx.coroutines.launch(context, block = block)
}
