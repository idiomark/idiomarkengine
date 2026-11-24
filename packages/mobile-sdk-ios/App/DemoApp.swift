/**
 * Idiomark Demo App
 *
 * Demonstrates the Idiomark SDK functionality
 * Shows profile management, personality injection, and cloud sync
 */

import SwiftUI
import Combine

// MARK: - Demo App Entry Point

@main
struct IdiomarkDemoApp: App {
    @StateObject private var sdk = IdiomarkSDK.shared

    var body: some Scene {
        WindowGroup {
            ContentView()
                .task {
                    // Initialize SDK on app launch
                    await sdk.initialize()
                }
        }
    }
}

// MARK: - Main Content View

struct ContentView: View {
    @StateObject private var profileManager = IdiomarkProfileManager()
    @StateObject private var cloudSync = IdiomarkCloudSync()
    @StateObject private var keychain = IdiomarkKeychainService.default

    @State private var selectedTab: DemoTab = .profiles
    @State private var showingAddProfile = false
    @State private var showingSettings = false
    @State private var showingInjectDemo = false

    var body: some View {
        TabView(selection: $selectedTab) {
            ProfilesView()
                .tabItem {
                    Label("Profiles", systemImage: "person.2")
                }
                .tag(DemoTab.profiles)

            InjectView()
                .tabItem {
                    Label("Inject", systemImage: "text.bubble")
                }
                .tag(DemoTab.inject)

            SyncView()
                .tabItem {
                    Label("Sync", systemImage: "cloud")
                }
                .tag(DemoTab.sync)

            SettingsView()
                .tabItem {
                    Label("Settings", systemImage: "gear")
                }
                .tag(DemoTab.settings)
        }
        .environmentObject(profileManager)
        .environmentObject(cloudSync)
        .environmentObject(keychain)
    }
}

// MARK: - Demo Tabs

enum DemoTab: String, CaseIterable {
    case profiles
    case inject
    case sync
    case settings
}

// MARK: - Profiles View

struct ProfilesView: View {
    @EnvironmentObject var profileManager: IdiomarkProfileManager
    @EnvironmentObject var cloudSync: IdiomarkCloudSync

    @State private var searchText = ""
    @State private var showingProfileDetail: IdiomarkProfile?
    @State private var showingImporter = false

    private var filteredProfiles: [IdiomarkProfile] {
        if searchText.isEmpty {
            return profileManager.profiles
        }

        return profileManager.searchProfiles(query: searchText)
    }

    var body: some View {
        NavigationView {
            List {
                if filteredProfiles.isEmpty {
                    emptyState
                } else {
                    ForEach(filteredProfiles) { profile in
                        ProfileRow(profile: profile)
                            .contentShape(Rectangle())
                            .onTapGesture {
                                showingProfileDetail = profile
                            }
                    }
                    .onDelete { indexSet in
                        Task {
                            for index in indexSet {
                                try? await profileManager.deleteProfile(
                                    id: filteredProfiles[index].id
                                )
                            }
                        }
                    }
                }
            }
            .searchable(text: $searchText)
            .navigationTitle("Profiles")
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    Button(action: {
                        showingImporter = true
                    }) {
                        Image(systemName: "square.and.arrow.down")
                    }
                }

                ToolbarItem(placement: .navigationBarTrailing) {
                    Button(action: createSampleProfile) {
                        Image(systemName: "plus")
                    }
                }
            }
            .sheet(item: $showingProfileDetail) { profile in
                ProfileDetailView(profile: profile)
            }
            .fileImporter(
                isPresented: $showingImporter,
                allowedContentTypes: [.json],
                allowsMultipleSelection: false
            ) { result in
                if case .success(let url) = result {
                    Task {
                        if let data = try? Data(contentsOf: url) {
                            _ = try? await profileManager.importProfile(from: data)
                        }
                    }
                }
            }
        }
        .task {
            _ = try? await profileManager.loadProfiles()
        }
    }

    private var emptyState: some View {
        VStack(spacing: 16) {
            Image(systemName: "person.2.slash")
                .font(.system(size: 60))
                .foregroundColor(.secondary)

            Text("No Profiles")
                .font(.headline)

            Text("Create a profile or import one to get started")
                .font(.subheadline)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)

            Button("Create Sample Profile") {
                createSampleProfile()
            }
            .buttonStyle(.borderedProminent)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .listRowSeparator(.hidden)
    }

    private func createSampleProfile() {
        Task {
            let sampleProfile = createSamplePersonalityProfile()
            _ = try? await profileManager.saveProfile(sampleProfile)
        }
    }

    private func createSamplePersonalityProfile() -> IdiomarkProfile {
        return IdiomarkProfile(
            idiomark: "1.0.0",
            id: UUID().uuidString,
            created: Date(),
            updated: Date(),
            metadata: IdiomarkMetadata(
                entity: IdiomarkEntity(
                    name: "Demo User",
                    type: .human,
                    sources: ["manual"]
                ),
                extraction: ExtractionMetadata(
                    date: Date(),
                    sampleSize: 100,
                    timeframe: Timeframe(
                        from: Date().addingTimeInterval(-30 * 24 * 3600),
                        to: Date()
                    )
                )
            ),
            personality: Personality(
                voice: Voice(
                    tone: Tone(primary: "friendly", secondary: "casual", confidence: 0.85),
                    secondary: "enthusiastic",
                    confidence: 0.85,
                    formality: 0.3,
                    humor: 0.7,
                    sarcasm: 0.4,
                    enthusiasm: 0.8,
                    directness: 0.6,
                    openness: 0.7,
                    conscientiousness: 0.6,
                    extraversion: 0.8,
                    agreeableness: 0.75,
                    neuroticism: 0.3
                ),
                patterns: Patterns(
                    sentenceLength: SentenceLength(mean: 12.5, stddev: 4.2),
                    paragraphLength: SentenceLength(mean: 45.0, stddev: 15.0),
                    emojiUsage: EmojiUsage(
                        frequency: .medium,
                        topEmojis: ["\u{1F600}", "\u{1F44D}", "\u{1F4AF}"],
                        position: .end
                    ),
                    punctuation: Punctuation(
                        exclamationFrequency: 0.3,
                        questionFrequency: 0.15,
                        ellipsisUsage: .low
                    ),
                    capitalization: Capitalization(
                        allCapsFrequency: 0.05,
                        randomCaps: false
                    )
                ),
                domains: [
                    Domain(name: "Technology", confidence: 0.9),
                    Domain(name: "Software Development", confidence: 0.85),
                    Domain(name: "iOS Development", confidence: 0.8)
                ],
                values: [
                    Value(name: "Innovation", sentiment: .positive, confidence: 0.9),
                    Value(name: "Quality", sentiment: .positive, confidence: 0.85),
                    Value(name: "Collaboration", sentiment: .positive, confidence: 0.8)
                ],
                knowledge: Knowledge(
                    frequentTerms: ["Swift", "iOS", "SwiftUI", "Idiomark"],
                    mentions: MentionCollection(
                        people: ["Apple", "Tim Cook"],
                        projects: ["Idiomark SDK"],
                        organizations: ["Apple", "GitHub"]
                    ),
                    topics: TopicCollection(
                        primary: ["Mobile Development", "Personality AI"],
                        secondary: ["Swift", "Machine Learning"]
                    )
                )
            )
        )
    }
}

// MARK: - Profile Row

struct ProfileRow: View {
    let profile: IdiomarkProfile

    var body: some View {
        HStack(spacing: 12) {
            // Avatar
            Circle()
                .fill(LinearGradient(
                    colors: [.blue, .purple],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ))
                .frame(width: 50, height: 50)
                .overlay {
                    Text(initials)
                        .font(.headline)
                        .foregroundColor(.white)
                }

            // Info
            VStack(alignment: .leading, spacing: 4) {
                Text(profile.entityName ?? "Unknown Profile")
                    .font(.headline)

                Text(profile.primaryTone ?? "No tone")
                    .font(.subheadline)
                    .foregroundColor(.secondary)

                if let confidence = profile.confidence {
                    HStack(spacing: 4) {
                        Text("Confidence:")
                            .font(.caption)
                            .foregroundColor(.secondary)

                        ProgressView(value: confidence)
                            .frame(width: 60)

                        Text("\(Int(confidence * 100))%")
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                }
            }

            Spacer()

            // Status
            if profile.updated.isToday {
                Image(systemName: "clock")
                    .foregroundColor(.blue)
            }
        }
        .padding(.vertical, 8)
    }

    private var initials: String {
        guard let name = profile.entityName else { return "?" }

        let components = name.split(separator: " ")
        return components.map { String($0.prefix(1)) }.joined()
    }
}

// MARK: - Profile Detail View

struct ProfileDetailView: View {
    @Environment(\.dismiss) var dismiss
    @EnvironmentObject var profileManager: IdiomarkProfileManager

    let profile: IdiomarkProfile

    var body: some View {
        NavigationView {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    // Header
                    header

                    // Stats
                    stats

                    // Voice
                    if let personality = profile.personality {
                        voiceSection(personality)

                        // Patterns
                        patternsSection(personality)

                        // Domains
                        domainsSection(personality)

                        // Values
                        valuesSection(personality)
                    }
                }
                .padding()
            }
            .navigationTitle(profile.entityName ?? "Profile")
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

    private var header: some View {
        HStack(spacing: 16) {
            Circle()
                .fill(LinearGradient(
                    colors: [.blue, .purple],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                ))
                .frame(width: 80, height: 80)
                .overlay {
                    Text(initials)
                        .font(.largeTitle)
                        .foregroundColor(.white)
                }

            VStack(alignment: .leading, spacing: 4) {
                Text(profile.entityName ?? "Unknown Profile")
                    .font(.title2)

                Text(entityTypeText)
                    .font(.subheadline)
                    .foregroundColor(.secondary)
            }

            Spacer()
        }
    }

    private var stats: some View {
        HStack(spacing: 20) {
            Stat(title: "Created", value: profile.created.formatted())
            Stat(title: "Updated", value: profile.updated.formatted())

            if let confidence = profile.confidence {
                Stat(title: "Confidence", value: "\(Int(confidence * 100))%")
            }
        }
    }

    private func voiceSection(_ personality: Personality) -> some View {
        Section(title: "Voice", icon: "speaker.wave.2") {
            VStack(alignment: .leading, spacing: 12) {
                Attribute(name: "Tone", value: personality.voice.tone.primary)
                Attribute(name: "Confidence", value: "\(Int(personality.voice.confidence * 100))%")

                ProgressRow(name: "Formality", value: personality.voice.formality)
                ProgressRow(name: "Humor", value: personality.voice.humor)
                ProgressRow(name: "Sarcasm", value: personality.voice.sarcasm)
                ProgressRow(name: "Enthusiasm", value: personality.voice.enthusiasm)
                ProgressRow(name: "Directness", value: personality.voice.directness)
            }
        }
    }

    private func patternsSection(_ personality: Personality) -> some View {
        Section(title: "Patterns", icon: "text.alignleft") {
            VStack(alignment: .leading, spacing: 12) {
                Attribute(
                    name: "Avg Sentence Length",
                    value: String(format: "%.1f", personality.patterns.sentenceLength.mean)
                )

                Attribute(
                    name: "Emoji Usage",
                    value: personality.patterns.emojiUsage.frequency.rawValue
                )

                if !personality.patterns.emojiUsage.topEmojis.isEmpty {
                    HStack(spacing: 8) {
                        Text("Top Emojis:")
                            .font(.subheadline)
                            .foregroundColor(.secondary)

                        ForEach(
                            personality.patterns.emojiUsage.topEmojis.prefix(5),
                            id: \.self
                        ) { emoji in
                            Text(emoji)
                                .font(.title3)
                        }
                    }
                }
            }
        }
    }

    private func domainsSection(_ personality: Personality) -> some View {
        Section(title: "Domains", icon: "cube") {
            ForEach(personality.domains) { domain in
                HStack {
                    Text(domain.name)
                        .font(.subheadline)

                    Spacer()

                    ProgressView(value: domain.confidence)
                        .frame(width: 60)

                    Text("\(Int(domain.confidence * 100))%")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
            }
        }
    }

    private func valuesSection(_ personality: Personality) -> some View {
        Section(title: "Values", icon: "heart") {
            ForEach(personality.values) { value in
                HStack {
                    Text(value.name)
                        .font(.subheadline)

                    Spacer()

                    Image(systemName: sentimentIcon(value.sentiment))
                        .foregroundColor(sentimentColor(value.sentiment))

                    Text("\(Int(value.confidence * 100))%")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
            }
        }
    }

    private var initials: String {
        guard let name = profile.entityName else { return "?" }

        let components = name.split(separator: " ")
        return components.map { String($0.prefix(1)) }.joined()
    }

    private var entityTypeText: String {
        switch profile.entityType {
        case .human: return "Human"
        case .brand: return "Brand"
        case .bot: return "Bot"
        case .fictional: return "Fictional"
        case .none: return "Unknown"
        }
    }

    private func sentimentIcon(_ sentiment: ValueSentiment) -> String {
        switch sentiment {
        case .positive: return "checkmark.circle.fill"
        case .negative: return "xmark.circle.fill"
        case .neutral: return "circle.fill"
        }
    }

    private func sentimentColor(_ sentiment: ValueSentiment) -> Color {
        switch sentiment {
        case .positive: return .green
        case .negative: return .red
        case .neutral: return .gray
        }
    }
}

// MARK: - Section Components

struct Section<Content: View>: View {
    let title: String
    let icon: String
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label(title, systemImage: icon)
                .font(.headline)

            content
        }
        .padding()
        .background(Color(.systemGray6))
        .cornerRadius(12)
    }
}

struct Stat: View {
    let title: String
    let value: String

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title.uppercased())
                .font(.caption)
                .foregroundColor(.secondary)

            Text(value)
                .font(.subheadline)
        }
    }
}

struct Attribute: View {
    let name: String
    let value: String

    var body: some View {
        HStack {
            Text(name)
                .font(.subheadline)
                .foregroundColor(.secondary)

            Spacer()

            Text(value)
                .font(.subheadline)
        }
    }
}

struct ProgressRow: View {
    let name: String
    let value: Double

    var body: some View {
        HStack {
            Text(name)
                .font(.subheadline)
                .foregroundColor(.secondary)
                .frame(width: 80, alignment: .leading)

            ProgressView(value: value)
                .tint(.blue)

            Spacer()

            Text("\(Int(value * 100))%")
                .font(.caption)
                .foregroundColor(.secondary)
        }
    }
}

// MARK: - Inject View

struct InjectView: View {
    @EnvironmentObject var profileManager: IdiomarkProfileManager

    @State private var inputText = ""
    @State private var selectedProfileId: String?
    @State private var injectedText = ""
    @State private var injectionConfig = IdiomarkInjectorConfig.default

    private var activeProfile: IdiomarkProfile? {
        guard let id = selectedProfileId ?? profileManager.activeProfileId else {
            return nil
        }
        return profileManager.profiles.first { $0.id == id }
    }

    var body: some View {
        NavigationView {
            Form {
                Section("Profile") {
                    Picker("Profile", selection: $selectedProfileId) {
                        Text("None").tag(String?.none)
                        ForEach(profileManager.profiles) { profile in
                            Text(profile.entityName ?? "Unknown")
                                .tag(profile.id as String?)
                        }
                    }

                    if let profile = activeProfile {
                        HStack {
                            Text("Tone:")
                                .foregroundColor(.secondary)

                            Text(profile.primaryTone ?? "Unknown")

                            Spacer()

                            if let confidence = profile.confidence {
                                Text("\(Int(confidence * 100))%")
                                    .foregroundColor(.secondary)
                            }
                        }
                    }
                }

                Section("Input") {
                    TextEditor(text: $inputText)
                        .frame(minHeight: 100)
                }

                Section("Injection") {
                    Picker("Strength", selection: $injectionConfig) {
                        Text("Subtle").tag(IdiomarkInjectorConfig.subtle)
                        Text("Normal").tag(IdiomarkInjectorConfig.default)
                        Text("Strong").tag(IdiomarkInjectorConfig.strong)
                    }
                    .pickerStyle(.segmented)
                }

                Section("Result") {
                    if injectedText.isEmpty {
                        Text("Enter text and select a profile to inject personality")
                            .foregroundColor(.secondary)
                    } else {
                        Text(injectedText)
                    }
                }
            }
            .navigationTitle("Inject Personality")
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Inject") {
                        performInjection()
                    }
                    .disabled(activeProfile == nil || inputText.isEmpty)
                }
            }
        }
    }

    private func performInjection() {
        guard let profile = activeProfile,
              let personality = profile.personality else {
            return
        }

        let injector = IdiomarkInjector(personality: personality, config: injectionConfig)
        injectedText = injector.inject(into: inputText)
    }
}

// MARK: - Sync View

struct SyncView: View {
    @EnvironmentObject var cloudSync: IdiomarkCloudSync
    @EnvironmentObject var profileManager: IdiomarkProfileManager
    @EnvironmentObject var keychain: IdiomarkKeychainService

    @State private var email = ""
    @State private var password = ""
    @State private var showingAuthError = false
    @State private var authError: Error?

    var body: some View {
        NavigationView {
            List {
                if !isLoggedIn {
                    loginSection
                } else {
                    syncSection
                }

                settingsSection
            }
            .navigationTitle("Cloud Sync")
            .alert("Authentication Error", isPresented: $showingAuthError) {
                Button("OK") {
                    showingAuthError = false
                }
            } message: {
                if let error = authError {
                    Text(error.localizedDescription)
                }
            }
        }
    }

    private var isLoggedIn: Bool {
        return keychain.isLoggedIn
    }

    private var loginSection: some View {
        Section("Authentication") {
            TextField("Email", text: $email)
                .textContentType(.emailAddress)
                .autocapitalization(.none)
                .keyboardType(.emailAddress)

            SecureField("Password", text: $password)

            Button("Login") {
                performLogin()
            }
            .disabled(email.isEmpty || password.isEmpty)
        }
    }

    private var syncSection: some View {
        Section("Sync") {
            HStack {
                VStack(alignment: .leading) {
                    Text("Status")
                        .font(.subheadline)

                    Text(cloudSync.isConnected ? "Connected" : "Disconnected")
                        .foregroundColor(cloudSync.isConnected ? .green : .red)
                }

                Spacer()

                if cloudSync.isSyncing {
                    ProgressView()
                }
            }

            if cloudSync.isConnected {
                Button("Sync Now") {
                    performSync()
                }

                if let lastSync = cloudSync.lastSyncTime {
                    HStack {
                        Text("Last Sync:")
                            .foregroundColor(.secondary)

                        Spacer()

                        Text(lastSync.formatted())
                    }
                }
            }
        }
    }

    private var settingsSection: some View {
        Section("Settings") {
            if isLoggedIn {
                Button("Logout") {
                    performLogout()
                }
                .foregroundColor(.red)
            }

            NavigationLink {
                                DebugView()
                            } label: {
                                Text("Debug Info")
                            }
        }
    }

    private func performLogin() {
        Task {
            do {
                _ = try await cloudSync.authenticate(email: email, password: password)
                email = ""
                password = ""
            } catch {
                authError = error
                showingAuthError = true
            }
        }
    }

    private func performLogout() {
        Task {
            try? await cloudSync.logout()
        }
    }

    private func performSync() {
        Task {
            do {
                try await profileManager.syncToCloud()
            } catch {
                authError = error
                showingAuthError = true
            }
        }
    }
}

// MARK: - Debug View

struct DebugView: View {
    @EnvironmentObject var profileManager: IdiomarkProfileManager
    @EnvironmentObject var cloudSync: IdiomarkCloudSync

    var body: some View {
        List {
            Section("Profile Manager") {
                HStack {
                    Text("Profiles:")
                        .foregroundColor(.secondary)

                    Spacer()

                    Text("\(profileManager.profiles.count)")
                }

                if let activeId = profileManager.activeProfileId {
                    HStack {
                        Text("Active:")
                            .foregroundColor(.secondary)

                        Spacer()

                        Text(activeId)
                            .font(.caption)
                    }
                }
            }

            Section("Cloud Sync") {
                HStack {
                    Text("Connected:")
                        .foregroundColor(.secondary)

                    Spacer()

                    Text(cloudSync.isConnected.description)
                }

                HStack {
                    Text("Syncing:")
                        .foregroundColor(.secondary)

                    Spacer()

                    Text(cloudSync.isSyncing.description)
                }
            }

            Section("Actions") {
                Button("Load Profiles") {
                    Task {
                        _ = try? await profileManager.loadProfiles()
                    }
                }

                Button("Fetch from Cloud") {
                    Task {
                        _ = try? await profileManager.fetchFromCloud()
                    }
                }

                Button("Sync to Cloud") {
                    Task {
                        _ = try? await profileManager.syncToCloud()
                    }
                }

                Button("Clear Active Profile") {
                    profileManager.clearActiveProfile()
                }
            }
        }
        .navigationTitle("Debug")
    }
}

// MARK: - Settings View

struct SettingsView: View {
    @EnvironmentObject var keychain: IdiomarkKeychainService

    @AppStorage("enableEncryption") private var enableEncryption = true
    @AppStorage("autoSync") private var autoSync = true
    @AppStorage("syncInterval") private var syncInterval = 5.0

    var body: some View {
        NavigationView {
            Form {
                Section("Security") {
                    Toggle("Enable Encryption", isOn: $enableEncryption)

                    if keychain.isBiometricAvailable {
                        HStack {
                            Text("Biometric Auth")

                            Spacer()

                            Text(keychain.biometricType.description)
                                .foregroundColor(.secondary)
                        }
                    }
                }

                Section("Sync") {
                    Toggle("Auto Sync", isOn: $autoSync)

                    if autoSync {
                        HStack {
                            Text("Sync Interval")

                            Spacer()

                            Text("\(Int(syncInterval)) min")
                                .foregroundColor(.secondary)
                        }

                        Slider(value: $syncInterval, in: 1...60, step: 1)
                    }
                }

                Section("About") {
                    HStack {
                        Text("Version")

                        Spacer()

                        Text("1.0.0")
                            .foregroundColor(.secondary)
                    }

                    Link("Privacy Policy", destination: URL(string: "https://idiomark.protocol/privacy")!)
                    Link("Terms of Service", destination: URL(string: "https://idiomark.protocol/terms")!)
                }
            }
            .navigationTitle("Settings")
        }
    }
}

// MARK: - Extensions

extension ValueSentiment: CustomStringConvertible {
    public var description: String {
        switch self {
        case .positive: return "Positive"
        case .negative: return "Negative"
        case .neutral: return "Neutral"
        }
    }
}

extension IdiomarkKeychainService.BiometricType: CustomStringConvertible {
    public var description: String {
        switch self {
        case .faceID: return "Face ID"
        case .touchID: return "Touch ID"
        case .none: return "None"
        }
    }
}
