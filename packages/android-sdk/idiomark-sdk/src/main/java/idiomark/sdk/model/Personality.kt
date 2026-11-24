package idiomark.sdk.model

import android.os.Parcelable
import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass
import kotlinx.parcelize.Parcelize

/**
 * Personality data structure (V1 - Stable)
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class Personality(
    @Json(name = "voice")
    val voice: Voice,

    @Json(name = "patterns")
    val patterns: Patterns,

    @Json(name = "domains")
    val domains: List<Domain>,

    @Json(name = "values")
    val values: List<Value>,

    @Json(name = "knowledge")
    val knowledge: Knowledge
) : Parcelable {

    fun validate(): List<ValidationError> {
        val errors = mutableListOf<ValidationError>()

        // Validate voice values are in range [0, 1]
        if (voice.formality !in 0.0..1.0) {
            errors.add(
                ValidationError(
                    field = "personality.voice.formality",
                    message = "Formality must be between 0.0 and 1.0, got ${voice.formality}",
                    code = "OUT_OF_RANGE"
                )
            )
        }

        if (voice.humor !in 0.0..1.0) {
            errors.add(
                ValidationError(
                    field = "personality.voice.humor",
                    message = "Humor must be between 0.0 and 1.0, got ${voice.humor}",
                    code = "OUT_OF_RANGE"
                )
            )
        }

        if (voice.sarcasm !in 0.0..1.0) {
            errors.add(
                ValidationError(
                    field = "personality.voice.sarcasm",
                    message = "Sarcasm must be between 0.0 and 1.0, got ${voice.sarcasm}",
                    code = "OUT_OF_RANGE"
                )
            )
        }

        if (voice.enthusiasm !in 0.0..1.0) {
            errors.add(
                ValidationError(
                    field = "personality.voice.enthusiasm",
                    message = "Enthusiasm must be between 0.0 and 1.0, got ${voice.enthusiasm}",
                    code = "OUT_OF_RANGE"
                )
            )
        }

        if (voice.directness !in 0.0..1.0) {
            errors.add(
                ValidationError(
                    field = "personality.voice.directness",
                    message = "Directness must be between 0.0 and 1.0, got ${voice.directness}",
                    code = "OUT_OF_RANGE"
                )
            )
        }

        // Validate optional Big Five traits
        voice.openness?.let {
            if (it !in 0.0..1.0) {
                errors.add(
                    ValidationError(
                        field = "personality.voice.openness",
                        message = "Openness must be between 0.0 and 1.0, got $it",
                        code = "OUT_OF_RANGE"
                    )
                )
            }
        }

        voice.conscientiousness?.let {
            if (it !in 0.0..1.0) {
                errors.add(
                    ValidationError(
                        field = "personality.voice.conscientiousness",
                        message = "Conscientiousness must be between 0.0 and 1.0, got $it",
                        code = "OUT_OF_RANGE"
                    )
                )
            }
        }

        voice.extraversion?.let {
            if (it !in 0.0..1.0) {
                errors.add(
                    ValidationError(
                        field = "personality.voice.extraversion",
                        message = "Extraversion must be between 0.0 and 1.0, got $it",
                        code = "OUT_OF_RANGE"
                    )
                )
            }
        }

        voice.agreeableness?.let {
            if (it !in 0.0..1.0) {
                errors.add(
                    ValidationError(
                        field = "personality.voice.agreeableness",
                        message = "Agreeableness must be between 0.0 and 1.0, got $it",
                        code = "OUT_OF_RANGE"
                    )
                )
            }
        }

        voice.neuroticism?.let {
            if (it !in 0.0..1.0) {
                errors.add(
                    ValidationError(
                        field = "personality.voice.neuroticism",
                        message = "Neuroticism must be between 0.0 and 1.0, got $it",
                        code = "OUT_OF_RANGE"
                    )
                )
            }
        }

        return errors
    }

    companion object {
        fun createDefault() = Personality(
            voice = Voice(
                tone = Voice.Tone(
                    primary = "neutral",
                    secondary = null,
                    confidence = 0.5
                ),
                formality = 0.5,
                humor = 0.5,
                sarcasm = 0.0,
                enthusiasm = 0.5,
                directness = 0.5
            ),
            patterns = Patterns(
                sentenceLength = Patterns.SentenceLength(
                    mean = 10.0,
                    stddev = 3.0
                ),
                paragraphLength = null,
                emojiUsage = Patterns.EmojiUsage(
                    frequency = EmojiFrequency.LOW,
                    topEmojis = emptyList(),
                    position = null
                ),
                punctuation = Patterns.Punctuation(
                    exclamationFrequency = 0.1,
                    questionFrequency = 0.1,
                    ellipsisUsage = EllipsisUsage.LOW
                ),
                capitalization = null
            ),
            domains = emptyList(),
            values = emptyList(),
            knowledge = Knowledge(
                frequentTerms = emptyList(),
                mentions = Knowledge.Mentions(),
                topics = Knowledge.Topics(
                    primary = emptyList(),
                    secondary = null
                )
            )
        )
    }
}

/**
 * Voice characteristics
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class Voice(
    @Json(name = "tone")
    val tone: Tone,

    @Json(name = "formality")
    val formality: Double,

    @Json(name = "humor")
    val humor: Double,

    @Json(name = "sarcasm")
    val sarcasm: Double,

    @Json(name = "enthusiasm")
    val enthusiasm: Double,

    @Json(name = "directness")
    val directness: Double,

    @Json(name = "openness")
    val openness: Double? = null,

    @Json(name = "conscientiousness")
    val conscientiousness: Double? = null,

    @Json(name = "extraversion")
    val extraversion: Double? = null,

    @Json(name = "agreeableness")
    val agreeableness: Double? = null,

    @Json(name = "neuroticism")
    val neuroticism: Double? = null
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Tone(
        @Json(name = "primary")
        val primary: String,

        @Json(name = "secondary")
        val secondary: String?,

        @Json(name = "confidence")
        val confidence: Double
    ) : Parcelable
}

/**
 * Linguistic patterns
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class Patterns(
    @Json(name = "sentence_length")
    val sentenceLength: SentenceLength,

    @Json(name = "paragraph_length")
    val paragraphLength: ParagraphLength? = null,

    @Json(name = "emoji_usage")
    val emojiUsage: EmojiUsage,

    @Json(name = "punctuation")
    val punctuation: Punctuation,

    @Json(name = "capitalization")
    val capitalization: Capitalization? = null,

    @Json(name = "liwc_categories")
    val liwcCategories: LIWCCategories? = null
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class SentenceLength(
        @Json(name = "mean")
        val mean: Double,

        @Json(name = "stddev")
        val stddev: Double
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class ParagraphLength(
        @Json(name = "mean")
        val mean: Double,

        @Json(name = "stddev")
        val stddev: Double
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class EmojiUsage(
        @Json(name = "frequency")
        val frequency: EmojiFrequency,

        @Json(name = "top_emojis")
        val topEmojis: List<String>,

        @Json(name = "position")
        val position: EmojiPosition? = null
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Punctuation(
        @Json(name = "exclamation_frequency")
        val exclamationFrequency: Double,

        @Json(name = "question_frequency")
        val questionFrequency: Double,

        @Json(name = "ellipsis_usage")
        val ellipsisUsage: EllipsisUsage
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Capitalization(
        @Json(name = "all_caps_frequency")
        val allCapsFrequency: Double,

        @Json(name = "random_caps")
        val randomCaps: Boolean
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class LIWCCategories(
        @Json(name = "first_person_singular")
        val firstPersonSingular: Double,

        @Json(name = "first_person_plural")
        val firstPersonPlural: Double,

        @Json(name = "third_person")
        val thirdPerson: Double,

        @Json(name = "positive_emotion")
        val positiveEmotion: Double,

        @Json(name = "negative_emotion")
        val negativeEmotion: Double,

        @Json(name = "cognitive_process")
        val cognitiveProcess: Double,

        @Json(name = "social_words")
        val socialWords: Double,

        @Json(name = "work_words")
        val workWords: Double,

        @Json(name = "achievement_words")
        val achievementWords: Double,

        @Json(name = "articles")
        val articles: Double,

        @Json(name = "long_words")
        val longWords: Double
    ) : Parcelable
}

/**
 * Emoji frequency enum
 */
enum class EmojiFrequency {
    NONE,
    LOW,
    MEDIUM,
    HIGH;

    companion object {
        fun fromString(value: String): EmojiFrequency {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: LOW
        }
    }
}

/**
 * Emoji position enum
 */
enum class EmojiPosition {
    START,
    END,
    MIXED;

    companion object {
        fun fromString(value: String): EmojiPosition {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: END
        }
    }
}

/**
 * Ellipsis usage enum
 */
enum class EllipsisUsage {
    NONE,
    LOW,
    MEDIUM,
    HIGH;

    companion object {
        fun fromString(value: String): EllipsisUsage {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: LOW
        }
    }
}

/**
 * Domain expertise
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class Domain(
    @Json(name = "name")
    val name: String,

    @Json(name = "confidence")
    val confidence: Double,

    @Json(name = "evidence")
    val evidence: List<String>? = null
) : Parcelable

/**
 * Value statements
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class Value(
    @Json(name = "name")
    val name: String,

    @Json(name = "sentiment")
    val sentiment: ValueSentiment,

    @Json(name = "confidence")
    val confidence: Double
) : Parcelable

enum class ValueSentiment {
    POSITIVE,
    NEGATIVE,
    NEUTRAL;

    companion object {
        fun fromString(value: String): ValueSentiment {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: NEUTRAL
        }
    }
}

/**
 * Knowledge base
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class Knowledge(
    @Json(name = "frequent_terms")
    val frequentTerms: List<String>,

    @Json(name = "mentions")
    val mentions: Mentions,

    @Json(name = "topics")
    val topics: Topics
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Mentions(
        @Json(name = "people")
        val people: List<String>? = null,

        @Json(name = "projects")
        val projects: List<String>? = null,

        @Json(name = "organizations")
        val organizations: List<String>? = null
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Topics(
        @Json(name = "primary")
        val primary: List<String>,

        @Json(name = "secondary")
        val secondary: List<String>? = null
    ) : Parcelable
}
