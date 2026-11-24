//
//  PersonalityBattle.swift
//  ViralSharing
//
//  Viral A/B personality comparison game
//

import SwiftUI

// MARK: - Personality Battle View

struct PersonalityBattleView: View {
    @State private var battleMode: BattleMode = .random
    @State private var personalities: [IdiomarkFile] = []
    @State private var leftPersonality: IdiomarkFile?
    @State private var rightPersonality: IdiomarkFile?
    @State private var leftVotes = 0
    @State private var rightVotes = 0
    @State private var hasVoted = false
    @State private var showResult = false
    @State private var battleCount = 1

    var body: some View {
        ZStack {
            // Background gradient
            LinearGradient(
                colors: [.blue.opacity(0.3), .purple.opacity(0.3)],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            VStack(spacing: 20) {
                // Header
                VStack(spacing: 8) {
                    Text("PERSONALITY BATTLE")
                        .font(.title)
                        .fontWeight(.black)
                        .foregroundStyle(.white)

                    Text("Round \(battleCount) • Which voice do you prefer?")
                        .font(.subheadline)
                        .foregroundStyle(.white.opacity(0.9))
                }
                .padding(.top, 20)

                // Battle Arena
                if showResult {
                    BattleResultView(
                        left: leftPersonality,
                        right: rightPersonality,
                        leftVotes: leftVotes,
                        rightVotes: rightVotes,
                        onNext: nextBattle
                    )
                } else {
                    BattleArenaView(
                        left: leftPersonality,
                        right: rightPersonality,
                        hasVoted: hasVoted,
                        onVoteLeft: { vote(.left) },
                        onVoteRight: { vote(.right) }
                    )
                }

                // Battle Mode
                Picker("Mode", selection: $battleMode) {
                    Text("Random Matchup").tag(BattleMode.random)
                    Text("Compare Similar").tag(BattleMode.similar)
                    Text("Face Off").tag(BattleMode.faceOff)
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)
            }
        }
        .task {
            await loadPersonalities()
        }
    }

    // MARK: - Actions

    private func loadPersonalities() async {
        // Load personalities from SDK
        personalities = [
            IdiomarkFile.sample,
            createAltSample()
        ]

        setupBattle()
    }

    private func setupBattle() {
        guard personalities.count >= 2 else { return }

        switch battleMode {
        case .random:
            let shuffled = personalities.shuffled()
            leftPersonality = shuffled[0]
            rightPersonality = shuffled[1]

        case .similar:
            // Find two with similar tone
            let sorted = personalities.sorted { lhs, rhs in
                lhs.personality?.voice.tone.primary ?? "" <
                rhs.personality?.voice.tone.primary ?? ""
            }
            leftPersonality = sorted[sorted.count - 2]
            rightPersonality = sorted[sorted.count - 1]

        case .faceOff:
            // Most different personalities
            leftPersonality = personalities.min { a, b in
                (a.personality?.domains.count ?? 0) < (b.personality?.domains.count ?? 0)
            }
            rightPersonality = personalities.max { a, b in
                (a.personality?.domains.count ?? 0) < (b.personality?.domains.count ?? 0)
            }
        }

        leftVotes = 0
        rightVotes = 0
        hasVoted = false
        showResult = false
    }

    private func vote(_ side: Side) {
        hasVoted = true

        withAnimation(.spring(response: 0.3, dampingFraction: 0.7)) {
            if side == .left {
                leftVotes += 1
            } else {
                rightVotes += 1
            }
        }

        // Show result after delay
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
            withAnimation {
                showResult = true
            }
        }
    }

    private func nextBattle() {
        battleCount += 1
        setupBattle()
    }

    private func createAltSample() -> IdiomarkFile {
        IdiomarkFile(
            idiomark: "1.0.0",
            id: "alt-sample",
            created: Date(),
            updated: Date(),
            metadata: IdiomarkMetadata(
                entity: IdiomarkEntity(type: .human, name: "Tech Lead"),
                sources: ["stackoverflow"],
                extractedAt: Date(),
                sampleSize: 1000,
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
                    emojiUsage: EmojiUsage(frequency: .low, topEmojis: ["✓"]),
                    punctuation: Punctuation(
                        exclamationFrequency: 0.05,
                        questionFrequency: 0.12,
                        ellipsisUsage: .none
                    ),
                    capitalization: Capitalization(allCapsFrequency: 0.0, randomCaps: false)
                ),
                domains: [
                    Domain(name: "Architecture", confidence: 0.98),
                    Domain(name: "Leadership", confidence: 0.90)
                ],
                values: [
                    Value(name: "Best Practices", sentiment: .positive, confidence: 0.95)
                ],
                knowledge: Knowledge(
                    frequentTerms: ["design patterns", "CI/CD"],
                    mentions: MentionCollection(people: ["Martin Fowler"], projects: ["Kubernetes"]),
                    topics: TopicCollection(primary: ["Engineering"])
                )
            )
        )
    }
}

// MARK: - Battle Arena View

struct BattleArenaView: View {
    let left: IdiomarkFile?
    let right: IdiomarkFile?
    let hasVoted: Bool
    let onVoteLeft: () -> Void
    let onVoteRight: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            // Left Contestant
            ContestantCard(
                personality: left,
                position: .left,
                isVoted: hasVoted
            )
            .onTapGesture {
                if !hasVoted { onVoteLeft() }
            }

            // VS Badge
            VStack(spacing: 4) {
                Text("VS")
                    .font(.caption)
                    .fontWeight(.black)
                    .foregroundStyle(.white)

                if hasVoted {
                    Image(systemName: "checkmark.circle.fill")
                        .font(.title3)
                        .foregroundStyle(.green)
                }
            }
            .padding(.vertical, 40)

            // Right Contestant
            ContestantCard(
                personality: right,
                position: .right,
                isVoted: hasVoted
            )
            .onTapGesture {
                if !hasVoted { onVoteRight() }
            }
        }
        .padding()
    }
}

// MARK: - Contestant Card

struct ContestantCard: View {
    let personality: IdiomarkFile?
    let position: Position
    let isVoted: Bool

    var body: some View {
        VStack(spacing: 12) {
            // Avatar
            Circle()
                .fill(gradient)
                .frame(width: 80, height: 80)
                .overlay {
                    Text(initials)
                        .font(.title)
                        .fontWeight(.bold)
                        .foregroundStyle(.white)
                }

            // Name
            Text(personality?.metadata?.entity?.name ?? "???")
                .font(.headline)
                .fontWeight(.bold)
                .foregroundStyle(.white)
                .lineLimit(2)

            // Tone
            Text(personality?.personality?.voice.tone.primary ?? "")
                .font(.caption)
                .foregroundStyle(.white.opacity(0.8))

            // Quick stats
            VStack(alignment: .leading, spacing: 6) {
                StatBadge(icon: "star.fill", label: "\(personality?.personality?.domains.count ?? 0) Skills")
                StatBadge(icon: "heart.fill", label: "\(personality?.personality?.values.count ?? 0) Values")
            }
        }
        .frame(maxWidth: .infinity)
        .padding()
        .background(gradient.opacity(0.9))
        .cornerRadius(16)
        .shadow(color: .black.opacity(0.3), radius: 10, y: 5)
    }

    private var initials: String {
        String((personality?.metadata?.entity?.name ?? "?").prefix(1)).uppercased()
    }

    private var gradient: LinearGradient {
        switch position {
        case .left:
            return LinearGradient(
                colors: [.blue, .cyan],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        case .right:
            return LinearGradient(
                colors: [.purple, .pink],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        }
    }
}

struct StatBadge: View {
    let icon: String
    let label: String

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: icon)
                .font(.caption2)
            Text(label)
                .font(.caption2)
        }
        .foregroundStyle(.white.opacity(0.9))
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .background(.black.opacity(0.3))
        .cornerRadius(8)
    }
}

// MARK: - Battle Result View

struct BattleResultView: View {
    let left: IdiomarkFile?
    let right: IdiomarkFile?
    let leftVotes: Int
    let rightVotes: Int
    let onNext: () -> Void

    private var winner: Side? {
        if leftVotes > rightVotes { return .left }
        if rightVotes > leftVotes { return .right }
        return nil
    }

    private var totalVotes: Int {
        leftVotes + rightVotes
    }

    var body: some View {
        VStack(spacing: 24) {
            // Winner Announcement
            VStack(spacing: 12) {
                if let winner = winner {
                    Text("🏆 WINNER 🏆")
                        .font(.title2)
                        .fontWeight(.black)

                    Text(winner == .left ?
                         (left?.metadata?.entity?.name ?? "") :
                         (right?.metadata?.entity?.name ?? ""))
                        .font(.title)
                        .fontWeight(.bold)
                } else {
                    Text("🤝 IT'S A TIE 🤝")
                        .font(.title2)
                        .fontWeight(.black)
                }

                Text("\(totalVotes) total votes")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }

            // Vote Breakdown
            HStack(spacing: 16) {
                VoteBar(
                    name: left?.metadata?.entity?.name ?? "",
                    votes: leftVotes,
                    total: totalVotes,
                    color: .blue,
                    isWinner: winner == .left
                )

                VoteBar(
                    name: right?.metadata?.entity?.name ?? "",
                    votes: rightVotes,
                    total: totalVotes,
                    color: .purple,
                    isWinner: winner == .right
                )
            }

            // Actions
            VStack(spacing: 12) {
                Button(action: onNext) {
                    HStack {
                        Image(systemName: "arrow.clockwise")
                        Text("Next Battle")
                            .fontWeight(.semibold)
                    }
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(.blue)
                    .cornerRadius(12)
                }

                Text("Share this battle result")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .padding()
    }
}

// MARK: - Vote Bar

struct VoteBar: View {
    let name: String
    let votes: Int
    let total: Int
    let color: Color
    let isWinner: Bool

    private var percentage: Double {
        guard total > 0 else { return 0 }
        return Double(votes) / Double(total)
    }

    var body: some View {
        VStack(spacing: 8) {
            Text(name)
                .font(.caption)
                .foregroundStyle(.secondary)

            ZStack(alignment: .leading) {
                RoundedRectangle(cornerRadius: 8)
                    .fill(color.opacity(0.2))
                    .frame(height: 120)

                RoundedRectangle(cornerRadius: 8)
                    .fill(color)
                    .frame(width: 120 * percentage)
                    .animation(.spring(), value: votes)

                Text("\(votes) votes")
                    .font(.title3)
                    .fontWeight(.bold)
                    .foregroundStyle(.white)
                    .padding(.leading, 12)
            }
            .overlay {
                if isWinner {
                    Image(systemName: "crown.fill")
                        .font(.title2)
                        .foregroundStyle(.yellow)
                        .shadow(color: .black.opacity(0.3), radius: 5)
                }
            }
            .frame(width: 120)
        }
    }
}

// MARK: - Types

enum BattleMode {
    case random
    case similar
    case faceOff
}

enum Position {
    case left
    case right
}

enum Side {
    case left
    case right
}

// MARK: - Preview

#Preview {
    PersonalityBattleView()
}
