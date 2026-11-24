//
//  SDKManager.swift
//  Idiomark Demo App
//
//  Manages Idiomark SDK state and provides environment object
//

import Foundation
import Combine

@MainActor
class SDKManager: ObservableObject {
    /// Shared instance
    static let shared = SDKManager()

    /// SDK initialization state
    @Published var isInitialized = false

    /// Connection state
    @Published var isConnected = false

    /// Active personality file
    @Published var activePersonality: IdiomarkFile?

    /// List of available personalities
    @Published var personalities: [IdiomarkFile] = []

    /// Loading state
    @Published var isLoading = false

    /// Error message
    @Published var errorMessage: String?

    /// Generated response
    @Published var lastResponse: String?

    private var cancellables = Set<AnyCancellable>()

    private init() {}

    // MARK: - Initialization

    func initialize() {
        var config = IdiomarkConfig.default
        config.debug = true

        IdiomarkSDK.shared.initialize(config: config)

        // Setup callbacks
        IdiomarkSDK.shared.onFileChanged = { [weak self] file in
            Task { @MainActor in
                self?.activePersonality = file
            }
        }

        IdiomarkSDK.shared.onError = { [weak self] error in
            Task { @MainActor in
                self?.errorMessage = error.localizedDescription
            }
        }

        isInitialized = true
    }

    // MARK: - Personality Management

    func loadPersonalities() async {
        isLoading = true
        errorMessage = nil

        do {
            // For demo, load sample personalities
            // In production, this would call the storage API
            personalities = createSamplePersonalities()
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    func selectPersonality(_ personality: IdiomarkFile) {
        activePersonality = personality
    }

    // MARK: - Inference

    func generateResponse(message: String) async {
        guard let personality = activePersonality else {
            errorMessage = "Please select a personality first"
            return
        }

        isLoading = true
        errorMessage = nil

        do {
            let response = try await IdiomarkSDK.shared.respond(
                message: message,
                personalityId: personality.id
            )
            lastResponse = response
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    // MARK: - Sync

    func startSync() async {
        isLoading = true

        do {
            try await IdiomarkSDK.shared.startSync()
            isConnected = true
        } catch {
            errorMessage = error.localizedDescription
        }

        isLoading = false
    }

    func stopSync() async {
        await IdiomarkSDK.shared.stopSync()
        isConnected = false
    }

    // MARK: - Sample Data

    private func createSamplePersonalities() -> [IdiomarkFile] {
        let dateFormatter = ISO8601DateFormatter()

        return [
            IdiomarkFile(
                idiomark: "1.0.0",
                id: "casual-dev",
                created: Date().addingTimeInterval(-86400 * 7),
                updated: Date(),
                metadata: IdiomarkMetadata(
                    entity: IdiomarkEntity(type: .human, name: "Casual Developer"),
                    sources: ["github", "twitter"],
                    extractedAt: Date(),
                    sampleSize: 1500,
                    extractor: "idiomark-cli@1.0.0"
                ),
                personality: Personality(
                    voice: Voice(
                        tone: Tone(primary: "friendly", confidence: 0.85),
                        secondary: "enthusiastic",
                        confidence: 0.85
                    ),
                    patterns: Patterns(
                        sentenceLength: SentenceLength(mean: 12.5, stddev: 4.2),
                        emojiUsage: EmojiUsage(frequency: .medium, topEmojis: ["👋", "🚀", "💻"]),
                        punctuation: Punctuation(
                            exclamationFrequency: 0.15,
                            questionFrequency: 0.08,
                            ellipsisUsage: .low
                        ),
                        capitalization: Capitalization(allCapsFrequency: 0.02, randomCaps: false)
                    ),
                    domains: [
                        Domain(name: "Swift Development", confidence: 0.95),
                        Domain(name: "iOS Design", confidence: 0.82),
                        Domain(name: "Open Source", confidence: 0.78)
                    ],
                    values: [
                        Value(name: "Code Quality", sentiment: .positive, confidence: 0.92),
                        Value(name: "Community", sentiment: .positive, confidence: 0.88),
                        Value(name: "Learning", sentiment: .positive, confidence: 0.95)
                    ],
                    knowledge: Knowledge(
                        frequentTerms: ["SwiftUI", "Combine", "async/await", "WWDC"],
                        mentions: MentionCollection(
                            people: ["Tim Cook", "Craig Federighi"],
                            projects: ["Swift", "iOS SDK"],
                            organizations: ["Apple"]
                        ),
                        topics: TopicCollection(
                            primary: ["iOS Development", "Swift", "Apple"],
                            secondary: ["UI/UX", "Architecture"]
                        )
                    )
                )
            ),

            IdiomarkFile(
                idiomark: "1.0.0",
                id: "tech-lead",
                created: Date().addingTimeInterval(-86400 * 14),
                updated: Date(),
                metadata: IdiomarkMetadata(
                    entity: IdiomarkEntity(type: .human, name: "Technical Lead"),
                    sources: ["github", "stackoverflow"],
                    extractedAt: Date(),
                    sampleSize: 2500,
                    extractor: "idiomark-cli@1.0.0"
                ),
                personality: Personality(
                    voice: Voice(
                        tone: Tone(primary: "professional", confidence: 0.92),
                        secondary: "authoritative",
                        confidence: 0.92
                    ),
                    patterns: Patterns(
                        sentenceLength: SentenceLength(mean: 18.3, stddev: 6.1),
                        emojiUsage: EmojiUsage(frequency: .low, topEmojis: ["✓", "⚠️"]),
                        punctuation: Punctuation(
                            exclamationFrequency: 0.05,
                            questionFrequency: 0.12,
                            ellipsisUsage: .none
                        ),
                        capitalization: Capitalization(allCapsFrequency: 0.0, randomCaps: false)
                    ),
                    domains: [
                        Domain(name: "Software Architecture", confidence: 0.98),
                        Domain(name: "Team Leadership", confidence: 0.90),
                        Domain(name: "System Design", confidence: 0.94)
                    ],
                    values: [
                        Value(name: "Best Practices", sentiment: .positive, confidence: 0.95),
                        Value(name: "Mentorship", sentiment: .positive, confidence: 0.88),
                        Value(name: "Scalability", sentiment: .positive, confidence: 0.92)
                    ],
                    knowledge: Knowledge(
                        frequentTerms: ["microservices", "CI/CD", "code review", "SOLID"],
                        mentions: MentionCollection(
                            people: ["Martin Fowler", "Robert C. Martin"],
                            projects: ["Kubernetes", "AWS"],
                            organizations: ["IEEE", "ACM"]
                        ),
                        topics: TopicCollection(
                            primary: ["Architecture", "Leadership", "DevOps"],
                            secondary: ["Testing", "Security"]
                        )
                    )
                )
            ),

            IdiomarkFile(
                idiomark: "1.0.0",
                id: "creative-writer",
                created: Date().addingTimeInterval(-86400 * 3),
                updated: Date(),
                metadata: IdiomarkMetadata(
                    entity: IdiomarkEntity(type: .human, name: "Creative Writer"),
                    sources: ["medium", "substack"],
                    extractedAt: Date(),
                    sampleSize: 800,
                    extractor: "idiomark-cli@1.0.0"
                ),
                personality: Personality(
                    voice: Voice(
                        tone: Tone(primary: "expressive", confidence: 0.88),
                        secondary: "poetic",
                        confidence: 0.88
                    ),
                    patterns: Patterns(
                        sentenceLength: SentenceLength(mean: 22.7, stddev: 10.5),
                        emojiUsage: EmojiUsage(frequency: .high, topEmojis: ["✨", "💭", "📝", "🎭"]),
                        punctuation: Punctuation(
                            exclamationFrequency: 0.25,
                            questionFrequency: 0.15,
                            ellipsisUsage: .high
                        ),
                        capitalization: Capitalization(allCapsFrequency: 0.08, randomCaps: false)
                    ),
                    domains: [
                        Domain(name: "Creative Writing", confidence: 0.95),
                        Domain(name: "Storytelling", confidence: 0.90),
                        Domain(name: "Literature", confidence: 0.85)
                    ],
                    values: [
                        Value(name: "Creativity", sentiment: .positive, confidence: 0.95),
                        Value(name: "Authenticity", sentiment: .positive, confidence: 0.90),
                        Value(name: "Empathy", sentiment: .positive, confidence: 0.88)
                    ],
                    knowledge: Knowledge(
                        frequentTerms: ["narrative", "character", "metaphor", "theme"],
                        mentions: MentionCollection(
                            people: ["Virginia Woolf", "James Joyce"],
                            projects: ["Literary Journal", "Anthology"],
                            organizations: ["Writers Guild"]
                        ),
                        topics: TopicCollection(
                            primary: ["Writing", "Literature", "Storytelling"],
                            secondary: ["Publishing", "Creative Process"]
                        )
                    )
                )
            )
        ]
    }
}
