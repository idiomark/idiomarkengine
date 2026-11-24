// swift-tools-version: 5.9
// The swift-tools-version declares the minimum version of Swift required to build this package.

import PackageDescription

let package = Package(
    name: "Idiomark",
    platforms: [
        .iOS(.v15),
        .macOS(.v12)
    ],
    products: [
        // SDK Library
        .library(
            name: "IdiomarkSDK",
            targets: ["IdiomarkSDK"]
        ),
        // App (for development/testing)
        .executable(
            name: "IdiomarkApp",
            targets: ["IdiomarkApp"]
        )
    ],
    dependencies: [
        // No external dependencies required
        // CryptoKit is part of iOS 13+
        // Combine is part of iOS 13+
        // NaturalLanguage is part of iOS 13+
        // LocalAuthentication is part of iOS 13+
    ],
    targets: [
        // Core SDK
        .target(
            name: "IdiomarkSDK",
            dependencies: [],
            path: "Sources",
            resources: [.process("Resources")]
        ),
        // Design System (depends on SDK for types)
        .target(
            name: "DesignSystem",
            dependencies: ["IdiomarkSDK"],
            path: "DesignSystem"
        ),
        // Demo App
        .target(
            name: "IdiomarkApp",
            dependencies: ["IdiomarkSDK", "DesignSystem"],
            path: "App"
        ),
        // Extensions
        .target(
            name: "IdiomarkWidget",
            dependencies: ["IdiomarkSDK", "DesignSystem"],
            path: "Extensions/Widget"
        ),
        .target(
            name: "IdiomarkLiveActivity",
            dependencies: ["IdiomarkSDK", "DesignSystem"],
            path: "Extensions/LiveActivity"
        ),
        .target(
            name: "IdiomarkAppClip",
            dependencies: ["IdiomarkSDK", "DesignSystem"],
            path: "Extensions/AppClip"
        ),
        // Features
        .target(
            name: "ViralSharing",
            dependencies: ["IdiomarkSDK", "DesignSystem"],
            path: "Features/ViralSharing"
        ),
        // Tests
        .testTarget(
            name: "IdiomarkSDKTests",
            dependencies: ["IdiomarkSDK"],
            path: "Tests"
        )
    ]
)
