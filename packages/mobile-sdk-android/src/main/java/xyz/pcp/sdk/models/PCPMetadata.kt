/**
 * PCP Metadata Model
 *
 * Metadata associated with a PCP file
 */

package xyz.pcp.sdk.models

import com.google.gson.annotations.SerializedName

/**
 * PCP metadata model
 */
data class PCPMetadata {

    /**
     * Entity type (human, brand, bot, fictional)
     */
    @SerializedName("entity")
    var entity: PCPEntityType,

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
enum class PCPEntityType {
    @SerializedName("human")
    HUMAN,

    @SerializedName("brand")
    BRAND,

    @SerializedName("bot")
    BOT,

    @SerializedName("fictional")
    FICTIONAL
}
