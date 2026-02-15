/**
 * PCP File Model
 *
 * Represents a PCP personality file
 */

package xyz.pcp.sdk.models

import com.google.gson.annotations.SerializedName

/**
 * PCP file model
 */
data class PCPFile(
    /**
     * PCP protocol version
     */
    @SerializedName("pcp")
    var pcp: String,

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
    var metadata: PCPMetadata?,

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
