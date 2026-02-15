//
//  PCPComponents.swift
//  DesignSystem
//
//  UI components matching the web app's shadcn/ui
//

import SwiftUI

// MARK: - Primary Button

struct PCPButton: View {
    enum Style {
        case primary
        case secondary
        case outline
        case ghost
        case destructive
    }

    let title: String
    let style: Style
    let action: () -> Void
    @State private var isPressed = false

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(PCPTheme.Typography.small)
                .fontWeight(.semibold)
                .foregroundStyle(foregroundColor)
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
                .background(background)
                .cornerRadius(cornerRadius)
                .overlay(border)
                .shadow(color: shadowColor, radius: 4, y: 2)
        }
        .buttonStyle(.plain)
        .scaleEffect(isPressed ? 0.96 : 1.0)
        .onLongPressGesture(minimumDuration: 0, pressing: { pressing in
            withAnimation(.spring(response: 0.3)) {
                isPressed = pressing
            }
        }, perform: {})
    }

    private var foregroundColor: Color {
        switch style {
        case .primary, .destructive:
            return .white
        case .secondary, .outline, .ghost:
            return PCPTheme.Colors.textPrimary
        }
    }

    private var background: some View {
        Group {
            switch style {
            case .primary:
                PCPTheme.Colors.primaryGradient
            case .secondary:
                PCPTheme.Colors.backgroundSecondary
            case .outline:
                Color.clear
            case .ghost:
                Color.clear
            case .destructive:
                Color.red
            }
        }
    }

    private var cornerRadius: CGFloat {
        switch style {
        case .primary, .secondary, .destructive:
            return PCPTheme.CornerRadius.md
        case .outline, .ghost:
            return PCPTheme.CornerRadius.sm
        }
    }

    @ViewBuilder private var border: some View {
        switch style {
        case .outline:
            RoundedRectangle(cornerRadius: cornerRadius)
                .stroke(PCPTheme.Colors.border, lineWidth: PCPTheme.BorderWidth.thin)
        case .ghost:
            RoundedRectangle(cornerRadius: cornerRadius)
                .stroke(Color.clear, lineWidth: 0)
        default:
            EmptyView()
        }
    }

    private var shadowColor: Color {
        switch style {
        case .primary:
            return PCPTheme.Colors.cyan.opacity(0.3)
        case .secondary:
            return Color.black.opacity(0.1)
        default:
            return Color.clear
        }
    }
}

// MARK: - Input Field

struct PCPInput: View {
    enum Style {
        case defaultStyle
        case search
        case textarea
    }

    let placeholder: String
    @Binding var text: String
    let style: Style
    @FocusState private var isFocused: Bool

    var body: some View {
        HStack(spacing: 12) {
            icon

            if style == .textarea {
                TextEditor(text: $text)
                    .font(PCPTheme.Typography.body)
                    .foregroundStyle(PCPTheme.Colors.textPrimary)
                    .placeholder(when: text.isEmpty) {
                        Text(placeholder)
                            .foregroundStyle(PCPTheme.Colors.textMuted)
                    }
                    .focused($isFocused)
                    .frame(minHeight: 100)
            } else {
                TextField(placeholder, text: $text)
                    .font(PCPTheme.Typography.body)
                    .foregroundStyle(PCPTheme.Colors.textPrimary)
                    .focused($isFocused)
                    .textInputStyle(.plain)
                    .padding(.vertical, 12)
            }
        }
        .padding(.horizontal, 16)
        .background(PCPTheme.Colors.backgroundSecondary)
        .cornerRadius(PCPTheme.CornerRadius.md)
        .overlay(
            RoundedRectangle(cornerRadius: PCPTheme.CornerRadius.md)
                .stroke(isFocused ? PCPTheme.Colors.cyan : PCPTheme.Colors.border, lineWidth: isFocused ? 2 : 1)
        )
        .animation(.easeInOut(duration: 0.2), value: isFocused)
    }

    @ViewBuilder private var icon: some View {
        if style == .search {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(PCPTheme.Colors.textMuted)
        }
    }
}

// MARK: - Card Component

struct PCPCard<Content: View>: View {
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        content
            .padding(PCPTheme.Spacing.lg)
            .background(PCPTheme.Colors.card)
            .cornerRadius(PCPTheme.CornerRadius.lg)
            .overlay(cardBorder)
            .shadow(color: PCPTheme.Shadow.md.color, radius: PCPTheme.Shadow.md.radius, y: PCPTheme.Shadow.md.offset.height)
            .pcpPaperTexture()
    }

    private var cardBorder: some View {
        RoundedRectangle(cornerRadius: PCPTheme.CornerRadius.lg)
            .stroke(
                LinearGradient(
                    colors: [
                        PCPTheme.Colors.cyan.opacity(0.5),
                        PCPTheme.Colors.blue.opacity(0.3),
                        PCPTheme.Colors.cyan.opacity(0.1)
                    ],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ),
                lineWidth: 1
            )
    }
}

// MARK: - Badge

struct PCPBadge: View {
    enum Style {
        case defaultStyle
        case success
        case warning
        case amber  // Gold/amber accent
    }

    let text: String
    let style: Style

    var body: some View {
        Text(text.uppercased())
            .font(PCPTheme.Typography.tiny)
            .fontWeight(.semibold)
            .foregroundStyle(foregroundColor)
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(backgroundColor)
            .cornerRadius(PCPTheme.CornerRadius.sm)
    }

    private var foregroundColor: Color {
        switch style {
        case .defaultStyle:
            return PCPTheme.Colors.textPrimary
        case .success:
            return .white
        case .warning:
            return .white
        case .amber:
            return PCPTheme.Colors.background
        }
    }

    private var backgroundColor: Color {
        switch style {
        case .defaultStyle:
            return PCPTheme.Colors.cyan
        case .success:
            return PCPTheme.Colors.emerald
        case .warning:
            return Color.orange
        case .amber:
            return PCPTheme.Colors.amber
        }
    }
}

// MARK: - Progress Indicator

struct PCPProgress: View {
    let value: Double
    let label: String?

    @State private var animateValue = false
    @State private var proxyWidth: CGFloat = 0

    var body: some View {
        GeometryReader { proxy in
            let width = proxy.size.width

            VStack(alignment: .leading, spacing: 8) {
                if let label = label {
                    Text(label)
                        .pcpSmall()
                }

                ZStack(alignment: .leading) {
                    RoundedRectangle(cornerRadius: PCPTheme.CornerRadius.full)
                        .fill(PCPTheme.Colors.backgroundSecondary)
                        .frame(height: 8)

                    RoundedRectangle(cornerRadius: PCPTheme.CornerRadius.full)
                        .fill(PCPTheme.Colors.primaryGradient)
                        .frame(width: max(0, CGFloat(value) * width), height: 8)
                        .animation(.spring(response: 0.5, dampingFraction: 0.7), value: value)
                }
                .frame(height: 8)
            }
            .onAppear {
                withAnimation(.spring().delay(0.1)) {
                    animateValue = true
                }
            }
        }
    }
}

// MARK: - Label

struct PCPLabel: View {
    let title: String
    let required: Bool

    var body: some View {
        HStack(spacing: 6) {
            Text(title)
                .pcpSmall()

            if required {
                Text("*")
                    .foregroundStyle(PCPTheme.Colors.amber)
            }
        }
    }
}

// MARK: - Avatar

struct PCPAvatar: View {
    enum Size {
        case xs
        case sm
        case md
        case lg
        case xl

        var dimension: CGFloat {
            switch self {
            case .xs: return 24
            case .sm: return 32
            case .md: return 48
            case .lg: return 64
            case .xl: return 96
            }
        }
    }

    let name: String
    let imageUrl: URL?
    let size: Size

    var initials: String {
        String(name.prefix(1)).uppercased()
    }

    var body: some View {
        ZStack {
            Circle()
                .fill(gradient)

            Text(initials)
                .font(.system(size: fontSize, weight: .bold))
                .foregroundStyle(.white)
        }
        .frame(width: size.dimension, height: size.dimension)
        .shadow(color: PCPTheme.Shadow.sm.color, radius: PCPTheme.Shadow.sm.radius, y: PCPTheme.Shadow.sm.offset.height)
    }

    private var fontSize: CGFloat {
        size.dimension * 0.4
    }

    private var gradient: LinearGradient {
        LinearGradient(
            colors: [PCPTheme.Colors.cyan, PCPTheme.Colors.blue],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }
}

// MARK: - Loading State

struct PCPLoading: View {
    let message: String?

    var body: some View {
        VStack(spacing: 16) {
            ProgressView()
                .progressViewStyle(CircularProgressViewStyle(tint: PCPTheme.Colors.cyan))
                .scaleEffect(1.2)

            if let message = message {
                Text(message)
                    .pcpBody()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(PCPTheme.Colors.background)
    }
}

// MARK: - Empty State

struct PCPEmptyState: View {
    let icon: String
    let title: String
    let description: String
    let action: (() -> Void)?
    let actionLabel: String?

    var body: some View {
        VStack(spacing: 24) {
            Spacer()

            Image(systemName: icon)
                .font(.system(size: 48))
                .foregroundStyle(PCPTheme.Colors.textMuted)

            Text(title)
                .pcpH2()

            Text(description)
                .pcpBody()
                .multilineTextAlignment(.center)
                .foregroundStyle(PCPTheme.Colors.textMuted)

            if let action = action, let actionLabel = actionLabel {
                Button(action: action) {
                    Text(actionLabel)
                        .font(PCPTheme.Typography.small)
                        .foregroundStyle(.white)
                        .padding(.horizontal, 24)
                        .padding(.vertical, 12)
                        .background(PCPTheme.Colors.primaryGradient)
                        .cornerRadius(PCPTheme.CornerRadius.md)
                }
            }

            Spacer()
        }
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Tag/Chip

struct PCPTag: View {
    let text: String
    let variant: Variant

    enum Variant {
        case defaultStyle
        case cyan
        case amber
    }

    var body: some View {
        Text(text.uppercased())
            .font(PCPTheme.Typography.tiny)
            .fontWeight(.medium)
            .foregroundStyle(foreground)
            .padding(.horizontal, 12)
            .padding(.vertical, 6)
            .background(background)
            .cornerRadius(PCPTheme.CornerRadius.full)
    }

    private var foreground: Color {
        switch variant {
        case .defaultStyle:
            return PCPTheme.Colors.textSecondary
        case .cyan, .amber:
            return PCPTheme.Colors.background
        }
    }

    private var background: Color {
        switch variant {
        case .defaultStyle:
            return PCPTheme.Colors.backgroundSecondary
        case .cyan:
            return PCPTheme.Colors.cyan
        case .amber:
            return PCPTheme.Colors.amber
        }
    }
}
