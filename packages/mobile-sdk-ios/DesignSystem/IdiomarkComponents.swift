//
//  IdiomarkComponents.swift
//  DesignSystem
//
//  UI components matching the web app's shadcn/ui
//

import SwiftUI

// MARK: - Primary Button

struct IdiomarkButton: View {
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
                .font(IdiomarkTheme.Typography.small)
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
            return IdiomarkTheme.Colors.textPrimary
        }
    }

    private var background: some View {
        Group {
            switch style {
            case .primary:
                IdiomarkTheme.Colors.primaryGradient
            case .secondary:
                IdiomarkTheme.Colors.backgroundSecondary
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
            return IdiomarkTheme.CornerRadius.md
        case .outline, .ghost:
            return IdiomarkTheme.CornerRadius.sm
        }
    }

    @ViewBuilder private var border: some View {
        switch style {
        case .outline:
            RoundedRectangle(cornerRadius: cornerRadius)
                .stroke(IdiomarkTheme.Colors.border, lineWidth: IdiomarkTheme.BorderWidth.thin)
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
            return IdiomarkTheme.Colors.cyan.opacity(0.3)
        case .secondary:
            return Color.black.opacity(0.1)
        default:
            return Color.clear
        }
    }
}

// MARK: - Input Field

struct IdiomarkInput: View {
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
                    .font(IdiomarkTheme.Typography.body)
                    .foregroundStyle(IdiomarkTheme.Colors.textPrimary)
                    .placeholder(when: text.isEmpty) {
                        Text(placeholder)
                            .foregroundStyle(IdiomarkTheme.Colors.textMuted)
                    }
                    .focused($isFocused)
                    .frame(minHeight: 100)
            } else {
                TextField(placeholder, text: $text)
                    .font(IdiomarkTheme.Typography.body)
                    .foregroundStyle(IdiomarkTheme.Colors.textPrimary)
                    .focused($isFocused)
                    .textInputStyle(.plain)
                    .padding(.vertical, 12)
            }
        }
        .padding(.horizontal, 16)
        .background(IdiomarkTheme.Colors.backgroundSecondary)
        .cornerRadius(IdiomarkTheme.CornerRadius.md)
        .overlay(
            RoundedRectangle(cornerRadius: IdiomarkTheme.CornerRadius.md)
                .stroke(isFocused ? IdiomarkTheme.Colors.cyan : IdiomarkTheme.Colors.border, lineWidth: isFocused ? 2 : 1)
        )
        .animation(.easeInOut(duration: 0.2), value: isFocused)
    }

    @ViewBuilder private var icon: some View {
        if style == .search {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(IdiomarkTheme.Colors.textMuted)
        }
    }
}

// MARK: - Card Component

struct IdiomarkCard<Content: View>: View {
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        content
            .padding(IdiomarkTheme.Spacing.lg)
            .background(IdiomarkTheme.Colors.card)
            .cornerRadius(IdiomarkTheme.CornerRadius.lg)
            .overlay(cardBorder)
            .shadow(color: IdiomarkTheme.Shadow.md.color, radius: IdiomarkTheme.Shadow.md.radius, y: IdiomarkTheme.Shadow.md.offset.height)
            .idiomarkPaperTexture()
    }

    private var cardBorder: some View {
        RoundedRectangle(cornerRadius: IdiomarkTheme.CornerRadius.lg)
            .stroke(
                LinearGradient(
                    colors: [
                        IdiomarkTheme.Colors.cyan.opacity(0.5),
                        IdiomarkTheme.Colors.blue.opacity(0.3),
                        IdiomarkTheme.Colors.cyan.opacity(0.1)
                    ],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ),
                lineWidth: 1
            )
    }
}

// MARK: - Badge

struct IdiomarkBadge: View {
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
            .font(IdiomarkTheme.Typography.tiny)
            .fontWeight(.semibold)
            .foregroundStyle(foregroundColor)
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(backgroundColor)
            .cornerRadius(IdiomarkTheme.CornerRadius.sm)
    }

    private var foregroundColor: Color {
        switch style {
        case .defaultStyle:
            return IdiomarkTheme.Colors.textPrimary
        case .success:
            return .white
        case .warning:
            return .white
        case .amber:
            return IdiomarkTheme.Colors.background
        }
    }

    private var backgroundColor: Color {
        switch style {
        case .defaultStyle:
            return IdiomarkTheme.Colors.cyan
        case .success:
            return IdiomarkTheme.Colors.emerald
        case .warning:
            return Color.orange
        case .amber:
            return IdiomarkTheme.Colors.amber
        }
    }
}

// MARK: - Progress Indicator

struct IdiomarkProgress: View {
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
                        .idiomarkSmall()
                }

                ZStack(alignment: .leading) {
                    RoundedRectangle(cornerRadius: IdiomarkTheme.CornerRadius.full)
                        .fill(IdiomarkTheme.Colors.backgroundSecondary)
                        .frame(height: 8)

                    RoundedRectangle(cornerRadius: IdiomarkTheme.CornerRadius.full)
                        .fill(IdiomarkTheme.Colors.primaryGradient)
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

struct IdiomarkLabel: View {
    let title: String
    let required: Bool

    var body: some View {
        HStack(spacing: 6) {
            Text(title)
                .idiomarkSmall()

            if required {
                Text("*")
                    .foregroundStyle(IdiomarkTheme.Colors.amber)
            }
        }
    }
}

// MARK: - Avatar

struct IdiomarkAvatar: View {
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
        .shadow(color: IdiomarkTheme.Shadow.sm.color, radius: IdiomarkTheme.Shadow.sm.radius, y: IdiomarkTheme.Shadow.sm.offset.height)
    }

    private var fontSize: CGFloat {
        size.dimension * 0.4
    }

    private var gradient: LinearGradient {
        LinearGradient(
            colors: [IdiomarkTheme.Colors.cyan, IdiomarkTheme.Colors.blue],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }
}

// MARK: - Loading State

struct IdiomarkLoading: View {
    let message: String?

    var body: some View {
        VStack(spacing: 16) {
            ProgressView()
                .progressViewStyle(CircularProgressViewStyle(tint: IdiomarkTheme.Colors.cyan))
                .scaleEffect(1.2)

            if let message = message {
                Text(message)
                    .idiomarkBody()
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(IdiomarkTheme.Colors.background)
    }
}

// MARK: - Empty State

struct IdiomarkEmptyState: View {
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
                .foregroundStyle(IdiomarkTheme.Colors.textMuted)

            Text(title)
                .idiomarkH2()

            Text(description)
                .idiomarkBody()
                .multilineTextAlignment(.center)
                .foregroundStyle(IdiomarkTheme.Colors.textMuted)

            if let action = action, let actionLabel = actionLabel {
                Button(action: action) {
                    Text(actionLabel)
                        .font(IdiomarkTheme.Typography.small)
                        .foregroundStyle(.white)
                        .padding(.horizontal, 24)
                        .padding(.vertical, 12)
                        .background(IdiomarkTheme.Colors.primaryGradient)
                        .cornerRadius(IdiomarkTheme.CornerRadius.md)
                }
            }

            Spacer()
        }
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Tag/Chip

struct IdiomarkTag: View {
    let text: String
    let variant: Variant

    enum Variant {
        case defaultStyle
        case cyan
        case amber
    }

    var body: some View {
        Text(text.uppercased())
            .font(IdiomarkTheme.Typography.tiny)
            .fontWeight(.medium)
            .foregroundStyle(foreground)
            .padding(.horizontal, 12)
            .padding(.vertical, 6)
            .background(background)
            .cornerRadius(IdiomarkTheme.CornerRadius.full)
    }

    private var foreground: Color {
        switch variant {
        case .defaultStyle:
            return IdiomarkTheme.Colors.textSecondary
        case .cyan, .amber:
            return IdiomarkTheme.Colors.background
        }
    }

    private var background: Color {
        switch variant {
        case .defaultStyle:
            return IdiomarkTheme.Colors.backgroundSecondary
        case .cyan:
            return IdiomarkTheme.Colors.cyan
        case .amber:
            return IdiomarkTheme.Colors.amber
        }
    }
}
