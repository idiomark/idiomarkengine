# Idiomark Android SDK

Native Android SDK for the Personality Characterization Protocol (Idiomark).

## Overview

The Idiomark Android SDK allows Android apps to:

- Load Idiomark profiles from local storage or cloud API
- Parse and validate Idiomark file format
- Inject personality into any text input
- Sync profiles with Idiomark Cloud for cross-device access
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
IdiomarkAndroidSDK/
├── build.gradle.kts
├── settings.gradle.kts
├── idiomark-sdk/
│   ├── build.gradle.kts
│   └── src/main/java/idiomark/sdk/
│       ├── IdiomarkProfile.kt                    # Data models
│       ├── Personality.kt                   # Personality types
│       ├── PersonalityV2.kt                 # V2 experimental types
│       ├── ValidationResult.kt              # Validation types
│       ├── IdiomarkProfileManager.kt             # Profile CRUD
│       ├── IdiomarkCloudSync.kt                  # Cloud API client
│       ├── IdiomarkInjector.kt                   # Text injection
│       ├── security/
│       │   ├── IdiomarkEncryption.kt             # Crypto wrapper
│       │   └── IdiomarkKeyManager.kt             # Secure storage
│       ├── internal/
│       │   ├── IdiomarkCloudApiService.kt        # API interface
│       │   ├── IdiomarkCloudApiServiceImpl.kt    # API implementation
│       │   └── IdiomarkWorkManager.kt            # Background sync
│       └── database/
│           ├── IdiomarkEntity.kt                 # Room entity
│           ├── IdiomarkDao.kt                    # Room DAO
│           ├── IdiomarkDatabase.kt               # Room database
│           └── Converters.kt                # Type converters
├── app/
│   └── src/main/java/idiomark/demo/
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
    implementation(project(":idiomark-sdk"))
}
```

## Usage

### Initialize the SDK

```kotlin
class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()

        // Initialize the profile manager
        IdiomarkProfileManager.getInstance(this)
    }
}
```

### Load a Profile

```kotlin
val profileManager = IdiomarkProfileManager.getInstance(context)

// Load from JSON file
val profile = profileManager.addProfileFromFile("/path/to/profile.idiomark")
```

### Inject Personality

```kotlin
val injector = IdiomarkInjector.getInstance()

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
val cloudConfig = IdiomarkCloudConfig(
    baseUrl = "https://api.idiomark.example.com",
    enableAutoSync = true
)

val cloudSync = IdiomarkCloudSync.getInstance(context, cloudConfig)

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

- `IdiomarkFile` - Main profile structure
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

This SDK is part of the Idiomark project.
