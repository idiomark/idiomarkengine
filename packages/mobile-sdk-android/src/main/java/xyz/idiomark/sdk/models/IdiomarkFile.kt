/**
 * Idiomark File Model
 *
 * Represents a Idiomark personality file
 */

package xyz.idiomark.sdk.models

import com.google.gson.annotations.SerializedName

/**
 * Idiomark file model
 */
data class IdiomarkFile(
    /**
     * Idiomark protocol version
     */
    @SerializedName("idiomark")
    var idiomark: String,

    /**
     * Unique file identifier
     */
    @SerializedName("id")
    var id: String,

    /**
     * Creation timestamp
     */
    @SerializedName("created")
    var created: java.util.Date,

    /**
     * Last update timestamp
     */
    @SerializedName("updated")
    var updated: java.util.Date,

    /**
     * File metadata
     */
    @SerializedName("metadata")
    var metadata: IdiomarkMetadata?,

    /**
     * Personality analysis
     */
    @SerializedName("personality")
    var personality: Personality?,

    /**
     * Optional digital signature
     */
    @SerializedName("signature")
    var signature: String?
)
