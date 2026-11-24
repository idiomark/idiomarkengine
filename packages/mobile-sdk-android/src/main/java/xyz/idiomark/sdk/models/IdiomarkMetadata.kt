/**
 * Idiomark Metadata Model
 *
 * Metadata associated with a Idiomark file
 */

package xyz.idiomark.sdk.models

import com.google.gson.annotations.SerializedName

/**
 * Idiomark metadata model
 */
data class IdiomarkMetadata {

    /**
     * Entity type (human, brand, bot, fictional)
     */
    @SerializedName("entity")
    var entity: IdiomarkEntityType,

    /**
     * Sources used for extraction
     */
    @SerializedName("sources")
    var sources: List<String>?,

    /**
     * When this profile was extracted
     */
    @SerializedName("extractedAt")
    var extractedAt: java.util.Date?,

    /**
     * Sample size used for extraction
     */
    @SerializedName("sampleSize")
    var sampleSize: Int?,

    /**
     * Platform that extracted this profile
     */
    @SerializedName("extractor")
    var extractor: String?,

    /**
     * When this profile was last updated
     */
    @SerializedName("updatedAt")
    var updatedAt: java.util.Date?
}

/**
 * Entity type
 */
enum class IdiomarkEntityType {
    @SerializedName("human")
    HUMAN,

    @SerializedName("brand")
    BRAND,

    @SerializedName("bot")
    BOT,

    @SerializedName("fictional")
    FICTIONAL
}
