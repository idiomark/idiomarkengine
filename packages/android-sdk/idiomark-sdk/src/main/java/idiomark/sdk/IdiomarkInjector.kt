package idiomark.sdk

import idiomark.sdk.model.*
import kotlin.random.Random

/**
 * Personality injector for adding personality context to text input
 * Uses Idiomark profile data to transform plain text into personality-infused text
 */
class IdiomarkInjector private constructor() {

    companion object {
        @Volatile
        private var INSTANCE: IdiomarkInjector? = null

        /**
         * Get the singleton instance
         */
        fun getInstance(): IdiomarkInjector {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: IdiomarkInjector().also { INSTANCE = it }
            }
        }
    }

    /**
     * Injection configuration options
     */
    data class InjectionConfig(
        val injectEmoji: Boolean = true,
        val modifyPunctuation: Boolean = true,
        val adjustSentenceLength: Boolean = true,
        val addPersonalityPrefix: Boolean = false,
        val addPersonalitySignature: Boolean = false,
        val varyVocabulary: Boolean = false,
        val intensity: Float = 0.5f // 0.0 = minimal, 1.0 = maximum
    )

    /**
     * Inject personality into text
     */
    fun inject(
        text: String,
        profile: IdiomarkFile,
        config: InjectionConfig = InjectionConfig()
    ): String {
        if (text.isBlank()) return text

        var result = text
        val voice = profile.personality.voice
        val patterns = profile.personality.patterns

        // Apply personality-based transformations
        result = adjustTone(result, voice, config)
        result = adjustFormality(result, voice.formality, config)
        result = adjustHumor(result, voice.humor, config)
        result = adjustEnthusiasm(result, voice.enthusiasm, config)
        result = adjustDirectness(result, voice.directness, config)

        if (config.injectEmoji) {
            result = injectEmoji(result, patterns, config)
        }

        if (config.modifyPunctuation) {
            result = modifyPunctuation(result, patterns, config)
        }

        if (config.adjustSentenceLength) {
            result = adjustSentenceLength(result, patterns, config)
        }

        if (config.addPersonalityPrefix) {
            result = addPersonalityPrefix(result, voice, config)
        }

        if (config.addPersonalitySignature) {
            result = addPersonalitySignature(result, voice, config)
        }

        if (config.varyVocabulary) {
            result = varyVocabulary(result, profile, config)
        }

        return result
    }

    /**
     * Inject personality into text with context awareness
     * Considers the conversation context for more natural responses
     */
    fun injectWithContext(
        text: String,
        profile: IdiomarkFile,
        context: InjectionContext,
        config: InjectionConfig = InjectionConfig()
    ): String {
        var result = text

        // First apply standard injections
        result = inject(text, profile, config)

        // Then apply context-aware modifications
        result = adjustForContext(result, context, profile, config)

        return result
    }

    // ===== PRIVATE METHODS =====

    private fun adjustTone(text: String, voice: Voice, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        var result = text

        // Adjust based on primary tone
        when (voice.tone.primary.lowercase()) {
            "casual" -> {
                result = result.replace("\\bI am\\b".toRegex(), "I'm")
                result = result.replace("\\bYou are\\b".toRegex(), "You're")
                result = result.replace("\\bThat is\\b".toRegex(), "That's")
                result = result.replace("\\bit is\\b".toRegex(), "it's")
            }
            "formal", "professional" -> {
                // Keep contractions expanded
                result = result.replace("\\bI'm\\b".toRegex(), "I am")
                result = result.replace("\\bYou're\\b".toRegex(), "You are")
            }
        }

        return result
    }

    private fun adjustFormality(text: String, formality: Double, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        var result = text

        if (formality < 0.3) {
            // Very informal
            result = result.replace("\\bHello\\b".toRegex(), "Hey")
            result = result.replace("\\bGoodbye\\b".toRegex(), "Bye")
            result = result.replace("\\bPlease\\b".toRegex(), "pls")
        } else if (formality > 0.7) {
            // Very formal
            result = result.replace("\\bHey\\b".toRegex(), "Hello")
            result = result.replace("\\bBye\\b".toRegex(), "Goodbye")
            result = result.replace("\\bpls\\b".toRegex(), "please")
        }

        return result
    }

    private fun adjustHumor(text: String, humor: Double, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f || humor < 0.5) return text

        var result = text

        // Add occasional humorous touches
        if (Random.nextFloat() < humor * intensity) {
            // Add lighthearted phrases or jokes
            val humorAdditions = listOf(
                " (just kidding!)",
                " 😄",
                " (had to say it)",
                " 😜"
            )
            if (Random.nextFloat() < 0.3f) {
                result += humorAdditions.random()
            }
        }

        return result
    }

    private fun adjustEnthusiasm(text: String, enthusiasm: Double, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f || enthusiasm < 0.4) return text

        var result = text
        val enthusiasmLevel = (enthusiasm * intensity).toFloat()

        // Add exclamation marks for enthusiastic responses
        if (Random.nextFloat() < enthusiasmLevel && !text.endsWith("!")) {
            result += "!"
        }

        // Add enthusiastic words
        if (Random.nextFloat() < enthusiasmLevel * 0.5f) {
            val enthusiasticWords = listOf(
                "Awesome", "Great", "Fantastic", "Amazing", "Love it", "So good"
            )
            val word = enthusiasticWords.random()
            result = when {
                result.startsWith("I ") -> "$word! $result"
                result.startsWith("Yes") -> "$word! $result"
                else -> result
            }
        }

        return result
    }

    private fun adjustDirectness(text: String, directness: Double, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        var result = text

        if (directness < 0.4) {
            // Less direct - add hedging phrases
            val hedges = listOf(
                "I think ", "Maybe ", "Perhaps ", "It seems like ",
                "I believe ", "I feel like ", "Kinda ", "Sort of "
            )
            if (Random.nextFloat() < (1 - directness) * intensity) {
                val hedge = hedges.random()
                if (!result.startsWith(hedge, ignoreCase = true)) {
                    result = hedge + result[0].lowercaseChar() + result.substring(1)
                }
            }
        }

        return result
    }

    private fun injectEmoji(text: String, patterns: Patterns, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        val emojiUsage = patterns.emojiUsage
        if (emojiUsage.frequency == EmojiFrequency.NONE || emojiUsage.topEmojis.isEmpty()) {
            return text
        }

        var result = text
        val shouldInjectEmoji = when (emojiUsage.frequency) {
            EmojiFrequency.LOW -> Random.nextFloat() < 0.2f * intensity
            EmojiFrequency.MEDIUM -> Random.nextFloat() < 0.5f * intensity
            EmojiFrequency.HIGH -> Random.nextFloat() < 0.8f * intensity
            else -> false
        }

        if (shouldInjectEmoji) {
            val emoji = emojiUsage.topEmojis.random()
            when (emojiUsage.position) {
                "start" -> result = "$emoji $result"
                "mixed" -> {
                    val words = result.split(" ")
                    val insertPos = Random.nextInt(words.size)
                    result = words.take(insertPos).joinToString(" ") + " $emoji " + words.drop(insertPos).joinToString(" ")
                }
                else -> result = "$result$emoji"
            }
        }

        return result
    }

    private fun modifyPunctuation(text: String, patterns: Patterns, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        var result = text
        val punctuation = patterns.punctuation

        // Adjust exclamation marks
        if (Random.nextFloat() < punctuation.exclamationFrequency * intensity) {
            if (!result.endsWith("!") && Random.nextFloat() < 0.3f) {
                result += "!"
            }
        }

        // Adjust question marks
        if (Random.nextFloat() < punctuation.questionFrequency * intensity) {
            if (!result.endsWith("?") && Random.nextFloat() < 0.3f) {
                result += "?"
            }
        }

        // Add ellipsis
        if (punctuation.ellipsisUsage != EllipsisUsage.NONE) {
            val ellipsisChance = when (punctuation.ellipsisUsage) {
                EllipsisUsage.LOW -> 0.1f
                EllipsisUsage.MEDIUM -> 0.3f
                EllipsisUsage.HIGH -> 0.5f
            }
            if (Random.nextFloat() < ellipsisChance * intensity) {
                if (Random.nextFloat() < 0.5f) {
                    result = "..." + result
                } else {
                    result = result + "..."
                }
            }
        }

        return result
    }

    private fun adjustSentenceLength(text: String, patterns: Patterns, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        val targetMean = patterns.sentenceLength.mean
        val sentences = text.split(Regex("(?<=[.!?])\\s+"))
        var result = text

        // If sentences are too short compared to target, combine some
        if (sentences.size > 2 && sentences.map { it.length }.average() < targetMean * 0.7) {
            if (Random.nextFloat() < intensity) {
                val combinedSentences = sentences.zipWithNext().take(1).map { (s1, s2) ->
                    "$s1 $s2"
                }
                if (combinedSentences.isNotEmpty()) {
                    val combined = combinedSentences[0]
                    val remaining = sentences.drop(2).joinToString(" ")
                    result = "$combined $remaining"
                }
            }
        }

        return result
    }

    private fun addPersonalityPrefix(text: String, voice: Voice, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        val prefixes = listOf(
            "You know what? ",
            "Honestly, ",
            "Let me tell you, ",
            "The thing is, ",
            "Look, "
        )

        return if (Random.nextFloat() < 0.3f * intensity) {
            prefixes.random() + text[0].lowercaseChar() + text.substring(1)
        } else {
            text
        }
    }

    private fun addPersonalitySignature(text: String, voice: Voice, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        val signatures = listOf(
            " ~",
            " 👋",
            " ✨",
            " 🚀"
        )

        return if (Random.nextFloat() < 0.3f * intensity) {
            "$text${signatures.random()}"
        } else {
            text
        }
    }

    private fun varyVocabulary(text: String, profile: IdiomarkFile, config: InjectionConfig): String {
        val intensity = config.intensity
        if (intensity <= 0f) return text

        var result = text
        val frequentTerms = profile.personality.knowledge.frequentTerms

        // Occasionally use frequent terms from the profile
        if (frequentTerms.isNotEmpty() && Random.nextFloat() < 0.2f * intensity) {
            val term = frequentTerms.random()
            // Try to naturally insert the term
            if (Random.nextFloat() < 0.5f) {
                result = "$result (${term.lowercase()})"
            }
        }

        return result
    }

    private fun adjustForContext(
        text: String,
        context: InjectionContext,
        profile: IdiomarkFile,
        config: InjectionConfig
    ): String {
        var result = text

        // Adjust based on conversation tone
        if (context.isFormalSetting) {
            result = adjustFormality(result, 0.8, config)
        }

        // Adjust for reply vs new message
        if (context.isReply && context.isFollowUp) {
            // Add conversational markers
            val followUps = listOf(
                "Also, ",
                "By the way, ",
                "And ",
                "Plus "
            )
            if (Random.nextFloat() < 0.3f) {
                result = followUps.random() + result[0].lowercaseChar() + result.substring(1)
            }
        }

        // Adjust for emotional context
        when (context.emotionalContext) {
            EmotionalContext.SAD -> {
                if (profile.personality.voice.empathyMarkers != null ||
                    profile.personality.personalityV2?.emotionalPatterns != null) {
                    // Add empathetic response
                    if (Random.nextFloat() < 0.4f) {
                        result = "I understand. $result"
                    }
                }
            }
            EmotionalContext.EXCITED -> {
                result = adjustEnthusiasm(result, 0.9, config)
            }
            EmotionalContext.ANGRY -> {
                result = adjustDirectness(result, 0.3, config)
            }
            else -> { /* Neutral - no adjustment */ }
        }

        return result
    }
}

/**
 * Context for personality injection
 */
data class InjectionContext(
    val isReply: Boolean = false,
    val isFollowUp: Boolean = false,
    val isFormalSetting: Boolean = false,
    val emotionalContext: EmotionalContext = EmotionalContext.NEUTRAL,
    val conversationHistory: List<String> = emptyList(),
    val topicHints: List<String> = emptyList()
)

enum class EmotionalContext {
    NEUTRAL,
    EXCITED,
    SAD,
    ANGRY,
    FRUSTRATED,
    HAPPY,
    ANXIOUS
}
