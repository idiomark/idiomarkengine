# PCP iOS Extensions

iOS extensions for the PCP (Personality Characterization Protocol) mobile SDK.

## Extensions Overview

| Extension | Purpose | Platforms |
|-----------|---------|------------|
| **Widget** | Home Screen & Lock Screen quick access | iOS 16+ |
| **Live Activity** | Dynamic Island & Lock Screen real-time updates | iOS 16.1+ |
| **App Clip** | Quick personality sharing without full app | iOS 14+ |

---

## 1. Widget Extension

### Features

- **Small Widget**: Show active personality with avatar and tone
- **Medium Widget**: Active personality + quick actions (Chat, Switch)
- **Large Widget**: Browse all personalities with quick access
- **Lock Screen**: Circular and rectangular widgets
- **Status Widget**: Shows connection status

### Widget Types

```
PCPWidget              - Main personality widget (all sizes)
PersonalityStatusWidget - Active personality indicator
QuickChatWidget        - Quick personality selector
```

### Deep Links

| URL | Action |
|-----|---------|
| `pcp://chat` | Open chat view |
| `pcp://personalities` | Open personality list |
| `pcp://chat/{id}` | Open chat with specific personality |

### Implementation

```swift
// Start a live activity
let manager = PCPLiveActivityManager()
manager.startActivity(
    personalityId: "casual-dev",
    personalityName: "Casual Developer",
    personalityTone: "friendly"
)

// Update during chat
manager.updateActivity(
    messageCount: 5,
    lastMessage: "How can I help?"
)
```

---

## 2. Live Activity Extension

### Features

- **Dynamic Island**: Expanded and compact views for active chat
- **Lock Screen**: Full banner with personality info and message preview
- **Minimal**: Small indicator when AI is generating
- **Progress**: Shows generation progress during AI responses

### States

| State | Description |
|-------|-------------|
| `idle` | Chat active, no activity |
| `generating` | AI response in progress (with progress bar) |
| `message` | New message received |

### Compact View (Dynamic Island)

```
┌────────────────────────────────────┐
│ 👤 Casual Dev           💬 (5)  │
└────────────────────────────────────┘
```

### Expanded View (Dynamic Island)

```
┌────────────────────────────────────────────────┐
│ 👤 Casual Dev - Friendly    (5)     ↩️  │
│ Last message preview here...              │
│ Generating... ▓▓▓▓░░░░ 50%              │
└────────────────────────────────────────────────┘
```

### Usage Example

```swift
@main
struct YourApp: App {
    @Environment(\.activityID) var activityID

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .onAppear {
            // Start live activity when chat opens
            startLiveActivity()
        }
        .onDisappear {
            // End when chat closes
            endLiveActivity()
        }
    }
}
```

---

## 3. App Clip Extension

### Features

- **Quick Share**: Share personality without installing full app
- **Personality Preview**: View personality tone and tags
- **Deep Linking**: Open from QR codes, NFC, URLs
- **App Store CTAs**: Download full app prompt

### Invoke URLs

| URL | Action |
|-----|---------|
| `pcp://share/personality/{id}` | Pre-select personality for sharing |
| `pcp://chat/{id}` | Open chat with specific personality |
| `pcp://preview/{id}` | Preview personality in app clip |
| `pcp://appclip/complete` | Transition to full app |

### QR Code Example

```
Generate QR: pcp://share/personality/casual-dev

User scans → App Clip opens → "Casual Developer" selected
         ↓
    Share personality card
         ↓
    [Download Full App] prompt
```

### Personality Sharing Format

```
Check out my "Casual Developer" AI personality on PCP!
https://pcp.protocol/personality/casual-dev
```

---

## Installation

### Xcode Setup

1. Add each extension target to your main app project:
   - File → New → Target → Widget Extension
   - File → New → Target → App Clip

2. Configure each extension:
   - Set bundle identifier: `com.yourapp.PCPExtension`
   - Set deployment target: iOS 16.0 (widgets), iOS 14.0 (App Clip)

3. Add capabilities:
   - **App Groups**: Enable sharing between app and extensions
   - **Push Notifications**: Required for Live Activities
   - **Network Outbound**: For API calls

### App Groups

```xml
<!-- Entitlements -->
<key>com.apple.security.application-groups</key>
<array>
    <string>group.com.yourapp.pcp</string>
</array>
```

### Shared UserDefaults

```swift
// Access shared data from app or extension
let sharedDefaults = UserDefaults(suiteName: "group.com.yourapp.pcp")
sharedDefaults?.set(personalityId, forKey: "activePersonality")
```

---

## Configuration Files

### Widget
- [PCPWidget.swift](Widget/PCPWidget.swift) - Widget implementation
- [Info.plist](Widget/Info.plist) - Widget configuration
- [PCPWidget.entitlements](Widget/PCPWidget.entitlements) - Permissions

### Live Activity
- [PCPLiveActivity.swift](LiveActivity/PCPLiveActivity.swift) - Live activity implementation
- [Info.plist](LiveActivity/Info.plist) - Live activity configuration
- [PCPLiveActivity.entitlements](LiveActivity/PCPLiveActivity.entitlements) - Permissions

### App Clip
- [PCPAppClip.swift](AppClip/PCPAppClip.swift) - App clip implementation
- [Info.plist](AppClip/Info.plist) - App clip configuration
- [PCPAppClip.entitlements](AppClip/PCPAppClip.entitlements) - Permissions

---

## Deep Linking

### URL Scheme

Add to your main app's `Info.plist`:

```xml
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLSchemes</key>
        <array>
            <string>pcp</string>
        </array>
        <key>CFBundleURLName</key>
        <string>com.pcp.protocol</string>
    </dict>
</array>
```

### Handle URLs in App

```swift
.onOpenURL { url in
    handleDeepLink(url)
}

func handleDeepLink(_ url: URL) {
    switch url.host {
    case "chat":
        if let personalityId = url.pathComponents.last {
            // Open chat with personality
            openChat(with: personalityId)
        }
    case "personalities":
        // Open personality list
        openPersonalities()
    case "liveactivity":
        // Handle live activity actions
        handleLiveActivityAction(url)
    default:
        break
    }
}
```

---

## Testing

### Widget Preview

```swift
#Preview(as: .systemSmall) {
    PCPWidget()
} timeline: {
    PersonalityEntry(date: Date(), personality: .preview, isActive: true)
}
```

### Live Activity Preview

```swift
#Preview("Compact", as: .dynamicIsland(.compact)) {
    PCPChatActivity()
} content: {
    PCPChatAttributes.ContentState(
        personalityName: "Casual Dev",
        personalityTone: "friendly",
        messageCount: 3,
        lastMessage: "Hello!",
        isGenerating: false,
        progress: 0
    )
} attributes: {
    PCPChatAttributes(personalityId: "casual-dev", personalityName: "Casual Dev")
}
```

### App Clip Testing

1. Build and run App Clip scheme
2. Test with deep links:
   ```bash
   xcrun simctl openurl booted "pcp://share/personality/casual-dev"
   ```

---

## Performance Targets

| Extension | Launch Time | Memory | Size |
|-----------|-------------|---------|------|
| Widget | <400ms | <30MB | <5MB |
| Live Activity | <200ms | <15MB | <2MB |
| App Clip | <2s | <100MB | <10MB |

---

## Design Guidelines

### Widgets

- Use `.regularMaterial` for background
- Support light and dark mode
- Use SF Symbols for icons
- Limit text to 2 lines max

### Live Activities

- Keep animations smooth (60fps)
- Use progress indicators for async operations
- Maintain visual consistency with widgets

### App Clip

- Clear value proposition above the fold
- Prominent "Download" CTA
- Fast load times (<2s)

---

## References

- [Human Interface Guidelines - Widgets](https://developer.apple.com/design/human-interface-guidelines/widgets)
- [Live Activities Documentation](https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities)
- [App Clip Programming Guide](https://developer.apple.com/documentation/app-clips)
