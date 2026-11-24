//
//  ViralSharingView.swift
//  ViralSharing
//
//  UI for viral personality sharing features
//

import SwiftUI
import UIKit

// MARK: - Viral Sharing View

struct ViralSharingView: View {
    let personality: IdiomarkFile
    @State private var shareMode: ShareMode = .card
    @State private var generatedImage: UIImage?
    @State private var isGenerating = false
    @State private var showShareSheet = false
    @State private var showComparisonPicker = false
    @State private var comparisonPersonality: IdiomarkFile?

    var body: some View {
        ScrollView {
            VStack(spacing: 24) {
                // Header
                VStack(spacing: 8) {
                    Text("Share Personality")
                        .font(.title)
                        .fontWeight(.bold)

                    Text("Make \(personality.metadata?.entity?.name ?? "this personality") go viral")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
                .padding(.top)

                // Preview
                if let image = generatedImage {
                    Image(uiImage: image)
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .frame(maxWidth: .infinity)
                        .cornerRadius(16)
                        .shadow(color: .black.opacity(0.2), radius: 10, y: 5)
                } else {
                    RoundedRectangle(cornerRadius: 16)
                        .fill(Color(.systemGray6))
                        .frame(height: 300)
                        .overlay {
                            VStack(spacing: 12) {
                                ProgressView()
                                Text("Generating card...")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                }

                // Share Mode Picker
                Picker("Share Style", selection: $shareMode) {
                    Text("Card").tag(ShareMode.card)
                    Text("QR Code").tag(ShareMode.qr)
                    Text("Badge").tag(ShareMode.badge)
                    Text("Comparison").tag(ShareMode.comparison)
                }
                .pickerStyle(.segmented)

                // Share Actions
                VStack(spacing: 12) {
                    Button(action: generateAndShare) {
                        HStack {
                            Image(systemName: isGenerating ? "hourglass" : "square.and.arrow.up")
                                .font(.title3)
                            Text(isGenerating ? "Generating..." : "Share Card")
                                .fontWeight(.semibold)
                        }
                        .foregroundStyle(.white)
                        .frame(maxWidth: .infinity)
                        .padding()
                        .background(.blue)
                        .cornerRadius(12)
                    }
                    .disabled(isGenerating)

                    // Quick Share Buttons
                    HStack(spacing: 12) {
                        QuickShareButton(
                            icon: "doc.qrcode",
                            label: "Show QR",
                            color: .purple
                        ) {
                            shareMode = .qr
                            Task { await generateCard() }
                        }

                        QuickShareButton(
                            icon: "person.2",
                            label: "Compare",
                            color: .green
                        ) {
                            showComparisonPicker = true
                        }

                        QuickShareButton(
                            icon: "link",
                            label: "Copy Link",
                            color: .orange
                        ) {
                            copyPersonalityLink()
                        }
                    }

                    // Viral Stats
                    VStack(spacing: 8) {
                        Text("Make it go viral 🚀")
                            .font(.caption)
                            .foregroundStyle(.secondary)

                        VStack(spacing: 6) {
                            ViralTip(
                                icon: "sparkles",
                                text: "Share on X/Twitter for maximum reach"
                            )
                            ViralTip(
                                icon: "qrcode",
                                text: "Print QR code for IRL sharing"
                            )
                            ViralTip(
                                icon: "message",
                                text: "Send to group chats for multiplier effect"
                            )
                        }
                    }
                }
            }
            .padding()
        }
        .navigationTitle("Viral Share")
        .sheet(isPresented: $showShareSheet) {
            if let image = generatedImage {
                ShareSheet(items: [image])
            }
        }
        .sheet(isPresented: $showComparisonPicker) {
            ComparisonPickerView(
                currentPersonality: personality,
                onSelect: { selected in
                    comparisonPersonality = selected
                    generateComparison()
                }
            )
        }
    }

    // MARK: - Actions

    private func generateAndShare() {
        Task {
            await generateCard()
            showShareSheet = true
        }
    }

    private func generateCard() async {
        isGenerating = true

        do {
            let generator = PersonalityCardGenerator.shared

            generatedImage = switch shareMode {
            case .card, .comparison:
                try await generator.generateCard(personality: personality)
            case .qr:
                generator.generateQRCode(
                    personalityId: personality.id,
                    personalityName: personality.metadata?.entity?.name ?? "",
                    size: 512
                )
            case .badge:
                try await generator.generateBadge(personality: personality)
            }
        } catch {
            print("Failed to generate: \(error)")
        }

        isGenerating = false
    }

    private func generateComparison() {
        guard let other = comparisonPersonality else { return }

        Task {
            isGenerating = true

            do {
                generatedImage = try await PersonalityCardGenerator.shared.generateComparisonCard(
                    personalityA: personality,
                    personalityB: other
                )
            } catch {
                print("Failed to generate comparison: \(error)")
            }

            isGenerating = false
            showShareSheet = true
        }
    }

    private func copyPersonalityLink() {
        let link = "https://idiomark.protocol/p/\(personality.id)"
        UIPasteboard.general.string = link

        // Show brief confirmation
        withAnimation {
            // Could add a toast notification here
        }
    }
}

// MARK: - Quick Share Button

struct QuickShareButton: View {
    let icon: String
    let label: String
    let color: Color
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 6) {
                Image(systemName: icon)
                Text(label)
            }
            .font(.caption)
            .fontWeight(.medium)
            .foregroundStyle(color)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 10)
            .background(color.opacity(0.15))
            .cornerRadius(10)
        }
    }
}

// MARK: - Viral Tip

struct ViralTip: View {
    let icon: String
    let text: String

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: icon)
                .foregroundStyle(.blue)
                .frame(width: 20)

            Text(text)
                .font(.caption)
                .foregroundStyle(.secondary)

            Spacer()
        }
    }
}

// MARK: - Comparison Picker

struct ComparisonPickerView: View {
    let currentPersonality: IdiomarkFile
    let onSelect: (IdiomarkFile) -> Void
    @Environment(\.dismiss) var dismiss
    @State private var personalities: [IdiomarkFile] = []

    var body: some View {
        NavigationStack {
            List(personalities.filter { $0.id != currentPersonality.id }) { personality in
                Button(action: { onSelect(personality) }) {
                    HStack {
                        Circle()
                            .fill(.blue)
                            .frame(width: 40, height: 40)
                            .overlay {
                                Text(String((personality.metadata?.entity?.name ?? "?").prefix(1)))
                                    .foregroundStyle(.white)
                                    .fontWeight(.semibold)
                            }

                        VStack(alignment: .leading, spacing: 2) {
                            Text(personality.metadata?.entity?.name ?? "")
                                .font(.subheadline)
                                .foregroundStyle(.primary)

                            Text(personality.personality?.voice.tone.primary ?? "")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }

                        Spacer()

                        Image(systemName: "chevron.right")
                            .font(.caption)
                            .foregroundStyle(.tertiary)
                    }
                }
            }
            .navigationTitle("Compare With")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Cancel") {
                        dismiss()
                    }
                }
            }
        }
    }
}

// MARK: - Share Sheet

struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(
            activityItems: items,
            applicationActivities: [
                // Custom activity for X/Twitter
                TwitterShareActivity()
            ]
        )
    }

    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}

// MARK: - Custom Twitter Activity

class TwitterShareActivity: UIActivity {
    override var activityTitle: String? {
        "Share to X"
    }

    override var activityImage: UIImage? {
        UIImage(systemName: "xmark")
    }

    override var activityType: UIActivity.ActivityType? {
        UIActivity.ActivityType("com.idiomark.twitter-share")
    }

    override func canPerform(withActivityItems activityItems: [Any]) -> Bool {
        activityItems.first(where: { $0 is UIImage || $0 is URL }) != nil
    }

    override func prepare(withActivityItems activityItems: [Any]) {
        // Build X/Twitter share URL with pre-filled content
        var components = URLComponents(string: "https://twitter.com/intent/tweet")
        components?.queryItems = [
            URLQueryItem(name: "text", value: "Check out my AI personality on Idiomark! 🧠 #AI #Idiomark"),
            URLQueryItem(name: "url", value: "https://idiomark.protocol")
        ]

        if let url = components?.url {
            // Will be opened by the system
        }
    }
}

// MARK: - Share Mode Enum

enum ShareMode {
    case card
    case qr
    case badge
    case comparison
}

// MARK: - Preview

#Preview {
    NavigationStack {
        ViralSharingView(personality: .sample)
    }
}

// MARK: - Sample Data Extension

extension IdiomarkFile {
    static let sample = IdiomarkFile(
        idiomark: "1.0.0",
        id: "sample-personality",
        created: Date(),
        updated: Date(),
        metadata: IdiomarkMetadata(
            entity: IdiomarkEntity(type: .human, name: "Sample Personality"),
            sources: ["github"],
            extractedAt: Date(),
            sampleSize: 1000,
            extractor: "idiomark-cli@1.0.0"
        ),
        personality: Personality(
            voice: Voice(
                tone: Tone(primary: "friendly", confidence: 0.85),
                secondary: "casual",
                confidence: 0.85
            ),
            patterns: Patterns(
                sentenceLength: SentenceLength(mean: 12.5, stddev: 4.2),
                emojiUsage: EmojiUsage(frequency: .medium, topEmojis: ["👋", "🚀"]),
                punctuation: Punctuation(
                    exclamationFrequency: 0.15,
                    questionFrequency: 0.08,
                    ellipsisUsage: .low
                ),
                capitalization: Capitalization(allCapsFrequency: 0.02, randomCaps: false)
            ),
            domains: [
                Domain(name: "Swift", confidence: 0.95),
                Domain(name: "iOS", confidence: 0.90)
            ],
            values: [
                Value(name: "Learning", sentiment: .positive, confidence: 0.92)
            ],
            knowledge: Knowledge(
                frequentTerms: ["SwiftUI", "Combine"],
                mentions: MentionCollection(people: ["Tim Cook"], projects: ["Swift"]),
                topics: TopicCollection(primary: ["iOS Development"])
            )
        )
    )
}
