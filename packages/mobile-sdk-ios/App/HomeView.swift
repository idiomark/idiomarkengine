//
//  HomeView.swift
//  IdiomarkApp
//
//  Landing/home page matching web app design
//

import SwiftUI

// MARK: - Home View

struct HomeView: View {
    @State private var scrollOffset: CGFloat = 0

    var body: some View {
        ScrollViewWithOffset(onScroll: scrollOffset) { _ in
            VStack(spacing: 0) {
                // Hero Section
                heroSection

                // Features Section
                featuresSection

                // Platform Grid Section
                platformsSection

                // CTA Section
                ctaSection

                // Footer
                footer
            }
        }
        .background(IdiomarkTheme.Colors.background)
        .ignoresSafeArea()
    }

    // MARK: - Hero Section

    private var heroSection: some View {
        ZStack {
            // Background glows
            ambientGlows

            VStack(spacing: 40) {
                Spacer()
                    Spacer()

                // Badge
                VStack(spacing: 12) {
                    HStack(spacing: 8) {
                        Text("EXTRACT")
                            .font(.system(size: 20, weight: .black))
                            .foregroundStyle(IdiomarkTheme.Colors.amber)

                        Text("MODULE")
                            .font(.system(size: 20, weight: .black))
                            .foregroundStyle(IdiomarkTheme.Colors.amber.opacity(0.7))

                        Spacer()
                            Circle()
                                .fill(Color.white.opacity(0.3))
                                .frame(width: 8, height: 8)
                    }

                }
                .opacity(min(1, scrollOffset / 300))

                Text("Extract Your Digital Self")
                    .font(.system(size: 48, weight: .bold))
                    .foregroundStyle(.white)
                    .multilineTextAlignment(.center)

                Text("Capture, store, and consume AI personality traits in a portable format")
                    .font(.system(size: 20))
                    .foregroundStyle(.white.opacity(0.8))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 40)

                // CTA Button
                Button(action: {}) {
                    HStack(spacing: 12) {
                        Text("Start Extraction")
                            .font(.system(size: 18, weight: .semibold))
                            .foregroundStyle(.white)

                        Image(systemName: "arrow.right")
                            .font(.system(size: 20, weight: .bold))
                            .foregroundStyle(.white)
                    }
                }
                .buttonStyle(.bordered)
                .background(.white)
                .cornerRadius(30)
                .shadow(color: .black.opacity(0.3), radius: 20, y: 10)
                .padding(.horizontal, 40, .vertical, 20)

                Spacer()
                    Spacer()
            }
        }
        .frame(height: 600)
        .background(
            LinearGradient(
                colors: [
                    IdiomarkTheme.Colors.cyan.opacity(0.8),
                    IdiomarkTheme.Colors.blue.opacity(0.9),
                    Color.black
                ],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        )
    }

    // MARK: - Features Section

    private var featuresSection: some View {
        VStack(spacing: 40) {
            Text("How It Works")
                .font(.system(size: 36, weight: .bold))
                .foregroundStyle(.white)
                .padding(.trailing, 40)

            HStack(spacing: 30) {
                featureCard(
                    icon: "arrow.down.circle",
                    title: "1. Extract",
                    description: "Connect your social accounts or upload data"
                )

                featureCard(
                    icon: "brain.head.profile",
                    title: "2. Store",
                    description: "Save as portable .idiomark file"
                )

                featureCard(
                    icon: "message.circle",
                    title: "3. Consume",
                    description: "AI uses your personality in responses"
                )

                featureCard(
                    icon: "square.and.arrow.up",
                    title: "4. Share",
                    description: "Port your personality anywhere"
                )
            }
        }
        .padding(.horizontal, 40)
    }

    private func featureCard(icon: String, title: String, description: String) -> some View {
        VStack(spacing: 12) {
            Image(systemName: icon)
                .font(.system(size: 40))
                .foregroundStyle(IdiomarkTheme.Colors.cyan)
                .frame(width: 60, height: 60)

            VStack(alignment: .leading, spacing: 8) {
                Text(title)
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(.white)

                Text(description)
                    .font(.system(size: 14))
                    .foregroundStyle(.white.opacity(0.8))
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(IdiomarkTheme.Colors.cyan.opacity(0.15))
        .cornerRadius(16)
    }

    // MARK: - Platforms Section

    private var platformsSection: some View {
        VStack(spacing: 30) {
            Text("Supported Platforms")
                .font(.system(size: 32, weight: .bold))
                .foregroundStyle(.white)
                .padding(.trailing, 40)

            Text("Connect to 25+ platforms including GitHub, X/Twitter, Reddit, and more")
                .font(.system(size: 16))
                .foregroundStyle(.white.opacity(0.7))
                .padding(.trailing, 40)

            LazyVGrid(columns: [
                GridItem(.adaptive(minimum: 100, maximum: .infinity), spacing: 16),
                GridItem(.adaptive(minimum: 100, maximum: .infinity), spacing: 16),
                GridItem(.adaptive(minimum: 100, maximum: .infinity), spacing: 16)
            ]) {
                ForEach(samplePlatforms) { platform in
                    platformCard(platform: platform)
                }
            }
        }
        .padding(.horizontal, 40)
    }

    private func platformCard(platform: Platform) -> some View {
        VStack(spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 16)
                    .fill(platform.color)
                    .frame(height: 60)

                Image(systemName: platform.icon)
                    .font(.system(size: 32))
                    .foregroundStyle(.white)
            }
            .overlay {
                Text(platform.name)
                    .font(.system(size: 18, weight: .semibold))
                    .foregroundStyle(.white)
            }
            .padding()
            .background(platform.color.opacity(0.1))
            .cornerRadius(16)
            .overlay(
                RoundedRectangle(cornerRadius: 16)
                    .stroke(Color.white.opacity(0.3), lineWidth: 1)
            )
        }
        .onTapGesture {
            // Navigate to platform auth
        }
    }

    // MARK: - CTA Section

    private var ctaSection: some View {
        VStack(spacing: 24) {
            Text("Ready to capture your digital self?")
                .font(.system(size: 28, weight: .bold))
                .foregroundStyle(.white)
                .multilineTextAlignment(.center)

            Button(action: {}) {
                HStack(spacing: 12) {
                    Text("Start Free Extraction")
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundStyle(.white)

                    Image(systemName: "arrow.right.circle.fill")
                        .font(.system(size: 20, weight: .bold))
                        .foregroundStyle(.white)
                }
            }
            .idiomarkPrimaryButton()
            .padding(.horizontal, 40)
            }
        }
        .padding(.horizontal, 40)
    }

    // MARK: - Footer

    private var footer: some View {
        VStack(spacing: 30) {
            // Links
            VStack(spacing: 16) {
                footerLink("Documentation", url: "https://docs.idiomark.protocol")
                footerLink("GitHub", url: "https://github.com/idiomark/idiomarkengine")
                footerLink("X/Twitter", url: "https://twitter.com/idiomarkprotocol")
            }

            Divider()
                .background(IdiomarkTheme.Colors.border.opacity(0.3))

            // Copyright
            Text("© 2025 Idiomark. Open source MIT.")
                .font(.system(size: 14))
                .foregroundStyle(IdiomarkTheme.Colors.textMuted)
        }
        .padding(.top, 40)
    }

    private func footerLink(_ title: String, url: String) -> some View {
        Link(destination: URL(string: url)) {
            Text(title)
                .idiomarkSmall()
                .foregroundStyle(IdiomarkTheme.Colors.textMuted)
                .underline()
        }
    }

    // MARK: - Background

    private var ambientGlows: some View {
        ZStack {
            Circle()
                .fill(IdiomarkTheme.Colors.cyan.opacity(0.15))
                .frame(width: 300, height: 300)
                .blur(radius: 100)
                .position(x: -100, y: -100)

            Circle()
                .fill(IdiomarkTheme.Colors.amber.opacity(0.1))
                .frame(width: 250, height: 250)
                .blur(radius: 80)
                .position(x: 150, y: 100)
        }
    }
}

// MARK: - Sample Data

struct Platform {
    let icon: String
    let name: String
    let color: Color
}

let samplePlatforms = [
    Platform(icon: "github", name: "GitHub", color: Color.white.opacity(0.9)),
    Platform(icon: "calendar", name: "X/Twitter", color: Color.white.opacity(0.9)),
    Platform(icon: "message.circle.fill", name: "Reddit", color: Color.white.opacity(0.9)),
    Platform(icon: "play.rectangle", name: "YouTube", color: Color.white.opacity(0.9)),
    Platform(icon: "doc.fill", name: "Medium", color: Color.white.opacity(0.9)),
    Platform(icon: "bubble.left.fill", name: "Discord", color: Color.white.opacity(0.9)),
]

// MARK: - Scroll Helper

struct ScrollViewWithOffset<Content: View>: View {
    var onScroll: (CGFloat) -> Void
    var content: Content

    var body: some View {
        ScrollView {
            ZStack(alignment: .topLeading) {
                VStack {
                    content()
                }
                .background(
                    GeometryReader { geo in
                        Color.clear.preference(key: ScrollOffsetKey.self, value: geo.frame(in: .named("scroll")).minY)
                    }
                )
            }
        }
        .coordinateSpace(name: "scroll")
        .onPreferenceChange(ScrollOffsetKey.self) { value in
            onScroll(abs(value))
        }
    }
}

// Preference key for scroll offset
struct ScrollOffsetKey: PreferenceKey {
    static var defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) {
        value = nextValue()
    }
}

// MARK: - Preview

#Preview {
    HomeView()
}
