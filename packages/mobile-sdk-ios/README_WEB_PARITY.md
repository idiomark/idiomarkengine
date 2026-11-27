# Idiomark iOS App - Web-to-Native Transition

> **Status: CODE PRESENT, NEVER COMPILED, UNVERIFIED.** Everything marked "implemented" below means "Swift source exists in this repo." Nothing in this document has been built, run, or verified on a device or simulator. Do not treat any ✅ in the tables as working software.

An intended iOS implementation matching the [Idiomark Web App](../../web/) with the Digital Archeology design system.

> **Brand note:** the Digital Archeology palette used here (#050505 background, cyan/blue/amber, gradients) is not the shipped idiomark.org site brand (Paper #F3EEE4 / Ink #1C1B19 / Seal #B8402A, EB Garamond + IBM Plex Mono). Reconciling the two is an open decision.

## 📱 App Overview

The intended iOS app brings the Idiomark experience to iPhone with native performance and iOS-specific features.

```
┌─────────────────────────────────────────────────┐
│                                                 │
│           EXTRACT MODULE                    │
│           [01 SELECT SOURCES ]             │
│                                                 │
│     ┌───┐ ┌───┐ ┌───┐                      │
│     │GH │ │ X │ │RE │ ...                 │
│     └───┘ └───┘ └───┘                      │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## Features Implemented

Every "implemented" entry below means Swift source exists at the path listed in the project structure. None of it compiles today (`Package.swift` references missing paths) and none of it has been verified.

| Feature | Web | iOS source present | Verified |
|---------|-----|--------------------|----------|
| **Extraction Wizard** | ✅ Multi-step | ✅ `DesignSystem/ExtractionWizard.swift` | ❌ never compiled |
| **Platform Selection** | ✅ Grid | ✅ LazyVGrid in wizard source | ❌ never compiled |
| **OAuth Flows** | ✅ Web redirect | ✅ ASWebAuthenticationSession in wizard source | ❌ never compiled |
| **Results Visualization** | ✅ Canvas | ✅ SwiftUI shapes in `DesignSystem/IdiomarkVisualizations.swift` | ❌ never compiled |
| **Voice Radar Chart** | ✅ Canvas | ✅ Native drawing source | ❌ never compiled |
| **Domain Bar Chart** | ✅ HTML/CSS | ✅ SwiftUI animation source | ❌ never compiled |
| **Values Word Cloud** | ✅ CSS | ✅ FlowLayout source | ❌ never compiled |
| **Knowledge Graph** | ✅ Canvas | ✅ Native rendering source | ❌ never compiled |
| **Widgets** | ❌ N/A | ✅ `Extensions/Widget/IdiomarkWidget.swift` | ❌ never compiled |
| **Live Activities** | ❌ N/A | ✅ `Extensions/LiveActivity/IdiomarkLiveActivity.swift` | ❌ never compiled |
| **App Clip** | ❌ N/A | ✅ `Extensions/AppClip/IdiomarkAppClip.swift` | ❌ never compiled |
| **Viral Sharing** | ❌ N/A | ✅ `Features/ViralSharing/` (battle, QR, card generator) | ❌ never compiled |

---

## Project Structure

```
packages/mobile-sdk-ios/
├── Sources/
│   ├── IdiomarkSDK.swift                    # Main SDK
│   ├── Storage/
│   │   └── StorageClient.swift        # File operations
│   ├── Sync/
│   │   └── IdiomarkSync.swift              # WebSocket sync
│   └── Inference/
│       └── IdiomarkInference.swift         # AI responses
│
├── DesignSystem/
│   ├── IdiomarkTheme.swift                 # canonical site palette (paper/ink/seal)
│   ├── IdiomarkComponents.swift            # UI components
│   ├── IdiomarkVisualizations.swift        # Charts & graphs
│   └── ExtractionWizard.swift         # Multi-step extraction
│
├── Extensions/
│   ├── Widget/                       # Home screen widgets
│   ├── LiveActivity/                 # Dynamic Island
│   └── AppClip/                      # Quick personality sharing
│
└── Features/
    └── ViralSharing/                 # Battle, QR codes
```

---

## Design System

### Colors (canonical idiomark.org theme, resolved 2026-11-26)

```swift
// Seal accent (flat — both gradient stops identical, no gradients per brand rules)
LinearGradient(
    colors: [IdiomarkTheme.Colors.cyan, IdiomarkTheme.Colors.blue],  // seal #B8402A → seal-deep values
    startPoint: .topLeading,
    endPoint: .bottomTrailing
)

// Seal accent
Color(red: 0.722, green: 0.251, blue: 0.165)  // #B8402A

// Backgrounds (paper)
Color(red: 0.953, green: 0.933, blue: 0.894)  // #F3EEE4 paper
Color(red: 0.922, green: 0.894, blue: 0.839)  // #EBE4D6 paper-deep
```

### Typography

```swift
// IBM Plex Mono (matching web)
Font.system(size: 16, family: .monospaced)

// System fallback
Font.system(size: 16, weight: .regular)
```

### Components

| Component | Usage |
|-----------|-------|
| `IdiomarkButton` | Primary/secondary/outline/ghost styles |
| `IdiomarkCard` | Card with gradient border |
| `IdiomarkInput` | Text field with focus state |
| `IdiomarkBadge` | Success/warning/amber styles |
| `IdiomarkAvatar` | Circular avatar with gradient |
| `VoiceRadarChart` | Pentagon radar chart |
| `DomainBarChart` | Horizontal expertise bars |
| `ValuesWordCloud` | Tag cloud with FlowLayout |
| `KnowledgeGraph` | Network visualization |

---

## Extraction Wizard Flow

### Step 1: Platform Selection

```
┌────────────────────────────────────────────┐
│             [ SELECT DATA SOURCES ]      │
│                                             │
│  Choose platforms to extract              │
│  personality from...                     │
│                                             │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐        │
│  │ GH │ │  X │ │ RE │ │... │        │
│  └────┘ └────┘ └────┘ └────┘        │
│                                             │
└─────────────────────────────────────────────┘
```

### Step 2: Authentication

```
┌────────────────────────────────────────────┐
│            [ AUTHENTICATE PLATFORMS ]    │
│                                             │
│  ┌─────────────────────────────┐       │
│  │ GitHub                        │       │
│  │ 👤 [johndoe]           │       │
│  │ [OAuth: Connect]         │       │
│  └─────────────────────────────┘       │
│                                             │
│  ┌─────────────────────────────┐       │
│  │ X/Twitter                     │       │
│  │ [API Key: _____________] │       │
│  └─────────────────────────────┘       │
│                                             │
│         [← BACK]  [CONTINUE →]        │
└─────────────────────────────────────────────┘
```

### Step 3: Options

```
┌────────────────────────────────────────────┐
│            [ CONFIGURE EXTRACTION ]      │
│                                             │
│  Sample Size:  ◉100  ◉500  ◉1000      │
│  Date Range:   ◉30d  ◉90d  ◉180d       │
│  Filename:    [personality.idiomark.json]    │
│                                             │
│  [SUMMARY]                                 │
│  ┌─────────────────────────────┐       │
│  │ Platforms: GitHub, X            │       │
│  │ Sample: 500 posts                │       │
│  │ Time: Last 90 days                │       │
│  │ Output: personality.idiomark.json      │       │
│  └─────────────────────────────┘       │
│                                             │
│         [← BACK]  [EXTRACT.Idiomark]       │
└─────────────────────────────────────────────┘
```

### Step 4: Processing

```
┌────────────────────────────────────────────┐
│            [ EXTRACTING PERSONALITY ]   │
│                                             │
│           ░░░░░░░░░░░░                   │
│                                             │
│                 🧠                           │
│          Extracting Your                  │
│          Digital Self                      │
│                                             │
│           THIS MAY TAKE A MOMENT...        │
│                                             │
│         ████████░░░░ 80%                 │
│                                             │
│  [  ✓ FETCHING ]                         │
│  [  • ANALYZING ]                        │
│  [    • GENERATING ]                      │
│                                             │
└─────────────────────────────────────────────────────┘
```

---

## Visualizations

### Voice Radar Chart

- Pentagon shape matching web's canvas version
- Animated data polygon with spring animations
- Grid overlay with concentric circles
- Axis labels for each metric

### Domain Bar Chart

- Horizontal bars with gradient fills
- Confidence percentage display
- Color-coded by expertise level
- Animated width on appear

### Values Word Cloud

- Flex FlowLayout for responsive tag arrangement
- Font size based on confidence score
- Color by sentiment (green/gray/red)
- Rounded badges with background

### Knowledge Graph

- Circular node layout
- Connection lines between related topics
- Scale animation on appear
- Spring animations for interactions

---

## Extensions

The layouts below are the design intent expressed in the extension source files. They have never been rendered on a device.

### Widgets

| Size | Content |
|------|----------|
| Small | Active personality avatar |
| Medium | Personality + quick actions (Chat, Switch) |
| Large | All personalities with quick access |
| Lock Screen Circular | Active personality indicator |
| Lock Screen Rectangular | Personality name + tone |

### Live Activity

| State | Dynamic Island | Lock Screen |
|-------|---------------|-------------|
| Idle | Avatar only | Banner with personality |
| Generating | Avatar + spinner | Progress bar |
| Has Messages | Avatar + badge | Message preview |

### App Clip

- Personality selection cards
- Quick share sheet
- "Download Full App" CTA
- Deep linking support

---

## Viral Features

### Personality Battle

- Side-by-side personality comparison
- Tap to vote interface
- Winner declaration with stats
- Infinite replay loop

### QR Codes

- Personality logo embedded
- Instant load on scan
- 512x512 high resolution
- Works with all camera apps

### Share Cards

- Gradient backgrounds (3 styles)
- Personality stats display
- Social metadata (Twitter cards)
- Downloadable as PNG

---

## API Integration

### Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `GET /api/platforms` | Load available platforms |
| `POST /api/extract` | Start extraction job |
| `GET /api/jobs/{id}` | Poll job status |
| `POST /api/validate` | Validate Idiomark file |

### OAuth Handling

```swift
// X/Twitter OAuth
ASWebAuthenticationSession()
    .start("https://api.twitter.com/oauth/authorize")

// GitHub OAuth
ASWebAuthenticationSession()
    .start("https://github.com/login/oauth")
```

---

## Navigation Structure

```
TabView
├── Home/Landing
├── Extract (Wizard)
│   ├── Step 1: Platforms
│   ├── Step 2: Auth
│   ├── Step 3: Options
│   └── Step 4: Processing
├── Results/[jobId]
│   ├── Overview
│   ├── Voice (Radar)
│   ├── Domains (Bars)
│   ├── Values (Word Cloud)
│   └── Knowledge (Graph)
├── Chat
├── Hall of Fame
├── Bounties
└── Settings
```

---

## Deep Links

| URL Pattern | Action |
|------------|--------|
| `idiomark://extract` | Start extraction wizard |
| `idiomark://results/{jobId}` | View personality results |
| `idiomark://chat/{personalityId}` | Open chat with personality |
| `idiomark://battle/{personalityId}` | Start personality battle |
| `idiomark://share/{personalityId}` | Share personality card |
| `idiomark://p/{personalityId}` | Load personality (App Clip) |

---

## Performance Targets

Targets only. None of the "iOS Implementation" figures have been measured (the app has never run).

| Metric | Target | iOS Implementation |
|--------|--------|-------------------|
| Launch Time | <2s | View code splitting |
| Frame Rate | 60fps | SwiftUI animations |
| Memory | <200MB (iPhone) | LazyVGrid, paging |
| App Size | <200MB (download) | Modular architecture |

---

## Required iOS Capabilities

| Capability | Usage |
|------------|-------|
| Network | API calls, sync |
| Photo Library | Import/export Idiomark files |
| Camera | Scan personality QR codes |
| Face ID | Unlock personality editing |
| Widgets | Home screen extensions |
| Live Activities | Dynamic Island, Lock Screen |
| App Clips | Quick personality sharing |
| Background Tasks | Sync, extraction processing |
| Push Notifications | Sync completion, extraction ready |
| Group Activities | Multi-personality chat |

---

## Build Configuration

Actual `Package.swift` (abridged; note the `IdiomarkSDK` target declares `resources: [.process("Resources")]` but `Sources/Resources` does not exist, and the `.testTarget` points at a missing `Tests/` directory — both break the build):

```swift
// Package.swift
Package(
    name: "Idiomark",
    platforms: [
        .iOS(.v15),
        .macOS(.v12)
    ],
    products: [
        .library(name: "IdiomarkSDK", targets: ["IdiomarkSDK"]),
        .executable(name: "IdiomarkApp", targets: ["IdiomarkApp"])
    ],
    targets: [
        .target(name: "IdiomarkSDK", path: "Sources"),
        .target(name: "DesignSystem", dependencies: ["IdiomarkSDK"], path: "DesignSystem"),
        .target(name: "IdiomarkApp", dependencies: ["IdiomarkSDK", "DesignSystem"], path: "App"),
        .target(name: "IdiomarkWidget", path: "Extensions/Widget"),
        .target(name: "IdiomarkLiveActivity", path: "Extensions/LiveActivity"),
        .target(name: "IdiomarkAppClip", path: "Extensions/AppClip"),
        .target(name: "ViralSharing", path: "Features/ViralSharing"),
        .testTarget(name: "IdiomarkSDKTests", path: "Tests") // path missing on disk
    ]
)
```

---

## Next Steps

### Immediate
- [ ] Test on physical device
- [ ] Verify all visualizations match web
- [ ] Complete OAuth flows for all platforms
- [ ] Test Widget rendering

### Future Enhancements
- [ ] Core Data local caching
- [ ] Background fetch for sync
- [ ] Share Sheet for all platforms
- [ ] Haptic feedback throughout
- [ ] Voice-over for accessibility
- [ ] iPad-optimized layouts

---

## Web Parity

The iOS source is written to target feature parity with the web app plus native-only features. This has never been demonstrated:

| Web Feature | iOS Implementation |
|------------|-------------------|
| Extraction wizard | `ExtractionWizard.swift` |
| Platform grid | LazyVGrid with platform cards |
| OAuth flows | ASWebAuthenticationSession |
| Progress bar | SwiftUI AnimatableShape |
| Results page | Tab with all visualizations |
| Radar chart | `VoiceRadarChart` (native) |
| Bar chart | `DomainBarChart` (native) |
| Word cloud | `ValuesWordCloud` (FlowLayout) |
| Knowledge graph | `KnowledgeGraph` (native) |

### iOS-Only Features (Not on Web)

All items below are unverified source, not shipped features:

1. **Home Screen Widgets** - Quick personality access from home screen
2. **Live Activities** - Dynamic Island personality indicator
3. **App Clip** - Share personality without full app
4. **Personality Battle** - Native voting game
5. **QR Code Generation** - Instant personality loading
6. **Push Notifications** - Real-time sync alerts
7. **Face ID** - Secure personality editing
8. **Haptic Feedback** - Tactile interactions
9. **Share Sheet** - Native iOS sharing
10. **Dynamic Type** - Adjustable text sizes
