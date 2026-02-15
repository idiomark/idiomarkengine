//
//  PCPTheme.swift
//  DesignSystem
//
//  Digital Archeology Design System for PCP iOS
//  Matches the web app's Tailwind-based design
//

import SwiftUI

// MARK: - Design System

/// Digital Archeology design system for PCP iOS
/// Matches web app's Tailwind theme with cyan-to-blue gradients and amber accents
@MainActor
struct PCPTheme {

    // MARK: - Color Palette

    struct Colors {
        // Primary gradient (Cyan to Blue)
        static let cyan = Color(red: 0.13, green: 0.83, blue: 0.93)
        static let blue = Color(red: 0.15, green: 0.39, blue: 0.92)

        // Amber/Gold accents
        static let amber = Color(red: 1.0, green: 0.73, blue: 0.13)  // #fbbf24
        static let amberDim = Color(red: 1.0, green: 0.73, blue: 0.13, opacity: 0.5)

        // Success state
        static let emerald = Color(red: 0.13, green: 0.87, blue: 0.62)

        // Backgrounds (dark mode base)
        static let background = Color(red: 0.02, green: 0.02, blue: 0.02)  // #050505
        static let backgroundSecondary = Color(red: 0.05, green: 0.05, blue: 0.05)  // #0d0d0d
        static let card = Color(red: 0.08, green: 0.08, blue: 0.08)  // #141414

        // Border color
        static let border = Color(red: 0.15, green: 0.15, blue: 0.15)  // #27272a

        // Text colors
        static let textPrimary = Color.white
        static let textSecondary = Color(red: 0.5, green: 0.5, blue: 0.5)
        static let textMuted = Color(red: 0.3, green: 0.3, blue: 0.3)

        // Gradients
        static let primaryGradient = LinearGradient(
            colors: [cyan, blue],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )

        static let subtleGradient = LinearGradient(
            colors: [
                Color(red: 0.13, green: 0.83, blue: 0.93, opacity: 0.1),
                Color(red: 0.15, green: 0.39, blue: 0.92, opacity: 0.05)
            ],
            startPoint: .top,
            endPoint: .bottom
        )
    }

    // MARK: - Typography

    struct Typography {
        // IBM Plex Mono (matching web app)
        static let mono = "IBMPlexMono"

        // System fallback
        static let system = "SF Pro Display"

        // Font sizes
        static let display = Font.system(size: 48, weight: .bold)
        static let h1 = Font.system(size: 36, weight: .bold)
        static let h2 = Font.system(size: 30, weight: .semibold)
        static let h3 = Font.system(size: 24, weight: .semibold)
        static let h4 = Font.system(size: 20, weight: .medium)
        static let body = Font.system(size: 16, weight: .regular)
        static let small = Font.system(size: 14, weight: .regular)
        static let tiny = Font.system(size: 12, weight: .medium)
        static let code = Font.system(size: 13, weight: .regular)

        // Line heights
        static let lineHeightTight: CGFloat = 1.2
        static let lineHeightNormal: CGFloat = 1.5
        static let lineHeightRelaxed: CGFloat = 1.75
    }

    // MARK: - Spacing

    struct Spacing {
        static let xs: CGFloat = 4
        static let sm: CGFloat = 8
        static let md: CGFloat = 16
        static let lg: CGFloat = 24
        static let xl: CGFloat = 32
        static let xxl: CGFloat = 48
    }

    // MARK: - Corner Radius

    struct CornerRadius {
        static let sm: CGFloat = 4
        static let md: CGFloat = 8
        static let lg: CGFloat = 12
        static let xl: CGFloat = 16
        static let full: CGFloat = 9999  // For pill shapes
    }

    // MARK: - Shadows

    struct Shadow {
        static let sm = Shadow(
            color: Color.black.opacity(0.1),
            radius: 2,
            offset: CGSize(width: 0, height: 1)
        )

        static let md = Shadow(
            color: Color.black.opacity(0.2),
            radius: 4,
            offset: CGSize(width: 0, height: 2)
        )

        static let lg = Shadow(
            color: Color.black.opacity(0.3),
            radius: 10,
            offset: CGSize(width: 0, height: 5)
        )

        static let glow = Shadow(
            color: Colors.cyan.opacity(0.3),
            radius: 20,
            offset: CGSize(width: 0, height: 0)
        )
    }

    struct Shadow {
        let color: Color
        let radius: CGFloat
        let offset: CGSize
    }

    // MARK: - Animation

    struct Animation {
        static let fast = SwiftUI.Animation.easeInOut(duration: 0.15)
        static let normal = SwiftUI.Animation.easeInOut(duration: 0.25)
        static let slow = SwiftUI.Animation.easeInOut(duration: 0.4)
        static let bouncy = SwiftUI.Animation.spring(response: 0.4, dampingFraction: 0.7)
        static let smooth = SwiftUI.Animation.spring(response: 0.5, dampingFraction: 0.8)
    }

    // MARK: - Border Width

    struct BorderWidth {
        static let thin: CGFloat = 1
        static let normal: CGFloat = 1.5
        static let thick: CGFloat = 2
    }
}

// MARK: - View Extensions

extension View {
    /// Apply the Digital Archeology card style
    func pcpCard() -> some View {
        self
            .background(PCPTheme.Colors.card)
            .overlay(
                RoundedRectangle(cornerRadius: PCPTheme.CornerRadius.lg)
                    .stroke(PCPTheme.Colors.border, lineWidth: PCPTheme.BorderWidth.thin)
            )
            .cornerRadius(PCPTheme.CornerRadius.lg)
            .shadow(color: PCPTheme.Shadow.md.color, radius: PCPTheme.Shadow.md.radius, y: PCPTheme.Shadow.md.offset.height)
    }

    /// Apply the primary gradient button style
    func pcpPrimaryButton() -> some View {
        self
            .foregroundStyle(.white)
            .background(PCPTheme.Colors.primaryGradient)
            .cornerRadius(PCPTheme.CornerRadius.md)
            .shadow(color: PCPTheme.Colors.cyan.opacity(0.3), radius: 8, y: 4)
    }

    /// Apply amber accent style
    func pcpAccent() -> some View {
        self
            .foregroundStyle(PCPTheme.Colors.amber)
    }

    /// Apply paper texture overlay (brutalist effect)
    func pcpPaperTexture() -> some View {
        self.overlay(
            RoundedRectangle(cornerRadius: PCPTheme.CornerRadius.lg)
                .fill(Color.white.opacity(0.02))
                .blendMode(.overlay)
        )
    }
}

// MARK: - Text Styles

extension Text {
    /// Display text - largest heading
    func pcpDisplay() -> some View {
        self
            .font(PCPTheme.Typography.display)
            .foregroundStyle(PCPTheme.Colors.textPrimary)
    }

    /// H1 heading
    func pcpH1() -> some View {
        self
            .font(PCPTheme.Typography.h1)
            .foregroundStyle(PCPTheme.Colors.textPrimary)
    }

    /// Tiny/micro text
    func pcpTiny() -> some View {
        self
            .font(PCPTheme.Typography.tiny)
            .foregroundStyle(PCPTheme.Colors.textMuted)
    }

    /// H2 heading
    func pcpH2() -> some View {
        self
            .font(PCPTheme.Typography.h2)
            .foregroundStyle(PCPTheme.Colors.textPrimary)
    }

    /// H3 heading
    func pcpH3() -> some View {
        self
            .font(PCPTheme.Typography.h3)
            .foregroundStyle(PCPTheme.Colors.textPrimary)
    }

    /// Body text
    func pcpBody() -> some View {
        self
            .font(PCPTheme.Typography.body)
            .foregroundStyle(PCPTheme.Colors.textSecondary)
            .lineSpacing(PCPTheme.Spacing.xs)
    }

    /// Small/caption text
    func pcpSmall() -> some View {
        self
            .font(PCPTheme.Typography.small)
            .foregroundStyle(PCPTheme.Colors.textMuted)
    }

    /// Monospace/code text
    func pcpMono() -> some View {
        self
            .font(.system(size: 13, family: .monospaced))
            .foregroundStyle(PCPTheme.Colors.textSecondary)
    }
}

// MARK: - Modifiers

struct ShimmerModifier: ViewModifier {
    @State private var phase: CGFloat = 0

    func body(content: Content) -> some View {
        content
            .overlay(
                GeometryReader { geo in
                    LinearGradient(
                        colors: [
                            Color.clear,
                            Color.white.opacity(0.1),
                            Color.clear
                        ],
                        startPoint: .leading,
                        endPoint: .trailing
                    )
                    .frame(width: geo.size.width * 1.5)
                    .offset(x: -geo.size.width * (phase / 2))
                }
            )
            .onAppear {
                withAnimation(Animation.linear(duration: 1.5).repeatForever(autoreverses: false)) {
                    phase = 1
                }
            }
    }
}

extension View {
    /// Shimmer loading effect
    func shimmer() -> some View {
        self.modifier(ShimmerModifier())
    }
}

// MARK: - Custom Shapes

struct BrutalistBorder: Shape {
    var cornerRadius: CGFloat = 8

    var animatableData: AnimatableData {
        get { AnimatableData(cornerRadius: cornerRadius) }
        set { cornerRadius = newValue.cornerRadius }
    }

    struct AnimatableData: VectorArithmetic {
        var cornerRadius: CGFloat

        static let zero = AnimatableData(cornerRadius: 0)

        static func + (lhs: AnimatableData, rhs: AnimatableData) -> AnimatableData {
            AnimatableData(cornerRadius: lhs.cornerRadius + rhs.cornerRadius)
        }

        static func - (lhs: AnimatableData, rhs: AnimatableData) -> AnimatableData {
            AnimatableData(cornerRadius: lhs.cornerRadius - rhs.cornerRadius)
        }

        static func * (lhs: AnimatableData, rhs: Double) -> AnimatableData {
            AnimatableData(cornerRadius: lhs.cornerRadius * CGFloat(rhs))
        }
    }

    func path(in rect: CGRect) -> Path {
        var path = Path { p in
            p.move(to: CGPoint(x: rect.minX + 4, y: rect.minY))
            p.addLine(to: CGPoint(x: rect.maxX - 4, y: rect.minY))
            p.addLine(to: CGPoint(x: rect.maxX, y: rect.minY + 4))
            p.addLine(to: CGPoint(x: rect.maxX, y: rect.maxY - 4))
            p.addLine(to: CGPoint(x: rect.maxX - 4, y: rect.maxY))
            p.addLine(to: CGPoint(x: rect.minX + 4, y: rect.maxY))
            p.addLine(to: CGPoint(x: rect.minX, y: rect.maxY - 4))
            p.addLine(to: CGPoint(x: rect.minX, y: rect.minY + 4))
            p.closeSubpath()
        }
        return path
    }
}

// MARK: - Environment

/// Global theme environment key
private struct ThemeEnvironmentKey: EnvironmentKey {
    static let defaultValue = PCPTheme.self
}

extension EnvironmentValues {
    var pcpTheme: PCPTheme.Type {
        get { self[ThemeEnvironmentKey.self] }
        set { self[ThemeEnvironmentKey.self] = newValue }
    }
}
