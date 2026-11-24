/**
 * Idiomark Personality Injector
 *
 * Text processing service that injects personality traits into text
 * Handles tone adjustment, emoji insertion, and pattern matching
 */

import Foundation
import NaturalLanguage

// MARK: - Injector Configuration

/**
 * Configuration for personality injection
 */
public struct IdiomarkInjectorConfig {

    /// Injection strength (0.0 - 1.0)
    public var strength: Double

    /// Preserve original formatting
    public var preserveFormatting: Bool

    /// Enable emoji injection
    public var enableEmoji: Bool

    /// Enable punctuation adjustment
    public var enablePunctuation: Bool

    /// Enable capitalization patterns
    public var enableCapitalization: Bool

    /**
     * Default configuration
     */
    public static let `default` = IdiomarkInjectorConfig(
        strength: 0.7,
        preserveFormatting: true,
        enableEmoji: true,
        enablePunctuation: true,
        enableCapitalization: true
    )

    /**
     * Subtle configuration
     */
    public static let subtle = IdiomarkInjectorConfig(
        strength: 0.3,
        preserveFormatting: true,
        enableEmoji: true,
        enablePunctuation: true,
        enableCapitalization: false
    )

    /**
     * Strong configuration
     */
    public static let strong = IdiomarkInjectorConfig(
        strength: 1.0,
        preserveFormatting: false,
        enableEmoji: true,
        enablePunctuation: true,
        enableCapitalization: true
    )
}

// MARK: - Personality Injector

/**
 * Main personality injector service
 *
 * Analyzes input text and applies personality traits
 * to create output text that matches the target personality.
 */
public class IdiomarkInjector {

    // MARK: - Properties

    private let config: IdiomarkInjectorConfig
    private let personality: Personality

    // MARK: - Initialization

    /**
     * Initialize injector with personality
     * - Parameters:
     *   - personality: Personality profile to inject
     *   - config: Injection configuration
     */
    public init(
        personality: Personality,
        config: IdiomarkInjectorConfig = .default
    ) {
        self.personality = personality
        self.config = config
    }

    // MARK: - Main Injection Method

    /**
     * Inject personality into text
     * - Parameter text: Input text to process
     * - Returns: Text with personality applied
     */
    public func inject(into text: String) -> String {
        var result = text

        // Apply transformations based on config
        if config.enablePunctuation {
            result = applyPunctuation(to: result)
        }

        if config.enableEmoji {
            result = applyEmoji(to: result)
        }

        if config.enableCapitalization {
            result = applyCapitalization(to: result)
        }

        result = applyTone(to: result)
        result = applyFormality(to: result)

        return result
    }

    /**
     * Generate a response with personality
     * - Parameter input: Input message to respond to
     * - Returns: Generated response with personality
     */
    public func generateResponse(to input: String) -> String {
        // Analyze input
        let analysis = analyzeInput(input)

        // Generate base response
        var response = generateBaseResponse(to: input, analysis: analysis)

        // Apply personality
        response = inject(into: response)

        return response
    }

    /**
     * Batch inject personality into multiple texts
     * - Parameter texts: Array of input texts
     * - Returns: Array of processed texts
     */
    public func batchInject(into texts: [String]) -> [String] {
        return texts.map { inject(into: $0) }
    }

    // MARK: - Text Analysis

    /**
     * Analyze input text characteristics
     */
    private func analyzeInput(_ text: String) -> TextAnalysis {
        let tokenizer = NLTokenizer(unit: .word)
        tokenizer.string = text

        var words: [String] = []
        var sentenceCount = 0

        tokenizer.enumerateTokens(in: text.startIndex..<text.endIndex) { tokenRange, _ in
            let word = String(text[tokenRange])
            words.append(word)
            return true
        }

        // Count sentences
        let sentenceTokenizer = NLTokenizer(unit: .sentence)
        sentenceTokenizer.string = text
        sentenceTokenizer.enumerateTokens(in: text.startIndex..<text.endIndex) { _, _ in
            sentenceCount += 1
            return true
        }

        // Calculate statistics
        let avgWordLength = words.isEmpty ? 0 : words.reduce(0) { $0 + $1.count } / Double(words.count)
        let avgSentenceLength = sentenceCount > 0 ? Double(words.count) / Double(sentenceCount) : 0

        // Detect sentiment
        let tagger = NLTagger(tagSchemes: [.sentimentScore])
        tagger.string = text
        let (sentiment, _) = tagger.tag(at: text.startIndex, unit: .paragraph, scheme: .sentimentScore)

        return TextAnalysis(
            wordCount: words.count,
            sentenceCount: sentenceCount,
            avgWordLength: avgWordLength,
            avgSentenceLength: avgSentenceLength,
            sentiment: sentiment?.rawValue ?? "0"
        )
    }

    // MARK: - Response Generation

    /**
     * Generate base response before personality injection
     */
    private func generateBaseResponse(to input: String, analysis: TextAnalysis) -> String {
        // This is a simplified implementation
        // In production, this would use an AI model for generation

        let inputSentiment = Double(analysis.sentiment) ?? 0

        // Generate response based on input sentiment and personality
        var response = ""

        if inputSentiment < -0.3 {
            // Negative input
            response = generateEmpathicResponse()
        } else if inputSentiment > 0.3 {
            // Positive input
            response = generateEnthusiasticResponse()
        } else {
            // Neutral input
            response = generateNeutralResponse()
        }

        // Adjust length based on personality patterns
        let targetLength = personality.patterns.sentenceLength.mean
        let currentLength = Double(response.split(separator: " ").count)

        if currentLength < targetLength * 0.8 {
            // Too short, elaborate
            response = elaborate(response)
        } else if currentLength > targetLength * 1.2 {
            // Too long, condense
            response = condense(response)
        }

        return response
    }

    // MARK: - Personality Transformations

    /**
     * Apply tone transformations
     */
    private func applyTone(to text: String) -> String {
        var result = text
        let primaryTone = personality.voice.tone.primary.lowercased()

        // Tone-specific transformations
        switch primaryTone {
        case "professional", "formal":
            result = formalize(result)

        case "casual", "friendly":
            result = casualize(result)

        case "enthusiastic", "excited":
            result = energize(result)

        case "sarcastic", "witty":
            result = addWit(result)

        case "empathetic", "caring":
            result = addEmpathy(result)

        default:
            break
        }

        // Apply secondary tone if present
        if let secondaryTone = personality.voice.tone.secondary {
            let secondary = secondaryTone.lowercased()
            // Apply secondary tone at reduced strength
            result = applySecondaryTone(secondary, to: result)
        }

        return result
    }

    /**
     * Apply formality level
     */
    private func applyFormality(to text: String) -> String {
        let formality = personality.voice.formality

        if formality > 0.7 {
            // More formal
            return formalize(text)
        } else if formality < 0.3 {
            // Less formal
            return casualize(text)
        }

        return text
    }

    /**
     * Apply punctuation patterns
     */
    private func applyPunctuation(to text: String) -> String {
        var result = text

        let exclamationFreq = personality.patterns.punctuation.exclamationFrequency
        let questionFreq = personality.patterns.punctuation.questionFrequency

        // Add exclamation marks
        if exclamationFreq > 0.5 {
            // Replace some periods with exclamation marks
            let replacementChance = Int(exclamationFreq * 100)
            result = result.replacingOccurrences(
                of: "\\.",
                with: "!",
                options: .regularExpression,
                range: nil,
                // Randomly replace based on frequency
                // This is simplified - in production you'd want more sophisticated logic
                count: nil
            )
        }

        // Add question marks
        if questionFreq > 0.5 {
            // Some statements become questions
            if result.hasSuffix(".") {
                if Int.random(in: 1...100) < Int(questionFreq * 100) {
                    result = String(result.dropLast()) + "?"
                }
            }
        }

        // Apply ellipsis usage
        switch personality.patterns.punctuation.ellipsisUsage {
        case .low:
            // Remove some ellipses
            result = result.replacingOccurrences(of: "...", with: ".")

        case .medium:
            // Keep existing ellipses

        case .high:
            // Add ellipses for dramatic effect
            if Int.random(in: 1...100) < 30 {
                let insertPoint = result.index(result.endIndex, offsetBy: -1)
                result.insert(contentsOf: "...", at: insertPoint)
            }

        case .none:
            break
        }

        return result
    }

    /**
     * Apply emoji patterns
     */
    private func applyEmoji(to text: String) -> String {
        guard !personality.patterns.emojiUsage.topEmojis.isEmpty else {
            return text
        }

        var result = text

        switch personality.patterns.emojiUsage.frequency {
        case .none:
            return result

        case .low:
            // Add emoji to ~10% of messages
            if Int.random(in: 1...100) < 10 {
                result = appendEmoji(to: result)
            }

        case .medium:
            // Add emoji to ~50% of messages
            if Int.random(in: 1...100) < 50 {
                result = appendEmoji(to: result)
            }

        case .high:
            // Add multiple emojis
            result = appendEmoji(to: result)
            if Int.random(in: 1...100) < 50 {
                result = appendEmoji(to: result)
            }
        }

        return result
    }

    /**
     * Apply capitalization patterns
     */
    private func applyCapitalization(to text: String) -> String {
        guard let capitalization = personality.patterns.capitalization else {
            return text
        }

        var result = text

        // Apply all caps frequency
        if capitalization.allCapsFrequency > 0.1 {
            let words = result.split(separator: " ")
            let capitalizeCount = Int(Double(words.count) * capitalization.allCapsFrequency)

            for _ in 0..<capitalizeCount {
                let index = Int.random(in: 0..<words.count)
                words[index] = words[index].uppercased()
            }

            result = words.joined(separator: " ")
        }

        // Apply random caps if enabled
        if capitalization.randomCaps {
            let words = result.split(separator: " ")
            for i in 0..<words.count {
                if Int.random(in: 1...100) < 20 {
                    // Randomly capitalize some letters
                    let word = words[i]
                    let chars = Array(word)
                    var newChars = chars.map { char in
                        Int.random(in: 1...100) < 50 ? char.uppercased() : char.lowercased()
                    }
                    words[i] = String(newChars)
                }
            }
            result = words.joined(separator: " ")
        }

        return result
    }

    // MARK: - Helper Methods

    private func formalize(_ text: String) -> String {
        // Remove contractions
        var result = text
            .replacingOccurrences(of: "can't", with: "cannot")
            .replacingOccurrences(of: "won't", with: "will not")
            .replacingOccurrences(of: "n't", with: " not")
            .replacingOccurrences(of: "'ve", with: " have")
            .replacingOccurrences(of: "'ll", with: " will")
            .replacingOccurrences(of: "'re", with: " are")
            .replacingOccurrences(of: "'m", with: " am")

        // Replace informal words with formal ones
        let formalReplacements = [
            "yeah": "yes",
            "okay": "acceptable",
            "cool": "excellent",
            "stuff": "items",
            "things": "aspects",
            "kinda": "somewhat",
            "gonna": "going to",
            "wanna": "want to",
            "gotta": "must"
        ]

        for (informal, formal) in formalReplacements {
            result = result.replacingOccurrences(
                of: informal,
                with: formal,
                options: .caseInsensitive
            )
        }

        return result
    }

    private func casualize(_ text: String) -> String {
        // Add contractions
        var result = text
            .replacingOccurrences(of: "cannot", with: "can't")
            .replacingOccurrences(of: "will not", with: "won't")
            .replacingOccurrences(of: " going to", with: " gonna")
            .replacingOccurrences(of: " want to", with: " wanna")
            .replacingOccurrences(of: " got to", with: " gotta")

        return result
    }

    private func energize(_ text: String) -> String {
        let enthusiasm = personality.voice.enthusiasm

        // Add exclamation marks based on enthusiasm level
        if enthusiasm > 0.7 {
            return text.replacingOccurrences(
                of: "!$",
                with: "!!!",
                options: .regularExpression
            )
        } else if enthusiasm > 0.4 {
            return text.replacingOccurrences(
                of: "!$",
                with: "!!",
                options: .regularExpression
            )
        }

        return text
    }

    private func addWit(_ text: String) -> String {
        // Add subtle wit - this is simplified
        let sarcasm = personality.voice.sarcasm

        if sarcasm > 0.7 && Int.random(in: 1...100) < 30 {
            // Add rhetorical question or ironic statement
            return text + ", if you know what I mean."
        }

        return text
    }

    private func addEmpathy(_ text: String) -> String {
        // Add empathetic markers
        let empatheticPrefixes = [
            "I understand, ",
            "I hear you, ",
            "That makes sense, "
        ]

        if Int.random(in: 1...100) < 40 {
            let prefix = empatheticPrefixes.randomElement() ?? ""
            return prefix + text.lowercased()
        }

        return text
    }

    private func applySecondaryTone(_ tone: String, to text: String) -> String {
        // Apply secondary tone at reduced strength
        // This is a simplified implementation
        return text
    }

    private func appendEmoji(to text: String) -> String {
        guard let emoji = personality.patterns.emojiUsage.topEmojis.randomElement() else {
            return text
        }

        let position = personality.patterns.emojiUsage.position ?? .end

        switch position {
        case .start:
            return emoji + " " + text

        case .end:
            return text + " " + emoji

        case .mixed:
            if Int.random(in: 1...100) < 50 {
                return emoji + " " + text
            } else {
                return text + " " + emoji
            }
        }
    }

    private func elaborate(_ text: String) -> String {
        // Add elaboration to short responses
        let elaborations = [
            " in my experience",
            " generally speaking",
            " from what I've seen"
        ]

        if let elaboration = elaborations.randomElement() {
            return text + elaboration + "."
        }

        return text
    }

    private func condense(_ text: String) -> String {
        // Remove unnecessary words
        return text
            .replacingOccurrences(of: " really ", with: " ")
            .replacingOccurrences(of: " very ", with: " ")
            .replacingOccurrences(of: " just ", with: " ")
    }

    private func generateEmpathicResponse() -> String {
        let responses = [
            "I understand how you feel about that.",
            "That sounds challenging.",
            "I can see why that would be important to you.",
            "Thanks for sharing that with me."
        ]

        return responses.randomElement() ?? "I understand."
    }

    private func generateEnthusiasticResponse() -> String {
        let responses = [
            "That's great to hear!",
            "I love that!",
            "Excellent!",
            "That's fantastic!"
        ]

        return responses.randomElement() ?? "That's great!"
    }

    private func generateNeutralResponse() -> String {
        let responses = [
            "I see.",
            "Got it.",
            "Understood.",
            "Okay."
        ]

        return responses.randomElement() ?? "I see."
    }
}

// MARK: - Supporting Types

/**
 * Text analysis results
 */
private struct TextAnalysis {
    var wordCount: Int
    var sentenceCount: Int
    var avgWordLength: Double
    var avgSentenceLength: Double
    var sentiment: String
}

// MARK: - Injection Result

/**
 * Result of personality injection
 */
public struct InjectionResult {

    /// Original text
    public let original: String

    /// Processed text
    public let processed: String

    /// Changes made
    public let changes: [InjectionChange]

    /// Confidence in the injection
    public let confidence: Double
}

/**
 * Individual injection change
 */
public struct InjectionChange {

    /// Type of change
    public let type: ChangeType

    /// Original text segment
    public let original: String

    /// Modified text segment
    public let modified: String

    /// Position in text
    public let range: Range<String.Index>

    /**
     * Change type
     */
    public enum ChangeType {
        case punctuation
        case emoji
        case capitalization
        case tone
        case formality
    }
}
