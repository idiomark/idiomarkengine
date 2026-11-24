/**
 * Idiomark Profile Model
 *
 * Core data models matching Idiomark file format specification
 * Codable for JSON serialization/deserialization
 */

import Foundation

// MARK: - Main Profile Model

/**
 * Complete Idiomark Profile matching the protocol specification
 *
 * This struct represents a complete personality profile with all metadata,
 * personality traits, and validation capabilities.
 */
public struct IdiomarkProfile: Codable, Identifiable, Equatable {

    // MARK: - Required Fields

    /// Idiomark protocol version (e.g., "1.0.0", "2.0.0")
    public let idiomark: String

    /// Unique identifier for this profile
    public let id: String

    /// Profile creation timestamp
    public let created: Date

    /// Last update timestamp
    public let updated: Date

    // MARK: - Optional Fields

    /// Profile metadata including entity info and sources
    public var metadata: IdiomarkMetadata?

    /// Personality analysis data
    public var personality: Personality?

    /// V2 experimental personality data (optional)
    public var personalityV2: PersonalityV2?

    /// Digital signature for verification
    public var signature: String?

    // MARK: - Coding Keys

    private enum CodingKeys: String, CodingKey {
        case idiomark
        case id
        case created
        case updated
        case metadata
        case personality
        case personalityV2 = "personality_v2"
        case signature
    }

    // MARK: - Validation

    /**
     * Validates the entire profile structure
     * - Returns: true if all required fields are present and valid
     */
    public var isValid: Bool {
        // Check required fields
        guard !pcc.isEmpty else { return false }
        guard !id.isEmpty else { return false }

        // Validate personality if present
        if let personality = personality {
            guard personality.isValid else { return false }
        }

        return true
    }

    /**
     * Returns validation errors if any
     * - Returns: Array of error descriptions, or nil if valid
     */
    public var validationErrors: [String]? {
        var errors: [String] = []

        if idiomark.isEmpty {
            errors.append("Idiomark version is required")
        }

        if id.isEmpty {
            errors.append("Profile ID is required")
        }

        if let personality = personality {
            if let personalityErrors = personality.validationErrors {
                errors.append(contentsOf: personalityErrors)
            }
        }

        return errors.isEmpty ? nil : errors
    }

    // MARK: - Computed Properties

    /**
     * Returns the entity name if available
     */
    public var entityName: String? {
        return metadata?.entity?.name
    }

    /**
     * Returns the entity type if available
     */
    public var entityType: EntityType? {
        return metadata?.entity?.type
    }

    /**
     * Returns the primary tone if available
     */
    public var primaryTone: String? {
        return personality?.voice.tone.primary
    }

    /**
     * Returns confidence score if available
     */
    public var confidence: Double? {
        return personality?.voice.confidence
    }
}

// MARK: - Metadata Models

/**
 * Profile metadata including extraction information
 */
public struct IdiomarkMetadata: Codable, Equatable {

    /// Entity information (person/brand/bot being profiled)
    public var entity: IdiomarkEntity?

    /// Data sources used for extraction
    public var sources: [String]?

    /// Extraction metadata
    public var extraction: ExtractionMetadata?

    /// Validator identifier (if validated)
    public var validator: String?
}

/**
 * Entity being profiled
 */
public struct IdiomarkEntity: Codable, Equatable {
    /// Entity name (optional)
    public var name: String?

    /// Entity type
    public var type: EntityType

    /// Data sources for this entity
    public var sources: [String]
}

/**
 * Entity type enumeration
 */
public enum EntityType: String, Codable, CaseIterable {
    case human = "human"
    case brand = "brand"
    case bot = "bot"
    case fictional = "fictional"
}

/**
 * Extraction metadata
 */
public struct ExtractionMetadata: Codable, Equatable {
    /// Date of extraction
    public var date: Date

    /// Number of samples analyzed
    public var sampleSize: Int

    /// Timeframe of data analyzed
    public var timeframe: Timeframe
}

/**
 * Timeframe for data analysis
 */
public struct Timeframe: Codable, Equatable {
    /// Start date
    public var from: Date

    /// End date
    public var to: Date
}

// MARK: - Personality V1 Models

/**
 * Main personality structure (V1 - stable)
 */
public struct Personality: Codable, Equatable {

    /// Voice characteristics
    public var voice: Voice

    /// Communication patterns
    public var patterns: Patterns

    /// Domain expertise areas
    public var domains: [Domain]

    /// Core values and beliefs
    public var values: [Value]

    /// Knowledge base
    public var knowledge: Knowledge

    /**
     * Validates personality structure
     */
    public var isValid: Bool {
        return voice.isValid &&
               patterns.isValid &&
               domains.allSatisfy { $0.isValid } &&
               values.allSatisfy { $0.isValid }
    }

    /**
     * Returns validation errors
     */
    public var validationErrors: [String]? {
        var errors: [String] = []

        if !voice.isValid {
            errors.append("Voice validation failed")
        }

        if !patterns.isValid {
            errors.append("Patterns validation failed")
        }

        for (index, domain) in domains.enumerated() {
            if !domain.isValid {
                errors.append("Domain[\(index)] validation failed")
            }
        }

        for (index, value) in values.enumerated() {
            if !value.isValid {
                errors.append("Value[\(index)] validation failed")
            }
        }

        return errors.isEmpty ? nil : errors
    }
}

/**
 * Voice characteristics
 */
public struct Voice: Codable, Equatable {

    /// Tone classification
    public var tone: Tone

    /// Secondary tone (optional)
    public var secondary: String?

    /// Confidence score (0.0 - 1.0)
    public var confidence: Double

    /// Communication style scores (0.0 - 1.0)
    public var formality: Double
    public var humor: Double
    public var sarcasm: Double
    public var enthusiasm: Double
    public var directness: Double

    /// Big Five / OCEAN traits (optional)
    public var openness: Double?
    public var conscientiousness: Double?
    public var extraversion: Double?
    public var agreeableness: Double?
    public var neuroticism: Double?

    /**
     * Validates voice structure
     */
    public var isValid: Bool {
        return tone.isValid &&
               confidence >= 0 && confidence <= 1 &&
               formality >= 0 && formality <= 1 &&
               humor >= 0 && humor <= 1 &&
               sarcasm >= 0 && sarcasm <= 1 &&
               enthusiasm >= 0 && enthusiasm <= 1 &&
               directness >= 0 && directness <= 1
    }
}

/**
 * Tone classification
 */
public struct Tone: Codable, Equatable {

    /// Primary tone descriptor
    public var primary: String

    /// Secondary tone (optional)
    public var secondary: String?

    /// Confidence in tone classification (0.0 - 1.0)
    public var confidence: Double

    /**
     * Validates tone structure
     */
    public var isValid: Bool {
        return !primary.isEmpty &&
               confidence >= 0 && confidence <= 1
    }
}

/**
 * Communication patterns
 */
public struct Patterns: Codable, Equatable {

    /// Sentence length statistics
    public var sentenceLength: SentenceLength

    /// Paragraph length statistics (optional)
    public var paragraphLength: SentenceLength?

    /// Emoji usage patterns
    public var emojiUsage: EmojiUsage

    /// Punctuation patterns
    public var punctuation: Punctuation

    /// Capitalization patterns (optional)
    public var capitalization: Capitalization?

    /// LIWC-inspired linguistic markers (optional)
    public var liwcCategories: LIWCCategories?

    /**
     * Validates patterns structure
     */
    public var isValid: Bool {
        return sentenceLength.isValid &&
               emojiUsage.isValid &&
               punctuation.isValid
    }

    private enum CodingKeys: String, CodingKey {
        case sentenceLength = "sentence_length"
        case paragraphLength = "paragraph_length"
        case emojiUsage = "emoji_usage"
        case punctuation
        case capitalization
        case liwcCategories = "liwc_categories"
    }
}

/**
 * Sentence/paragraph length statistics
 */
public struct SentenceLength: Codable, Equatable {

    /// Mean length
    public var mean: Double

    /// Standard deviation
    public var stddev: Double

    /**
     * Validates sentence length
     */
    public var isValid: Bool {
        return mean > 0 && stddev >= 0
    }
}

/**
 * Emoji usage patterns
 */
public struct EmojiUsage: Codable, Equatable {

    /// Usage frequency level
    public var frequency: EmojiFrequency

    /// Most frequently used emojis
    public var topEmojis: [String]

    /// Position preference (optional)
    public var position: EmojiPosition?

    /**
     * Validates emoji usage
     */
    public var isValid: Bool {
        return !topEmojis.isEmpty
    }

    private enum CodingKeys: String, CodingKey {
        case frequency
        case topEmojis = "top_emojis"
        case position
    }
}

/**
 * Emoji frequency levels
 */
public enum EmojiFrequency: String, Codable {
    case none
    case low
    case medium
    case high
}

/**
 * Emoji position preference
 */
public enum EmojiPosition: String, Codable {
    case start
    case end
    case mixed
}

/**
 * Punctuation patterns
 */
public struct Punctuation: Codable, Equatable {

    /// Exclamation mark frequency (0.0 - 1.0)
    public var exclamationFrequency: Double

    /// Question mark frequency (0.0 - 1.0)
    public var questionFrequency: Double

    /// Ellipsis usage level
    public var ellipsisUsage: EllipsisUsage

    /**
     * Validates punctuation
     */
    public var isValid: Bool {
        return exclamationFrequency >= 0 && exclamationFrequency <= 1 &&
               questionFrequency >= 0 && questionFrequency <= 1
    }

    private enum CodingKeys: String, CodingKey {
        case exclamationFrequency = "exclamation_frequency"
        case questionFrequency = "question_frequency"
        case ellipsisUsage = "ellipsis_usage"
    }
}

/**
 * Ellipsis usage levels
 */
public enum EllipsisUsage: String, Codable {
    case none
    case low
    case medium
    case high
}

/**
 * Capitalization patterns
 */
public struct Capitalization: Codable, Equatable {

    /// All caps frequency (0.0 - 1.0)
    public var allCapsFrequency: Double

    /// Whether random capitalization is used
    public var randomCaps: Bool

    /**
     * Validates capitalization
     */
    public var isValid: Bool {
        return allCapsFrequency >= 0 && allCapsFrequency <= 1
    }

    private enum CodingKeys: String, CodingKey {
        case allCapsFrequency = "all_caps_frequency"
        case randomCaps = "random_caps"
    }
}

/**
 * LIWC-inspired linguistic markers
 */
public struct LIWCCategories: Codable, Equatable {

    /// First person singular (I, me, my)
    public var firstPersonSingular: Double

    /// First person plural (we, us)
    public var firstPersonPlural: Double

    /// Third person pronouns
    public var thirdPerson: Double

    /// Positive emotion words ratio
    public var positiveEmotion: Double

    /// Negative emotion words ratio
    public var negativeEmotion: Double

    /// Cognitive process words ratio
    public var cognitiveProcess: Double

    /// Social words ratio
    public var socialWords: Double

    /// Work-related terms ratio
    public var workWords: Double

    /// Achievement words ratio
    public var achievementWords: Double

    /// Articles usage (a, an, the)
    public var articles: Double

    /// Long words (> 6 letters) ratio
    public var longWords: Double

    private enum CodingKeys: String, CodingKey {
        case firstPersonSingular = "first_person_singular"
        case firstPersonPlural = "first_person_plural"
        case thirdPerson
        case positiveEmotion = "positive_emotion"
        case negativeEmotion = "negative_emotion"
        case cognitiveProcess = "cognitive_process"
        case socialWords = "social_words"
        case workWords = "work_words"
        case achievementWords = "achievement_words"
        case articles
        case longWords = "long_words"
    }
}

/**
 * Domain expertise area
 */
public struct Domain: Codable, Identifiable, Equatable {

    public var id: String {
        return name
    }

    /// Domain name
    public var name: String

    /// Confidence score (0.0 - 1.0)
    public var confidence: Double

    /// Supporting evidence (optional)
    public var evidence: [String]?

    /**
     * Validates domain
     */
    public var isValid: Bool {
        return !name.isEmpty && confidence >= 0 && confidence <= 1
    }
}

/**
 * Value or belief
 */
public struct Value: Codable, Identifiable, Equatable {

    public var id: String {
        return name
    }

    /// Value name
    public var name: String

    /// Sentiment toward this value
    public var sentiment: ValueSentiment

    /// Confidence score (0.0 - 1.0)
    public var confidence: Double

    /**
     * Validates value
     */
    public var isValid: Bool {
        return !name.isEmpty && confidence >= 0 && confidence <= 1
    }
}

/**
 * Value sentiment
 */
public enum ValueSentiment: String, Codable {
    case positive
    case negative
    case neutral
}

/**
 * Knowledge base
 */
public struct Knowledge: Codable, Equatable {

    /// Frequently used terms
    public var frequentTerms: [String]

    /// Mentions of entities
    public var mentions: Mentions?

    /// Topic areas
    public var topics: Topics

    private enum CodingKeys: String, CodingKey {
        case frequentTerms = "frequent_terms"
        case mentions
        case topics
    }
}

/**
 * Entity mentions
 */
public struct Mentions: Codable, Equatable {

    /// People mentioned
    public var people: [String]?

    /// Projects mentioned
    public var projects: [String]?

    /// Organizations mentioned
    public var organizations: [String]?
}

/**
 * Topic areas
 */
public struct Topics: Codable, Equatable {

    /// Primary topics
    public var primary: [String]

    /// Secondary topics (optional)
    public var secondary: [String]?
}

// MARK: - Personality V2 Models (Experimental)

/**
 * V2 Personality structure (experimental features)
 */
public struct PersonalityV2: Codable, Equatable {

    /// Big Five traits (detailed)
    public var bigFive: BigFiveTraits?

    /// Linguistic markers
    public var linguisticMarkers: LinguisticMarkers?

    /// Communication style
    public var communicationStyle: CommunicationStyle?

    /// Cognitive patterns
    public var cognitivePatterns: CognitivePatterns?

    /// Emotional patterns
    public var emotionalPatterns: EmotionalPatterns?

    /// Social dynamics
    public var socialDynamics: SocialDynamics?
}

/**
 * Big Five personality traits
 */
public struct BigFiveTraits: Codable, Equatable {

    /// Openness to experience
    public var openness: TraitScore

    /// Conscientiousness
    public var conscientiousness: TraitScore

    /// Extraversion
    public var extraversion: TraitScore

    /// Agreeableness
    public var agreeableness: TraitScore

    /// Neuroticism
    public var neuroticism: TraitScore
}

/**
 * Individual trait score
 */
public struct TraitScore: Codable, Equatable {

    /// Raw score (0.0 - 1.0)
    public var raw: Double

    /// Percentile (0 - 100)
    public var percentile: Int

    /// Confidence interval
    public var confidence: (lower: Double, upper: Double)?

    private enum CodingKeys: String, CodingKey {
        case raw
        case percentile
        case confidence
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        raw = try container.decode(Double.self, forKey: .raw)
        percentile = try container.decode(Int.self, forKey: .percentile)

        if let confidenceData = try? container.decode([Double].self, forKey: .confidence),
           confidenceData.count == 2 {
            confidence = (confidenceData[0], confidenceData[1])
        } else {
            confidence = nil
        }
    }

    public func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(raw, forKey: .raw)
        try container.encode(percentile, forKey: .percentile)

        if let confidence = confidence {
            let confidenceArray = [confidence.lower, confidence.upper]
            try container.encode(confidenceArray, forKey: .confidence)
        }
    }
}

/**
 * Linguistic markers (V2)
 */
public struct LinguisticMarkers: Codable, Equatable {

    /// Vocabulary complexity metrics
    public var vocabulary: VocabularyMetrics?

    /// Grammar patterns
    public var grammar: GrammarPatterns?

    /// Stylistic devices
    public var stylistic: StylisticDevices?
}

/**
 * Vocabulary metrics
 */
public struct VocabularyMetrics: Codable, Equatable {

    /// Type-token ratio
    public var typeTokenRatio: Double

    /// Average word length
    public var avgWordLength: Double

    /// Unique word count
    public var uniqueWordCount: Int

    private enum CodingKeys: String, CodingKey {
        case typeTokenRatio = "type_token_ratio"
        case avgWordLength = "avg_word_length"
        case uniqueWordCount = "unique_word_count"
    }
}

/**
 * Grammar patterns
 */
public struct GrammarPatterns: Codable, Equatable {

    /// Passive voice frequency
    public var passiveVoiceFrequency: Double

    /// Complex sentence frequency
    public var complexSentenceFrequency: Double

    private enum CodingKeys: String, CodingKey {
        case passiveVoiceFrequency = "passive_voice_frequency"
        case complexSentenceFrequency = "complex_sentence_frequency"
    }
}

/**
 * Stylistic devices
 */
public struct StylisticDevices: Codable, Equatable {

    /// Metaphor usage
    public var metaphorUsage: Double

    /// Simile usage
    public var simileUsage: Double

    /// Irony usage
    public var ironyUsage: Double
}

/**
 * Communication style (V2)
 */
public struct CommunicationStyle: Codable, Equatable {

    /// Preferred communication channel
    public var preferredChannel: String?

    /// Response latency preference
    public var responseLatency: ResponseLatency?

    /// Message length preference
    public var messageLength: MessageLength?
}

/**
 * Response latency preference
 */
public enum ResponseLatency: String, Codable {
    case immediate
    case casual
    case thoughtful
    case delayed
}

/**
 * Message length preference
 */
public enum MessageLength: String, Codable {
    case concise
    case moderate
    case detailed
    case extensive
}

/**
 * Cognitive patterns (V2)
 */
public struct CognitivePatterns: Codable, Equatable {

    /// Analytical thinking score
    public var analytical: Double

    /// Concrete thinking score
    public var concrete: Double

    /// Abstract thinking score
    public var abstract: Double
}

/**
 * Emotional patterns (V2)
 */
public struct EmotionalPatterns: Codable, Equatable {

    /// Emotional expressiveness
    public var expressiveness: Double

    /// Emotional stability
    public var stability: Double

    /// Emotional intelligence
    public var empathy: Double
}

/**
 * Social dynamics (V2)
 */
public struct SocialDynamics: Codable, Equatable {

    /// Leadership tendency
    public var leadership: Double

    /// Collaboration tendency
    public var collaboration: Double

    /// Independence
    public var independence: Double
}
