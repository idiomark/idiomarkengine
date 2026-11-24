//
//  IdiomarkVisualizations.swift
//  DesignSystem
//
//  SwiftUI versions of the web app's canvas-based visualizations
//  Voice Radar Chart, Domain Bar Chart, Values Word Cloud, Knowledge Graph
//

import SwiftUI

// MARK: - Voice Radar Chart

/// Radar chart for voice characteristics (matches web's VoiceRadarChart.tsx)
struct VoiceRadarChart: View {
    let voice: Voice
    @State private var animateScale = 0.0

    // Voice metrics (normalized 0-1)
    private let metrics: [(String, Double)] = [
        ("Confidence", 0.85),
        ("Expressiveness", 0.70),
        ("Formality", 0.60),
        ("Creativity", 0.75),
        ("Warmth", 0.80),
        ("Energy", 0.65)
    ]

    var body: some View {
        VStack(spacing: 16) {
            Text("Voice Profile")
                .idiomarkH3()

            GeometryReader { geometry in
                let center = CGPoint(
                    x: geometry.size.width / 2,
                    y: geometry.size.height / 2
                )
                let radius = min(geometry.size.width, geometry.size.height) / 2 - 40

                ZStack {
                    // Background grid
                    radarGrid(center: center, radius: radius)

                    // Data polygon
                    PolygonShape(
                        points: calculatePoints(center: center, radius: radius)
                    )
                    .fill(IdiomarkTheme.Colors.cyan.opacity(0.2))
                    .stroke(IdiomarkTheme.Colors.cyan, lineWidth: 2)

                    // Axis labels
                    axisLabels(center: center, radius: radius)

                    // Center point
                    Circle()
                        .fill(IdiomarkTheme.Colors.cyan)
                        .frame(width: 8, height: 8)
                }
                .frame(width: geometry.size.width, height: geometry.size.height)
                .onAppear {
                    withAnimation(.spring(response: 0.6, dampingFraction: 0.7)) {
                        animateScale = 1.0
                    }
                }
            }
            .frame(height: 300)
        }
        .padding()
        .idiomarkCard()
    }

    private func radarGrid(center: CGPoint, radius: CGFloat) -> some View {
        ZStack {
            ForEach(0..<5) { ring in
                let r = radius * CGFloat(ring + 1) / 5
                Circle()
                    .stroke(IdiomarkTheme.Colors.border.opacity(0.3), lineWidth: 1)
                    .frame(width: r * 2, height: r * 2)
            }

            // Axis lines
            ForEach(0..<metrics.count, id: \.self) { i in
                let angle = Double(i) * 2 * .pi / Double(metrics.count) - .pi / 2
                let endX = center.x + radius * cos(angle)
                let endY = center.y + radius * sin(angle)

                Path { path in
                    path.move(to: center)
                    path.addLine(to: CGPoint(x: endX, y: endY))
                }
                .stroke(IdiomarkTheme.Colors.border.opacity(0.3), lineWidth: 1)
            }
        }
    }

    private func axisLabels(center: CGPoint, radius: CGFloat) -> some View {
        ForEach(Array(metrics.enumerated()), id: \.offset) { i, metric in
            let angle = Double(i) * 2 * .pi / Double(metrics.count) - .pi / 2
            let labelRadius = radius + 25
            let x = center.x + labelRadius * cos(angle)
            let y = center.y + labelRadius * sin(angle)

            Text(metric.0)
                .idiomarkSmall()
                .position(x: x, y: y)
        }
    }

    private func calculatePoints(center: CGPoint, radius: CGFloat) -> [CGPoint] {
        metrics.enumerated().map { i, metric in
            let angle = Double(i) * 2 * .pi / Double(metrics.count) - .pi / 2
            let value = metric.1 * animateScale
            return CGPoint(
                x: center.x + radius * value * cos(angle),
                y: center.y + radius * value * sin(angle)
            )
        }
    }
}

// MARK: - Domain Bar Chart

/// Horizontal bar chart for expertise domains (matches web's DomainBarChart.tsx)
struct DomainBarChart: View {
    let domains: [Domain]
    @State private var animateWidth: CGFloat = 0

    var body: some View {
        VStack(spacing: 16) {
            Text("Domain Expertise")
                .idiomarkH3()

            VStack(spacing: 12) {
                ForEach(domains.prefix(5), id: \.name) { domain in
                    HStack(spacing: 12) {
                        Text(domain.name)
                            .idiomarkBody()
                            .frame(width: 100, alignment: .leading)

                        ZStack(alignment: .leading) {
                            RoundedRectangle(cornerRadius: IdiomarkTheme.CornerRadius.sm)
                                .fill(IdiomarkTheme.Colors.backgroundSecondary)

                            RoundedRectangle(cornerRadius: IdiomarkTheme.CornerRadius.sm)
                                .fill(domainGradient(for: domain.confidence))
                                .frame(width: max(0, animateWidth * domain.confidence * 200))
                                .animation(.spring(), value: animateWidth)
                        }
                        .frame(height: 8)

                        Text("\(Int(domain.confidence * 100))%")
                            .idiomarkSmall()
                            .foregroundStyle(IdiomarkTheme.Colors.textMuted)
                            .frame(width: 40, alignment: .trailing)
                    }
                }
            }
        }
        .onAppear {
            withAnimation(.spring().delay(0.1)) {
                animateWidth = 1.0
            }
        }
    }
    .padding()
    .idiomarkCard()
    }

    private func domainGradient(for confidence: Double) -> LinearGradient {
        let color = switch confidence {
        case 0.8...: IdiomarkTheme.Colors.emerald
        case 0.6..<0.8: IdiomarkTheme.Colors.cyan
        default: IdiomarkTheme.Colors.blue
        }

        return LinearGradient(
            colors: [color.opacity(0.6), color],
            startPoint: .leading,
            endPoint: .trailing
        )
    }
}

// MARK: - Values Word Cloud

/// Tag cloud visualization for values (matches web's ValuesWordCloud.tsx)
struct ValuesWordCloud: View {
    let values: [Value]
    @State private var animateScale = 0.0

    var body: some View {
        VStack(spacing: 16) {
            Text("Core Values")
                .idiomarkH3()

            FlowLayout(spacing: 12) {
                ForEach(values.prefix(12), id: \.name) { value in
                    Text(value.name)
                        .font(.system(size: fontSize(for: value), weight: weight(for: value)))
                        .foregroundStyle(color(for: value))
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(background(for: value))
                        .cornerRadius(IdiomarkTheme.CornerRadius.sm)
                        .scaleEffect(animateScale)
                }
            }
            .frame(height: 200)
        }
        .onAppear {
            withAnimation(.spring(response: 0.5)) {
                animateScale = 1.0
            }
        }
    }
    .padding()
        .idiomarkCard()
    }

    private func fontSize(for value: Value) -> CGFloat {
        // Size based on confidence
        12 + (value.confidence * 8)
    }

    private func weight(for value: Value) -> Font.Weight {
        value.confidence > 0.7 ? .bold : .medium
    }

    private func color(for value: Value) -> Color {
        switch value.sentiment {
        case .positive:
            return IdiomarkTheme.Colors.emerald
        case .negative:
            return Color.red
        case .neutral:
            return IdiomarkTheme.Colors.textSecondary
        }
    }

    private func background(for value: Value) -> Color {
        switch value.sentiment {
        case .positive:
            return IdiomarkTheme.Colors.emerald.opacity(0.15)
        case .negative:
            return Color.red.opacity(0.15)
        case .neutral:
            return IdiomarkTheme.Colors.border.opacity(0.2)
        }
    }
}

// MARK: - Knowledge Graph

/// Network graph for knowledge/topics (matches web's KnowledgeGraph.tsx)
struct KnowledgeGraph: View {
    let knowledge: Knowledge
    @State private var animateNodes = false

    var body: some View {
        VStack(spacing: 16) {
            Text("Knowledge Graph")
                .idiomarkH3()

            // Simplified network visualization
            GraphView(
                topics: knowledge.topics.primary,
                mentions: knowledge.mentions
            )
        }
        .onAppear {
            withAnimation(.spring().delay(Double.random(in: 0...0.3))) {
                animateNodes = true
            }
        }
    }
    .padding()
        .idiomarkCard()
    }
}

struct GraphView: View {
    let topics: [String]
    let mentions: MentionCollection?

    var body: some View {
        GeometryReader { geometry in
            let center = CGPoint(x: geometry.size.width / 2, y: geometry.size.height / 2)

            ZStack {
                // Connection lines
                ForEach(Array(topics.enumerated()), id: \.offset) { i, topic in
                    if i < topics.count - 1 {
                        let nextTopic = topics[i + 1]
                        let angle1 = Double(i) * 2 * .pi / Double(topics.count)
                        let angle2 = Double(i + 1) * 2 * .pi / Double(topics.count)
                        let r: CGFloat = 60

                        let p1 = CGPoint(
                            x: center.x + r * cos(angle1),
                            y: center.y + r * sin(angle1)
                        )
                        let p2 = CGPoint(
                            x: center.x + r * cos(angle2),
                            y: center.y + r * sin(angle2)
                        )

                        Path { path in
                            path.move(to: p1)
                            path.addLine(to: p2)
                        }
                        .stroke(IdiomarkTheme.Colors.border.opacity(0.3), lineWidth: 1)
                    }
                }

                // Topic nodes
                ForEach(Array(topics.enumerated()), id: \.offset) { i, topic in
                    let angle = Double(i) * 2 * .pi / Double(topics.count)
                    let offset: CGFloat = animateNodes ? 60 : 40

                    let position = CGPoint(
                        x: center.x + offset * cos(angle),
                        y: center.y + offset * sin(angle)
                    )

                    NodeView(
                        text: topic,
                        position: position,
                        isAnimated: animateNodes
                    )
                }
            }
            .frame(height: 200)
        }
    }
}

struct NodeView: View {
    let text: String
    let position: CGPoint
    let isAnimated: Bool

    var body: some View {
        ZStack {
            Circle()
                .fill(IdiomarkTheme.Colors.primaryGradient)
                .frame(width: 40, height: 40)

            Text(String(text.prefix(2)))
                .idiomarkTiny()
                .foregroundStyle(.white)
        }
        .position(position)
        .scaleEffect(isAnimated ? 1 : 0)
        .animation(.spring(response: 0.4, dampingFraction: 0.7), value: isAnimated)
    }
}

// MARK: - Polygon Shape

struct PolygonShape: Shape {
    let points: [CGPoint]

    func path(in rect: CGRect) -> Path {
        var path = Path()
        guard let first = points.first else { return path }

        path.move(to: first)
        for point in points.dropFirst() {
            path.addLine(to: point)
        }
        path.closeSubpath()

        return path
    }
}

// MARK: - Flow Layout (for word cloud)

struct FlowLayout: Layout {
    var spacing: CGFloat = 8

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let result = FlowResult(in: proposal.replacingUnspecifiedDimensions().width, subviews: subviews, spacing: spacing)
        return result.size
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let result = FlowResult(in: bounds.width, subviews: subviews, spacing: spacing)
        for (index, subview) in subviews.enumerated() {
            subview.place(at: result.positions[index], proposal: .unspecified)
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

// MARK: - Preview

#Preview("Voice Radar") {
    VoiceRadarChart(voice: Voice(
        tone: Tone(primary: "friendly", confidence: 0.85),
        secondary: "casual",
        confidence: 0.85
    ))
}

#Preview("Domain Bars") {
    DomainBarChart(domains: [
        Domain(name: "Swift", confidence: 0.95),
        Domain(name: "iOS", confidence: 0.90),
        Domain(name: "Architecture", confidence: 0.85)
    ])
}

#Preview("Values Cloud") {
    ValuesWordCloud(values: [
        Value(name: "Learning", sentiment: .positive, confidence: 0.95),
        Value(name: "Quality", sentiment: .positive, confidence: 0.88),
        Value(name: "Community", sentiment: .positive, confidence: 0.92),
        Value(name: "Innovation", sentiment: .positive, confidence: 0.78)
    ])
}

#Preview("Knowledge Graph") {
    KnowledgeGraph(knowledge: Knowledge(
        frequentTerms: ["SwiftUI", "Combine"],
        mentions: MentionCollection(people: ["Tim Cook"], projects: ["Swift"]),
        topics: TopicCollection(primary: ["iOS", "Development"])
    ))
}
