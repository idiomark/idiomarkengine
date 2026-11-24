//
//  ResultsDetailView.swift
//  IdiomarkApp
//
//  Personality results page with visualizations matching web app
//

import SwiftUI

// MARK: - Results Detail View

struct ResultsDetailView: View {
    let personality: IdiomarkFile
    @State private var selectedTab: ResultTab = .overview
    @State private var isSharePresented = false

    var body: some View {
        ScrollView {
            VStack(spacing: 0) {
                // Header with personality
                personalityHeader

                // Tab selector
                tabSelector

                // Tab content
                switch selectedTab {
                case .overview:
                    overviewTab
                case .voice:
                    voiceTab
                case .patterns:
                    patternsTab
                case .domains:
                    domainsTab
                case .values:
                    valuesTab
                case .knowledge:
                    knowledgeTab
                }
                }
            }
        }
        .background(IdiomarkTheme.Colors.background)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) {
                Button(action: { isSharePresented = true }) {
                    Image(systemName: "square.and.arrow.up")
                        .font(.title3)
                        .foregroundStyle(.white)
                }
            }
        }
        .sheet(isPresented: $isSharePresented) {
            ShareSheet(personality: personality)
        }
    }

    // MARK: - Header

    private var personalityHeader: some View {
        VStack(spacing: 20) {
            // Avatar
            Circle()
                .fill(personalityGradient)
                .frame(width: 100, height: 100)
                .overlay {
                    Text(initials)
                        .font(.system(size: 36, weight: .bold))
                        .foregroundStyle(.white)
                }
                .shadow(color: IdiomarkTheme.Shadow.lg.color, radius: IdiomarkTheme.Shadow.lg.radius, y: IdiomarkTheme.Shadow.lg.offset.height)

            // Name and metadata
            VStack(spacing: 6) {
                Text(personality.metadata?.entity?.name ?? "Unknown")
                    .idiomarkH1()

                HStack(spacing: 8) {
                    IdiomarkBadge(text: personality.idiomark)
                    IdiomarkBadge(text: personality.id.prefix(8).uppercased(), style: .amber)

                    Text("•")
                        .foregroundStyle(IdiomarkTheme.Colors.textMuted)

                    Text(dateFormatter.string(from: personality.updated))
                        .idiomarkSmall()
                }
            }

            // Tone
            if let tone = personality.personality?.voice.tone.primary {
                Text(tone.capitalized())
                    .font(.system(size: 15, weight: .medium))
                    .foregroundStyle(IdiomarkTheme.Colors.textSecondary)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)
                    .background(IdiomarkTheme.Colors.backgroundSecondary)
                    .cornerRadius(8)
            }
        }
        .padding()
        .idiomarkPaperTexture()
    }

    private var initials: String {
        String((personality.metadata?.entity?.name ?? "?").prefix(1)).uppercased()
    }

    private var personalityGradient: LinearGradient {
        LinearGradient(
            colors: [IdiomarkTheme.Colors.cyan, IdiomarkTheme.Colors.blue],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }

    // MARK: - Tab Selector

    private var tabSelector: some View {
        HStack(spacing: 0) {
            ForEach(ResultTab.allCases, id: \.self) { tab in
                Button(action: { withAnimation { selectedTab = tab } }) {
                    Text(tab.label)
                        .font(.system(size: 14, weight: .medium))
                        .foregroundStyle(selectedTab == tab ? .white : IdiomarkTheme.Colors.textSecondary)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(tabColor)
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal)
        .padding(.vertical, 8)
        .background(IdiomarkTheme.Colors.backgroundSecondary)
    }

    private var tabColor: Color {
        switch selectedTab {
        case .overview: return IdiomarkTheme.Colors.cyan
        case .voice: return IdiomarkTheme.Colors.emerald
        case .patterns: return IdiomarkTheme.Colors.blue
        case .domains: return IdiomarkTheme.Colors.amber
        case .values: return IdiomarkTheme.Colors.purple
        case .knowledge: return IdiomarkTheme.Colors.pink
        }
    }

    // MARK: - Tabs

    private var overviewTab: some View {
        VStack(spacing: 24) {
            // Quick Stats
            quickStatsSection

            // About Section
            aboutSection
        }
        .padding()
    }

    private var voiceTab: some View {
        VStack(spacing: 24) {
            VoiceRadarChart(voice: personality.personality?.voice ?? Voice(tone: Tone(primary: "friendly", confidence: 0.5)))

            // Voice Details
            VStack(spacing: 16) {
                Text("Voice Characteristics")
                    .idiomarkH3()

                voiceDetailRow(label: "Primary Tone", value: personality.personality?.voice.tone.primary ?? "")
                voiceDetailRow(label: "Confidence", value: "\(Int((personality.personality?.voice.confidence ?? 0) * 100))%")
                voiceDetailRow(label: "Secondary", value: personality.personality?.voice.secondary ?? "")
            }
            .idiomarkCard()
        }
    }

    private var patternsTab: some View {
        VStack(spacing: 24) {
            // Sentence Length
            patternSection(
                title: "Sentence Length",
                icon: "text.alignleft",
                description: "Average words per sentence",
                value: "\(Int((personality.personality?.patterns.sentenceLength.mean ?? 0))) words",
                detail: "±\(Int((personality.personality?.patterns.sentenceLength.stddev ?? 0))) words variance"
            )

            // Emoji Usage
            patternSection(
                title: "Emoji Usage",
                icon: "face.smiling",
                description: "Frequency of emoji in communication",
                value: personality.personality?.patterns.emojiUsage.frequency.rawValue ?? "medium"
            )

            // Punctuation
            VStack(spacing: 16) {
                Text("Punctuation Patterns")
                    .idiomarkH3()

                DomainBarChart(domains: [
                    Domain(name: "Exclamations", confidence: personality.personality?.patterns.punctuation.exclamationFrequency ?? 0),
                    Domain(name: "Questions", confidence: personality.personality?.patterns.punctuation.questionFrequency ?? 0),
                    Domain(name: "Ellipsis", confidence: ellipsisToConfidence(personality.personality?.patterns.punctuation.ellipsisUsage ?? .none))
                ])
            }
            .idiomarkCard()
        }
    }

    private var domainsTab: some View {
        VStack(spacing: 24) {
            Text("Domain Expertise")
                .idiomarkH3()

            DomainBarChart(domains: personality.personality?.domains ?? [])

            // Domain List
            VStack(spacing: 12) {
                ForEach(personality.personality?.domains ?? []) { domain in
                    HStack {
                        Text(domain.name)
                            .idiomarkBody()

                        Spacer()

                        HStack(spacing: 4) {
                            Text("\(Int(domain.confidence * 100))%")
                                .font(.system(size: 13, weight: .medium))
                                .foregroundStyle(domainColor(for: domain.confidence))

                            ProgressView(value: domain.confidence)
                                .progressViewStyle(.linear)
                                .tint(domainColor(for: domain.confidence))
                        }
                    }
                }
            }
            .idiomarkCard()
        }
    }

    private var valuesTab: some View {
        VStack(spacing: 24) {
            Text("Core Values")
                .idiomarkH3()

            ValuesWordCloud(values: personality.personality?.values ?? [])
        }
    }

    private var knowledgeTab: some View {
        VStack(spacing: 24) {
            // Topics
            VStack(spacing: 16) {
                Text("Primary Topics")
                    .idiomarkH3()

                FlowLayout(spacing: 12) {
                    ForEach(personality.personality?.knowledge.topics.primary ?? []) { topic in
                        Text(topic)
                            .font(.system(size: 14, weight: .medium))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 7)
                            .background(topicColor(for: topic))
                            .cornerRadius(16)
                    }
                }
            }
            .idiomarkCard()

            // Knowledge Graph
            KnowledgeGraph(knowledge: personality.personality?.knowledge)

            // Frequent Terms
            VStack(spacing: 16) {
                Text("Frequent Terms")
                    .idiomarkH3()

                FlowLayout(spacing: 8) {
                    ForEach(personality.personality?.knowledge.frequentTerms.prefix(10) ?? []) { term in
                        Text(term)
                            .font(.system(size: 12, weight: .regular))
                            .foregroundStyle(IdiomarkTheme.Colors.textPrimary)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 4)
                            .background(IdiomarkTheme.Colors.backgroundSecondary)
                            .cornerRadius(6)
                    }
                }
            }
            .idiomarkCard()
        }
    }

    // MARK: - Helper Sections

    private var quickStatsSection: some View {
        VStack(spacing: 16) {
            Text("Quick Stats")
                .idiomarkH3()

            HStack(spacing: 20) {
                statBox(
                    icon: "star.fill",
                    label: "Skills",
                    value: "\(personality.personality?.domains.count ?? 0)",
                    color: .amber
                )

                statBox(
                    icon: "heart.fill",
                    label: "Values",
                    value: "\(personality.personality?.values.count ?? 0)",
                    color: .pink
                )

                statBox(
                    icon: "word.count",
                    label: "Topics",
                    value: "\(personality.personality?.knowledge.topics.primary.count ?? 0)",
                    color: .cyan
                )
            }
        }
    }

    private var aboutSection: some View {
        VStack(spacing: 16) {
            Text("About This Personality")
                .idiomarkH3()

            VStack(alignment: .leading, spacing: 12) {
                infoRow(label: "Source", value: personality.metadata?.sources?.joined(separator: ", ") ?? "Unknown")
                infoRow(label: "Extracted", value: dateFormatter.string(from: personality.metadata?.extractedAt ?? Date()))
                infoRow(label: "Sample Size", value: "\(personality.metadata?.sampleSize ?? 0) posts")
                infoRow(label: "Version", value: "Idiomark v\(personality.idiomark)")
            }
            .idiomarkCard()
        }
    }

    private func patternSection(title: String, icon: String, description: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: icon)
                    .foregroundStyle(IdiomarkTheme.Colors.cyan)

                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .idiomarkBody()

                    Text(description)
                        .idiomarkSmall()
                }
            }

            Spacer()

            Text(value)
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(.white)
                .padding(.horizontal, 14)
                .padding(.vertical, 6)
                .background(IdiomarkTheme.Colors.cyan)
                .cornerRadius(8)
        }
    }

    private func statBox(icon: String, label: String, value: String, color: Color) -> some View {
        VStack(spacing: 8) {
            Image(systemName: icon)
                .font(.system(size: 20))
                .foregroundStyle(color)

            Text(label)
                .idiomarkSmall()

            Text(value)
                .idiomarkH2()
        }
        .frame(maxWidth: .infinity)
        .padding()
        .background(IdiomarkTheme.Colors.card)
        .cornerRadius(IdiomarkTheme.CornerRadius.lg)
    }

    private func infoRow(label: String, value: String) -> some View {
        HStack {
            Text(label)
                .foregroundStyle(IdiomarkTheme.Colors.textSecondary)

            Spacer()

            Text(value)
                .foregroundStyle(.white)
        }
    }

    // MARK: - Helpers

    private func ellipsisToConfidence(_ ellipsis: EllipsisUsage) -> Double {
        switch ellipsis {
        case .none: return 0
        case .low: return 0.3
        case .medium: return 0.6
        case .high: return 1.0
        }
    }

    private func domainColor(for confidence: Double) -> Color {
        switch confidence {
        case 0.8...: return IdiomarkTheme.Colors.emerald
        case 0.6..<0.8: return IdiomarkTheme.Colors.cyan
        case 0.4..<0.6: return IdiomarkTheme.Colors.blue
        default: return IdiomarkTheme.Colors.amber
        }
    }

    private func topicColor(for topic: String) -> Color {
        let hash = abs(topic.hashValue)

        let colors: [Color] = [
            .cyan, .blue, .emerald, .amber, .purple, .pink
        ]

        return colors[hash % colors.count]
    }

    private var dateFormatter: DateFormatter {
        let formatter = DateFormatter()
        formatter.dateStyle = .medium
        formatter.dateFormat = "MMM d, yyyy"
        return formatter
    }
}

// MARK: - Result Tab Enum

enum ResultTab: String, CaseIterable {
    case overview = "Overview"
    case voice = "Voice"
    case patterns = "Patterns"
    case domains = "Domains"
    case values = "Values"
    case knowledge = "Knowledge"

    var label: String {
        rawValue
    }
}

// MARK: - Share Sheet

struct ShareSheet: View {
    let personality: IdiomarkFile
    @Environment(\.dismiss) var dismiss

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                Text("Share Personality")
                    .idiomarkH1()

                Text(personality.metadata?.entity?.name ?? "Unknown")
                    .idiomarkBody()

                // Share options
                VStack(spacing: 12) {
                    ShareOption(
                        icon: "square.and.arrow.up",
                        title: "Share Card",
                        description: "Generate beautiful shareable image"
                    )

                    ShareOption(
                        icon: "link",
                        title: "Copy Link",
                        description: "Share direct URL to personality"
                    )

                    ShareOption(
                        icon: "qrcode",
                        title: "Show QR Code",
                        description: "Instant personality access"
                    )

                    ShareOption(
                        icon: "person.2",
                        title: "Start Battle",
                        description: "Compare with another personality"
                    )
                }
            }

            Spacer()
        }
        .padding()
        .background(IdiomarkTheme.Colors.background)
        .toolbar {
            ToolbarItem(placement: .navigationBarTrailing) {
                Button("Done") {
                    dismiss()
                }
            }
        }
    }
}

struct ShareOption: View {
    let icon: String
    let title: String
    let description: String

    var body: some View {
        Button(action: {}) {
            HStack(spacing: 16) {
                Image(systemName: icon)
                    .font(.system(size: 24))
                    .foregroundStyle(IdiomarkTheme.Colors.cyan)
                    .frame(width: 32)

                VStack(alignment: .leading, spacing: 4) {
                    Text(title)
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(.white)

                    Text(description)
                        .font(.system(size: 13))
                        .foregroundStyle(IdiomarkTheme.Colors.textMuted)
                        .lineLimit(2)
                }

                Spacer()

                Image(systemName: "chevron.right")
                    .font(.system(size: 14))
                    .foregroundStyle(IdiomarkTheme.Colors.textMuted)
            }
        }
        .padding(16)
        .background(IdiomarkTheme.Colors.backgroundSecondary)
        .cornerRadius(12)
    }
    .buttonStyle(.plain)
    }
}

// MARK: - Preview

#Preview {
    // Sample personality for preview
    let samplePersonality = IdiomarkFile(
        idiomark: "1.0.0",
        id: "preview",
        created: Date(),
        updated: Date(),
        metadata: IdiomarkMetadata(
            entity: IdiomarkEntity(type: .human, name: "Sample Developer"),
            sources: ["github"],
            extractedAt: Date(),
            sampleSize: 1500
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
                )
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
                topics: TopicCollection(primary: ["iOS", "Development"])
            )
        )
    )

    NavigationStack {
        ResultsDetailView(personality: samplePersonality)
    }
}
