# Idiomark iOS SDK

The native iOS SDK for the Personality Characterization Protocol (Idiomark). This SDK allows mobile apps to load Idiomark profiles, parse and validate the Idiomark file format, inject personality into text, and sync profiles with the Idiomark Cloud for cross-device access.

## Features

- **Idiomark Profile Model** - Complete Swift structs matching the Idiomark file schema
- **Profile Manager** - CRUD operations for local profile management
- **Cloud Sync Client** - HTTP client for Idiomark Cloud API integration
- **Personality Injector** - Text processing to inject personality into any text
- **Encryption Service** - AES-GCM encryption using CryptoKit for secure storage
- **Keychain Integration** - Secure credential and token storage
- **Utility Extensions** - String, Date, and Data extensions for common operations

## Requirements

- iOS 15.0+
- macOS 12.0+ (for Mac Catalyst)
- Swift 5.9+
- Xcode 14.0+

## Installation

### Swift Package Manager

Add the Idiomark SDK to your project via Swift Package Manager:

```swift
dependencies: [
    .package(
        url: "https://github.com/idiomark/idiomarkengine/mobile-sdk-ios.git",
        from: "1.0.0"
    )
]
```

### Manual Installation

1. Clone the repository
2. Drag the `IdiomarkSDK` folder into your Xcode project
3. Make sure "Copy items if needed" is checked
4. Add the framework to your target

## Quick Start

### 1. Initialize the SDK

```swift
import SwiftUI
import IdiomarkSDK

@main
struct YourApp: App {
    @StateObject private var sdk = IdiomarkSDK.shared

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .task {
            await sdk.initialize()
        }
    }
}
```

### 2. Create a Profile

```swift
let profile = IdiomarkProfile(
    idiomark: "1.0.0",
    id: UUID().uuidString,
    created: Date(),
    updated: Date(),
    metadata: IdiomarkMetadata(
        entity: IdiomarkEntity(
            name: "John Doe",
            type: .human,
            sources: ["twitter", "github"]
        )
    ),
    personality: Personality(...)
)
```

### 3. Save and Load Profiles

```swift
// Initialize the profile manager
let profileManager = IdiomarkProfileManager()

// Save a profile
try await profileManager.saveProfile(profile)

// Load all profiles
let profiles = try await profileManager.loadProfiles()

// Set active profile
try profileManager.setActiveProfile(id: profile.id)
```

### 4. Inject Personality into Text

```swift
// Get the active profile
guard let profile = profileManager.getActiveProfile(),
      let personality = profile.personality else {
    return
}

// Create injector
let injector = IdiomarkInjector(personality: personality)

// Inject personality into text
let input = "Hello, how are you?"
let output = injector.inject(into: input)

// Or generate a response
let response = injector.generateResponse(to: input)
```

### 5. Cloud Sync

```swift
// Initialize cloud sync
let cloudSync = IdiomarkCloudSync()

// Authenticate
try await cloudSync.authenticate(email: "user@example.com", password: "password")

// Sync profiles
try await profileManager.syncToCloud()

// Fetch from cloud
let cloudProfiles = try await profileManager.fetchFromCloud()
```

### 6. Encryption

```swift
// Initialize encryption service
let encryption = IdiomarkEncryptionService()

// Encrypt a profile
let encryptedProfile = try await encryption.encryptProfile(profile)

// Decrypt a profile
let decryptedProfile = try await encryption.decryptProfile(encryptedProfile)
```

## Architecture

The SDK is organized into the following modules:

### Core Models (`IdiomarkProfile.swift`)

- `IdiomarkProfile` - Main profile structure
- `Personality` - Core personality traits
- `Voice` - Voice characteristics
- `Patterns` - Communication patterns
- `Domain`, `Value`, `Knowledge` - Supporting models

### Profile Manager (`IdiomarkProfileManager.swift`)

- `IdiomarkProfileManager` - CRUD operations for profiles
- `IdiomarkProfileStorage` - Local file-based storage

### Cloud Sync (`IdiomarkCloudSync.swift`)

- `IdiomarkCloudSync` - REST API client
- Authentication and token management
- Profile synchronization

### Personality Injector (`IdiomarkInjector.swift`)

- `IdiomarkInjector` - Text transformation engine
- Tone adjustment
- Emoji and punctuation injection

### Encryption (`IdiomarkEncryption.swift`)

- `IdiomarkEncryptionService` - AES-GCM encryption
- `IdiomarkKeyManager` - Secure key management

### Keychain (`IdiomarkKeychain.swift`)

- `IdiomarkKeychainService` - iOS Keychain wrapper
- Biometric authentication support
- Token storage

### Extensions

- `StringExtensions` - String utilities
- `DateExtensions` - Date formatting and manipulation
- `DataExtensions` - Data encoding and hashing

## Usage Examples

### Profile Validation

```swift
let profile = IdiomarkProfile(...)

// Check if valid
if profile.isValid {
    print("Profile is valid")
}

// Get validation errors
if let errors = profile.validationErrors {
    print("Errors: \(errors.joined(separator: ", "))")
}
```

### Profile Search

```swift
// Search by name or entity
let results = profileManager.searchProfiles(query: "developer")

// Filter by type
let humans = profileManager.filterProfiles(by: .human)

// Sort by confidence
let sorted = profileManager.sortByConfidence(ascending: false)
```

### Profile Import/Export

```swift
// Import from JSON data
if let url = Bundle.main.url(forResource: "profile", withExtension: "json"),
   let data = try? Data(contentsOf: url) {
    let profile = try await profileManager.importProfile(from: data)
}

// Export to JSON
let jsonData = try await profileManager.exportProfile(id: profile.id)
```

### Personality Injection with Custom Config

```swift
let config = IdiomarkInjectorConfig(
    strength: 0.8,
    enableEmoji: true,
    enablePunctuation: true,
    enableCapitalization: true
)

let injector = IdiomarkInjector(
    personality: personality,
    config: config
)

let result = injector.inject(into: input)
```

### Encryption with Password Derivation

```swift
let encryption = IdiomarkEncryptionService()

// Derive key from password
let (key, salt) = try encryption.deriveKey(
    from: "secure-password",
    salt: nil
)

// Store salt for later use
UserDefaults.standard.set(salt, forKey: "encryption_salt")
```

### Keychain Operations

```swift
let keychain = IdiomarkKeychainService.default

// Store auth token
try keychain.storeAuthToken("your-token-here")

// Retrieve token
let token = try keychain.getAuthToken()

// Check biometric availability
if keychain.isBiometricAvailable {
    let type = keychain.biometricType // .faceID or .touchID

    // Store with biometric protection
    try keychain.setWithBiometrics(
        key: .encryptionKey,
        value: sensitiveData,
        prompt: "Authenticate to access encryption key"
    )
}
```

## Error Handling

The SDK uses specific error types for each module:

```swift
// Profile errors
enum IdiomarkProfileError: Error {
    case profileNotFound(String)
    case validationFailed([String])
    case saveFailed(String)
    // ...
}

// Cloud sync errors
enum IdiomarkCloudError: Error {
    case authenticationFailed(String)
    case profileNotFound(String)
    case httpError(statusCode: Int)
    // ...
}

// Encryption errors
enum IdiomarkEncryptionError: Error {
    case keyNotAvailable
    case decryptionFailed(String)
    // ...
}
```

## Security Best Practices

1. **Always use encryption** for storing sensitive profiles
2. **Store tokens in Keychain**, never in UserDefaults
3. **Enable biometric authentication** for sensitive operations
4. **Use HTTPS** for all network communications
5. **Validate all profiles** before processing
6. **Implement proper error handling** for security-related failures

## Testing

The SDK includes comprehensive tests:

```bash
swift test --enable-code-coverage
```

## Demo App

A full-featured demo app is included to showcase SDK capabilities:

- Profile management (CRUD)
- Personality injection demo
- Cloud sync with authentication
- Settings and preferences
- Debug information

## Platform Support

- iOS 15.0+
- macOS 12.0+ (Mac Catalyst)
- Swift 5.9+

## Dependencies

No external dependencies! The SDK uses only Apple frameworks:

- Foundation
- SwiftUI
- Combine
- CryptoKit
- NaturalLanguage
- LocalAuthentication

## Contributing

Contributions are welcome! Please read our contributing guidelines and submit pull requests to the main repository.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

- Documentation: [https://docs.idiomark.protocol](https://docs.idiomark.protocol)
- Issues: [https://github.com/idiomark/idiomarkengine/mobile-sdk-ios/issues](https://github.com/idiomark/idiomarkengine/mobile-sdk-ios/issues)
- Discord: [https://discord.gg/idiomark](https://discord.gg/idiomark)

## Roadmap

- [ ] Full V2 personality support
- [ ] Real-time streaming responses
- [ ] Offline-first architecture
- [ ] Widget and AppClip extensions
- [ ] Core ML integration for local inference
- [ ] Apple Watch companion app

## Changelog

### 1.0.0 (Current)

- Initial release
- Core profile model matching Idiomark 1.0.0 spec
- Profile manager with local storage
- Cloud sync client
- Personality injector
- Encryption service with CryptoKit
- Keychain integration
- Utility extensions
- Demo app

---

Made with ❤️ by the Idiomark team
