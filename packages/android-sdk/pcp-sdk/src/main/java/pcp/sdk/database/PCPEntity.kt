package pcp.sdk.database

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey
import pcp.sdk.model.EntityType
import pcp.sdk.model.PCPFile
import pcp.sdk.model.PersonalityV2

/**
 * Room database entity for storing PCP profiles
 */
@Entity(
    tableName = "pcp_profiles",
    indices = [
        Index(value = ["profile_id"], unique = true),
        Index(value = ["entity_name"]),
        Index(value = ["is_active"]),
        Index(value = ["sync_status"]),
        Index(value = ["last_synced_at"])
    ]
)
data class PCPEntity(
    @PrimaryKey(autoGenerate = true)
    @ColumnInfo(name = "id")
    val id: Long = 0,

    @ColumnInfo(name = "profile_id")
    val profileId: String,

    @ColumnInfo(name = "pcp_version")
    val pcpVersion: String,

    @ColumnInfo(name = "entity_name")
    val entityName: String,

    @ColumnInfo(name = "entity_type")
    val entityType: String,

    @ColumnInfo(name = "sources")
    val sources: String, // JSON array as string

    @ColumnInfo(name = "created_at")
    val createdAt: String,

    @ColumnInfo(name = "updated_at")
    val updatedAt: String,

    @ColumnInfo(name = "extraction_date")
    val extractionDate: String,

    @ColumnInfo(name = "sample_size")
    val sampleSize: Int,

    @ColumnInfo(name = "personality_data")
    val personalityData: String, // JSON blob

    @ColumnInfo(name = "personality_v2_data")
    val personalityV2Data: String? = null, // JSON blob (optional)

    @ColumnInfo(name = "signature")
    val signature: String? = null,

    @ColumnInfo(name = "validator")
    val validator: String? = null,

    @ColumnInfo(name = "is_active")
    val isActive: Boolean = true,

    @ColumnInfo(name = "is_favorite")
    val isFavorite: Boolean = false,

    @ColumnInfo(name = "is_cloud_synced")
    val isCloudSynced: Boolean = false,

    @ColumnInfo(name = "sync_status")
    val syncStatus: SyncStatus = SyncStatus.NOT_SYNCED,

    @ColumnInfo(name = "last_synced_at")
    val lastSyncedAt: String? = null,

    @ColumnInfo(name = "local_file_path")
    val localFilePath: String? = null,

    @ColumnInfo(name = "thumbnail_data")
    val thumbnailData: ByteArray? = null,

    @ColumnInfo(name = "tags")
    val tags: String? = null, // JSON array as string

    @ColumnInfo(name = "notes")
    val notes: String? = null
) {

    /**
     * Convert this entity to a PCPFile model
     */
    fun toPCPFile(): PCPFile {
        // Parse the JSON data using Moshi
        val moshi = com.squareup.moshi.Moshi.Builder()
            .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
            .build()

        val personalityAdapter = moshi.adapter(pcp.sdk.model.Personality::class.java)
        val personality = personalityAdapter.fromJson(personalityData)!!

        val personalityV2 = personalityV2Data?.let {
            val v2Adapter = moshi.adapter(PersonalityV2::class.java)
            v2Adapter.fromJson(it)
        }

        val metadataAdapter = moshi.adapter(pcp.sdk.model.PCPMetadata::class.java)
        val metadata = pcp.sdk.model.PCPMetadata(
            entity = pcp.sdk.model.PCPMetadata.Entity(
                name = entityName,
                type = entityType,
                sources = parseJsonArray(sources)
            ),
            extraction = pcp.sdk.model.PCPMetadata.Extraction(
                date = extractionDate,
                sampleSize = sampleSize,
                timeframe = pcp.sdk.model.PCPMetadata.Extraction.Timeframe(
                    from = createdAt,
                    to = updatedAt
                )
            ),
            validator = validator
        )

        return PCPFile(
            version = pcpVersion,
            id = profileId,
            created = createdAt,
            updated = updatedAt,
            metadata = metadata,
            personality = personality,
            personalityV2 = personalityV2,
            signature = signature
        )
    }

    private fun parseJsonArray(json: String): List<String> {
        return try {
            val adapter = com.squareup.moshi.Moshi.Builder()
                .build()
                .adapter<List<String>>(
                    com.squareup.moshi.Types.newParameterizedType(
                        List::class.java,
                        String::class.java
                    )
                )
            adapter.fromJson(json) ?: emptyList()
        } catch (e: Exception) {
            emptyList()
        }
    }

    companion object {
        /**
         * Create a PCPEntity from a PCPFile
         */
        fun fromPCPFile(file: pcp.sdk.model.PCPFile): PCPEntity {
            val moshi = com.squareup.moshi.Moshi.Builder()
                .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
                .build()

            val personalityAdapter = moshi.adapter(pcp.sdk.model.Personality::class.java)
            val personalityData = personalityAdapter.toJson(file.personality)

            val personalityV2Data = file.personalityV2?.let {
                val v2Adapter = moshi.adapter(PersonalityV2::class.java)
                v2Adapter.toJson(it)
            }

            return PCPEntity(
                profileId = file.id,
                pcpVersion = file.version,
                entityName = file.metadata.entity.name ?: "Unknown",
                entityType = file.metadata.entity.type,
                sources = formatJsonArray(file.metadata.entity.sources),
                createdAt = file.created,
                updatedAt = file.updated,
                extractionDate = file.metadata.extraction.date,
                sampleSize = file.metadata.extraction.sampleSize,
                personalityData = personalityData,
                personalityV2Data = personalityV2Data,
                signature = file.signature,
                validator = file.metadata.validator,
                isActive = true,
                isFavorite = false,
                isCloudSynced = false,
                syncStatus = SyncStatus.NOT_SYNCED
            )
        }

        private fun formatJsonArray(list: List<String>): String {
            return try {
                val adapter = com.squareup.moshi.Moshi.Builder()
                    .build()
                    .adapter<List<String>>(
                        com.squareup.moshi.Types.newParameterizedType(
                            List::class.java,
                            String::class.java
                        )
                    )
                adapter.toJson(list)
            } catch (e: Exception) {
                "[]"
            }
        }
    }
}

/**
 * Sync status for profiles
 */
enum class SyncStatus {
    NOT_SYNCED,
    SYNCING,
    SYNCED,
    CONFLICT,
    ERROR;

    companion object {
        fun fromString(value: String?): SyncStatus {
            return values().firstOrNull { it.name.equals(value, ignoreCase = true) }
                ?: NOT_SYNCED
        }
    }
}
