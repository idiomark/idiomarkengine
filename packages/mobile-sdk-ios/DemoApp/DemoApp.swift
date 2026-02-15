//
//  PCPDemoApp.swift
//  PCP Demo App
//
//  A SwiftUI demo showcasing PCP SDK functionality
//

import SwiftUI

@main
struct PCPDemoApp: App {
    @StateObject private var sdkManager = SDKManager.shared

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(sdkManager)
                .onAppear {
                    // Initialize SDK on app launch
                    sdkManager.initialize()
                }
        }
    }
}
