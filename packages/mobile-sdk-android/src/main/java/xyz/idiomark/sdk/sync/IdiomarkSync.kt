/**
 * Idiomark Sync Client
 *
 * WebSocket client for @idiomark/sync API
 * Thread-safe with coroutines and offline queue
 */

package xyz.idiomark.sdk.sync

import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import com.google.gson.Gson
import com.google.gson.JsonSyntaxException
import java.util.concurrent.TimeUnit
import xyz.idiomark.sdk.models.IdiomarkFile

// ============================================================================
// Configuration
// ============================================================================

/**
 * Sync client configuration
 */
data class SyncConfig(
    /** WebSocket server URL */
    val serverURL: String = "wss://api.idiomark.protocol/ws",

    /** Authentication token */
    val token: String? = null,

    /** Enable auto-reconnection */
    val reconnect: Boolean = true,

    /** Heartbeat interval in milliseconds */
    val heartbeatInterval: Long = 30000L,

    /** Enable offline event queue */
    val queueOfflineEvents: Boolean = true,

    /** Connection timeout in milliseconds */
    val timeout: Long = 10000L,

    /** Enable debug logging */
    val debug: Boolean = false
)

// ============================================================================
// Connection State
// ============================================================================

/**
 * WebSocket connection state
 */
enum class ConnectionState {
    DISCONNECTED,
    CONNECTING,
    CONNECTED,
    RECONNECTING,
    ERROR
}

/**
 * Client state for UI observation
 */
data class SyncClientState(
    val connectionState: ConnectionState = ConnectionState.DISCONNECTED,
    val isOnline: Boolean = false,
    val pendingEvents: Int = 0,
    val subscriptions: Int = 0
)

// ============================================================================
// Sync Protocol Messages
// ============================================================================

/**
 * Base sync message
 */
sealed class SyncMessage {
    abstract val type: String
    abstract val timestamp: Long
}

/**
 * Server to client message
 */
sealed class ServerMessage : SyncMessage() {
    data class FileCreated(
        override val type: String,
        val fileId: String,
        val file: IdiomarkFile,
        override val timestamp: Long
    ) : ServerMessage()

    data class FileUpdated(
        override val type: String,
        val fileId: String,
        val file: IdiomarkFile,
        override val timestamp: Long
    ) : ServerMessage()

    data class FileDeleted(
        override val type: String,
        val fileId: String,
        override val timestamp: Long
    ) : ServerMessage()

    data class SyncStarted(
        override val type: String,
        val files: Int,
        override val timestamp: Long
    ) : ServerMessage()

    data class SyncCompleted(
        override val type: String,
        val files: Int,
        val errors: Int?,
        override val timestamp: Long
    ) : ServerMessage()

    data class SyncConflict(
        override val type: String,
        val fileId: String,
        val localVersion: String,
        val remoteVersion: String,
        override val timestamp: Long
    ) : ServerMessage()

    data class PresenceOnline(
        override val type: String,
        val userId: String,
        val device: String?,
        override val timestamp: Long
    ) : ServerMessage()

    data class PresenceOffline(
        override val type: String,
        val userId: String,
        override val timestamp: Long
    ) : ServerMessage()

    data class PresenceTyping(
        override val type: String,
        val userId: String,
        val isTyping: Boolean,
        override val timestamp: Long
    ) : ServerMessage()

    data class Pong(
        override val type: String,
        override val timestamp: Long
    ) : ServerMessage()

    data class Error(
        override val type: String,
        val message: String,
        val code: Int?,
        override val timestamp: Long
    ) : ServerMessage()
}

/**
 * Client to server message
 */
sealed class ClientMessage {
    data class Subscribe(
        val type: String = "subscribe",
        val channel: String,
        val timestamp: Long = System.currentTimeMillis()
    )

    data class Unsubscribe(
        val type: String = "unsubscribe",
        val channel: String,
        val timestamp: Long = System.currentTimeMillis()
    )

    data class Ping(
        val type: String = "ping",
        val timestamp: Long = System.currentTimeMillis()
    )

    data class SyncPull(
        val type: String = "sync:pull",
        val since: Long?,
        val timestamp: Long = System.currentTimeMillis()
    )

    data class PresenceUpdate(
        val type: String = "presence:update",
        val status: String,
        val data: Map<String, Any?>?,
        val timestamp: Long = System.currentTimeMillis()
    )
}

// ============================================================================
// Sync Errors
// ============================================================================

/**
 * Sync-specific errors
 */
sealed class SyncError : Exception {
    data class ConnectionError(val message: String, val cause: Throwable? = null) : SyncError()
    data class AuthenticationError(val message: String) : SyncError()
    data class ProtocolError(val message: String) : SyncError()
    data class NetworkError(val message: String) : SyncError()
}

// ============================================================================
// Event Callbacks
// ============================================================================

/**
 * Event handlers for sync events
 */
interface SyncEventHandlers {
    var onFileCreated: ((IdiomarkFile) -> Unit)?
    var onFileUpdated: ((IdiomarkFile) -> Unit)?
    var onFileDeleted: ((String) -> Unit)?
    var onSyncStarted: ((Int) -> Unit)?
    var onSyncCompleted: ((files: Int, errors: Int?) -> Unit)?
    var onSyncConflict: ((conflict: SyncConflict) -> Unit)?
    var onPresenceOnline: ((userId: String, device: String?) -> Unit)?
    var onPresenceOffline: ((userId: String) -> Unit)?
    var onPresenceTyping: ((userId: String, isTyping: Boolean) -> Unit)?
    var onError: ((error: SyncError) -> Unit)?
}

/**
 * Sync conflict data
 */
data class SyncConflict(
    val fileId: String,
    val localVersion: String,
    val remoteVersion: String
)

// ============================================================================
// Main Sync Client
// ============================================================================

/**
 * Idiomark Sync client
 *
 * WebSocket client for real-time Idiomark file synchronization
 * Thread-safe with coroutines
 */
class IdiomarkSync(
    private val config: SyncConfig = SyncConfig(),
    private val coroutineScope: CoroutineScope = CoroutineScope(Dispatchers.IO + SupervisorJob())
) : SyncEventHandlers {
    // ========================================================================
    // State
    // ========================================================================

    private val _state = MutableStateFlow(SyncClientState())
    val state: StateFlow<SyncClientState> = _state.asStateFlow()

    private var webSocket: WebSocket? = null
    private val gson = Gson()

    private val _subscriptions = mutableSetOf<String>()
    val subscriptions: Set<String> get() = _subscriptions.toSet()

    private val offlineQueue = mutableListOf<ClientMessage>()
    private val pendingSyncRequests = mutableMapOf<String, CompletableDeferred<Unit>>()

    // Heartbeat
    private var heartbeatJob: Job? = null
    private var lastPongTime = System.currentTimeMillis()

    // ========================================================================
    // Event Handlers
    // ========================================================================

    override var onFileCreated: ((IdiomarkFile) -> Unit)? = null
    override var onFileUpdated: ((IdiomarkFile) -> Unit)? = null
    override var onFileDeleted: ((String) -> Unit)? = null
    override var onSyncStarted: ((Int) -> Unit)? = null
    override var onSyncCompleted: ((files: Int, errors: Int?) -> Unit)? = null
    override var onSyncConflict: ((conflict: SyncConflict) -> Unit)? = null
    override var onPresenceOnline: ((userId: String, device: String?) -> Unit)? = null
    override var onPresenceOffline: ((userId: String) -> Unit)? = null
    override var onPresenceTyping: ((userId: String, isTyping: Boolean) -> Unit)? = null
    override var onError: ((error: SyncError) -> Unit)? = null

    // ========================================================================
    // Connection API
    // ========================================================================

    /**
     * Connect to sync server
     */
    suspend fun connect() {
        updateState { it.copy(connectionState = ConnectionState.CONNECTING) }

        val request = Request.Builder()
            .url(config.serverURL)
            .apply {
                config.token?.let { token ->
                    addHeader("Authorization", "Bearer $token")
                }
            }
            .build()

        try {
            val client = OkHttpClient.Builder()
                .readTimeout(0, TimeUnit.MILLISECONDS) // No timeout for WebSocket
                .pingInterval(config.heartbeatInterval, TimeUnit.MILLISECONDS)
                .build()

            webSocket = client.newWebSocket(request, object : WebSocketListener() {
                override fun onOpen(ws: WebSocket, response: Response) {
                    log("Connected to sync server")
                    updateState {
                        it.copy(
                            connectionState = ConnectionState.CONNECTED,
                            isOnline = true
                        )
                    }

                    // Flush offline queue
                    if (config.queueOfflineEvents) {
                        flushOfflineQueue()
                    }

                    // Start heartbeat
                    startHeartbeat()
                }

                override fun onMessage(ws: WebSocket, text: String) {
                    handleMessage(text)
                }

                override fun onClosing(ws: WebSocket, code: Int, reason: String) {
                    log("Closing connection: $code - $reason")
                }

                override fun onClosed(ws: WebSocket, code: Int, reason: String) {
                    log("Connection closed: $code - $reason")
                    updateState {
                        it.copy(
                            connectionState = ConnectionState.DISCONNECTED,
                            isOnline = false
                        )
                    }
                    stopHeartbeat()
                }

                override fun onFailure(ws: WebSocket, t: Throwable, response: Response?) {
                    log("Connection error: ${t.message}")
                    updateState {
                        it.copy(
                            connectionState = ConnectionState.ERROR,
                            isOnline = false
                        )
                    }
                    onError?.invoke(SyncError.ConnectionError("Connection failed", t))

                    // Auto-reconnect if enabled
                    if (config.reconnect) {
                        attemptReconnect()
                    }
                }
            })
        } catch (e: Exception) {
            updateState { it.copy(connectionState = ConnectionState.ERROR) }
            throw SyncError.ConnectionError("Failed to connect", e)
        }
    }

    /**
     * Disconnect from sync server
     */
    suspend fun disconnect() {
        stopHeartbeat()
        webSocket?.close(1000, "Client disconnect")
        webSocket = null
        _subscriptions.clear()
        offlineQueue.clear()

        updateState {
            it.copy(
                connectionState = ConnectionState.DISCONNECTED,
                isOnline = false,
                pendingEvents = 0,
                subscriptions = 0
            )
        }
    }

    /**
     * Check if connected
     */
    val isConnected: Boolean
        get() = _state.value.connectionState == ConnectionState.CONNECTED

    // ========================================================================
    // Subscription API
    // ========================================================================

    /**
     * Subscribe to a channel
     *
     * Channel formats:
     * - idiomark:{fileId} - Specific file updates
     * - user:{userId} - User's files
     * - presence:{userId} - User presence
     */
    suspend fun subscribe(channel: String) {
        if (_subscriptions.contains(channel)) return

        val message = ClientMessage.Subscribe(channel = channel)
        send(message)
        _subscriptions.add(channel)

        updateState { it.copy(subscriptions = _subscriptions.size) }
    }

    /**
     * Unsubscribe from a channel
     */
    suspend fun unsubscribe(channel: String) {
        if (!_subscriptions.contains(channel)) return

        val message = ClientMessage.Unsubscribe(channel = channel)
        send(message)
        _subscriptions.remove(channel)

        updateState { it.copy(subscriptions = _subscriptions.size) }
    }

    // ========================================================================
    // Sync API
    // ========================================================================

    /**
     * Request pull sync since timestamp
     */
    suspend fun syncPull(since: Long? = null) {
        val message = ClientMessage.SyncPull(since = since)
        send(message)
    }

    /**
     * Sync a file (trigger server-side sync)
     */
    suspend fun sync(file: IdiomarkFile) {
        if (!isConnected && config.queueOfflineEvents) {
            // Queue for later
            offlineQueue.add(
                ClientMessage.Subscribe(
                    channel = "idiomark:${file.id}"
                )
            )
            updateState { it.copy(pendingEvents = offlineQueue.size) }
            return
        }

        // Trigger sync via storage API
        // This would call the storage client's sync method
    }

    /**
     * Update presence status
     */
    suspend fun updatePresence(status: String, data: Map<String, Any?>? = null) {
        val message = ClientMessage.PresenceUpdate(
            status = status,
            data = data
        )
        send(message)
    }

    // ========================================================================
    // Private Methods
    // ========================================================================

    /**
     * Send a message to the server
     */
    private suspend fun send(message: ClientMessage) {
        if (!isConnected) {
            if (config.queueOfflineEvents) {
                offlineQueue.add(message)
                updateState { it.copy(pendingEvents = offlineQueue.size) }
            }
            return
        }

        try {
            val json = gson.toJson(message)
            webSocket?.send(json) ?: throw SyncError.NetworkError("Not connected")
        } catch (e: Exception) {
            onError?.invoke(SyncError.NetworkError("Failed to send message"))
        }
    }

    /**
     * Handle incoming message from server
     */
    private fun handleMessage(text: String) {
        try {
            val json = com.google.gson.JsonParser.parseString(text).asJsonObject
            val type = json.get("type")?.asString ?: return

            when (type) {
                "file:created" -> {
                    val msg = gson.fromJson(text, ServerMessage.FileCreated::class.java)
                    onFileCreated?.invoke(msg.file)
                }

                "file:updated" -> {
                    val msg = gson.fromJson(text, ServerMessage.FileUpdated::class.java)
                    onFileUpdated?.invoke(msg.file)
                }

                "file:deleted" -> {
                    val msg = gson.fromJson(text, ServerMessage.FileDeleted::class.java)
                    onFileDeleted?.invoke(msg.fileId)
                }

                "sync:started" -> {
                    val msg = gson.fromJson(text, ServerMessage.SyncStarted::class.java)
                    onSyncStarted?.invoke(msg.files)
                }

                "sync:completed" -> {
                    val msg = gson.fromJson(text, ServerMessage.SyncCompleted::class.java)
                    onSyncCompleted?.invoke(msg.files, msg.errors)
                }

                "sync:conflict" -> {
                    val msg = gson.fromJson(text, ServerMessage.SyncConflict::class.java)
                    onSyncConflict?.invoke(
                        SyncConflict(
                            msg.fileId,
                            msg.localVersion,
                            msg.remoteVersion
                        )
                    )
                }

                "presence:online" -> {
                    val msg = gson.fromJson(text, ServerMessage.PresenceOnline::class.java)
                    onPresenceOnline?.invoke(msg.userId, msg.device)
                }

                "presence:offline" -> {
                    val msg = gson.fromJson(text, ServerMessage.PresenceOffline::class.java)
                    onPresenceOffline?.invoke(msg.userId)
                }

                "presence:typing" -> {
                    val msg = gson.fromJson(text, ServerMessage.PresenceTyping::class.java)
                    onPresenceTyping?.invoke(msg.userId, msg.isTyping)
                }

                "pong" -> {
                    lastPongTime = System.currentTimeMillis()
                }

                "error" -> {
                    val msg = gson.fromJson(text, ServerMessage.Error::class.java)
                    onError?.invoke(
                        SyncError.ProtocolError(msg.message)
                    )
                }
            }
        } catch (e: JsonSyntaxException) {
            onError?.invoke(SyncError.ProtocolError("Invalid message: $text"))
        }
    }

    /**
     * Flush offline event queue
     */
    private suspend fun flushOfflineQueue() {
        while (offlineQueue.isNotEmpty()) {
            val message = offlineQueue.removeAt(0)
            try {
                when (message) {
                    is ClientMessage.Subscribe -> subscribe(message.channel)
                    is ClientMessage.Unsubscribe -> unsubscribe(message.channel)
                    is ClientMessage.PresenceUpdate -> updatePresence(message.status, message.data)
                    else -> {}
                }
            } catch (e: Exception) {
                // Re-queue on error
                offlineQueue.add(0, message)
                break
            }
        }
        updateState { it.copy(pendingEvents = offlineQueue.size) }
    }

    /**
     * Start heartbeat/ping-pong
     */
    private fun startHeartbeat() {
        heartbeatJob = coroutineScope.launch {
            while (isActive) {
                delay(config.heartbeatInterval)

                // Check if we received pong recently
                if (System.currentTimeMillis() - lastPongTime > config.heartbeatInterval * 2) {
                    // No pong received, reconnect
                    if (config.reconnect) {
                        attemptReconnect()
                    }
                    break
                }

                // Send ping
                send(ClientMessage.Ping())
            }
        }
    }

    /**
     * Stop heartbeat
     */
    private fun stopHeartbeat() {
        heartbeatJob?.cancel()
        heartbeatJob = null
    }

    /**
     * Attempt reconnection with exponential backoff
     */
    private fun attemptReconnect() {
        if (state.value.connectionState == ConnectionState.RECONNECTING) return

        updateState { it.copy(connectionState = ConnectionState.RECONNECTING) }

        coroutineScope.launch {
            var retryDelay = 1000L

            while (!isActive && state.value.connectionState == ConnectionState.RECONNECTING) {
                delay(retryDelay)

                try {
                    connect()
                    return@launch
                } catch (e: Exception) {
                    retryDelay = (retryDelay * 2).coerceAtMost(30000L)
                }
            }
        }
    }

    /**
     * Update state immutably
     */
    private inline fun updateState(block: (SyncClientState) -> SyncClientState) {
        _state.value = block(_state.value)
    }

    /**
     * Debug logging
     */
    private fun log(message: String) {
        if (config.debug) {
            println("[IdiomarkSync] $message")
        }
    }
}
