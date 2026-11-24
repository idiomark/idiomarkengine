//
//  ChatView.swift
//  IdiomarkApp
//
//  Personality-powered chat interface matching web app
//

import SwiftUI

// MARK: - Chat View

struct ChatView: View {
    @State private var selectedPersonality: IdiomarkFile?
    @State private var messages: [ChatMessage] = []
    @State private var messageText = ""
    @State private var isGenerating = false
    @State private var showPersonalitySelector = false
    @Environment(\.dismiss) var dismiss

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                // Header
                chatHeader

                // Messages
                ScrollViewReader { proxy in
                    ScrollView {
                        LazyVStack(spacing: 16) {
                            ForEach(messages) { message in
                                ChatBubble(message: message)
                                    .id(message.id)
                            }

                            if isGenerating {
                                TypingIndicator()
                                    .id("typing")
                            }
                        }
                    }
                    .onChange(of: messages.count) { _ in
                        if let lastMessage = messages.last {
                            withAnimation(.spring()) {
                                proxy.scrollTo(lastMessage.id, anchor: .bottom)
                            }
                        }
                    }
                }

                // Input Area
                messageInputArea

                Spacer()
                    .frame(height: 0) // Push content above keyboard
            }
            .background(IdiomarkTheme.Colors.background)
        }
        .navigationBarHidden(true)
        .sheet(isPresented: $showPersonalitySelector) {
            PersonalitySelectorView(
                selectedPersonality: $selectedPersonality,
                onSelect: { personality in
                    selectedPersonality = personality
                    showPersonalitySelector = false
                }
            )
        }
    }

    // MARK: - Header

    private var chatHeader: some View {
        HStack {
            // Personality indicator
            Button(action: { showPersonalitySelector = true }) {
                if let personality = selectedPersonality {
                    HStack(spacing: 8) {
                        Circle()
                            .fill(IdiomarkTheme.Colors.cyan)
                            .frame(width: 32, height: 32)
                            .overlay {
                                Text(String((personality.metadata?.entity?.name ?? "?").prefix(1)))
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundStyle(.white)
                            }
                        }

                        VStack(alignment: .leading, spacing: 2) {
                            Text(personality.metadata?.entity?.name ?? "Select")
                                .font(.system(size: 14, weight: .semibold))
                                .foregroundStyle(.white)

                            Text(personality.personality?.voice.tone.primary ?? "")
                                .font(.system(size: 11))
                                .foregroundStyle(IdiomarkTheme.Colors.white.opacity(0.7))
                        }
                    }
                } else {
                    HStack(spacing: 8) {
                        Text("Select Personality")
                            .font(.system(size: 14, weight: .semibold))
                            .foregroundStyle(.white)

                        Image(systemName: "chevron.down")
                            .font(.system(size: 12))
                            .foregroundStyle(.white)
                    }
                }
            }

            Spacer()

            // Settings
            Button(action: {}) {
                Image(systemName: "ellipsis")
                    .font(.system(size: 20))
                    .foregroundStyle(.white)
                    .padding(8)
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(IdiomarkTheme.Colors.cyan)
    }

    // MARK: - Input Area

    private var messageInputArea: some View {
        HStack(alignment: .bottom, spacing: 12) {
            // Personality selector (if no personality selected)
            if selectedPersonality == nil {
                Button(action: { showPersonalitySelector = true }) {
                    Text("Select Personality")
                        .font(.system(size: 14, weight: .medium))
                        .foregroundStyle(IdiomarkTheme.Colors.textSecondary)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 12)
                        .background(IdiomarkTheme.Colors.backgroundSecondary)
                        .cornerRadius(12)
                }
            }

            Spacer()

            // Input field
            HStack(spacing: 12) {
                TextField("Message", text: $messageText, axis: .vertical)
                    .font(.system(size: 16))
                    .foregroundStyle(.white)
                    .padding()
                    .background(IdiomarkTheme.Colors.backgroundSecondary)
                    .cornerRadius(20)
                    .focused($isFocused)
                    .disabled(selectedPersonality == nil || isGenerating)

                Button(action: sendMessage) {
                    Image(systemName: "arrow.up.circle.fill")
                        .font(.system(size: 24))
                        .foregroundStyle(messageText.isEmpty ? IdiomarkTheme.Colors.textMuted : .white)
                        .disabled(messageText.isEmpty || selectedPersonality == nil || isGenerating)
                        .padding(12)
                        .background(messageText.isEmpty ? IdiomarkTheme.Colors.cyan.opacity(0.5) : IdiomarkTheme.Colors.cyan)
                        .cornerRadius(20)
                }
            }
            }
            .padding()
        }
        .padding()
        .background(IdiomarkTheme.Colors.card)
    }

    @FocusState private var isFocused: Bool

    // MARK: - Actions

    private func sendMessage() {
        guard !messageText.isEmpty, let personality = selectedPersonality else { return }

        // Add user message
        let userMessage = ChatMessage(
            id: UUID().uuidString,
            isUser: true,
            text: messageText,
            timestamp: Date(),
            personality: nil
        )
        messages.append(userMessage)

        let originalText = messageText
        messageText = ""

        // Simulate AI response
        isGenerating = true

        Task {
            do {
                try await Task.sleep(nanoseconds: 1_500_000_000)

                // Simulate personality response
                let response = generateResponse(
                    for: originalText,
                    personality: personality
                )

                let aiMessage = ChatMessage(
                    id: UUID().uuidString,
                    isUser: false,
                    text: response,
                    timestamp: Date(),
                    personality: personality
                )

                await MainActor.run {
                    isGenerating = false
                    messages.append(aiMessage)
                }
            }
        }
    }

    private func generateResponse(for prompt: String, personality: IdiomarkFile) -> String {
        // Simple personality-based response simulation
        let tone = personality.personality?.voice.tone.primary ?? "friendly"

        let greetingPrefix: [String] = [
            "Great question!", "Interesting!", "Let me think about this...",
            "That reminds me of..."
        ]

        let responses: [String: [String] = [
            "Based on my experience, I'd say this is definitely worth exploring.",
            "I've found this approach to be quite effective in my work.",
            "From what I've seen, this aligns well with modern best practices.",
            "I'd recommend considering this carefully before proceeding."
        ]

        let prefix = greetingPrefix.randomElement() ?? "Interesting!"
        return "\(prefix) \(responses.randomElement() ?? "")"
    }
}

// MARK: - Chat Bubble

struct ChatBubble: View {
    let message: ChatMessage

    var body: some View {
        HStack {
            if message.isUser {
                Spacer()
            }

            VStack(alignment: message.isUser ? .trailing : .leading, spacing: 4) {
                // Avatar
                if let personality = message.personality {
                    Circle()
                        .fill(personalityGradient(for: personality))
                        .frame(width: 36, height: 36)
                        .overlay {
                            Text(String((personality.metadata?.entity?.name ?? "?").prefix(1)))
                                .font(.system(size: 14, weight: .bold))
                                .foregroundStyle(.white)
                        }
                } else {
                    Circle()
                        .fill(IdiomarkTheme.Colors.textMuted)
                        .frame(width: 36, height: 36)
                        .overlay {
                            Text("You")
                                .font(.system(size: 14, weight: .bold))
                                .foregroundStyle(.white)
                        }
                }

                // Message content
                Text(message.text)
                    .font(.system(size: 15))
                    .foregroundStyle(message.isUser ? IdiomarkTheme.Colors.textPrimary : .white)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 10)
                    .background(messageBackgroundColor)
                    .cornerRadius(18)
            }

            if !message.isUser {
                Spacer()
            }
        }
        .frame(maxWidth: .infinity, alignment: message.isUser ? .trailing : .leading)
        .padding(.horizontal)
    }

    private var personalityGradient: (IdiomarkFile) -> LinearGradient {
        LinearGradient(
            colors: [IdiomarkTheme.Colors.cyan, IdiomarkTheme.Colors.blue],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }

    private var messageBackgroundColor: Color {
        message.isUser ? IdiomarkTheme.Colors.backgroundSecondary : IdiomarkTheme.Colors.cyan.opacity(0.8)
    }
}

// MARK: - Typing Indicator

struct TypingIndicator: View {
    @State private var dots = "..."

    var body: some View {
        HStack(spacing: 8) {
            Text("Typing")
                .font(.system(size: 14))
                .foregroundStyle(IdiomarkTheme.Colors.textMuted)

            Text(dots)
                .font(.system(size: 14))
                .foregroundStyle(IdiomarkTheme.Colors.cyan)
        }
        .onAppear {
            animateDots()
        }
        .padding(.vertical, 12)
    }

    private func animateDots() {
        let sequence = ["", ". .", ".. ""]

        Task {
            for dot in sequence {
                dots = dot
                try? await Task.sleep(nanoseconds: 300_000_000)
            }
        }
    }
}

// MARK: - Personality Selector

struct PersonalitySelectorView: View {
    @Binding var selectedPersonality: IdiomarkFile?
    let onSelect: (IdiomarkFile) -> Void
    @Environment(\.dismiss) var dismiss

    @State private var personalities: [IdiomarkFile] = []

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                // Header
                HStack {
                    Text("Select Personality")
                        .idiomarkH1()

                    Spacer()

                    Button(action: { dismiss() }) {
                        Image(systemName: "xmark.circle.fill")
                            .font(.system(size: 20))
                            .foregroundStyle(.white)
                    }
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 12)
                .background(IdiomarkTheme.Colors.cyan)

                // Search
                HStack(spacing: 12) {
                    Image(systemName: "magnifyingglass")
                        .foregroundStyle(IdiomarkTheme.Colors.textMuted)

                    TextField("Search personalities...", text: .constant(""))
                        .textFieldStyle(.plain)
                        .font(.system(size: 16))
                        .foregroundStyle(.white)
                        .padding()
                        .background(IdiomarkTheme.Colors.backgroundSecondary)
                        .cornerRadius(12)
                }
                .padding(.vertical)

                // Personalities
                ScrollView {
                    VStack(spacing: 12) {
                        ForEach(personalities) { personality in
                            PersonalityRow(personality: personality, isSelected: selectedPersonality?.id == personality.id) {
                                onSelect(personality)
                            }
                        }
                    }
                }
            }
            .navigationTitle("Choose Personality")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Done") {
                        dismiss()
                    }
                }
            }
        }
    }
}

struct PersonalityRow: View {
    let personality: IdiomarkFile
    let isSelected: Bool
    let onTap: () -> Void

    var body: some View {
        Button(action: onTap) {
            HStack(spacing: 16) {
                Circle()
                    .fill(isSelected ? IdiomarkTheme.Colors.cyan : Color.gray.opacity(0.3))
                    .frame(width: 50, height: 50)
                    .overlay {
                        Text(String((personality.metadata?.entity?.name ?? "?").prefix(1)))
                            .font(.system(size: 20, weight: .bold))
                            .foregroundStyle(isSelected ? .white : IdiomarkTheme.Colors.textSecondary)
                    }

                VStack(alignment: .leading, spacing: 4) {
                    Text(personality.metadata?.entity?.name ?? "Unknown")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(.white)

                    Text(personality.personality?.voice.tone.primary.capitalized() ?? "")
                        .font(.system(size: 13))
                        .foregroundStyle(isSelected ? IdiomarkTheme.Colors.white.opacity(0.7) : IdiomarkTheme.Colors.textMuted)
                }

                Spacer()

                if isSelected {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundColor(.white)
                        .font(.system(size: 20))
                }
            }
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Data Models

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

// MARK: - Preview

#Preview {
    ChatView()
}
