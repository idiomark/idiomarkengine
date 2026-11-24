package idiomark.sdk.model

import android.os.Parcelable
import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass
import kotlinx.parcelize.Parcelize

/**
 * Personality V2 - Experimental/Beta features
 * Contains advanced personality dimensions based on psycholinguistics research
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class PersonalityV2(
    @Json(name = "big_five")
    val bigFive: BigFiveTraits? = null,

    @Json(name = "linguistic_markers")
    val linguisticMarkers: LinguisticMarkers? = null,

    @Json(name = "communication_style")
    val communicationStyle: CommunicationStyle? = null,

    @Json(name = "cognitive_patterns")
    val cognitivePatterns: CognitivePatterns? = null,

    @Json(name = "emotional_patterns")
    val emotionalPatterns: EmotionalPatterns? = null,

    @Json(name = "social_dynamics")
    val socialDynamics: SocialDynamics? = null,

    @Json(name = "_meta")
    val meta: PersonalityV2Meta? = null
) : Parcelable {

    /**
     * Check if this V2 profile has any populated fields
     */
    fun hasData(): Boolean {
        return bigFive != null ||
                linguisticMarkers != null ||
                communicationStyle != null ||
                cognitivePatterns != null ||
                emotionalPatterns != null ||
                socialDynamics != null
    }

    /**
     * Get all populated V2 field names
     */
    fun getPopulatedFields(): List<String> {
        val fields = mutableListOf<String>()
        if (bigFive != null) fields.add("big_five")
        if (linguisticMarkers != null) fields.add("linguistic_markers")
        if (communicationStyle != null) fields.add("communication_style")
        if (cognitivePatterns != null) fields.add("cognitive_patterns")
        if (emotionalPatterns != null) fields.add("emotional_patterns")
        if (socialDynamics != null) fields.add("social_dynamics")
        return fields
    }
}

/**
 * Big Five personality traits (OCEAN model)
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class BigFiveTraits(
    @Json(name = "openness")
    val openness: Double,

    @Json(name = "conscientiousness")
    val conscientiousness: Double,

    @Json(name = "extraversion")
    val extraversion: Double,

    @Json(name = "agreeableness")
    val agreeableness: Double,

    @Json(name = "neuroticism")
    val neuroticism: Double,

    @Json(name = "confidence")
    val confidence: Double
) : Parcelable

/**
 * Linguistic markers from psycholinguistics research
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class LinguisticMarkers(
    @Json(name = "pronouns")
    val pronouns: Pronouns? = null,

    @Json(name = "hedging")
    val hedging: Hedging? = null,

    @Json(name = "absolutist_language")
    val absolutistLanguage: AbsolutistLanguage? = null,

    @Json(name = "concreteness")
    val concreteness: Concreteness? = null
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Pronouns(
        @Json(name = "first_person_singular")
        val firstPersonSingular: Double,

        @Json(name = "first_person_plural")
        val firstPersonPlural: Double,

        @Json(name = "second_person")
        val secondPerson: Double
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Hedging(
        @Json(name = "frequency")
        val frequency: HedgingFrequency,

        @Json(name = "common_hedges")
        val commonHedges: List<String>,

        @Json(name = "confidence")
        val confidence: Double
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class AbsolutistLanguage(
        @Json(name = "frequency")
        val frequency: Double,

        @Json(name = "common_absolutes")
        val commonAbsolutes: List<String>
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Concreteness(
        @Json(name = "score")
        val score: Double,

        @Json(name = "confidence")
        val confidence: Double
    ) : Parcelable
}

enum class HedgingFrequency {
    LOW,
    MEDIUM,
    HIGH;

    companion object {
        fun fromString(value: String): HedgingFrequency {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: LOW
        }
    }
}

/**
 * Communication style patterns
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class CommunicationStyle(
    @Json(name = "question_frequency")
    val questionFrequency: Double,

    @Json(name = "self_disclosure")
    val selfDisclosure: Double,

    @Json(name = "task_vs_social")
    val taskVsSocial: Double,

    @Json(name = "conflict_approach")
    val conflictApproach: ConflictApproach,

    @Json(name = "explanation_style")
    val explanationStyle: ExplanationStyle,

    @Json(name = "response_pattern")
    val responsePattern: ResponsePattern? = null
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class ResponsePattern(
        @Json(name = "average_delay_seconds")
        val averageDelaySeconds: Double? = null,

        @Json(name = "burst_frequency")
        val burstFrequency: Double? = null
    ) : Parcelable
}

enum class ConflictApproach {
    DIRECT,
    DIPLOMATIC,
    AVOIDANT,
    COLLABORATIVE,
    COMPETITIVE;

    companion object {
        fun fromString(value: String): ConflictApproach {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: DIRECT
        }
    }
}

enum class ExplanationStyle {
    TERSE,
    CONCISE,
    BALANCED,
    DETAILED,
    COMPREHENSIVE;

    companion object {
        fun fromString(value: String): ExplanationStyle {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: BALANCED
        }
    }
}

/**
 * Cognitive patterns and thinking style
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class CognitivePatterns(
    @Json(name = "thinking_style")
    val thinkingStyle: ThinkingStyle,

    @Json(name = "decision_making")
    val decisionMaking: DecisionMaking,

    @Json(name = "information_processing")
    val informationProcessing: InformationProcessing,

    @Json(name = "learning_preference")
    val learningPreference: LearningPreference,

    @Json(name = "problem_solving")
    val problemSolving: ProblemSolving
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class ProblemSolving(
        @Json(name = "structured")
        val structured: Boolean? = null,

        @Json(name = "iterative")
        val iterative: Boolean? = null,

        @Json(name = "lateral")
        val lateral: Boolean? = null
    ) : Parcelable
}

enum class ThinkingStyle {
    ANALYTICAL,
    INTUITIVE,
    CREATIVE,
    PRAGMATIC,
    SCIENTIFIC,
    ARTISTIC;

    companion object {
        fun fromString(value: String): ThinkingStyle {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: PRAGMATIC
        }
    }
}

enum class DecisionMaking {
    QUICK,
    DELIBERATE,
    COLLABORATIVE,
    DATA_DRIVEN,
    GUT_INSTINCT;

    companion object {
        fun fromString(value: String): DecisionMaking {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: DELIBERATE
        }
    }
}

enum class InformationProcessing {
    DETAILED,
    BIG_PICTURE,
    SYNTHESIZING,
    FILTERING;

    companion object {
        fun fromString(value: String): InformationProcessing {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: BALANCED
        }
    }
}

enum class LearningPreference {
    THEORETICAL,
    HANDS_ON,
    OBSERVATIONAL,
    EXPERIMENTAL,
    COLLABORATIVE;

    companion object {
        fun fromString(value: String): LearningPreference {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: HANDS_ON
        }
    }
}

/**
 * Emotional patterns
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class EmotionalPatterns(
    @Json(name = "baseline_tone")
    val baselineTone: BaselineTone,

    @Json(name = "expressiveness")
    val expressiveness: Double,

    @Json(name = "emotional_contagion")
    val emotionalContagion: Double,

    @Json(name = "stress_indicators")
    val stressIndicators: List<String>? = null,

    @Json(name = "excitement_indicators")
    val excitementIndicators: List<String>? = null,

    @Json(name = "emotion_word_diversity")
    val emotionWordDiversity: EmotionWordDiversity,

    @Json(name = "empathy_markers")
    val empathyMarkers: EmpathyMarkers? = null
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class EmpathyMarkers(
        @Json(name = "perspective_taking")
        val perspectiveTaking: Double,

        @Json(name = "validation_responses")
        val validationResponses: Double
    ) : Parcelable
}

enum class BaselineTone {
    OPTIMISTIC,
    NEUTRAL,
    REALISTIC,
    PESSIMISTIC,
    SKEPTICAL;

    companion object {
        fun fromString(value: String): BaselineTone {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: NEUTRAL
        }
    }
}

enum class EmotionWordDiversity {
    LOW,
    MEDIUM,
    HIGH;

    companion object {
        fun fromString(value: String): EmotionWordDiversity {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: MEDIUM
        }
    }
}

/**
 * Social dynamics
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class SocialDynamics(
    @Json(name = "leadership_style")
    val leadershipStyle: LeadershipStyle,

    @Json(name = "status_orientation")
    val statusOrientation: Double,

    @Json(name = "ingroup_signals")
    val ingroupSignals: IngroupSignals? = null,

    @Json(name = "humor_targets")
    val humorTargets: HumorTargets? = null,

    @Json(name = "community_engagement")
    val communityEngagement: CommunityEngagement? = null
) : Parcelable {

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class IngroupSignals(
        @Json(name = "jargon")
        val jargon: List<String>,

        @Json(name = "cultural_references")
        val culturalReferences: List<String>,

        @Json(name = "community_phrases")
        val communityPhrases: List<String>
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class HumorTargets(
        @Json(name = "self_deprecating")
        val selfDeprecating: Boolean,

        @Json(name = "targets_others")
        val targetsOthers: Boolean,

        @Json(name = "targets_situations")
        val targetsSituations: Boolean,

        @Json(name = "targets_absurd")
        val targetsAbsurd: Boolean,

        @Json(name = "taboo_topics")
        val tabooTopics: List<String>
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class CommunityEngagement(
        @Json(name = "helping_behavior")
        val helpingBehavior: Double,

        @Json(name = "mentoring")
        val mentoring: Double,

        @Json(name = "conflict_mediation")
        val conflictMediation: Double
    ) : Parcelable
}

enum class LeadershipStyle {
    DIRECTIVE,
    COLLABORATIVE,
    SUPPORTIVE,
    DELEGATIVE,
    SITUATIONAL;

    companion object {
        fun fromString(value: String): LeadershipStyle {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: COLLABORATIVE
        }
    }
}

/**
 * Metadata for V2 personality data
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class PersonalityV2Meta(
    @Json(name = "populated_fields")
    val populatedFields: List<String>,

    @Json(name = "field_confidence")
    val fieldConfidence: Map<String, Double>,

    @Json(name = "field_sources")
    val fieldSources: Map<String, String>,

    @Json(name = "analyzed_at")
    val analyzedAt: String? = null,

    @Json(name = "analyzer_version")
    val analyzerVersion: String? = null
) : Parcelable
