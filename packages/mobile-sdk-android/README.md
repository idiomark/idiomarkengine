# Idiomark SDK for Android

> **Status: SDK SOURCE ONLY, NEVER COMPILED, UNVERIFIED.** This package is a pure Kotlin SDK (storage / sync / inference) — there is no app UI here. It has never been built on Gradle or run on a device. `build.gradle.kts` is not currently valid (dependency coordinates like `implementation("androidx.core.ktx")` lack versions/group IDs, and the plugins mix `com.android.library` with `kotlin("jvm")`), so the first build will require fixing the build file. Nothing is published to Maven Central or any other registry; the installation coordinates below are aspirational.

[![Kotlin](https://img.shields.io/badge/Kotlin-1.9-orange.svg)](https://kotlinlang.org)
[![Android](https://img.shields.io/badge/API-26%2B-blue.svg)](https://android.com)
[![License](https://img.shields.io/badge/license-BUSL%201.1-green.svg)](../../LICENSE)

The Android SDK for the [Idiomark](https://github.com/idiomark/idiomarkengine) - Personality Characterization Protocol for AI personality representation.

Note: `build.gradle.kts` sets `minSdk = 26`; the API-21 badge above is stale and the SDK has never been exercised on any API level.

## Features

- 🗂️ **Storage** - Store and retrieve Idiomark personality files
- 🔄 **Sync** - Real-time WebSocket synchronization
- 🤖 **Inference** - Generate personality-powered AI responses
- 🔒 **Secure** - Client-side encryption support
- 📱 **Native** - Pure Kotlin with coroutines
- 📊 **StateFlow** - Reactive state management

## Requirements

- Android API 26+ (per `build.gradle.kts` `minSdk`; unverified — never built)
- Kotlin 1.9+
- Gradle 8.0+

## Installation

Not possible yet — the SDK has never been published to any artifact repository. The Gradle/Maven coordinates below describe the intended API; today the only option is to vendor the source from `src/main/java/xyz/idiomark/sdk/` (after fixing `build.gradle.kts`).

### Gradle (intended)

```kotlin
dependencies {
    implementation("xyz.idiomark:sdk:1.0.0")
}
```

### Maven (intended)

```xml
<dependency>
    <groupId>xyz.idiomark</groupId>
    <artifactId>sdk</artifactId>
    <version>1.0.0</version>
</dependency>
```

## Quick Start

```kotlin
import xyz.idiomark.sdk.IdiomarkSDK

// Load a personality
lifecycleScope.launch {
    val file = IdiomarkSDK.load("personality-id")
    file?.let {
        println("Loaded: ${it.personality?.voice?.tone?.primary}")
    }
}

// Generate a response
lifecycleScope.launch {
    val response = IdiomarkSDK.respond(
        message = "What's your opinion on Kotlin?",
        personalityId = "personality-id"
    )
    println(response)
}

// Start sync
IdiomarkSDK.startSync()
```

## Configuration

```kotlin
// Configuration is handled via the singleton object
// Default values are provided but can be customized
```

## Usage

### Loading Personalities

```kotlin
val file = IdiomarkSDK.load("personality-id")
file?.let {
    println("Voice: ${it.personality?.voice?.tone?.primary}")
    println("Domains: ${it.personality?.domains?.map { d -> d.name }}")
}
```

### Saving Personalities

```kotlin
lifecycleScope.launch {
    val file = IdiomarkFile(
        idiomark = "1.0.0",
        id = UUID.randomUUID().toString(),
        created = Date(),
        updated = Date(),
        metadata = IdiomarkMetadata(
            entity = IdiomarkEntityType.HUMAN,
            sources = listOf("twitter"),
            extractedAt = Date(),
            sampleSize = 1000,
            extractor = "idiomark-cli@1.0.0"
        ),
        personality = personality,
        signature = null
    )

    val result = IdiomarkSDK.save(file)
    println("Saved: ${result.id}")
}
```

### Generating Responses

```kotlin
lifecycleScope.launch {
    val response = IdiomarkSDK.respond(
        message = "Tell me about yourself",
        personalityId = "personality-id"
    )
    println("Response: $response")
}
```

### Sync Control

```kotlin
// Start automatic sync
IdiomarkSDK.startSync()

// Stop sync
IdiomarkSDK.stopSync()

// Observe sync state
lifecycleScope.launch {
    IdiomarkSDK.state.collect { state ->
        println("Connected: ${state.connected}")
        println("Pending events: ${state.pendingEvents}")
    }
}
```

### Setting Active Personality

```kotlin
// Set active personality for inference
IdiomarkSDK.setPersonality(personality)

// Clear active personality
IdiomarkSDK.clearPersonality()
```

## Observing State

The SDK uses Kotlin StateFlow for reactive state management:

```kotlin
// In a ViewModel or Activity
lifecycleScope.launch {
    IdiomarkSDK.state.collect { state ->
        when {
            state.connected -> binding.status.text = "Connected"
            state.reconnecting -> binding.status.text = "Reconnecting..."
            else -> binding.status.text = "Disconnected"
        }
    }
}
```

### In Activity/Fragment

```kotlin
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Observe state
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                IdiomarkSDK.state.collect { state ->
                    updateUI(state)
                }
            }
        }
    }
}
```

### In Compose

```kotlin
@Composable
fun IdiomarkScreen() {
    val state by IdiomarkSDK.state.collectAsState()

    Column {
        if (state.connected) {
            Text("● Connected", color = Color.Green)
        }

        Text("Pending: ${state.pendingEvents} events")
    }
}
```

## Callbacks

```kotlin
// File change callback
IdiomarkSDK.onFileChanged = { file ->
    println("File changed: ${file.id}")
}

// Sync complete callback
IdiomarkSDK.onSyncComplete = { result ->
    if (result.success) {
        println("Synced ${result.fileCount} files")
    }
}

// Error callback
IdiomarkSDK.onError = { error ->
    println("Error: ${error.message}")
}
```

## Models

### IdiomarkFile

```kotlin
data class IdiomarkFile(
    val idiomark: String,          // Protocol version
    val id: String,           // Unique ID
    val created: Date,        // Creation time
    val updated: Date,        // Last update
    val metadata: IdiomarkMetadata?,
    val personality: Personality?,
    val signature: String?    // Digital signature
)
```

### Personality

```kotlin
data class Personality(
    val voice: Voice?,                    // Tone & style
    val patterns: Patterns?,              // Communication patterns
    val domains: List<Domain>?,           // Expertise areas
    val values: List<Value>?,             // Beliefs & values
    val knowledge: Knowledge?             // Topics & mentions
)
```

### IdiomarkState

```kotlin
data class IdiomarkState(
    val connected: Boolean,
    val reconnecting: Boolean,
    val pendingEvents: Int,
    val activePersonalityId: String?
)
```

## Error Handling

```kotlin
try {
    val response = IdiomarkSDK.respond(
        message = "Hello!",
        personalityId = "personality-id"
    )
} catch (e: Exception) {
    when (e) {
        is StorageError.NetworkError -> {
            // Handle network error
        }
        is StorageError.AuthenticationError -> {
            // Handle auth error
        }
        else -> {
            // Handle other errors
        }
    }
}
```

## Service Managers

### Storage

```kotlin
val storage = IdiomarkSDK.storage

// Read file
val file = storage.get("file-id")

// Write file
val result = storage.create(file)

// Delete file
storage.delete("file-id")

// List files
val files = storage.list()
```

### Sync

```kotlin
val sync = IdiomarkSDK.sync

// Connect
sync.connect()

// Disconnect
sync.disconnect()

// Subscribe
sync.subscribe("idiomark:file-id")

// Update presence
sync.updatePresence("online")
```

### Inference

```kotlin
val inference = IdiomarkSDK.inference

// Set personality
inference.setPersonality(personality)

// Generate response
val response = inference.respond(
    message = "Hello!",
    personalityId = "file-id"
)
```

## ProGuard/R8

Add to your `proguard-rules.pro`:

```proguard
# Idiomark SDK
-keep class xyz.idiomark.sdk.** { * }
-keepclassmembers class xyz.idiomark.sdk.models.** { * }
-dontwarn xyz.idiomark.sdk.**
```

## Dependencies

Intended dependencies (not yet declared correctly in `build.gradle.kts`):

```kotlin
implementation("com.squareup.okhttp3:okhttp:4.12.0")
implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3")
```

## Documentation

The referenced API docs do not exist yet:
- `docs/API.md` — missing
- `docs/Examples.md` — missing

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Repository is licensed under BUSL-1.1 — see the root [LICENSE](../../LICENSE). There is no LICENSE file inside this package.

## Support

- GitHub Issues: [idiomark/idiomarkengine](https://github.com/idiomark/idiomarkengine/issues)
