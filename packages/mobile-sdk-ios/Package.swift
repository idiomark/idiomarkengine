// swift-tools-version: 5.9
// The swift-tools-version declares the minimum version of Swift required to build this package.

import PackageDescription

let package = Package(
    name: "PCP",
    platforms: [
        .iOS(.v15),
        .macOS(.v12)
    ],
    products: [
        // SDK Library
        .library(
            name: "PCPSDK",
            targets: ["PCPSDK"]
        ),
        // App (for development/testing)
        .executable(
            name: "PCPApp",
            targets: ["PCPApp"]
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
            name: "PCPSDK",
            dependencies: [],
            path: "Sources",
            resources: [.process("Resources")]
        ),
        // Design System (depends on SDK for types)
        .target(
            name: "DesignSystem",
            dependencies: ["PCPSDK"],
            path: "DesignSystem"
        ),
        // Demo App
        .target(
            name: "PCPApp",
            dependencies: ["PCPSDK", "DesignSystem"],
            path: "App"
        ),
        // Extensions
        .target(
            name: "PCPWidget",
            dependencies: ["PCPSDK", "DesignSystem"],
            path: "Extensions/Widget"
        ),
        .target(
            name: "PCPLiveActivity",
            dependencies: ["PCPSDK", "DesignSystem"],
            path: "Extensions/LiveActivity"
        ),
        .target(
            name: "PCPAppClip",
            dependencies: ["PCPSDK", "DesignSystem"],
            path: "Extensions/AppClip"
        ),
        // Features
        .target(
            name: "ViralSharing",
            dependencies: ["PCPSDK", "DesignSystem"],
            path: "Features/ViralSharing"
        ),
        // Tests
        .testTarget(
            name: "PCPSDKTests",
            dependencies: ["PCPSDK"],
            path: "Tests"
        )
    ]
)
