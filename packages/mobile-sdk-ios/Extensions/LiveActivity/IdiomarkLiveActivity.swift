//
//  IdiomarkLiveActivity.swift
//  IdiomarkLiveActivity
//
//  Live Activity for Dynamic Island and Lock Screen
//

import ActivityKit
import WidgetKit
import SwiftUI

// MARK: - Live Activity Attributes

struct IdiomarkChatActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: IdiomarkChatAttributes.self) { context in
            // Lock screen / banner UI
            LockScreenLiveActivityView(context: context)
        } dynamicIsland: { context in
            // Dynamic Island UI
            DynamicIsland {
                // Expanded region
                DynamicIslandExpandedRegion(.leading) {
                    LeadingView(context: context)
                }

                DynamicIslandExpandedRegion(.trailing) {
                    TrailingView(context: context)
                }

                DynamicIslandExpandedRegion(.bottom) {
                    BottomView(context: context)
                }
            } compactLeading: {
                // Compact leading
                CompactLeadingView(context: context)
            } compactTrailing: {
                // Compact trailing
                CompactTrailingView(context: context)
            } minimal: {
                // Minimal
                MinimalView(context: context)
            }
        }
    }
}

// MARK: - Attributes

struct IdiomarkChatAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        var personalityName: String
        var personalityTone: String
        var messageCount: Int
        var lastMessage: String
        var isGenerating: Bool
        var progress: Double
    }

    var personalityId: String
    var personalityName: String
}

// MARK: - Lock Screen View

struct LockScreenLiveActivityView: View {
    let context: ActivityViewContext<IdiomarkChatAttributes>

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            // Header
            HStack {
                Circle()
                    .fill(.blue)
                    .frame(width: 24, height: 24)
                    .overlay {
                        Text(String(context.attributes.personalityName.prefix(1)))
                            .font(.caption2)
                            .fontWeight(.bold)
                            .foregroundStyle(.white)
                    }

                VStack(alignment: .leading, spacing: 2) {
                    Text(context.attributes.personalityName)
                        .font(.caption)
                        .fontWeight(.semibold)

                    Text(context.state.personalityTone)
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                }

                Spacer()

                if context.state.isGenerating {
                    ProgressView()
                        .scaleEffect(0.7)
                }
            }

            // Content
            HStack(spacing: 8) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("\(context.state.messageCount) messages")
                        .font(.caption)
                        .foregroundStyle(.secondary)

                    Text(context.state.lastMessage)
                        .font(.caption)
                        .fontWeight(.medium)
                        .lineLimit(2)

                    if context.state.isGenerating {
                        HStack(spacing: 4) {
                            ProgressView(value: context.state.progress)
                                .tint(.blue)

                            Text("Generating...")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                        }
                    }
                }

                Spacer()

                // Quick action
                Link(destination: URL(string: "idiomark://liveactivity/chat")!) {
                    Image(systemName: "message.circle.fill")
                        .font(.title3)
                        .foregroundStyle(.blue)
                }
            }
            .padding(.vertical, 4)
        }
        .padding(12)
        .background(.regularMaterial)
    }
}

// MARK: - Dynamic Island Views

struct LeadingView: View {
    let context: ActivityViewContext<IdiomarkChatAttributes>

    var body: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(.blue)
                .frame(width: 28, height: 28)
                .overlay {
                    Text(String(context.attributes.personalityName.prefix(1)))
                        .font(.caption)
                        .fontWeight(.bold)
                        .foregroundStyle(.white)
                }

            VStack(alignment: .leading, spacing: 1) {
                Text(context.attributes.personalityName)
                    .font(.caption2)
                    .fontWeight(.semibold)
                    .lineLimit(1)

                Text(context.state.personalityTone)
                    .font(.caption2)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

struct TrailingView: View {
    let context: ActivityViewContext<IdiomarkChatAttributes>

    var body: some View {
        HStack(spacing: 8) {
            // Message count badge
            if context.state.messageCount > 0 {
                Text("\(context.state.messageCount)")
                    .font(.caption2)
                    .fontWeight(.semibold)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(.blue)
                    .foregroundStyle(.white)
                    .cornerRadius(8)
            }

            // Action button
            Link(destination: URL(string: "idiomark://liveactivity/reply")!) {
                Image(systemName: "arrow.reply.circle.fill")
                    .font(.title3)
                    .foregroundStyle(.blue)
            }
        }
    }
}

struct BottomView: View {
    let context: ActivityViewContext<IdiomarkChatAttributes>

    var body: some View {
        HStack(spacing: 12) {
            // Last message preview
            Text(context.state.lastMessage)
                .font(.caption)
                .foregroundStyle(.secondary)
                .lineLimit(1)
                .frame(maxWidth: .infinity, alignment: .leading)

            // Progress or status
            if context.state.isGenerating {
                HStack(spacing: 4) {
                    ProgressView(value: context.state.progress)
                        .tint(.blue)

                    Text("\(Int(context.state.progress * 100))%")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                        .monospacedDigit()
                }
            }
        }
    }
}

// MARK: - Compact Views

struct CompactLeadingView: View {
    let context: ActivityViewContext<IdiomarkChatAttributes>

    var body: some View {
        Circle()
            .fill(.blue)
            .frame(width: 24, height: 24)
            .overlay {
                Text(String(context.attributes.personalityName.prefix(1)))
                    .font(.caption2)
                    .fontWeight(.bold)
                    .foregroundStyle(.white)
            }
    }
}

struct CompactTrailingView: View {
    let context: ActivityViewContext<IdiomarkChatAttributes>

    var body: some View {
        if context.state.isGenerating {
            ProgressView()
                .scaleEffect(0.6)
        } else {
            Image(systemName: "message.fill")
                .font(.caption)
                .foregroundStyle(.blue)
        }
    }
}

// MARK: - Minimal View

struct MinimalView: View {
    let context: ActivityViewContext<IdiomarkChatAttributes>

    var body: some View {
        if context.state.isGenerating {
            ZStack {
                Circle().fill(.blue.opacity(0.3))

                ProgressView()
                    .scaleEffect(0.7)
                    .tint(.blue)
            }
        } else {
            Circle()
                .fill(.blue)
                .overlay {
                    Text(String(context.attributes.personalityName.prefix(1)))
                        .font(.caption2)
                        .fontWeight(.bold)
                        .foregroundStyle(.white)
                }
        }
    }
}

// MARK: - Activity Manager

@MainActor
class IdiomarkLiveActivityManager: ObservableObject {
    @Published var activeActivity: Activity<IdiomarkChatAttributes>?

    // Start a live activity for a chat session
    func startActivity(
        personalityId: String,
        personalityName: String,
        personalityTone: String
    ) {
        let attributes = IdiomarkChatAttributes(
            personalityId: personalityId,
            personalityName: personalityName
        )

        let initialState = IdiomarkChatAttributes.ContentState(
            personalityName: personalityName,
            personalityTone: personalityTone,
            messageCount: 0,
            lastMessage: "Chat started",
            isGenerating: false,
            progress: 0
        )

        do {
            activeActivity = try Activity.request(
                attributes: attributes,
                content: .init(state: initialState, staleDate: nil)
            )
            print("[Idiomark] Live activity started")
        } catch {
            print("[Idiomark] Failed to start live activity: \(error)")
        }
    }

    // Update the live activity state
    func updateActivity(
        messageCount: Int,
        lastMessage: String,
        isGenerating: Bool = false,
        progress: Double = 0
    ) {
        guard let activity = activeActivity else { return }

        let updatedState = IdiomarkChatAttributes.ContentState(
            personalityName: activity.attributes.personalityName,
            personalityTone: activity.state.personalityTone,
            messageCount: messageCount,
            lastMessage: lastMessage,
            isGenerating: isGenerating,
            progress: progress
        )

        Task {
            await activity.update(using: .init(state: updatedState, staleDate: nil))
        }
    }

    // End the live activity
    func endActivity(dismissPolicy: ActivityUIDismissPolicy = .default) {
        guard let activity = activeActivity else { return }

        Task {
            await activity.end(using: nil, dismissalPolicy: dismissPolicy)
            activeActivity = nil
            print("[Idiomark] Live activity ended")
        }
    }

    // Check if live activities are available
    var areActivitiesAvailable: Bool {
        ActivityAuthorizationInfo().areActivitiesEnabled
    }
}

// MARK: - Usage Example

/*
 // In your app:

 let liveActivityManager = IdiomarkLiveActivityManager()

 // Start when chat begins
 liveActivityManager.startActivity(
     personalityId: "casual-dev",
     personalityName: "Casual Developer",
     personalityTone: "friendly"
 )

 // Update when user sends/receives messages
 liveActivityManager.updateActivity(
     messageCount: 5,
     lastMessage: "How can I help you today?",
     isGenerating: false
 )

 // Update during AI response generation
 liveActivityManager.updateActivity(
     messageCount: 5,
     lastMessage: "Generating response...",
     isGenerating: true,
     progress: 0.5
 )

 // End when chat is closed
 liveActivityManager.endActivity()
 */
