# PCP Android SDK

Native Android SDK for the Personality Characterization Protocol (PCP).

## Overview

The PCP Android SDK allows Android apps to:

- Load PCP profiles from local storage or cloud API
- Parse and validate PCP file format
- Inject personality into any text input
- Sync profiles with PCP Cloud for cross-device access
- Provide personality injection as an Android library/SDK

## Features

- **Profile Management**: Room database for local CRUD operations
- **Cloud Sync**: HTTP client for API integration
- **Personality Injection**: Text processing to add personality context
- **Encryption**: Libsodium wrapper via JNI for secure storage
- **Background Sync**: WorkManager integration
- **Jetpack Compose**: Modern declarative UI support

## Project Structure

```
PCPAndroidSDK/
├── build.gradle.kts
├── settings.gradle.kts
├── pcp-sdk/
│   ├── build.gradle.kts
│   └── src/main/java/pcp/sdk/
│       ├── PCPProfile.kt                    # Data models
│       ├── Personality.kt                   # Personality types
│       ├── PersonalityV2.kt                 # V2 experimental types
│       ├── ValidationResult.kt              # Validation types
│       ├── PCPProfileManager.kt             # Profile CRUD
│       ├── PCPCloudSync.kt                  # Cloud API client
│       ├── PCPInjector.kt                   # Text injection
│       ├── security/
│       │   ├── PCPEncryption.kt             # Crypto wrapper
│       │   └── PCPKeyManager.kt             # Secure storage
│       ├── internal/
│       │   ├── PCPCloudApiService.kt        # API interface
│       │   ├── PCPCloudApiServiceImpl.kt    # API implementation
│       │   └── PCPWorkManager.kt            # Background sync
│       └── database/
│           ├── PCPEntity.kt                 # Room entity
│           ├── PCPDao.kt                    # Room DAO
│           ├── PCPDatabase.kt               # Room database
│           └── Converters.kt                # Type converters
├── app/
│   └── src/main/java/pcp/demo/
│       ├── MainActivity.kt                  # Demo app entry
│       └── ui/
│           ├── screens/                     # Demo screens
│           └── theme/                       # App theme
└── README.md
```

## Technical Requirements

- Kotlin 1.9+
- AndroidX (modern Android UI toolkit)
- Jetpack Compose for declarative UI
- Coroutines + Flow for async operations
- OkHttp for networking
- Room database for local storage
- AndroidX Security for encryption
- WorkManager for background sync

## Installation

Add the SDK to your project:

```gradle
dependencies {
    implementation(project(":pcp-sdk"))
}
```

## Usage

### Initialize the SDK

```kotlin
class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()

        // Initialize the profile manager
        PCPProfileManager.getInstance(this)
    }
}
```

### Load a Profile

```kotlin
val profileManager = PCPProfileManager.getInstance(context)

// Load from JSON file
val profile = profileManager.addProfileFromFile("/path/to/profile.pcp")
```

### Inject Personality

```kotlin
val injector = PCPInjector.getInstance()

val config = InjectionConfig(
    injectEmoji = true,
    modifyPunctuation = true,
    intensity = 0.7f
)

val result = injector.inject(
    text = "Hello, how are you?",
    profile = profile,
    config = config
)
```

### Cloud Sync

```kotlin
val cloudConfig = PCPCloudConfig(
    baseUrl = "https://api.pcp.example.com",
    enableAutoSync = true
)

val cloudSync = PCPCloudSync.getInstance(context, cloudConfig)

// Authenticate
cloudSync.authenticate(AuthCredentials.ApiKey("your-api-key"))

// Sync profiles
cloudSync.sync().collect { progress ->
    when (progress) {
        is SyncProgress.Completed -> { /* Sync complete */ }
        is SyncProgress.Error -> { /* Handle error */ }
        else -> { /* Other progress states */ }
    }
}
```

## Data Classes

The SDK includes full data model support for:

- `PCPFile` - Main profile structure
- `Personality` - Core personality traits (V1)
- `PersonalityV2` - Experimental traits
- `Voice` - Tone and communication style
- `Patterns` - Linguistic patterns
- `Domain` - Expertise domains
- `Value` - Value statements
- `Knowledge` - Knowledge base
- `ValidationResult` - Profile validation

## Sample App

The included demo app showcases:

- Profile management (list, view, import, export)
- Personality injection with configurable options
- Settings for cloud sync and storage
- Jetpack Compose UI

## License

This SDK is part of the PCP Protocol project.
