//
//  ContentView.swift
//  Idiomark Demo App
//
//  Main view with tab navigation
//

import SwiftUI

struct ContentView: View {
    @EnvironmentObject var sdkManager: SDKManager

    var body: some View {
        TabView {
            PersonalitiesView()
                .tabItem {
                    Label("Personalities", systemImage: "person.2")
                }

            ChatView()
                .tabItem {
                    Label("Chat", systemImage: "message")
                }

            PersonalityDetailView()
                .tabItem {
                    Label("Details", systemImage: "doc.text")
                }

            SettingsView()
                .tabItem {
                    Label("Settings", systemImage: "gear")
                }
        }
        .tint(.blue)
    }
}

// MARK: - Personalities View

struct PersonalitiesView: View {
    @EnvironmentObject var sdkManager: SDKManager

    var body: some View {
        NavigationStack {
            List(sdkManager.personalities) { personality in
                NavigationLink(destination: PersonalityProfileView(personality: personality)) {
                    PersonalityRowView(personality: personality)
                }
            }
            .navigationTitle("Personalities")
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    if sdkManager.isLoading {
                        ProgressView()
                    }
                }
            }
        }
        .task {
            await sdkManager.loadPersonalities()
        }
        .overlay {
            if sdkManager.personalities.isEmpty && !sdkManager.isLoading {
                ContentUnavailableView {
                    Label("No Personalities", systemImage: "person.2.slash")
                } description: {
                    Text("Load or create personality profiles to get started")
                }
            }
        }
    }
}

struct PersonalityRowView: View {
    let personality: IdiomarkFile

    var body: some View {
        HStack(spacing: 12) {
            // Avatar
            Circle()
                .fill(gradientForPersonality(personality.id))
                .frame(width: 50, height: 50)
                .overlay {
                    Text(String(personality.metadata?.entity?.name.prefix(1).uppercased() ?? "?"))
                        .font(.title2)
                        .fontWeight(.bold)
                        .foregroundStyle(.white)
                }

            VStack(alignment: .leading, spacing: 4) {
                Text(personality.metadata?.entity?.name ?? "Unknown")
                    .font(.headline)

                Text(personality.personality?.voice.tone.primary.capitalized ?? "")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                if let domains = personality.personality?.domains.prefix(2) {
                    HStack(spacing: 4) {
                        ForEach(domains, id: \.name) { domain in
                            Text(domain.name)
                                .font(.caption2)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(Color.blue.opacity(0.1))
                                .foregroundStyle(.blue)
                                .cornerRadius(8)
                        }
                    }
                }
            }
        }
        .padding(.vertical, 4)
    }

    private func gradientForPersonality(_ id: String) -> LinearGradient {
        let gradients: [String: LinearGradient] = [
            "casual-dev": LinearGradient(
                colors: [.blue, .purple],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            "tech-lead": LinearGradient(
                colors: [.green, .teal],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            "creative-writer": LinearGradient(
                colors: [.orange, .pink],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        ]
        return gradients[id] ?? LinearGradient(
            colors: [.gray, .secondary],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }
}

// MARK: - Personality Profile View

struct PersonalityProfileView: View {
    let personality: IdiomarkFile
    @EnvironmentObject var sdkManager: SDKManager

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                // Header
                HStack(spacing: 16) {
                    Circle()
                        .fill(gradientForPersonality(personality.id))
                        .frame(width: 80, height: 80)
                        .overlay {
                            Text(String(personality.metadata?.entity?.name.prefix(1).uppercased() ?? "?"))
                                .font(.largeTitle)
                                .fontWeight(.bold)
                                .foregroundStyle(.white)
                        }

                    VStack(alignment: .leading, spacing: 4) {
                        Text(personality.metadata?.entity?.name ?? "Unknown")
                            .font(.title2)
                            .fontWeight(.bold)

                        Text(personality.personality?.voice.tone.primary.capitalized ?? "")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }

                    Spacer()

                    Button(action: {
                        sdkManager.selectPersonality(personality)
                    }) {
                        Text("Select")
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(sdkManager.activePersonality?.id == personality.id)
                }
                .padding()

                Divider()

                // Voice Section
                SectionView(title: "Voice", icon: "waveform") {
                    if let voice = personality.personality?.voice {
                        LabeledValue("Tone", voice.tone.primary.capitalized)
                        if let secondary = voice.secondary {
                            LabeledValue("Secondary", secondary)
                        }
                        LabeledValue("Confidence", String(format: "%.0f%%", voice.confidence * 100))
                    }
                }

                // Patterns Section
                SectionView(title: "Communication Patterns", icon: "text.bubble") {
                    if let patterns = personality.personality?.patterns {
                        LabeledValue("Avg Sentence Length",
                                     String(format: "%.1f words", patterns.sentenceLength.mean))
                        LabeledValue("Emoji Usage", patterns.emojiUsage.frequency.rawValue.capitalized)
                    }
                }

                // Domains Section
                SectionView(title: "Expertise", icon: "star.circle") {
                    if let domains = personality.personality?.domains {
                        ForEach(domains.prefix(5), id: \.name) { domain in
                            HStack {
                                Text(domain.name)
                                Spacer()
                                ProgressView(value: domain.confidence)
                                    .frame(width: 80)
                                Text(String(format: "%.0f%%", domain.confidence * 100))
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                                    .frame(width: 40)
                            }
                        }
                    }
                }

                // Values Section
                SectionView(title: "Values", icon: "heart") {
                    if let values = personality.personality?.values {
                        ForEach(values, id: \.name) { value in
                            HStack {
                                Image(systemName: sentimentIcon(for: value.sentiment))
                                    .foregroundStyle(sentimentColor(for: value.sentiment))
                                Text(value.name)
                                Spacer()
                                Text(String(format: "%.0f%%", value.confidence * 100))
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                }

                // Topics Section
                SectionView(title: "Topics", icon: "tag") {
                    if let topics = personality.personality?.knowledge.topics {
                        FlowLayout(spacing: 8) {
                            ForEach(topics.primary, id: \.self) { topic in
                                Text(topic)
                                    .font(.caption)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 6)
                                    .background(Color.blue.opacity(0.1))
                                    .foregroundStyle(.blue)
                                    .cornerRadius(16)
                            }
                        }
                    }
                }
            }
        }
        .navigationTitle("Profile")
    }

    private func gradientForPersonality(_ id: String) -> LinearGradient {
        let gradients: [String: LinearGradient] = [
            "casual-dev": LinearGradient(
                colors: [.blue, .purple],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            "tech-lead": LinearGradient(
                colors: [.green, .teal],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            ),
            "creative-writer": LinearGradient(
                colors: [.orange, .pink],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        ]
        return gradients[id] ?? LinearGradient(
            colors: [.gray, .secondary],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }

    private func sentimentIcon(for sentiment: ValueSentiment) -> String {
        switch sentiment {
        case .positive: return "checkmark.circle.fill"
        case .negative: return "xmark.circle.fill"
        case .neutral: return "minus.circle.fill"
        }
    }

    private func sentimentColor(for sentiment: ValueSentiment) -> Color {
        switch sentiment {
        case .positive: return .green
        case .negative: return .red
        case .neutral: return .gray
        }
    }
}

// MARK: - Section View

struct SectionView<Content: View>: View {
    let title: String
    let icon: String
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label(title, systemImage: icon)
                .font(.headline)
                .foregroundStyle(.secondary)

            VStack(alignment: .leading, spacing: 8) {
                content
            }
        }
        .padding()
        .background(Color(.systemBackground))
        .cornerRadius(12)
        .shadow(color: .black.opacity(0.05), radius: 5, y: 2)
    }
}

struct LabeledValue: View {
    let label: String
    let value: String

    var body: some View {
        HStack {
            Text(label)
                .foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .fontWeight(.medium)
        }
    }
}

// MARK: - Chat View

struct ChatView: View {
    @EnvironmentObject var sdkManager: SDKManager
    @State private var messageText = ""
    @State private var messages: [ChatMessage] = []

    var body: some View {
        VStack(spacing: 0) {
            // Messages
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(spacing: 12) {
                        ForEach(messages) { message in
                            ChatBubbleView(message: message)
                                .id(message.id)
                        }
                    }
                    .padding()
                }
                .onChange(of: messages.count) { _ in
                    if let lastMessage = messages.last {
                        withAnimation {
                            proxy.scrollTo(lastMessage.id, anchor: .bottom)
                        }
                    }
                }
            }

            Divider()

            // Input
            HStack(alignment: .bottom, spacing: 8) {
                TextField("Message", text: $messageText, axis: .vertical)
                    .textFieldStyle(.plain)
                    .padding(8)
                    .background(Color(.systemGray6))
                    .cornerRadius(20)
                    .lineLimit(1...6)

                Button(action: sendMessage) {
                    if sdkManager.isLoading {
                        ProgressView()
                            .progressViewStyle(.circular)
                            .frame(width: 32, height: 32)
                    } else {
                        Image(systemName: "arrow.up.circle.fill")
                            .font(.title2)
                            .foregroundStyle(messageText.isEmpty ? .gray : .blue)
                    }
                }
                .disabled(messageText.isEmpty || sdkManager.isLoading)
            }
            .padding()
        }
        .navigationTitle("Chat")
    }

    private func sendMessage() {
        guard !messageText.isEmpty else { return }

        let userMessage = ChatMessage(
            id: UUID().uuidString,
            isUser: true,
            text: messageText,
            timestamp: Date()
        )
        messages.append(userMessage)

        let messageContent = messageText
        messageText = ""

        Task {
            await sdkManager.generateResponse(message: messageContent)

            if let response = sdkManager.lastResponse {
                let aiMessage = ChatMessage(
                    id: UUID().uuidString,
                    isUser: false,
                    text: response,
                    timestamp: Date(),
                    personality: sdkManager.activePersonality
                )
                messages.append(aiMessage)
            }
        }
    }
}

struct ChatMessage: Identifiable, Equatable {
    let id: String
    let isUser: Bool
    let text: String
    let timestamp: Date
    let personality: IdiomarkFile?

    static func == (lhs: ChatMessage, rhs: ChatMessage) -> Bool {
        lhs.id == rhs.id
    }
}

struct ChatBubbleView: View {
    let message: ChatMessage

    var body: some View {
        HStack {
            if message.isUser {
                Spacer()
                messageContent
                    .background(.blue)
                    .foregroundStyle(.white)
            } else {
                messageContent
                    .background(Color(.systemGray6))
                    .foregroundStyle(.primary)
                Spacer()
            }
        }
    }

    private var messageContent: some View {
        VStack(alignment: message.isUser ? .trailing : .leading, spacing: 4) {
            if let personality = message.personality {
                Text(personality.metadata?.entity?.name ?? "AI")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }

            Text(message.text)
                .font(.body)
                .padding(12)
                .background(messageColor)
                .foregroundStyle(textColor)
                .cornerRadius(18)
        }
        .frame(maxWidth: .infinity * 0.75, alignment: message.isUser ? .trailing : .leading)
    }

    private var messageColor: Color {
        message.isUser ? .blue : Color(.systemGray6)
    }

    private var textColor: Color {
        message.isUser ? .white : .primary
    }
}

// MARK: - Personality Detail View

struct PersonalityDetailView: View {
    @EnvironmentObject var sdkManager: SDKManager

    var body: some View {
        ScrollView {
            if let personality = sdkManager.activePersonality {
                PersonalityProfileView(personality: personality)
            } else {
                ContentUnavailableView {
                    Label("No Personality Selected", systemImage: "person.circle")
                } description: {
                    Text("Select a personality from the Personalities tab")
                } actions: {
                    NavigationLink("Browse Personalities") {
                        PersonalitiesView()
                    }
                    .buttonStyle(.borderedProminent)
                }
            }
        }
        .navigationTitle("Details")
    }
}

// MARK: - Settings View

struct SettingsView: View {
    @EnvironmentObject var sdkManager: SDKManager
    @State private var showDebugInfo = false

    var body: some View {
        Form {
            // Connection Status
            Section("Connection") {
                HStack {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Sync Status")
                        Text(sdkManager.isConnected ? "Connected" : "Disconnected")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }

                    Spacer()

                    Circle()
                        .fill(sdkManager.isConnected ? .green : .gray)
                        .frame(width: 12, height: 12)
                }

                if sdkManager.isConnected {
                    Button("Stop Sync", role: .destructive) {
                        Task {
                            await sdkManager.stopSync()
                        }
                    }
                } else {
                    Button("Start Sync") {
                        Task {
                            await sdkManager.startSync()
                        }
                    }
                }
            }

            // Active Personality
            Section("Active Personality") {
                if let personality = sdkManager.activePersonality {
                    HStack {
                        Circle()
                            .fill(.blue)
                            .frame(width: 40, height: 40)
                            .overlay {
                                Text(String(personality.metadata?.entity?.name.prefix(1).uppercased() ?? "?"))
                                    .foregroundStyle(.white)
                                    .fontWeight(.semibold)
                            }

                        VStack(alignment: .leading, spacing: 2) {
                            Text(personality.metadata?.entity?.name ?? "Unknown")
                                .font(.subheadline)
                            Text(personality.personality?.voice.tone.primary.capitalized ?? "")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }

                        Spacer()

                        Image(systemName: "checkmark.circle.fill")
                            .foregroundStyle(.green)
                    }
                } else {
                    Text("None selected")
                        .foregroundStyle(.secondary)
                }
            }

            // Debug Info
            Section {
                Toggle("Show Debug Info", isOn: $showDebugInfo)

                if showDebugInfo {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("SDK Initialized: \(sdkManager.isInitialized ? "Yes" : "No")")
                        Text("Personalities Loaded: \(sdkManager.personalities.count)")
                        if let error = sdkManager.errorMessage {
                            Text("Last Error: \(error)")
                                .foregroundStyle(.red)
                        }
                    }
                    .font(.caption)
                    .foregroundStyle(.secondary)
                }
            }
        }
        .navigationTitle("Settings")
    }
}

// MARK: - Flow Layout

struct FlowLayout: Layout {
    var spacing: CGFloat = 8

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let result = FlowResult(in: proposal.replacingUnspecifiedDimensions().width, subviews: subviews, spacing: spacing)
        return result.size
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let result = FlowResult(in: bounds.width, subviews: subviews, spacing: spacing)
        for (index, subview) in subviews.enumerated() {
            subview.place(at: CGPoint(x: bounds.minX + result.positions[index].x,
                                      y: bounds.minY + result.positions[index].y),
                         proposal: .unspecified)
        }
    }

    struct FlowResult {
        var size: CGSize
        var positions: [CGPoint]

        init(in width: CGFloat, subviews: Subviews, spacing: CGFloat) {
            var positions: [CGPoint] = []
            var currentX: CGFloat = 0
            var currentY: CGFloat = 0
            var lineHeight: CGFloat = 0

            for subview in subviews {
                let size = subview.sizeThatFits(.unspecified)

                if currentX + size.width > width && currentX > 0 {
                    currentX = 0
                    currentY += lineHeight + spacing
                    lineHeight = 0
                }

                positions.append(CGPoint(x: currentX, y: currentY))
                currentX += size.width + spacing
                lineHeight = max(lineHeight, size.height)
            }

            self.size = CGSize(width: width, height: currentY + lineHeight)
            self.positions = positions
        }
    }
}

// Preview helpers
extension String {
    func capitalized() -> String {
        return prefix(1).capitalized + dropFirst()
    }
}
