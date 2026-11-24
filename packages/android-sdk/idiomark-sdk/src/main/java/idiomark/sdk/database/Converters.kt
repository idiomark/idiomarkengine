package idiomark.sdk.database

import androidx.room.TypeConverter
import idiomark.sdk.model.SyncStatus

/**
 * Room type converters for Idiomark database
 */
class Converters {

    /**
     * Convert SyncStatus enum to string
     */
    @TypeConverter
    fun fromSyncStatus(syncStatus: SyncStatus): String {
        return syncStatus.name
    }

    /**
     * Convert string to SyncStatus enum
     */
    @TypeConverter
    fun toSyncStatus(value: String): SyncStatus {
        return try {
            SyncStatus.valueOf(value)
        } catch (e: IllegalArgumentException) {
            SyncStatus.NOT_SYNCED
        }
    }

    /**
     * Convert list of strings to JSON string
     */
    @TypeConverter
    fun fromStringList(list: List<String>?): String {
        return list?.joinToString(",") ?: ""
    }

    /**
     * Convert JSON string to list of strings
     */
    @TypeConverter
    fun toStringList(data: String): List<String> {
        return if (data.isBlank()) emptyList() else data.split(",")
    }

    /**
     * Convert ByteArray to String for storage
     */
    @TypeConverter
    fun fromByteArray(byteArray: ByteArray?): String {
        return byteArray?.let { android.util.Base64.encodeToString(it, android.util.Base64.NO_WRAP) } ?: ""
    }

    /**
     * Convert String to ByteArray
     */
    @TypeConverter
    fun toByteArray(data: String): ByteArray? {
        return if (data.isBlank()) null else android.util.Base64.decode(data, android.util.Base64.NO_WRAP)
    }
}
