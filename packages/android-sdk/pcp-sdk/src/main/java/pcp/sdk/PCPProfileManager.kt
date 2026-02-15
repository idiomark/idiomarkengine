package pcp.sdk

import android.content.Context
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import pcp.sdk.database.PCPDao
import pcp.sdk.database.PCPDatabase
import pcp.sdk.database.PCPEntity
import pcp.sdk.database.SyncStatus
import pcp.sdk.model.PCPFile
import pcp.sdk.model.ValidationResult
import java.io.File
import java.time.Instant

/**
 * Main profile manager for PCP SDK
 * Handles CRUD operations for personality profiles
 */
class PCPProfileManager private constructor(
    private val context: Context
) {

    private val database: PCPDatabase by lazy { PCPDatabase.getInstance(context) }
    private val dao: PCPDao by lazy { database.pcpDao() }

    companion object {
        @Volatile
        private var INSTANCE: PCPProfileManager? = null

        /**
         * Get the singleton instance of PCPProfileManager
         */
        fun getInstance(context: Context): PCPProfileManager {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: PCPProfileManager(context.applicationContext).also { INSTANCE = it }
            }
        }

        /**
         * Get the current instance or throw if not initialized
         */
        fun requireInstance(): PCPProfileManager {
            return INSTANCE ?: throw IllegalStateException("PCPProfileManager not initialized. Call getInstance(context) first.")
        }

        /**
         * Clear the singleton instance
         */
        fun clearInstance() {
            INSTANCE = null
        }
    }

    // ===== QUERY OPERATIONS =====

    /**
     * Get all profiles as Flow
     */
    fun getAllProfiles(): Flow<List<PCPFile>> {
        return dao.getAllProfilesFlow().map { entities ->
            entities.map { it.toPCPFile() }
        }
    }

    /**
     * Get all profiles as list
     */
    suspend fun getAllProfilesList(): Result<List<PCPFile>> {
        return try {
            val entities = dao.getAllProfiles()
            Result.success(entities.map { it.toPCPFile() })
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get active profiles
     */
    fun getActiveProfiles(): Flow<List<PCPFile>> {
        return dao.getActiveProfilesFlow().map { entities ->
            entities.map { it.toPCPFile() }
        }
    }

    /**
     * Get favorite profiles
     */
    fun getFavoriteProfiles(): Flow<List<PCPFile>> {
        return dao.getFavoriteProfilesFlow().map { entities ->
            entities.map { it.toPCPFile() }
        }
    }

    /**
     * Get a profile by ID
     */
    suspend fun getProfileById(profileId: String): Result<PCPFile?> {
        return try {
            val entity = dao.getProfileById(profileId)
            Result.success(entity?.toPCPFile())
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get a profile by ID as Flow
     */
    fun getProfileByIdFlow(profileId: String): Flow<PCPFile?> {
        return dao.getProfileByIdFlow(profileId).map { entity ->
            entity?.toPCPFile()
        }
    }

    /**
     * Search profiles by name
     */
    fun searchProfilesByName(query: String): Flow<List<PCPFile>> {
        return dao.searchProfilesByName(query).map { entities ->
            entities.map { it.toPCPFile() }
        }
    }

    /**
     * Get profiles by entity type
     */
    fun getProfilesByEntityType(entityType: String): Flow<List<PCPFile>> {
        return dao.getProfilesByEntityType(entityType).map { entities ->
            entities.map { it.toPCPFile() }
        }
    }

    /**
     * Get profile count
     */
    suspend fun getProfileCount(): Result<Int> {
        return try {
            val count = dao.getProfileCount()
            Result.success(count)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get profile count as Flow
     */
    fun getProfileCountFlow(): Flow<Int> {
        return dao.getProfileCountFlow()
    }

    // ===== INSERT/UPDATE OPERATIONS =====

    /**
     * Add a profile from a PCPFile
     */
    suspend fun addProfile(file: PCPFile): Result<PCPFile> {
        return try {
            // Validate the profile first
            val validation = file.validate()
            if (!validation.valid) {
                return Result.failure(
                    IllegalArgumentException("Invalid PCP file: ${validation.getErrorMessage()}")
                )
            }

            val entity = PCPEntity.fromPCPFile(file)
            dao.insertProfile(entity)

            Result.success(file)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Add a profile from a JSON string
     */
    suspend fun addProfileFromJson(json: String): Result<PCPFile> {
        return try {
            val file = parsePCPJson(json)
            addProfile(file)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Add a profile from a file
     */
    suspend fun addProfileFromFile(filePath: String): Result<PCPFile> {
        return try {
            val json = File(filePath).readText()
            val file = parsePCPJson(json)

            // Update entity with file path
            val entity = PCPEntity.fromPCPFile(file)
            entity.localFilePath = filePath
            dao.insertProfile(entity)

            Result.success(file)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Update an existing profile
     */
    suspend fun updateProfile(file: PCPFile): Result<PCPFile> {
        return try {
            val existingEntity = dao.getProfileById(file.id)
            if (existingEntity == null) {
                return Result.failure(IllegalArgumentException("Profile not found: ${file.id}"))
            }

            val entity = PCPEntity.fromPCPFile(file).copy(id = existingEntity.id)
            dao.updateProfile(entity)

            Result.success(file)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Update profile favorite status
     */
    suspend fun setProfileFavorite(profileId: String, isFavorite: Boolean): Result<Unit> {
        return try {
            dao.updateFavoriteStatus(profileId, isFavorite)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Update profile active status
     */
    suspend fun setProfileActive(profileId: String, isActive: Boolean): Result<Unit> {
        return try {
            dao.updateActiveStatus(profileId, isActive)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Update profile notes
     */
    suspend fun updateProfileNotes(profileId: String, notes: String?): Result<Unit> {
        return try {
            dao.updateNotes(profileId, notes)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Update sync status
     */
    suspend fun updateSyncStatus(
        profileId: String,
        syncStatus: SyncStatus,
        lastSyncedAt: Instant = Instant.now()
    ): Result<Unit> {
        return try {
            dao.updateSyncStatus(profileId, syncStatus, lastSyncedAt.toString())
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Update cloud sync status
     */
    suspend fun updateCloudSyncStatus(profileId: String, isSynced: Boolean): Result<Unit> {
        return try {
            dao.updateCloudSyncStatus(profileId, isSynced)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== DELETE OPERATIONS =====

    /**
     * Delete a profile by ID
     */
    suspend fun deleteProfile(profileId: String): Result<Unit> {
        return try {
            dao.deleteProfileById(profileId)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Delete all profiles
     */
    suspend fun deleteAllProfiles(): Result<Unit> {
        return try {
            dao.deleteAllProfiles()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== UTILITY METHODS =====

    /**
     * Check if a profile exists
     */
    suspend fun profileExists(profileId: String): Result<Boolean> {
        return try {
            val exists = dao.profileExists(profileId)
            Result.success(exists)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Validate a profile without saving
     */
    fun validateProfile(file: PCPFile): ValidationResult {
        return file.validate()
    }

    /**
     * Get profiles that need syncing
     */
    suspend fun getProfilesNeedingSync(): Result<List<PCPFile>> {
        return try {
            val entities = dao.getProfilesNeedingSync()
            Result.success(entities.map { it.toPCPFile() })
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== IMPORT/EXPORT =====

    /**
     * Export a profile to a file
     */
    suspend fun exportProfile(profileId: String, destinationPath: String): Result<File> {
        return try {
            val file = getProfileById(profileId).getOrThrow()
                ?: return Result.failure(IllegalArgumentException("Profile not found"))

            val json = serializePCPFile(file)
            val outputFile = File(destinationPath)
            outputFile.writeText(json)

            // Update the local file path
            dao.updateLocalFilePath(profileId, destinationPath)

            Result.success(outputFile)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Import profiles from a directory
     */
    suspend fun importProfilesFromDirectory(directoryPath: String): Result<Int> {
        return try {
            val directory = File(directoryPath)
            if (!directory.exists() || !directory.isDirectory) {
                return Result.failure(IllegalArgumentException("Invalid directory"))
            }

            var importedCount = 0
            directory.listFiles()?.forEach { file ->
                if (file.extension == "pcp") {
                    try {
                        addProfileFromFile(file.absolutePath)
                        importedCount++
                    } catch (e: Exception) {
                        // Log but continue with other files
                        e.printStackTrace()
                    }
                }
            }

            Result.success(importedCount)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== SERIALIZATION HELPERS =====

    private fun parsePCPJson(json: String): PCPFile {
        val moshi = com.squareup.moshi.Moshi.Builder()
            .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
            .build()

        val adapter = moshi.adapter(PCPFile::class.java)
        return adapter.fromJson(json)
            ?: throw IllegalArgumentException("Invalid PCP JSON")
    }

    private fun serializePCPFile(file: PCPFile): String {
        val moshi = com.squareup.moshi.Moshi.Builder()
            .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
            .setIndent("  ")
            .build()

        val adapter = moshi.adapter(PCPFile::class.java)
        return adapter.toJson(file)
    }
}
