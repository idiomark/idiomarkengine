package idiomark.sdk

import android.content.Context
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import idiomark.sdk.database.IdiomarkDao
import idiomark.sdk.database.IdiomarkDatabase
import idiomark.sdk.database.IdiomarkEntity
import idiomark.sdk.database.SyncStatus
import idiomark.sdk.model.IdiomarkFile
import idiomark.sdk.model.ValidationResult
import java.io.File
import java.time.Instant

/**
 * Main profile manager for Idiomark SDK
 * Handles CRUD operations for personality profiles
 */
class IdiomarkProfileManager private constructor(
    private val context: Context
) {

    private val database: IdiomarkDatabase by lazy { IdiomarkDatabase.getInstance(context) }
    private val dao: IdiomarkDao by lazy { database.idiomarkDao() }

    companion object {
        @Volatile
        private var INSTANCE: IdiomarkProfileManager? = null

        /**
         * Get the singleton instance of IdiomarkProfileManager
         */
        fun getInstance(context: Context): IdiomarkProfileManager {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: IdiomarkProfileManager(context.applicationContext).also { INSTANCE = it }
            }
        }

        /**
         * Get the current instance or throw if not initialized
         */
        fun requireInstance(): IdiomarkProfileManager {
            return INSTANCE ?: throw IllegalStateException("IdiomarkProfileManager not initialized. Call getInstance(context) first.")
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
    fun getAllProfiles(): Flow<List<IdiomarkFile>> {
        return dao.getAllProfilesFlow().map { entities ->
            entities.map { it.toIdiomarkFile() }
        }
    }

    /**
     * Get all profiles as list
     */
    suspend fun getAllProfilesList(): Result<List<IdiomarkFile>> {
        return try {
            val entities = dao.getAllProfiles()
            Result.success(entities.map { it.toIdiomarkFile() })
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get active profiles
     */
    fun getActiveProfiles(): Flow<List<IdiomarkFile>> {
        return dao.getActiveProfilesFlow().map { entities ->
            entities.map { it.toIdiomarkFile() }
        }
    }

    /**
     * Get favorite profiles
     */
    fun getFavoriteProfiles(): Flow<List<IdiomarkFile>> {
        return dao.getFavoriteProfilesFlow().map { entities ->
            entities.map { it.toIdiomarkFile() }
        }
    }

    /**
     * Get a profile by ID
     */
    suspend fun getProfileById(profileId: String): Result<IdiomarkFile?> {
        return try {
            val entity = dao.getProfileById(profileId)
            Result.success(entity?.toIdiomarkFile())
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get a profile by ID as Flow
     */
    fun getProfileByIdFlow(profileId: String): Flow<IdiomarkFile?> {
        return dao.getProfileByIdFlow(profileId).map { entity ->
            entity?.toIdiomarkFile()
        }
    }

    /**
     * Search profiles by name
     */
    fun searchProfilesByName(query: String): Flow<List<IdiomarkFile>> {
        return dao.searchProfilesByName(query).map { entities ->
            entities.map { it.toIdiomarkFile() }
        }
    }

    /**
     * Get profiles by entity type
     */
    fun getProfilesByEntityType(entityType: String): Flow<List<IdiomarkFile>> {
        return dao.getProfilesByEntityType(entityType).map { entities ->
            entities.map { it.toIdiomarkFile() }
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
     * Add a profile from a IdiomarkFile
     */
    suspend fun addProfile(file: IdiomarkFile): Result<IdiomarkFile> {
        return try {
            // Validate the profile first
            val validation = file.validate()
            if (!validation.valid) {
                return Result.failure(
                    IllegalArgumentException("Invalid Idiomark file: ${validation.getErrorMessage()}")
                )
            }

            val entity = IdiomarkEntity.fromIdiomarkFile(file)
            dao.insertProfile(entity)

            Result.success(file)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Add a profile from a JSON string
     */
    suspend fun addProfileFromJson(json: String): Result<IdiomarkFile> {
        return try {
            val file = parseIdiomarkJson(json)
            addProfile(file)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Add a profile from a file
     */
    suspend fun addProfileFromFile(filePath: String): Result<IdiomarkFile> {
        return try {
            val json = File(filePath).readText()
            val file = parseIdiomarkJson(json)

            // Update entity with file path
            val entity = IdiomarkEntity.fromIdiomarkFile(file)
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
    suspend fun updateProfile(file: IdiomarkFile): Result<IdiomarkFile> {
        return try {
            val existingEntity = dao.getProfileById(file.id)
            if (existingEntity == null) {
                return Result.failure(IllegalArgumentException("Profile not found: ${file.id}"))
            }

            val entity = IdiomarkEntity.fromIdiomarkFile(file).copy(id = existingEntity.id)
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
    fun validateProfile(file: IdiomarkFile): ValidationResult {
        return file.validate()
    }

    /**
     * Get profiles that need syncing
     */
    suspend fun getProfilesNeedingSync(): Result<List<IdiomarkFile>> {
        return try {
            val entities = dao.getProfilesNeedingSync()
            Result.success(entities.map { it.toIdiomarkFile() })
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

            val json = serializeIdiomarkFile(file)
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
                if (file.extension == "idiomark") {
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

    private fun parseIdiomarkJson(json: String): IdiomarkFile {
        val moshi = com.squareup.moshi.Moshi.Builder()
            .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
            .build()

        val adapter = moshi.adapter(IdiomarkFile::class.java)
        return adapter.fromJson(json)
            ?: throw IllegalArgumentException("Invalid Idiomark JSON")
    }

    private fun serializeIdiomarkFile(file: IdiomarkFile): String {
        val moshi = com.squareup.moshi.Moshi.Builder()
            .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
            .setIndent("  ")
            .build()

        val adapter = moshi.adapter(IdiomarkFile::class.java)
        return adapter.toJson(file)
    }
}
