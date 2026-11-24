/**
 * Personality Model
 *
 * Contains voice, patterns, domains, values, and knowledge from Idiomark analysis
 */

package xyz.idiomark.sdk.models

import com.google.gson.annotations.SerializedName

/**
 * Personality model
 */
data class Personality {

    /**
     * Voice characteristics
     */
    @SerializedName("voice")
    var voice: Voice?,

    /**
     * Communication patterns
     */
    @SerializedName("patterns")
    var patterns: Patterns?,

    /**
     * Domain expertise
     */
    @SerializedName("domains")
    var domains: List<Domain>?,

    /**
     * Values and beliefs
     */
    @SerializedName("values")
    var values: List<Value>?,

    /**
     * Knowledge base
     */
    @SerializedName("knowledge")
    var knowledge: Knowledge?
}
