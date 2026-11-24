//
//  PersonalityCardGenerator.swift
//  ViralSharing
//
//  Generates shareable, viral personality cards
//

import SwiftUI
import UIKit

// MARK: - Personality Card Generator

@MainActor
class PersonalityCardGenerator: ObservableObject {
    static let shared = PersonalityCardGenerator()

    // MARK: - Card Generation

    /// Generate a shareable image card for a personality
    func generateCard(
        personality: IdiomarkFile,
        style: CardStyle = .gradient
    ) async throws -> UIImage {
        let card = PersonalityCardView(
            personality: personality,
            style: style
        )

        let renderer = ImageRenderer(content: card)
        renderer.scale = 3.0 // For high resolution
        renderer.proposedSize = ProposedViewSize(width: 1080, height: 1080)

        guard let image = renderer.uiImage else {
            throw CardGenerationError.renderFailed
        }

        return image
    }

    /// Generate a QR code that instantly loads a personality
    func generateQRCode(
        personalityId: String,
        personalityName: String,
        size: CGFloat = 512
    ) -> UIImage {
        let shareURL = "https://idiomark.protocol/p/\(personalityId)"
        return generateQRCode(from: shareURL, size: size, logo: personalityName)
    }

    /// Generate a comparison card between two personalities
    func generateComparisonCard(
        personalityA: IdiomarkFile,
        personalityB: IdiomarkFile
    ) async throws -> UIImage {
        let card = PersonalityComparisonCard(
            personalityA: personalityA,
            personalityB: personalityB
        )

        let renderer = ImageRenderer(content: card)
        renderer.scale = 3.0
        renderer.proposedSize = ProposedViewSize(width: 1080, height: 1350)

        guard let image = renderer.uiImage else {
            throw CardGenerationError.renderFailed
        }

        return image
    }

    /// Generate personality badge/widget for websites
    func generateBadge(
        personality: IdiomarkFile,
        size: BadgeSize = .medium
    ) async throws -> UIImage {
        let badge = PersonalityBadge(
            personality: personality,
            size: size
        )

        let renderer = ImageRenderer(content: badge)
        renderer.scale = 2.0

        let badgeSize: CGFloat = switch size {
        case .small: 80
        case .medium: 160
        case .large: 320
        }

        renderer.proposedSize = ProposedViewSize(width: badgeSize, height: badgeSize)

        guard let image = renderer.uiImage else {
            throw CardGenerationError.renderFailed
        }

        return image
    }

    // MARK: - QR Code Generation

    private func generateQRCode(
        from string: String,
        size: CGFloat,
        logo: String? = nil
    ) -> UIImage {
        // QR code generation using CIFilter
        guard let data = string.data(using: .utf8),
              let filter = CIFilter(name: "CIQRCodeGenerator") else {
            return UIImage()
        }

        filter.setValue(data, forKey: "inputMessage")
        filter.setValue("H", forKey: "inputCorrectionLevel")

        guard let outputImage = filter.outputImage else {
            return UIImage()
        }

        // Scale QR code
        let scaleX = size / outputImage.extent.width
        let scaleY = size / outputImage.extent.height
        let transformedImage = outputImage.transformed(by: CGAffineTransform(scaleX: scaleX, y: scaleY))

        // Convert to UIImage
        let context = CIContext()
        guard let cgImage = context.createCGImage(transformedImage, from: transformedImage.extent) else {
            return UIImage()
        }

        let qrImage = UIImage(cgImage: cgImage)

        // Add logo overlay if provided
        if let logo = logo {
            return addLogo(to: qrImage, logoText: String(logo.prefix(1)), size: size)
        }

        return qrImage
    }

    private func addLogo(to qrImage: UIImage, logoText: String, size: CGFloat) -> UIImage {
        let logoSize = size * 0.2

        let renderer = ImageRenderer(content:
            ZStack {
                Image(uiImage: qrImage)

                Text(logoText)
                    .font(.system(size: logoSize * 0.6, weight: .bold))
                    .frame(width: logoSize, height: logoSize)
                    .background(
                        Circle()
                            .fill(.white)
                            .shadow(color: .black.opacity(0.2), radius: 4)
                    )
            }
        )
        renderer.scale = 3.0
        renderer.proposedSize = ProposedViewSize(width: size, height: size)

        return renderer.uiImage ?? qrImage
    }
}

// MARK: - Card Views

struct PersonalityCardView: View {
    let personality: IdiomarkFile
    let style: CardStyle

    var body: some View {
        ZStack {
            // Background
            background

            // Content
            VStack(spacing: 20) {
                Spacer()

                // Header with logo
                HStack {
                    Image(systemName: "brain.head.profile")
                        .font(.system(size: 32))
                        .foregroundStyle(.white)

                    Text("Idiomark")
                        .font(.title)
                        .fontWeight(.heavy)
                        .foregroundStyle(.white)

                    Spacer()
                }

                // Personality avatar
                Circle()
                    .fill(gradient)
                    .frame(width: 120, height: 120)
                    .overlay {
                        Text(initials)
                            .font(.system(size: 48, weight: .bold))
                            .foregroundStyle(.white)
                    }
                    .shadow(color: .black.opacity(0.3), radius: 20, y: 10)

                // Personality name
                Text(personality.metadata?.entity?.name ?? "Anonymous")
                    .font(.system(size: 42, weight: .bold))
                    .foregroundStyle(.white)
                    .shadow(color: .black.opacity(0.3), radius: 10, y: 5)

                // Tone badge
                Text((personality.personality?.voice.tone.primary ?? "").uppercased())
                    .font(.caption)
                    .fontWeight(.semibold)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 8)
                    .background(.white.opacity(0.2))
                    .foregroundStyle(.white)
                    .cornerRadius(20)

                // Tags
                if let domains = personality.personality?.domains.prefix(3) {
                    HStack(spacing: 8) {
                        ForEach(domains, id: \.name) { domain in
                            Text(domain.name.uppercased())
                                .font(.caption2)
                                .fontWeight(.semibold)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 6)
                                .background(.white)
                                .foregroundStyle(color)
                                .cornerRadius(12)
                        }
                    }
                }

                // Footer
                VStack(spacing: 8) {
                    HStack(spacing: 20) {
                        Label {
                            Text("\(personality.personality?.domains.count ?? 0) Skills")
                        } icon: {
                            Image(systemName: "star.fill")
                        }

                        Label {
                            Text("\(personality.personality?.values.count ?? 0) Values")
                        } icon: {
                            Image(systemName: "heart.fill")
                        }

                        Label {
                            Text("Idiomark v\(personality.idiomark)")
                        } icon: {
                            Image(systemName: "doc.fill")
                        }
                    }
                    .font(.caption)
                    .foregroundStyle(.white.opacity(0.9))

                    Text("idiomark.protocol")
                        .font(.caption2)
                        .foregroundStyle(.white.opacity(0.7))
                }

                Spacer()
                Spacer()
            }
            .padding(40)
        }
        .frame(width: 1080, height: 1080)
    }

    private var initials: String {
        String((personality.metadata?.entity?.name ?? "A").prefix(1)).uppercased()
    }

    private var gradient: LinearGradient {
        let colors: [Color] = switch style {
        case .gradient:
            [.blue, .purple, .pink]
        case .dark:
            [.black, .gray]
        case .neon:
            [.cyan, .blue, .purple]
        }

        return LinearGradient(
            colors: colors,
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }

    private var color: Color {
        switch style {
        case .gradient: return .blue
        case .dark: return .black
        case .neon: return .purple
        }
    }

    private var background: some View {
        Group {
            switch style {
            case .gradient:
                gradient
            case .dark:
                Color.black
            case .neon:
                ZStack {
                    Color.black

                    Circle()
                        .fill(.purple.opacity(0.3))
                        .frame(width: 600, height: 600)
                        .position(x: 200, y: 200)

                    Circle()
                        .fill(.cyan.opacity(0.2))
                        .frame(width: 400, height: 400)
                        .position(x: 800, y: 800)
                }
            }
        }
    }
}

// MARK: - Comparison Card View

struct PersonalityComparisonCard: View {
    let personalityA: IdiomarkFile
    let personalityB: IdiomarkFile

    var body: some View {
        VStack(spacing: 0) {
            // Header
            VStack(spacing: 12) {
                Text("PERSONALITY BATTLE")
                    .font(.title)
                    .fontWeight(.black)
                    .foregroundStyle(.white)

                Text("Compare AI writing styles")
                    .font(.subheadline)
                    .foregroundStyle(.white.opacity(0.8))
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 32)
            .background(
                LinearGradient(
                    colors: [.blue, .purple],
                    startPoint: .leading,
                    endPoint: .trailing
                )
            )

            // Comparison Content
            HStack(spacing: 0) {
                // Personality A
                PersonalitySideCard(
                    personality: personalityA,
                    side: .left,
                    color: .blue
                )

                Divider()

                // Personality B
                PersonalitySideCard(
                    personality: personalityB,
                    side: .right,
                    color: .purple
                )
            }

            // Footer
            HStack {
                Image(systemName: "qrcode")
                Text("Scan to compare more")
                Spacer()
                Text("idiomark.protocol")
                    .foregroundStyle(.secondary)
            }
            .font(.caption)
            .padding(20)
            .background(Color(.systemBackground))
        }
        .frame(width: 1080, height: 1350)
    }
}

struct PersonalitySideCard: View {
    let personality: IdiomarkFile
    let side: Side
    let color: Color

    var body: some View {
        VStack(spacing: 20) {
            Spacer()

            Circle()
                .fill(color)
                .frame(width: 100, height: 100)
                .overlay {
                    Text(String((personality.metadata?.entity?.name ?? "?").prefix(1)))
                        .font(.system(size: 40, weight: .bold))
                        .foregroundStyle(.white)
                }

            Text(personality.metadata?.entity?.name ?? "Unknown")
                .font(.title2)
                .fontWeight(.bold)
                .multilineTextAlignment(.center)

            Text(personality.personality?.voice.tone.primary ?? "")
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)

            VStack(alignment: .leading, spacing: 12) {
                StatRow(label: "Tone", value: personality.personality?.voice.tone.primary ?? "")
                StatRow(label: "Emoji", value: personality.personality?.patterns.emojiUsage.frequency.rawValue ?? "")
                StatRow(label: "Skills", value: "\(personality.personality?.domains.count ?? 0)")
            }
            .padding(20)
            .background(Color(.systemGray6))
            .cornerRadius(16)

            Spacer()
        }
        .padding(30)
        .frame(maxWidth: .infinity)
    }
}

struct StatRow: View {
    let label: String
    let value: String

    var body: some View {
        HStack {
            Text(label)
                .foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .fontWeight(.semibold)
        }
        .font(.caption)
    }
}

// MARK: - Badge View

struct PersonalityBadge: View {
    let personality: IdiomarkFile
    let size: BadgeSize

    var body: some View {
        ZStack {
            Circle()
                .fill(.blue)

            VStack(spacing: 2) {
                Text(String((personality.metadata?.entity?.name ?? "?").prefix(1)))
                    .font(.system(size: size.fontSize, weight: .bold))
                    .foregroundStyle(.white)

                if size != .small {
                    Text(personality.personality?.voice.tone.primary.prefix(3) ?? "")
                        .font(.system(size: size.fontSize * 0.4, weight: .medium))
                        .foregroundStyle(.white.opacity(0.9))
                }
            }
        }
    }
}

// MARK: - Types

enum CardStyle {
    case gradient
    case dark
    case neon
}

enum BadgeSize {
    case small
    case medium
    case large

    var fontSize: CGFloat {
        switch self {
        case .small: return 24
        case .medium: return 48
        case .large: return 96
        }
    }
}

enum Side {
    case left
    case right
}

enum CardGenerationError: Error {
    case renderFailed
}
