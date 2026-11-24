package idiomark.sdk.model

import android.os.Parcelable
import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass
import kotlinx.parcelize.Parcelize
import java.time.Instant
import java.time.format.DateTimeFormatter

/**
 * Main Idiomark File structure matching the Idiomark specification
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class IdiomarkFile(
    @Json(name = "idiomark")
    val version: String,

    @Json(name = "id")
    val id: String,

    @Json(name = "created")
    val created: String,

    @Json(name = "updated")
    val updated: String,

    @Json(name = "metadata")
    val metadata: IdiomarkMetadata,

    @Json(name = "personality")
    val personality: Personality,

    @Json(name = "personality_v2")
    val personalityV2: PersonalityV2? = null,

    @Json(name = "signature")
    val signature: String? = null
) : Parcelable {

    /**
     * Get the created date as Instant
     */
    fun getCreatedInstant(): Instant? {
        return try {
            Instant.parse(created)
        } catch (e: Exception) {
            null
        }
    }

    /**
     * Get the updated date as Instant
     */
    fun getUpdatedInstant(): Instant? {
        return try {
            Instant.parse(updated)
        } catch (e: Exception) {
            null
        }
    }

    /**
     * Validate this Idiomark file
     */
    fun validate(): ValidationResult {
        val errors = mutableListOf<ValidationError>()

        // Validate version format
        if (!version.matches(Regex("\\d+\\.\\d+\\.\\d+(-[a-zA-Z0-9.]+)?"))) {
            errors.add(
                ValidationError(
                    field = "idiomark",
                    message = "Invalid version format. Expected: X.Y.Z or X.Y.Z-beta",
                    code = "INVALID_VERSION"
                )
            )
        }

        // Validate ID is not empty
        if (id.isBlank()) {
            errors.add(
                ValidationError(
                    field = "id",
                    message = "ID cannot be empty",
                    code = "EMPTY_ID"
                )
            )
        }

        // Validate dates
        if (getCreatedInstant() == null) {
            errors.add(
                ValidationError(
                    field = "created",
                    message = "Invalid created date format. Expected ISO-8601",
                    code = "INVALID_DATE"
                )
            )
        }

        if (getUpdatedInstant() == null) {
            errors.add(
                ValidationError(
                    field = "updated",
                    message = "Invalid updated date format. Expected ISO-8601",
                    code = "INVALID_DATE"
                )
            )
        }

        // Validate metadata
        errors.addAll(metadata.validate())

        // Validate personality
        errors.addAll(personality.validate())

        return ValidationResult(
            valid = errors.isEmpty(),
            version = version,
            id = id,
            created = created,
            sources = metadata.entity.sources,
            errors = errors
        )
    }

    /**
     * Get the entity name
     */
    fun getEntityName(): String {
        return metadata.entity.name ?: "Unknown"
    }

    /**
     * Get the entity type
     */
    fun getEntityType(): EntityType {
        return EntityType.fromString(metadata.entity.type)
    }

    /**
     * Check if this profile has V2 personality data
     */
    fun hasV2Data(): Boolean = personalityV2 != null

    /**
     * Get display name for this profile
     */
    fun getDisplayName(): String {
        return getEntityName()
    }

    /**
     * Get a summary of this profile
     */
    fun getSummary(): String {
        val name = getEntityName()
        val type = getEntityType().displayName
        val sources = metadata.entity.sources.take(3).joinToString(", ")
        val date = getUpdatedInstant()?.let {
            DateTimeFormatter.ISO_LOCAL_DATE.format(it)
        } ?: "Unknown"

        return "$name ($type) - Last updated: $date\nSources: $sources"
    }

    companion object {
        /**
         * Create a minimal valid Idiomark file for testing
         */
        fun createTestProfile(
            id: String = "test_profile_${System.currentTimeMillis()}",
            name: String = "Test Profile",
            type: String = "human"
        ): IdiomarkFile {
            val now = Instant.now().toString()

            return IdiomarkFile(
                version = "1.0.0",
                id = id,
                created = now,
                updated = now,
                metadata = IdiomarkMetadata(
                    entity = IdiomarkMetadata.Entity(
                        name = name,
                        type = type,
                        sources = listOf("test")
                    ),
                    extraction = IdiomarkMetadata.Extraction(
                        date = now,
                        sampleSize = 100,
                        timeframe = IdiomarkMetadata.Extraction.Timeframe(
                            from = now,
                            to = now
                        )
                    )
                ),
                personality = Personality.createDefault()
            )
        }
    }
}

/**
 * Entity type enumeration
 */
enum class EntityType(val displayName: String) {
    HUMAN("Human"),
    BRAND("Brand"),
    BOT("Bot"),
    FICTIONAL("Fictional Character");

    companion object {
        fun fromString(value: String): EntityType {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: HUMAN
        }
    }
}

/**
 * Metadata section of Idiomark file
 */
@JsonClass(generateAdapter = true)
@Parcelize
data class IdiomarkMetadata(
    @Json(name = "entity")
    val entity: Entity,

    @Json(name = "extraction")
    val extraction: Extraction,

    @Json(name = "validator")
    val validator: String? = null
) : Parcelable {

    fun validate(): List<ValidationError> {
        val errors = mutableListOf<ValidationError>()

        // Validate entity type
        val validTypes = listOf("human", "brand", "bot", "fictional")
        if (!validTypes.contains(entity.type.lowercase())) {
            errors.add(
                ValidationError(
                    field = "metadata.entity.type",
                    message = "Invalid entity type: ${entity.type}. Must be one of: $validTypes",
                    code = "INVALID_ENTITY_TYPE"
                )
            )
        }

        // Validate sources
        if (entity.sources.isEmpty()) {
            errors.add(
                ValidationError(
                    field = "metadata.entity.sources",
                    message = "At least one source must be specified",
                    code = "NO_SOURCES"
                )
            )
        }

        // Validate sample size
        if (extraction.sampleSize < 0) {
            errors.add(
                ValidationError(
                    field = "metadata.extraction.sample_size",
                    message = "Sample size must be non-negative",
                    code = "INVALID_SAMPLE_SIZE"
                )
            )
        }

        return errors
    }

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Entity(
        @Json(name = "name")
        val name: String?,

        @Json(name = "type")
        val type: String,

        @Json(name = "sources")
        val sources: List<String>
    ) : Parcelable

    @JsonClass(generateAdapter = true)
    @Parcelize
    data class Extraction(
        @Json(name = "date")
        val date: String,

        @Json(name = "sample_size")
        val sampleSize: Int,

        @Json(name = "timeframe")
        val timeframe: Timeframe
    ) : Parcelable {

        @JsonClass(generateAdapter = true)
        @Parcelize
        data class Timeframe(
            @Json(name = "from")
            val from: String,

            @Json(name = "to")
            val to: String
        ) : Parcelable
    }
}
