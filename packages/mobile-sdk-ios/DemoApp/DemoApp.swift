//
//  IdiomarkDemoApp.swift
//  Idiomark Demo App
//
//  A SwiftUI demo showcasing Idiomark SDK functionality
//

import SwiftUI

@main
struct IdiomarkDemoApp: App {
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
