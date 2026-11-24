//
//  IdiomarkAppClip.swift
//  IdiomarkAppClip
//
//  App Clip for quick personality sharing and access
//

import SwiftUI

// MARK: - App Clip Entry

@main
struct IdiomarkAppClip: App {
    var body: some Scene {
        WindowGroup {
            AppClipView()
                .onAppear {
                    // Track app clip launch for analytics
                    trackAppClipLaunch()
                }
        }
    }
}

// MARK: - App Clip View

struct AppClipView: View {
    @Environment(\.openURL) var openURL
    @State private var selectedPersonality: Personality?
    @State private var isLoading = false
    @State private var showShareSheet = false
    @State private var shareText = ""

    var body: some View {
        NavigationStack {
            ZStack {
                // Background gradient
                LinearGradient(
                    colors: [.blue.opacity(0.3), .purple.opacity(0.3)],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
                .ignoresSafeArea()

                VStack(spacing: 20) {
                    Spacer()

                    // Header
                    VStack(spacing: 12) {
                        Image(systemName: "person.2.fill")
                            .font(.system(size: 48))
                            .foregroundStyle(.blue)

                        Text("Idiomark Personalities")
                            .font(.title)
                            .fontWeight(.bold)

                        Text("Quick personality access & sharing")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    // Personality selection
                    VStack(spacing: 12) {
                        ForEach(Personality.all) { personality in
                            PersonalitySelectionCard(
                                personality: personality,
                                isSelected: selectedPersonality?.id == personality.id
                            ) {
                                withAnimation {
                                    selectedPersonality = personality
                                }
                            }
                        }
                    }
                    .padding(.horizontal)

                    Spacer()

                    // Action buttons
                    VStack(spacing: 12) {
                        // Primary action - share personality
                        Button(action: sharePersonality) {
                            HStack {
                                if isLoading {
                                    ProgressView()
                                        .progressViewStyle(.circular)
                                        .tint(.white)
                                } else {
                                    Image(systemName: "square.and.arrow.up")
                                    Text("Share Personality")
                                }
                            }
                            .font(.headline)
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(selectedPersonality?.gradient ?? .gray)
                            .cornerRadius(12)
                        }
                        .disabled(selectedPersonality == nil || isLoading)

                        // Secondary action - open full app
                        Button(action: openFullApp) {
                            HStack {
                                Image(systemName: "app.badge")
                                Text("Open Full App")
                            }
                            .font(.subheadline)
                            .foregroundStyle(.blue)
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(.blue.opacity(0.1))
                            .cornerRadius(12)
                        }

                        // Tertiary - download app
                        Text("Don't have the Idiomark app?")
                            .font(.caption)
                            .foregroundStyle(.secondary)

                        Button(action: downloadApp) {
                            HStack {
                                Image(systemName: "app.store")
                                Text("Download from App Store")
                            }
                            .font(.caption)
                            .foregroundStyle(.blue)
                        }
                    }
                    .padding(.horizontal)
                    .padding(.bottom, 20)
                }
            }
        }
        .navigationBarHidden(true)
        .sheet(isPresented: $showShareSheet) {
            ShareSheet(activityItems: [shareText])
        }
    }

    // MARK: - Actions

    private func sharePersonality() {
        guard let personality = selectedPersonality else { return }

        isLoading = true

        // Generate personality sharing link
        let personalityURL = "https://idiomark.protocol/personality/\(personality.id)"
        shareText = "Check out my \"\(personality.name)\" AI personality on Idiomark! \(personalityURL)"

        // Simulate API call
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            isLoading = false
            showShareSheet = true
        }

        // Track share event
        trackShare(personalityId: personality.id)
    }

    private func openFullApp() {
        // Open full app with personality context
        if let url = URL(string: "idiomark://appclip/complete") {
            openURL(url)
        }
    }

    private func downloadApp() {
        // Open App Store
        if let url = URL(string: "https://apps.apple.com/app/idiomark/id123456789") {
            openURL(url)
        }
    }

    // MARK: - Analytics

    private func trackAppClipLaunch() {
        print("[Idiomark App Clip] Launched")
        // In production: send to analytics
    }

    private func trackShare(personalityId: String) {
        print("[Idiomark App Clip] Shared personality: \(personalityId)")
        // In production: send to analytics
    }
}

// MARK: - Personality Selection Card

struct PersonalitySelectionCard: View {
    let personality: Personality
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 12) {
                // Avatar
                Circle()
                    .fill(isSelected ? .white : personality.gradient)
                    .frame(width: 48, height: 48)
                    .overlay {
                        Text(personality.initials)
                            .font(.title3)
                            .fontWeight(.bold)
                            .foregroundStyle(isSelected ? personality.color : .white)
                    }
                    .shadow(color: .black.opacity(0.1), radius: 4, y: 2)

                VStack(alignment: .leading, spacing: 4) {
                    Text(personality.name)
                        .font(.headline)
                        .foregroundStyle(isSelected ? .white : .primary)

                    Text(personality.tone)
                        .font(.caption)
                        .foregroundStyle(isSelected ? .white.opacity(0.8) : .secondary)

                    // Preview tags
                    HStack(spacing: 4) {
                        ForEach(personality.previewTags.prefix(2), id: \.self) { tag in
                            Text(tag)
                                .font(.caption2)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(isSelected ? .white.opacity(0.2) : .gray.opacity(0.1))
                                .foregroundStyle(isSelected ? .white : .secondary)
                                .cornerRadius(4)
                        }
                    }
                }

                Spacer()

                if isSelected {
                    Image(systemName: "checkmark.circle.fill")
                        .font(.title2)
                        .foregroundStyle(.white)
                }
            }
            .padding(12)
            .background(isSelected ? personality.gradient : Color(.systemBackground))
            .cornerRadius(12)
            .shadow(color: .black.opacity(0.05), radius: 4, y: 2)
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Share Sheet

struct ShareSheet: UIViewControllerRepresentable {
    let activityItems: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: activityItems, applicationActivities: nil)
    }

    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}

// MARK: - Personality Model

struct Personality: Identifiable {
    let id: String
    let name: String
    let tone: String
    let initials: String
    let color: Color
    let gradient: LinearGradient
    let previewTags: [String]

    static let casualDeveloper = Personality(
        id: "casual-dev",
        name: "Casual Developer",
        tone: "Friendly & Enthusiastic",
        initials: "CD",
        color: .blue,
        gradient: LinearGradient(
            colors: [.blue, .purple],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        ),
        previewTags: ["Swift", "iOS", "Open Source"]
    )

    static let techLead = Personality(
        id: "tech-lead",
        name: "Technical Lead",
        tone: "Professional & Authoritative",
        initials: "TL",
        color: .green,
        gradient: LinearGradient(
            colors: [.green, .teal],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        ),
        previewTags: ["Architecture", "Leadership", "Best Practices"]
    )

    static let creativeWriter = Personality(
        id: "creative-writer",
        name: "Creative Writer",
        tone: "Expressive & Poetic",
        initials: "CW",
        color: .orange,
        gradient: LinearGradient(
            colors: [.orange, .pink],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        ),
        previewTags: ["Writing", "Literature", "Creative"]
    )

    static let all: [Personality] = [.casualDeveloper, .techLead, .creativeWriter]
}

// MARK: - Deep Link Handling

/*
 App Clip can be invoked with URLs:

 idiomark://share/personality/{id}   - Pre-select a personality to share
 idiomark://chat/{id}                - Open chat with specific personality
 idiomark://preview/{id}               - Preview personality in app clip

 Example:
 - User scans QR code: idiomark://share/personality/casual-dev
 - App Clip opens with "Casual Developer" pre-selected
 - User can share personality or open full app
 */
