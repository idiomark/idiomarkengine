//
//  PCPApp.swift
//  PCPApp
//
//  Main app entry point with TabView navigation
//

import SwiftUI

@main
struct PCPApp: App {
    @StateObject private var theme = PCPThemeManager()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(theme)
        }
    }
}

// MARK: - Theme Manager

@MainActor
class PCPThemeManager: ObservableObject {
    @Published var isDarkMode = true

    func toggleTheme() {
        isDarkMode.toggle()
    }
}

// MARK: - Root View

struct RootView: View {
    @State private var hasSeenOnboarding = UserDefaults.standard.bool(forKey: "hasSeenOnboarding")

    var body: some View {
        if hasSeenOnboarding {
            MainTabView()
        } else {
            OnboardingView()
        }
    }
}

// MARK: - Onboarding View

struct OnboardingView: View {
    @State private var currentPage = 0

    var body: some View {
        TabView(selection: $currentPage) {
            OnboardingPage(
                icon: "brain.head.profile",
                title: "What is PCP?",
                description: "Capture, store, and consume AI personality traits in a portable format.",
                color: PCPTheme.Colors.cyan
            )
            .tag(0)

            OnboardingPage(
                icon: "chart.bar.fill",
                title: "Extract from Anywhere",
                description: "Connect GitHub, X/Twitter, Reddit, and 20+ platforms to generate personality profiles.",
                color: PCPTheme.Colors.emerald
            )
            .tag(1)

            OnboardingPage(
                icon: "message.circle.fill",
                title: "AI-Powered Responses",
                description: "Generate responses with your unique voice and communication style.",
                color: PCPTheme.Colors.amber
            )
            .tag(2)

            OnboardingPage(
                icon: "square.and.arrow.up",
                title: "Share & Compare",
                description: "Export your personality, share with friends, and see how you stack up.",
                color: PCPTheme.Colors.blue
            )
            .tag(3)
        }
        .tabViewStyle(.page)
        .indexViewStyle(.page)
    }
}

// MARK: - Onboarding Page

struct OnboardingPage: View {
    let icon: String
    let title: String
    let description: String
    let color: Color

    var body: some View {
        VStack(spacing: 32) {
            Spacer()

            Image(systemName: icon)
                .font(.system(size: 80))
                .foregroundStyle(color)
                .symbolRenderingMode(.hierarchical)

            Text(title)
                .font(.system(size: 42, weight: .bold))
                .foregroundStyle(.white)
                .multilineTextAlignment(.center)

            Text(description)
                .font(.system(size: 18))
                .foregroundStyle(PCPTheme.Colors.textSecondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 32)

            Spacer()
        }
        .frame(maxWidth: .infinity)
        .background(
            LinearGradient(
                colors: [color.opacity(0.3), color.opacity(0.1)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        )
    }
}

// MARK: - Main Tab View

struct MainTabView: View {
    @State private var selectedTab = 0

    var body: some View {
        ZStack(alignment: .topTrailing) {
            // Tab Content
            TabView(selection: $selectedTab) {
                ExtractView()
                    .tabItem {
                        Label("Extract", systemImage: "arrow.down.circle")
                    }

                ResultsView()
                    .tabItem {
                        Label("Results", systemImage: "chart.bar")
                    }

                ChatView()
                    .tabItem {
                        Label("Chat", systemImage: "message")
                    }

                ExploreView()
                    .tabItem {
                        Label("Explore", systemImage: "compass")
                    }
            }
            .tint(PCPTheme.Colors.cyan)

            // Theme Toggle
            VStack {
                Spacer()

                Button(action: toggleTheme) {
                    Image(systemName: "circle.lefthalf.filled")
                        .font(.system(size: 20))
                        .foregroundStyle(PCPTheme.Colors.textMuted)
                }
                .padding(16)
                .background(.ultraThinMaterial)
                .cornerRadius(20)
                .padding(.bottom, 8)
            }
        }
        .onAppear {
            // Mark onboarding as seen
            UserDefaults.standard.set(true, forKey: "hasSeenOnboarding")
        }
    }

    private func toggleTheme() {
        // Theme toggle will be handled by PCPThemeManager
        // This is a placeholder for now
    }
}

// MARK: - Extract Tab

struct ExtractView: View {
    var body: some View {
        ExtractionWizardView()
    }
}

// MARK: - Results Tab

struct ResultsView: View {
    @State private var personalities: [PCPFile] = []

    var body: some View {
        NavigationStack {
            List(personalities) { personality in
                NavigationLink(destination: ResultsDetailView(personality: personality)) {
                    PersonalityRowCard(personality: personality)
                }
            }
            .navigationTitle("Personalities")
            .overlay {
                if personalities.isEmpty {
                    ContentUnavailableView {
                        Label("No Personalities", systemImage: "doc.text")
                    } description: {
                        Text("Extract your first personality to get started")
                        Button(action: {}) {
                            Text("Start Extraction")
                                .font(.subheadline)
                        }
                        .buttonStyle(.borderedProminent)
                    } actions: {
                        Button(action: {}) {
                            Text("View Demo")
                        } icon: {
                            Image(systemName: "play.circle")
                        }
                    }
                }
            }
        }
    }
}

struct PersonalityRowCard: View {
    let personality: PCPFile

    var body: some View {
        HStack(spacing: 16) {
            // Avatar
            Circle()
                .fill(personalityGradient)
                .frame(width: 56, height: 56)
                .overlay {
                    Text(initials)
                        .font(.system(size: 24, weight: .bold))
                        .foregroundStyle(.white)
                }
                .shadow(color: PCPTheme.Shadow.sm.color, radius: PCPTheme.Shadow.sm.radius, y: PCPTheme.Shadow.sm.offset.height)

            VStack(alignment: .leading, spacing: 4) {
                Text(personality.metadata?.entity?.name ?? "Unknown")
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundStyle(.white)

                if let tone = personality.personality?.voice.tone.primary {
                    Text(tone.capitalized)
                        .font(.system(size: 14))
                        .foregroundStyle(PCPTheme.Colors.textMuted)
                }

                Text(personality.pcp)
                    .font(.system(size: 12))
                    .foregroundStyle(PCPTheme.Colors.amber)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(PCPTheme.Colors.amber.opacity(0.2))
                    .cornerRadius(4)
                }
            }
        }
        .padding()
        .listRowInsets(.init(top: 8, leading: 0, bottom: 8, trailing: 0))
        .listRowSeparator(.hidden)
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(PCPTheme.Colors.card)
                .stroke(PCPTheme.Colors.border, lineWidth: 1)
        )
    }

    private var initials: String {
        String((personality.metadata?.entity?.name ?? "A").prefix(1)).uppercased()
    }

    private var personalityGradient: LinearGradient {
        LinearGradient(
            colors: [PCPTheme.Colors.cyan, PCPTheme.Colors.blue],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }
}

// MARK: - Chat Tab

struct ChatView: View {
    var body: some View {
        ChatInterfaceView()
    }
}

// MARK: - Explore Tab

struct ExploreView: View {
    var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                // Search
                SearchBar()

                // Featured Sections
                FeaturedSection(title: "Hall of Fame", subtitle: "Top community personalities")
                FeaturedSection(title: "Bounties", subtitle: "Earn by contributing")
                FeaturedSection(title: "News", subtitle: "Latest updates")

                Spacer()
            }
            .padding()
        }
        .background(PCPTheme.Colors.background)
    }
}

// MARK: - Components

struct SearchBar: View {
    @State private var searchText = ""

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(PCPTheme.Colors.textMuted)

            TextField("Search personalities...", text: $searchText)
                .textFieldStyle(.plain)
                .foregroundStyle(PCPTheme.Colors.textPrimary)
                .padding()
                .background(PCPTheme.Colors.backgroundSecondary)
            .cornerRadius(12)
        }
        .padding()
    }
}

struct FeaturedSection: View {
    let title: String
    let subtitle: String

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title)
                .pcpH2()
            Text(subtitle)
                .pcpSmall()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .pcpCard()
    }
}

// MARK: - Preview

#Preview {
    MainTabView()
}
