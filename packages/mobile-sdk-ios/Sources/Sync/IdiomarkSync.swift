/**
 * Idiomark Sync Client for iOS
 *
 * WebSocket client for real-time Idiomark file synchronization
 * Handles connection, reconnection, and message routing
 */

import Foundation
import Combine

// ============================================================================
// Sync Message Types
// ============================================================================

/**
 * Sync client configuration
 */
struct IdiomarkSyncConfig {
    var serverURL: String
    var token: String?
    var reconnect: Bool
    var reconnectInterval: TimeInterval
    var heartbeatInterval: TimeInterval
    var queueOfflineEvents: Bool

    init(
        serverURL: String,
        token: String? = nil,
        reconnect: Bool = true,
        reconnectInterval: TimeInterval = 5,
        heartbeatInterval: TimeInterval = 60,
        queueOfflineEvents: Bool = true
    ) {
        self.serverURL = serverURL
        self.token = token
        self.reconnect = reconnect
        self.reconnectInterval = reconnectInterval
        self.heartbeatInterval = heartbeatInterval
        self.queueOfflineEvents = queueOfflineEvents
    }
}

/**
 * Client state representation
 */
struct ClientState {
    var connected: Bool
    var reconnecting: Bool
    var pendingEvents: Int
}

/**
 * Sync message types
 */
enum SyncMessageType: String, Codable {
    case fileCreated = "file:created"
    case fileUpdated = "file:updated"
    case fileDeleted = "file:deleted"
    case syncPush = "sync:push"
    case syncConflict = "sync:conflict"
    case syncPull = "sync:pull"
    case subscribe = "subscribe"
    case presenceOnline = "presence:online"
    case presenceOffline = "presence:offline"
    case presenceUpdate = "presence:update"
    case unknown
}

/**
 * Base sync message
 */
struct SyncMessage: Codable {
    var type: String
    var payload: [String: Any]?

    enum CodingKeys: String, CodingKey {
        case type = "type"
        case payload = "payload"
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        type = try container.decode(String.self, forKey: .type)
        // Payload is handled as a dictionary for flexibility
        if let payloadData = try? container.decodeIfPresent([String: Any].self, forKey: .payload) {
            payload = payloadData
        } else {
            payload = nil
        }
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(type, forKey: .type)
    }
}

/**
 * Server sync message
 */
struct ServerSyncMessage: Codable {
    var type: SyncMessageType
    var payload: [String: String]?
}

/**
 * Client sync message
 */
struct ClientSyncMessage: Codable {
    var type: String
    var payload: [String: Any]?
}

/**
 * File change event
 */
struct FileChangeEvent: Codable {
    var id: String
    var version: String
    var updatedAt: Date

    enum CodingKeys: String, CodingKey {
        case id, version
        case updatedAt = "updated_at"
    }
}

/**
 * Sync push data
 */
struct SyncPushData: Codable {
    var files: [FileChangeEvent]
    var since: Date?
}

// ============================================================================
// WebSocket Task Delegate
// ============================================================================

/**
 * WebSocket session delegate for handling sync messages
 */
class IdiomarkSyncDelegate: NSObject, URLSessionWebSocketDelegate {
    var onMessage: ((Data) -> Void)?
    var onOpen: (() -> Void)?
    var onClose: (() -> Void)?
    var onError: ((Error) -> Void)?

    func urlSession(
        _ session: URLSession,
        webSocketTask: URLSessionWebSocketTask,
        didOpenWithProtocol protocol: String?
    ) {
        onOpen?()
    }

    func urlSession(
        _ session: URLSession,
        webSocketTask: URLSessionWebSocketTask,
        didCloseWith closeCode: URLSessionWebSocketTask.CloseCode,
        reason: Data?
    ) {
        onClose?()
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        if let error = error {
            onError?(error)
        }
    }
}

// ============================================================================
// Main Sync Client
// ============================================================================

/**
 * Main sync client for iOS
 */
@MainActor
class IdiomarkSync: NSObject, ObservableObject {
    /**
     * Configuration
     */
    private var config: IdiomarkSyncConfig

    /**
     * WebSocket task
     */
    private var webSocketTask: URLSessionWebSocketTask?

    /**
     * URL session
     */
    private var session: URLSession?

    /**
     * Delegate for WebSocket events
     */
    private var delegate: IdiomarkSyncDelegate?

    /**
     * Current client state
     */
    @Published private(set) var state = ClientState(
        connected: false,
        reconnecting: false,
        pendingEvents: 0
    )

    /**
     * Message queue for offline events
     * Limited to maxQueueSize to prevent unbounded memory growth
     */
    private(set) var offlineQueue: [(message: ClientSyncMessage, timestamp: Date)] = []

    /**
     * Maximum number of events to queue while offline
     * When limit is reached, oldest events are dropped (FIFO)
     */
    private let maxQueueSize = 100

    /**
     * Reconnection timer
     */
    private var reconnectTimer: Timer?

    /**
     * Heartbeat timer
     */
    private var heartbeatTimer: Timer?

    /**
     * Manual close flag
     */
    private(set) var manuallyClosed = false

    // MARK: - Initialization

    /**
     * Initialize sync client
     */
    init(config: IdiomarkConfig) {
        self.config = IdiomarkSyncConfig(
            serverURL: config.baseURL.replacingOccurrences(of: "https://", with: "wss://")
                .replacingOccurrences(of: "http://", with: "ws://"),
            token: config.apiKey,
            reconnect: true,
            reconnectInterval: 5,
            heartbeatInterval: config.heartbeatInterval,
            queueOfflineEvents: true
        )

        super.init()

        // Create delegate
        self.delegate = IdiomarkSyncDelegate()

        // Setup callbacks
        self.delegate?.onMessage = { [weak self] data in
            self?.handleMessage(data)
        }

        self.delegate?.onOpen = { [weak self] in
            self?.handleConnectionOpened()
        }

        self.delegate?.onClose = { [weak self] in
            self?.handleConnectionClosed()
        }

        self.delegate?.onError = { [weak self] error in
            self?.handleError(error)
        }
    }

    // MARK: - Connection Methods

    /**
     * Connect to sync server
     */
    func connect() async throws {
        guard let url = URL(string: config.serverURL + "/sync") else {
            throw IdiomarkSyncError.invalidURL
        }

        var request = URLRequest(url: url)
        request.timeoutInterval = 30

        if let token = config.token {
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        let configuration = URLSessionConfiguration.default
        configuration.timeoutIntervalForRequest = 30
        session = URLSession(configuration: configuration, delegate: delegate, delegateQueue: nil)

        webSocketTask = session?.webSocketTask(with: request)
        webSocketTask?.resume()

        // Start receiving messages
        receiveMessage()

        print("[IdiomarkSync] Connecting to \(config.serverURL)")
    }

    /**
     * Disconnect from sync server
     */
    func disconnect() async {
        manuallyClosed = true

        // Cancel timers
        reconnectTimer?.invalidate()
        heartbeatTimer?.invalidate()

        // Close WebSocket
        webSocketTask?.cancel(with: .goingAway, reason: nil)

        state = ClientState(
            connected: false,
            reconnecting: false,
            pendingEvents: offlineQueue.count
        )

        print("[IdiomarkSync] Disconnected")
    }

    // MARK: - Message Sending

    /**
     * Send message to server
     */
    private func send(_ message: ClientSyncMessage) async {
        guard let webSocketTask = webSocketTask else {
            return
        }

        do {
            let data = try JSONEncoder().encode(message)
            let jsonString = String(data: data, encoding: .utf8) ?? "{}"

            let wsMessage = URLSessionWebSocketTask.Message.string(jsonString)
            try await webSocketTask.send(wsMessage)
        } catch {
            if config.queueOfflineEvents {
                // Enforce queue size limit - drop oldest if full (FIFO)
                if offlineQueue.count >= maxQueueSize {
                    offlineQueue.removeFirst()
                    print("[IdiomarkSync] Offline queue full, dropped oldest event")
                }
                offlineQueue.append((message, Date()))
                state.pendingEvents = offlineQueue.count
            }
            print("[IdiomarkSync] Failed to send message: \(error.localizedDescription)")
        }
    }

    /**
     * Flush offline queue when connected
     */
    private func flushOfflineQueue() async {
        guard state.connected, !offlineQueue.isEmpty else {
            return
        }

        for event in offlineQueue {
            await send(event)
        }

        offlineQueue.removeAll()
        state.pendingEvents = 0
    }

    // MARK: - Message Receiving

    /**
     * Receive message from server
     */
    private func receiveMessage() {
        webSocketTask?.receive { [weak self] result in
            guard let self = self else { return }

            switch result {
            case .success(let message):
                switch message {
                case .string(let text):
                    if let data = text.data(using: .utf8) {
                        self.handleMessage(data)
                    }
                case .data(let data):
                    self.handleMessage(data)
                @unknown default:
                    break
                }

                // Continue receiving
                self.receiveMessage()

            case .failure(let error):
                self.handleError(error)
            }
        }
    }

    // MARK: - Message Handling

    /**
     * Handle incoming message from server
     */
    private func handleMessage(_ data: Data) {
        do {
            let message = try JSONDecoder().decode(ServerSyncMessage.self, from: data)

            switch message.type {
            case .fileCreated:
                handleFileCreated(message.payload)
            case .fileUpdated:
                handleFileUpdated(message.payload)
            case .fileDeleted:
                handleFileDeleted(message.payload)
            case .syncPush:
                handleSyncPush(message.payload)
            case .syncConflict:
                handleConflict(message.payload)
            case .presenceOnline:
                handlePresenceOnline(message.payload)
            case .presenceOffline:
                handlePresenceOffline(message.payload)
            default:
                print("[IdiomarkSync] Unknown message type: \(message.type)")
            }
        } catch {
            print("[IdiomarkSync] Failed to decode message: \(error.localizedDescription)")
        }
    }

    /**
     * Handle file created event
     */
    private func handleFileCreated(_ payload: [String: String]?) {
        NotificationCenter.default.post(
            name: NSNotification.Name("IdiomarkFileCreated"),
            object: nil,
            userInfo: payload
        )
    }

    /**
     * Handle file updated event
     */
    private func handleFileUpdated(_ payload: [String: String]?) {
        NotificationCenter.default.post(
            name: NSNotification.Name("IdiomarkFileUpdated"),
            object: nil,
            userInfo: payload
        )
    }

    /**
     * Handle file deleted event
     */
    private func handleFileDeleted(_ payload: [String: String]?) {
        NotificationCenter.default.post(
            name: NSNotification.Name("IdiomarkFileDeleted"),
            object: nil,
            userInfo: payload
        )
    }

    /**
     * Handle sync push event
     */
    private func handleSyncPush(_ payload: [String: String]?) {
        NotificationCenter.default.post(
            name: NSNotification.Name("IdiomarkSyncPush"),
            object: nil,
            userInfo: payload
        )
    }

    /**
     * Handle conflict event
     */
    private func handleConflict(_ payload: [String: String]?) {
        NotificationCenter.default.post(
            name: NSNotification.Name("IdiomarkSyncConflict"),
            object: nil,
            userInfo: payload
        )
    }

    /**
     * Handle presence online event
     */
    private func handlePresenceOnline(_ payload: [String: String]?) {
        NotificationCenter.default.post(
            name: NSNotification.Name("IdiomarkPresenceOnline"),
            object: nil,
            userInfo: payload
        )
    }

    /**
     * Handle presence offline event
     */
    private func handlePresenceOffline(_ payload: [String: String]?) {
        NotificationCenter.default.post(
            name: NSNotification.Name("IdiomarkPresenceOffline"),
            object: nil,
            userInfo: payload
        )
    }

    // MARK: - Connection Event Handlers

    /**
     * Handle connection opened
     */
    private func handleConnectionOpened() {
        state = ClientState(connected: true, reconnecting: false, pendingEvents: offlineQueue.count)

        // Send authentication
        if let token = config.token {
            let authMessage = ClientSyncMessage(type: "auth", payload: ["token": token])
            Task {
                await send(authMessage)
            }
        }

        // Start heartbeat
        startHeartbeat()

        // Flush offline queue
        Task {
            await flushOfflineQueue()
        }

        print("[IdiomarkSync] Connected")
    }

    /**
     * Handle connection closed
     */
    private func handleConnectionClosed() {
        state = ClientState(connected: false, reconnecting: false, pendingEvents: offlineQueue.count)

        // Stop heartbeat
        heartbeatTimer?.invalidate()

        // Attempt reconnection if enabled
        if config.reconnect && !manuallyClosed {
            scheduleReconnect()
        }

        print("[IdiomarkSync] Connection closed")
    }

    /**
     * Handle error
     */
    private func handleError(_ error: Error) {
        print("[IdiomarkSync] Error: \(error.localizedDescription)")

        state = ClientState(connected: false, reconnecting: true, pendingEvents: offlineQueue.count)

        // Attempt reconnection if enabled
        if config.reconnect && !manuallyClosed {
            scheduleReconnect()
        }
    }

    /**
     * Schedule reconnection attempt
     */
    private func scheduleReconnect() {
        reconnectTimer?.invalidate()

        reconnectTimer = Timer.scheduledTimer(withTimeInterval: config.reconnectInterval, repeats: false) { [weak self] _ in
            guard let self = self else { return }

            Task {
                do {
                    try await self.connect()
                } catch {
                    self.scheduleReconnect()
                }
            }
        }
    }

    /**
     * Start heartbeat timer
     */
    private func startHeartbeat() {
        heartbeatTimer?.invalidate()

        heartbeatTimer = Timer.scheduledTimer(withTimeInterval: config.heartbeatInterval, repeats: true) { [weak self] _ in
            guard let self = self, self.state.connected else { return }

            let pingMessage = ClientSyncMessage(type: "ping", payload: nil)
            Task {
                await self.send(pingMessage)
            }
        }
    }

    // MARK: - Public API

    /**
     * Subscribe to channels
     */
    func subscribe(channels: [String], since: Date? = nil) async {
        var payload: [String: Any] = ["channels": channels]
        if let since = since {
            payload["since"] = ISO8601DateFormatter().string(from: since)
        }

        let message = ClientSyncMessage(type: "subscribe", payload: payload)
        await send(message)
    }

    /**
     * Request sync from server
     */
    func syncPull(since: Date?, fileId: String?) async {
        var payload: [String: Any] = [:]

        if let since = since {
            payload["since"] = ISO8601DateFormatter().string(from: since)
        }

        if let fileId = fileId {
            payload["file_id"] = fileId
        }

        let message = ClientSyncMessage(type: "sync:pull", payload: payload.isEmpty ? nil : payload)
        await send(message)
    }

    /**
     * Trigger sync for a file
     */
    func sync(file: SaveResult) {
        let payload: [String: Any] = [
            "id": file.id,
            "version": file.version,
            "etag": file.etag
        ]

        let message = ClientSyncMessage(type: "sync:push", payload: payload)
        Task {
            await send(message)
        }
    }

    // MARK: - Connection State

    /**
     * Check if connected
     */
    var isConnected: Bool {
        return state.connected
    }
}

// ============================================================================
// Errors
// ============================================================================

/**
 * Sync client errors
 */
enum IdiomarkSyncError: Error, LocalizedError {
    case invalidURL
    case handshakeFailed(Int)
    case disconnected(String)

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid sync server URL"
        case .handshakeFailed(let code):
            return "WebSocket handshake failed: \(code)"
        case .disconnected(let message):
            return "Disconnected from server: \(message)"
        }
    }
}
