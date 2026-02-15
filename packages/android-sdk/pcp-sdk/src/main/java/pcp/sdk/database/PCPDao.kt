package pcp.sdk.database

import androidx.room.*
import kotlinx.coroutines.flow.Flow

/**
 * Data Access Object for PCP profiles
 */
@Dao
interface PCPDao {

    /**
     * Get all profiles as Flow for reactive updates
     */
    @Query("SELECT * FROM pcp_profiles ORDER BY updated_at DESC")
    fun getAllProfilesFlow(): Flow<List<PCPEntity>>

    /**
     * Get all profiles as list
     */
    @Query("SELECT * FROM pcp_profiles ORDER BY updated_at DESC")
    suspend fun getAllProfiles(): List<PCPEntity>

    /**
     * Get active profiles
     */
    @Query("SELECT * FROM pcp_profiles WHERE is_active = 1 ORDER BY updated_at DESC")
    fun getActiveProfilesFlow(): Flow<List<PCPEntity>>

    /**
     * Get favorite profiles
     */
    @Query("SELECT * FROM pcp_profiles WHERE is_favorite = 1 ORDER BY updated_at DESC")
    fun getFavoriteProfilesFlow(): Flow<List<PCPEntity>>

    /**
     * Get a profile by ID
     */
    @Query("SELECT * FROM pcp_profiles WHERE profile_id = :profileId LIMIT 1")
    suspend fun getProfileById(profileId: String): PCPEntity?

    /**
     * Get a profile by ID as Flow
     */
    @Query("SELECT * FROM pcp_profiles WHERE profile_id = :profileId LIMIT 1")
    fun getProfileByIdFlow(profileId: String): Flow<PCPEntity?>

    /**
     * Search profiles by name
     */
    @Query("SELECT * FROM pcp_profiles WHERE entity_name LIKE '%' || :query || '%' ORDER BY updated_at DESC")
    fun searchProfilesByName(query: String): Flow<List<PCPEntity>>

    /**
     * Get profiles by entity type
     */
    @Query("SELECT * FROM pcp_profiles WHERE entity_type = :entityType ORDER BY updated_at DESC")
    fun getProfilesByEntityType(entityType: String): Flow<List<PCPEntity>>

    /**
     * Get profiles by sync status
     */
    @Query("SELECT * FROM pcp_profiles WHERE sync_status = :syncStatus ORDER BY updated_at DESC")
    fun getProfilesBySyncStatus(syncStatus: SyncStatus): Flow<List<PCPEntity>>

    /**
     * Get profiles that need syncing (not synced or error)
     */
    @Query("SELECT * FROM pcp_profiles WHERE sync_status IN ('NOT_SYNCED', 'ERROR') AND is_active = 1")
    suspend fun getProfilesNeedingSync(): List<PCPEntity>

    /**
     * Insert or replace a profile
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProfile(profile: PCPEntity): Long

    /**
     * Insert or replace multiple profiles
     */
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProfiles(profiles: List<PCPEntity>): List<Long>

    /**
     * Update a profile
     */
    @Update
    suspend fun updateProfile(profile: PCPEntity)

    /**
     * Update profile sync status
     */
    @Query("UPDATE pcp_profiles SET sync_status = :syncStatus, last_synced_at = :lastSyncedAt WHERE profile_id = :profileId")
    suspend fun updateSyncStatus(
        profileId: String,
        syncStatus: SyncStatus,
        lastSyncedAt: String
    )

    /**
     * Update profile cloud sync flag
     */
    @Query("UPDATE pcp_profiles SET is_cloud_synced = :isSynced WHERE profile_id = :profileId")
    suspend fun updateCloudSyncStatus(profileId: String, isSynced: Boolean)

    /**
     * Toggle active status
     */
    @Query("UPDATE pcp_profiles SET is_active = :isActive WHERE profile_id = :profileId")
    suspend fun updateActiveStatus(profileId: String, isActive: Boolean)

    /**
     * Toggle favorite status
     */
    @Query("UPDATE pcp_profiles SET is_favorite = :isFavorite WHERE profile_id = :profileId")
    suspend fun updateFavoriteStatus(profileId: String, isFavorite: Boolean)

    /**
     * Update profile notes
     */
    @Query("UPDATE pcp_profiles SET notes = :notes WHERE profile_id = :profileId")
    suspend fun updateNotes(profileId: String, notes: String?)

    /**
     * Update local file path
     */
    @Query("UPDATE pcp_profiles SET local_file_path = :filePath WHERE profile_id = :profileId")
    suspend fun updateLocalFilePath(profileId: String, filePath: String?)

    /**
     * Delete a profile
     */
    @Delete
    suspend fun deleteProfile(profile: PCPEntity)

    /**
     * Delete a profile by ID
     */
    @Query("DELETE FROM pcp_profiles WHERE profile_id = :profileId")
    suspend fun deleteProfileById(profileId: String)

    /**
     * Delete all profiles
     */
    @Query("DELETE FROM pcp_profiles")
    suspend fun deleteAllProfiles()

    /**
     * Get profile count
     */
    @Query("SELECT COUNT(*) FROM pcp_profiles")
    suspend fun getProfileCount(): Int

    /**
     * Get profile count as Flow
     */
    @Query("SELECT COUNT(*) FROM pcp_profiles")
    fun getProfileCountFlow(): Flow<Int>

    /**
     * Get active profile count
     */
    @Query("SELECT COUNT(*) FROM pcp_profiles WHERE is_active = 1")
    suspend fun getActiveProfileCount(): Int

    /**
     * Check if a profile exists
     */
    @Query("SELECT EXISTS(SELECT 1 FROM pcp_profiles WHERE profile_id = :profileId LIMIT 1)")
    suspend fun profileExists(profileId: String): Boolean
}
