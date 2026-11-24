//
//  ExtractionWizard.swift
//  DesignSystem
//
//  Multi-step extraction wizard matching the web app's flow
//  Step 1: Platforms → Step 2: Handles → Step 3: Options → Step 4: Processing
//

import SwiftUI

// MARK: - Extraction Wizard View

struct ExtractionWizardView: View {
    @State private var step: WizardStep = .platforms
    @State private var platforms: [PlatformConfig] = []
    @State private var selectedPlatforms: Set<String> = []
    @State private var handles: [String: String] = [:]
    @State private var sampleSize: Int = 1000
    @State private var dateRange: Int = 90
    @State private var filename = "personality.idiomark"
    @State private var isProcessing = false
    @State private var progress: Double = 0

    var body: some View {
        ZStack {
            // Background glows
            backgroundGlows

            NavigationStack {
                VStack(spacing: 0) {
                    // Header
                    extractionHeader

                    Divider()
                        .overlay(Color.white.opacity(0.1))

                    // Content
                    ScrollView {
                        VStack(spacing: 24) {
                            currentStepContent
                        }
                        .padding(.vertical, 24)
                    }

                    Spacer()

                    // Footer navigation
                    stepNavigation
                }
            }
            .navigationBarHidden(true)
            .background(Color.clear)
        }
        .background(IdiomarkTheme.Colors.background)
        .task {
            await loadPlatforms()
        }
    }

    // MARK: - Header

    private var extractionHeader: some View {
        HStack(spacing: 16) {
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 8) {
                    Text("EXTRACT")
                        .font(.system(size: 20, weight: .black))
                        .foregroundStyle(IdiomarkTheme.Colors.amber)

                    Text("MODULE")
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(IdiomarkTheme.Colors.amber.opacity(0.7))
                }

                Text("Extract Your Digital Self")
                    .font(.system(size: 32, weight: .bold))
                    .foregroundStyle(.white)
            }

            Spacer()
        }
        .padding(.horizontal, 24)
        .padding(.top, 20)
    }

    // MARK: - Background

    private var backgroundGlows: some View {
        ZStack {
            Color.clear

            Circle()
                .fill(IdiomarkTheme.Colors.cyan.opacity(0.15))
                .frame(width: 200, height: 200)
                .blur(radius: 80)
                .position(x: -50, y: -100)

            Circle()
                .fill(IdiomarkTheme.Colors.amber.opacity(0.1))
                .frame(width: 250, height: 250)
                .blur(radius: 100)
                .position(x: 150, y: 200)
        }
    }

    // MARK: - Step Content

    @ViewBuilder
    private var currentStepContent: some View {
        switch step {
        case .platforms:
            platformSelectionStep
        case .handles:
            handlesStep
        case .options:
            optionsStep
        case .processing:
            processingStep
        }
    }

    // MARK: - Step 1: Platform Selection

    private var platformSelectionStep: some View {
        VStack(spacing: 20) {
            Text("[ SELECT DATA SOURCES ]")
                .font(.system(size: 14, weight: .medium))
                .foregroundStyle(IdiomarkTheme.Colors.amber)
                .tracking(2)

            Text("Choose platforms to extract personality from")
                .idiomarkH3()

            LazyVGrid(columns: [
                GridItem(.adaptive(minimum: 150, maximum: .infinity), spacing: 12),
                GridItem(.adaptive(minimum: 150, maximum: .infinity), spacing: 12),
                GridItem(.adaptive(minimum: 150, maximum: .infinity), spacing: 12)
            ], spacing: 12) {
                ForEach(platforms.prefix(9)) { platform in
                    PlatformCard(
                        platform: platform,
                        isSelected: selectedPlatforms.contains(platform.id)
                    )
                    .onTapGesture {
                        withAnimation(.spring()) {
                            if selectedPlatforms.contains(platform.id) {
                                selectedPlatforms.remove(platform.id)
                            } else {
                                selectedPlatforms.insert(platform.id)
                            }
                        }
                    }
                }
            }
        }
    }

    // MARK: - Step 2: Handles/Auth

    private var handlesStep: some View {
        VStack(spacing: 20) {
            Text("[ AUTHENTICATE PLATFORMS ]")
                .font(.system(size: 14, weight: .medium))
                .foregroundStyle(IdiomarkTheme.Colors.amber)
                .tracking(2)

            VStack(spacing: 16) {
                Text("Enter credentials for selected platforms")
                    .idiomarkH3()

                Text("⚠️ Most platforms require OAuth. Bot tokens must be invited to your servers.")
                    .font(.system(size: 13))
                    .foregroundStyle(IdiomarkTheme.Colors.amber)
                    .multilineTextAlignment(.center)
                    .padding()
                    .background(IdiomarkTheme.Colors.amber.opacity(0.1))
                    .cornerRadius(8)
            }

            ForEach(Array(selectedPlatforms).sorted(), id: \.self) { platformId in
                if let platform = platforms.first(where: { $0.id == platformId }) {
                    HandleInputRow(
                        platform: platform,
                        handle: handles[platformId, default: ""]
                    ) { newValue in
                        handles[platformId] = newValue
                    }
                }
            }
        }
    }

    // MARK: - Step 3: Options

    private var optionsStep: some View {
        VStack(spacing: 24) {
            Text("[ CONFIGURE EXTRACTION ]")
                .font(.system(size: 14, weight: .medium))
                .foregroundStyle(IdiomarkTheme.Colors.amber)
                .tracking(2)

            // Sample Size
            optionSection(
                icon: "chart.bar.fill",
                title: "Sample Size",
                description: "NUMBER OF POSTS TO ANALYZE"
            ) {
                SampleSizePicker(selected: $sampleSize)
            }

            // Date Range
            optionSection(
                icon: "calendar",
                title: "Time Period",
                description: "HOW FAR BACK TO EXTRACT"
            ) {
                DateRangePicker(selected: $dateRange)
            }

            // Filename
            optionSection(
                icon: "doc.fill",
                title: "Output Filename",
                description: "Idiomark FILE WILL BE SAVED AS"
            ) {
                FilenameInput(filename: $filename)
            }

            // Summary
            extractionSummary
        }
    }

    // MARK: - Step 4: Processing

    private var processingStep: some View {
        VStack(spacing: 32) {
            Text("[ EXTRACTING PERSONALITY ]")
                .font(.system(size: 14, weight: .medium))
                .foregroundStyle(IdiomarkTheme.Colors.amber)
                .tracking(2)

            Spacer()

            VStack(spacing: 24) {
                ZStack {
                    Circle()
                        .stroke(IdiomarkTheme.Colors.border, lineWidth: 4)
                        .frame(width: 120, height: 120)

                    Circle()
                        .fill(IdiomarkTheme.Colors.primaryGradient)
                        .frame(width: 120, height: 120)
                        .overlay {
                            Image(systemName: "brain.head.profile")
                                .font(.system(size: 48))
                                .foregroundStyle(.white)
                        }
                        .mask { circle in
                            Circle()
                                .fill(Color.black)
                                .frame(width: 120 * progress, height: 120)
                        }
                }

                VStack(spacing: 8) {
                    Text(isProcessing ? "EXTRACTING..." : "COMPLETE!")
                        .font(.system(size: 20, weight: .bold))
                        .foregroundStyle(.white)

                    if isProcessing {
                        Text("\(Int(progress))%")
                            .font(.system(size: 36, weight: .black))
                            .foregroundStyle(IdiomarkTheme.Colors.amber)
                            .monospacedDigit()
                    }
                }

                // Status steps
                processingSteps
            }
            .frame(height: 300)

            Spacer()

            // Continue button
            if progress >= 100 {
                Button(action: viewResults) {
                    Text("VIEW RESULTS →")
                        .font(.system(size: 14, weight: .semibold))
                        .foregroundStyle(.white)
                }
                .idiomarkPrimaryButton()
                .padding(.horizontal, 40)
            }
        }
    }

    // MARK: - Step Navigation

    private var stepNavigation: some View {
        HStack {
            Button(action: goBack) {
                Image(systemName: "chevron.left")
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(step == .platforms ? IdiomarkTheme.Colors.textMuted : .white)
            }
            .disabled(step == .platforms)
            .padding(.leading, 24)

            Spacer()

            // Step indicators
            stepIndicators

            Spacer()

            Button(action: goForward) {
                Text("CONTINUE →")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(.white)
            }
            .idiomarkPrimaryButton()
            .padding(.trailing, 24)
            .disabled(!canGoForward)
        }
        .padding(.vertical, 20)
        .background(Color.black.opacity(0.3))
    }

    // MARK: - Helper Views

    private var stepIndicators: some View {
        HStack(spacing: 8) {
            ForEach([WizardStep.platforms, .handles, .options, .processing], id: \.self) { stepValue in
                Circle()
                    .fill(stepValue == step ? IdiomarkTheme.Colors.amber : Color.white.opacity(0.2))
                    .frame(width: 8, height: 8)
            }
        }
    }

    private func optionSection<Content: View>(
        icon: String,
        title: String,
        description: String,
        @ViewBuilder content: () -> Content
    ) -> some View {
        VStack(spacing: 12) {
            HStack(spacing: 12) {
                Image(systemName: icon)
                    .font(.system(size: 24))
                    .foregroundStyle(IdiomarkTheme.Colors.cyan)
                    .frame(width: 40)

                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundStyle(.white)

                    Text(description)
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(IdiomarkTheme.Colors.textMuted)
                        .tracking(1.5)
                }

                Spacer()
            }
            .padding(16)
            .background(IdiomarkTheme.Colors.card)
            .cornerRadius(12)

            content
        }
    }

    private var extractionSummary: some View {
        VStack(spacing: 12) {
            Text("[ EXTRACTION SUMMARY ]")
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(IdiomarkTheme.Colors.amber)
                .tracking(2)

            VStack(spacing: 8) {
                summaryRow(label: "Platforms", value: "\(selectedPlatforms.count) selected")
                summaryRow(label: "Sample Size", value: "\(sampleSize) posts")
                summaryRow(label: "Time Period", value: "Last \(dateRange) days")
                summaryRow(label: "Output File", value: filename)
            }
            .padding()
            .background(IdiomarkTheme.Colors.backgroundSecondary)
            .cornerRadius(12)
        }
    }

    private func summaryRow(label: String, value: String) -> some View {
        HStack {
            Text(label)
                .foregroundStyle(IdiomarkTheme.Colors.textSecondary)
            Spacer()
            Text(value)
                .foregroundStyle(.white)
                .fontWeight(.semibold)
        }
        .font(.system(size: 14))
    }

    private var processingSteps: some View {
        HStack(spacing: 8) {
            processingStep(title: "FETCHING", icon: "arrow.down.circle", isActive: progress >= 20)
            processingStep(title: "ANALYZING", icon: "brain", isActive: progress >= 50)
            processingStep(title: "GENERATING", icon: "sparkles", isActive: progress >= 80)
        }
    }

    private func processingStep(title: String, icon: String, isActive: Bool) -> some View {
        VStack(spacing: 6) {
            Image(systemName: icon)
                .font(.system(size: 20))
                .foregroundStyle(isActive ? IdiomarkTheme.Colors.amber : IdiomarkTheme.Colors.textMuted)

            Text(title)
                .font(.system(size: 11, weight: .medium))
                .foregroundStyle(isActive ? IdiomarkTheme.Colors.amber.opacity(0.8) : IdiomarkTheme.Colors.textMuted)
        }
    }

    // MARK: - Logic

    private var canGoForward: Bool {
        switch step {
        case .platforms:
            return !selectedPlatforms.isEmpty
        case .handles:
            return true // Can always continue (validation happens on extract)
        case .options:
            return true // Options always valid
        case .processing:
            return progress >= 100
        }
    }

    private func goForward() {
        withAnimation {
            switch step {
            case .platforms:
                step = .handles
            case .handles:
                step = .options
            case .options:
                startExtraction()
            case .processing:
                viewResults()
            }
        }
    }

    private func goBack() {
        withAnimation {
            switch step {
            case .handles:
                step = .platforms
            case .options:
                step = .handles
            case .processing:
                break // Can't go back from processing
            default:
                break
            }
        }
    }

    private func startExtraction() {
        step = .processing
        isProcessing = true

        // Simulate extraction progress
        Task {
            for i in stride(from: 0, through: 100, by: 10) {
                try? await Task.sleep(nanoseconds: 500_000_000)
                progress = Double(i)
            }
            isProcessing = false
        }
    }

    private func viewResults() {
        // Navigate to results
        print("Navigate to results with jobId")
    }

    private func loadPlatforms() async {
        // Load platforms from API or use sample data
        platforms = [
            PlatformConfig(id: "github", name: "GitHub", category: "CODE", authentication: AuthType.oauth, color: .white),
            PlatformConfig(id: "twitter", name: "X/Twitter", category: "SOCIAL", authentication: AuthType.apiKey, color: .white),
            PlatformConfig(id: "reddit", name: "Reddit", category: "SOCIAL", authentication: AuthType.botToken, color: .white),
            PlatformConfig(id: "youtube", name: "YouTube", category: "MEDIA", authentication: AuthType.apiKey, color: .white),
            PlatformConfig(id: "stackoverflow", name: "Stack Overflow", category: "COMMUNITY", authentication: AuthType.none, color: .white),
            PlatformConfig(id: "medium", name: "Medium", category: "BLOG", authentication: AuthType.apiKey, color: .white),
            PlatformConfig(id: "gmail", name: "Gmail", category: "EMAIL", authentication: AuthType.oauth, color: .white),
            PlatformConfig(id: "discord", name: "Discord", category: "CHAT", authentication: AuthType.botToken, color: .white),
        ]
    }

    // MARK: - Step Enum

    enum WizardStep {
        case platforms
        case handles
        case options
        case processing
    }
}

// MARK: - Platform Card

struct PlatformCard: View {
    let platform: PlatformConfig
    let isSelected: Bool

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 12)
                .fill(isSelected ? IdiomarkTheme.Colors.cyan.opacity(0.2) : Color.clear)
                .stroke(isSelected ? IdiomarkTheme.Colors.cyan : IdiomarkTheme.Colors.border, lineWidth: isSelected ? 2 : 1)

            VStack(spacing: 12) {
                ZStack {
                    Circle()
                        .fill(platform.color)
                        .frame(width: 40, height: 40)

                    Text(platformIcon)
                        .font(.system(size: 20, weight: .bold))
                        .foregroundStyle(.white)
                }

                Text(platform.name)
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(.white)

                Text(platform.category.uppercased())
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(isSelected ? IdiomarkTheme.Colors.cyan : IdiomarkTheme.Colors.textMuted))

                if isSelected {
                    Image(systemName: "checkmark.circle.fill")
                        .font(.system(size: 20))
                        .foregroundStyle(IdiomarkTheme.Colors.cyan)
                }
            }
            .padding(16)
        }
    }

    private var platformIcon: String {
        switch platform.id {
        case "github": return "GH"
        case "twitter": return "X"
        case "youtube": return "YT"
        case "reddit": return "RE"
        case "discord": return "DC"
        default: return "?"
        }
    }
}

// MARK: - Handle Input Row

struct HandleInputRow: View {
    let platform: PlatformConfig
    let handle: String
    let onChange: (String) -> Void

    var body: some View {
        HStack(spacing: 16) {
            ZStack {
                Circle()
                    .fill(platform.color)
                    .frame(width: 32, height: 32)

                Text(platformIcon)
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(.white)
            }

            Text(platform.name)
                .font(.system(size: 14, weight: .medium))
                .foregroundStyle(.white)

            TextField("Handle", text: .constant(handle))
                .idiomarkTextInputStyle()
        }
        .padding(.vertical, 12)
        .background(IdiomarkTheme.Colors.backgroundSecondary)
        .cornerRadius(12)
    }

    private var platformIcon: String {
        switch platform.id {
        case "github": return "GH"
        case "twitter": return "X"
        case "youtube": return "YT"
        default: return "?"
        }
    }
}

// MARK: - Sample Size Picker

struct SampleSizePicker: View {
    @Binding var selected: Int

    let options = [
        (100, "Quick", "100 posts"),
        (500, "Balanced", "500 posts"),
        (1000, "Recommended", "1000 posts"),
        (2500, "Thorough", "2500 posts")
    ]

    var body: some View {
        HStack(spacing: 8) {
            ForEach(options, id: \.0) { option in
                Button(action: { selected = option.0 }) {
                    VStack(spacing: 4) {
                        Text("\(option.0)")
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(selected == option.0 ? .white : IdiomarkTheme.Colors.textPrimary)

                        Text(option.1)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(selected == option.0 ? IdiomarkTheme.Colors.amber.opacity(0.8) : IdiomarkTheme.Colors.textMuted)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                    .background(selected == option.0 ? IdiomarkTheme.Colors.cyan : Color.clear)
                    .cornerRadius(12)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

// MARK: - Date Range Picker

struct DateRangePicker: View {
    @Binding var selected: Int

    let options = [
        (30, "30 Days"),
        (90, "90 Days"),
        (180, "6 Months"),
        (365, "1 Year")
    ]

    var body: some View {
        HStack(spacing: 8) {
            ForEach(options, id: \.0) { option in
                Button(action: { selected = option.0 }) {
                    VStack(spacing: 4) {
                        Text(option.1)
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(selected == option.0 ? .white : IdiomarkTheme.Colors.textPrimary)

                        Text("\(option.0) Days")
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(selected == option.0 ? IdiomarkTheme.Colors.amber.opacity(0.8) : IdiomarkTheme.Colors.textMuted)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                    .background(selected == option.0 ? IdiomarkTheme.Colors.cyan : Color.clear)
                    .cornerRadius(12)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

// MARK: - Filename Input

struct FilenameInput: View {
    @Binding var filename: String

    var body: some View {
        TextField("Output Filename", text: $filename)
            .font(.system(size: 16, weight: .medium))
            .foregroundStyle(.white)
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(IdiomarkTheme.Colors.backgroundSecondary)
            .cornerRadius(12)
    }
}

// MARK: - Data Models

struct PlatformConfig: Identifiable {
    let id: String
    let name: String
    let category: String
    let authentication: AuthType
    let color: Color
}

enum AuthType {
    case oauth
    case apiKey
    case botToken
    case none
}

// MARK: - Preview

#Preview {
    ExtractionWizardView()
}
