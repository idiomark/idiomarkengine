//
//  IdiomarkWidget.swift
//  IdiomarkWidget
//
//  Home Screen Widget for quick personality access
//

import WidgetKit
import SwiftUI

// MARK: - Widget Entry

struct IdiomarkWidget: Widget {
    let kind: String = "IdiomarkWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PersonalityProvider()) { entry in
            PersonalityWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Idiomark Personalities")
        .description("Quick access to your AI personalities")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular])
        .contentMarginsDisabled()
    }
}

// MARK: - Timeline Provider

struct PersonalityProvider: TimelineProvider {
    typealias Entry = PersonalityEntry

    func placeholder(in context: Context) -> PersonalityEntry {
        PersonalityEntry(
            date: Date(),
            personality: Personality.preview,
            isActive: true
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (PersonalityEntry) -> Void) {
        let entry = PersonalityEntry(
            date: Date(),
            personality: Personality.preview,
            isActive: true
        )
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let entries = [
            PersonalityEntry(
                date: Date(),
                personality: Personality.casualDeveloper,
                isActive: true
            ),
            PersonalityEntry(
                date: Date().addingTimeInterval(3600),
                personality: Personality.techLead,
                isActive: false
            ),
            PersonalityEntry(
                date: Date().addingTimeInterval(7200),
                personality: Personality.creativeWriter,
                isActive: false
            )
        ]

        // Refresh every hour
        let timeline = Timeline(entries: entries, policy: .atEnd)
        completion(timeline)
    }
}

// MARK: - Timeline Entry

struct PersonalityEntry: TimelineEntry {
    let date: Date
    let personality: Personality
    let isActive: Bool
}

// MARK: - Widget Views

struct PersonalityWidgetEntryView: View {
    var entry: PersonalityProvider.Entry

    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .accessoryCircular:
            AccessoryCircularView(entry: entry)
        case .accessoryRectangular:
            AccessoryRectangularView(entry: entry)
        case .systemSmall:
            SmallWidgetView(entry: entry)
        case .systemMedium:
            MediumWidgetView(entry: entry)
        case .systemLarge:
            LargeWidgetView(entry: entry)
        default:
            MediumWidgetView(entry: entry)
        }
    }
}

// MARK: - Small Widget

struct SmallWidgetView: View {
    var entry: PersonalityProvider.Entry

    var body: some View {
        VStack(spacing: 4) {
            Circle()
                .fill(entry.personality.gradient)
                .overlay {
                    Text(entry.personality.initials)
                        .font(.caption)
                        .fontWeight(.bold)
                        .foregroundStyle(.white)
                }

            Text(entry.personality.name)
                .font(.caption)
                .fontWeight(.semibold)
                .lineLimit(1)

            Text(entry.personality.tone)
                .font(.caption2)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(
            ContainerRelativeShape()
                .fill(.regularMaterial)
        )
    }
}

// MARK: - Medium Widget

struct MediumWidgetView: View {
    var entry: PersonalityProvider.Entry

    var body: some View {
        HStack(spacing: 12) {
            // Active personality
            VStack(alignment: .leading, spacing: 6) {
                Text("Active")
                    .font(.caption2)
                    .foregroundStyle(.secondary)
                    .uppercaseSmallCaps()

                Circle()
                    .fill(entry.personality.gradient)
                    .frame(width: 44, height: 44)
                    .overlay {
                        Text(entry.personality.initials)
                            .font(.title3)
                            .fontWeight(.bold)
                            .foregroundStyle(.white)
                    }

                VStack(alignment: .leading, spacing: 2) {
                    Text(entry.personality.name)
                        .font(.subheadline)
                        .fontWeight(.semibold)

                    Text(entry.personality.tone)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            Spacer()

            // Quick actions
            VStack(spacing: 8) {
                Link(destination: URL(string: "idiomark://chat")!) {
                    Label("Chat", systemImage: "message")
                        .font(.caption)
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedCompact)
                .tint(.blue)

                Link(destination: URL(string: "idiomark://personalities")!) {
                    Label("Switch", systemImage: "arrow.triangle.2.circlepath")
                        .font(.caption)
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedCompact)
                .tint(.green)
            }
        }
        .padding(12)
        .background(
            ContainerRelativeShape()
                .fill(.regularMaterial)
        )
    }
}

// MARK: - Large Widget

struct LargeWidgetView: View {
    var entry: PersonalityProvider.Entry

    private let personalities: [Personality] = [
        .casualDeveloper, .techLead, .creativeWriter
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Personalities")
                .font(.caption2)
                .foregroundStyle(.secondary)
                .uppercaseSmallCaps()

            VStack(spacing: 8) {
                ForEach(personalties) { personality in
                    PersonalityRow(
                        personality: personality,
                        isActive: personality.id == entry.personality.id
                    )
                }
            }

            Divider()

            Link(destination: URL(string: "idiomark://chat")!) {
                HStack {
                    Image(systemName: "message.circle.fill")
                        .foregroundStyle(.blue)
                    Text("Open Chat")
                        .font(.caption)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.caption2)
                        .foregroundStyle(.tertiary)
                }
            }
        }
        .padding(12)
        .background(
            ContainerRelativeShape()
                .fill(.regularMaterial)
        )
    }
}

struct PersonalityRow: View {
    let personality: Personality
    let isActive: Bool

    var body: some View {
        HStack(spacing: 10) {
            Circle()
                .fill(isActive ? personality.gradient : .gray.opacity(0.3))
                .frame(width: 32, height: 32)
                .overlay {
                    Text(personality.initials)
                        .font(.caption)
                        .fontWeight(.semibold)
                        .foregroundStyle(isActive ? .white : .secondary)
                }

            VStack(alignment: .leading, spacing: 2) {
                Text(personality.name)
                    .font(.caption)
                    .fontWeight(isActive ? .semibold : .regular)

                HStack(spacing: 4) {
                    Text(personality.tone)
                        .font(.caption2)
                        .foregroundStyle(.secondary)

                    if isActive {
                        Text("Active")
                            .font(.caption2)
                            .foregroundStyle(.green)
                    }
                }
            }

            Spacer()

            if isActive {
                Image(systemName: "checkmark.circle.fill")
                    .foregroundStyle(.green)
                    .font(.caption)
            }
        }
    }
}

// MARK: - Lock Screen Widgets

struct AccessoryCircularView: View {
    var entry: PersonalityProvider.Entry

    var body: some View {
        ZStack {
            Circle()
                .fill(entry.personality.gradient)

            Text(entry.personality.initials)
                .font(.title2)
                .fontWeight(.bold)
                .foregroundStyle(.white)
        }
    }
}

struct AccessoryRectangularView: View {
    var entry: PersonalityProvider.Entry

    var body: some View {
        HStack(spacing: 4) {
            Circle()
                .fill(entry.personality.gradient)
                .frame(width: 16, height: 16)

            Text(entry.personality.name)
                .font(.caption2)
                .lineLimit(1)

            Spacer()

            Text(entry.personality.tone)
                .font(.caption2)
                .foregroundStyle(.secondary)
        }
    }
}

// MARK: - Widget Bundle

@main
struct IdiomarkWidgetBundle: WidgetBundle {
    var body: some Widget {
        IdiomarkWidget()
        PersonalityStatusWidget()
        QuickChatWidget()
    }
}

// MARK: - Additional Widgets

struct PersonalityStatusWidget: Widget {
    let kind: String = "PersonalityStatusWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: StatusProvider()) { entry in
            StatusWidgetView(entry: entry)
        }
        .configurationDisplayName("Personality Status")
        .description("Shows your current active personality")
        .supportedFamilies([.systemSmall, .accessoryCircular])
    }
}

struct StatusProvider: TimelineProvider {
    typealias Entry = StatusEntry

    func placeholder(in context: Context) -> StatusEntry {
        StatusEntry(date: Date(), isActive: true, name: "Casual Dev")
    }

    func getSnapshot(in context: Context, completion: @escaping (StatusEntry) -> Void) {
        completion(StatusEntry(date: Date(), isActive: true, name: "Casual Dev"))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let entry = StatusEntry(date: Date(), isActive: true, name: "Casual Dev")
        let timeline = Timeline(entries: [entry], policy: .atEnd)
        completion(timeline)
    }
}

struct StatusEntry: TimelineEntry {
    let date: Date
    let isActive: Bool
    let name: String
}

struct StatusWidgetView: View {
    var entry: StatusProvider.Entry

    var body: some View {
        if entry.isActive {
            ZStack {
                Circle().fill(.green)
                Image(systemName: "person.fill")
                    .font(.title3)
                    .foregroundStyle(.white)
            }
        }
    }
}

struct QuickChatWidget: Widget {
    let kind: String = "QuickChatWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: QuickChatProvider()) { entry in
            QuickChatView(entry: entry)
        }
        .configurationDisplayName("Quick Chat")
        .description("Quick access to personality chat")
        .supportedFamilies([.systemMedium])
    }
}

struct QuickChatProvider: TimelineProvider {
    typealias Entry = QuickChatEntry

    func placeholder(in context: Context) -> QuickChatEntry {
        QuickChatEntry(date: Date(), personalities: Personality.all)
    }

    func getSnapshot(in context: Context, completion: @escaping (QuickChatEntry) -> Void) {
        completion(QuickChatEntry(date: Date(), personalities: Personality.all))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let entry = QuickChatEntry(date: Date(), personalities: Personality.all)
        let timeline = Timeline(entries: [entry], policy: .atEnd)
        completion(timeline)
    }
}

struct QuickChatEntry: TimelineEntry {
    let date: Date
    let personalities: [Personality]
}

struct QuickChatView: View {
    var entry: QuickChatProvider.Entry

    var body: some View {
        HStack(spacing: 8) {
            ForEach(entry.personalties.prefix(3)) { personality in
                Link(destination: URL(string: "idiomark://chat/\(personality.id)")!) {
                    Circle()
                        .fill(personality.gradient)
                        .frame(width: 32, height: 32)
                        .overlay {
                            Text(personality.initials)
                                .font(.caption)
                                .fontWeight(.semibold)
                                .foregroundStyle(.white)
                        }
                }
            }

            Spacer()

            Link(destination: URL(string: "idiomark://chat")!) {
                Image(systemName: "message.circle.fill")
                    .font(.title2)
                    .foregroundStyle(.blue)
            }
        }
        .padding(12)
    }
}

// MARK: - Personality Model

struct Personality: Identifiable {
    let id: String
    let name: String
    let tone: String
    let initials: String
    let gradient: LinearGradient

    static let casualDeveloper = Personality(
        id: "casual-dev",
        name: "Casual Dev",
        tone: "friendly",
        initials: "CD",
        gradient: LinearGradient(
            colors: [.blue, .purple],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    )

    static let techLead = Personality(
        id: "tech-lead",
        name: "Tech Lead",
        tone: "professional",
        initials: "TL",
        gradient: LinearGradient(
            colors: [.green, .teal],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    )

    static let creativeWriter = Personality(
        id: "creative-writer",
        name: "Creative Writer",
        tone: "expressive",
        initials: "CW",
        gradient: LinearGradient(
            colors: [.orange, .pink],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    )

    static let preview = Personality.casualDeveloper
    static let all: [Personality] = [.casualDeveloper, .techLead, .creativeWriter]
}

// MARK: - Extensions

extension View {
    func uppercaseSmallCaps() -> some View {
        self.font(.system(size: 10, weight: .medium))
            .textCase(.uppercase)
    }
}
