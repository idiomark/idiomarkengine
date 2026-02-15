package pcp.sdk

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import pcp.sdk.internal.*
import pcp.sdk.model.PCPFile
import pcp.sdk.model.SyncStatus
import java.time.Instant

/**
 * Cloud sync manager for PCP profiles
 * Handles synchronization between local database and cloud API
 */
class PCPCloudSync private constructor(
    private val context: Context,
    private val config: PCPCloudConfig
) {

    private val profileManager: PCPProfileManager by lazy {
        PCPProfileManager.getInstance(context)
    }

    private val prefs: SharedPreferences by lazy {
        context.getSharedPreferences("pcp_cloud_sync", Context.MODE_PRIVATE)
    }

    private var apiService: PCPCloudApiService? = null

    companion object {
        @Volatile
        private var INSTANCE: PCPCloudSync? = null

        /**
         * Get the singleton instance of PCPCloudSync
         */
        fun getInstance(context: Context, config: PCPCloudConfig): PCPCloudSync {
            return INSTANCE ?: synchronized(this) {
                val newInstance = PCPCloudSync(context.applicationContext, config)
                INSTANCE = newInstance
                newInstance
            }
        }

        /**
         * Clear the singleton instance
         */
        fun clearInstance() {
            INSTANCE = null
        }
    }

    // ===== AUTHENTICATION =====

    /**
     * Authenticate with the cloud service
     */
    suspend fun authenticate(credentials: AuthCredentials): Result<AuthToken> {
        return try {
            val service = getApiService(null)
            val result = service.authenticate(credentials)

            result.onSuccess { token ->
                // Store the token
                prefs.edit()
                    .putString(KEY_ACCESS_TOKEN, token.accessToken)
                    .putString(KEY_REFRESH_TOKEN, token.refreshToken)
                    .putLong TOKEN_EXPIRES_AT, System.currentTimeMillis() + token.expiresIn * 1000)
                    .apply()

                // Update the API service with the new token
                apiService = getApiService(token.accessToken)
            }

            result
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Check if authenticated
     */
    fun isAuthenticated(): Boolean {
        val accessToken = prefs.getString(KEY_ACCESS_TOKEN, null)
        val expiresAt = prefs.getLong(KEY_TOKEN_EXPIRES_AT, 0)
        return accessToken != null && System.currentTimeMillis() < expiresAt
    }

    /**
     * Get the current access token
     */
    fun getAccessToken(): String? {
        return if (isAuthenticated()) {
            prefs.getString(KEY_ACCESS_TOKEN, null)
        } else {
            null
        }
    }

    /**
     * Logout and clear credentials
     */
    suspend fun logout(): Result<Unit> {
        return try {
            prefs.edit()
                .remove(KEY_ACCESS_TOKEN)
                .remove(KEY_REFRESH_TOKEN)
                .remove(KEY_TOKEN_EXPIRES_AT)
                .apply()

            apiService = null
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== SYNC OPERATIONS =====

    /**
     * Perform a full sync with the cloud
     */
    suspend fun sync(): Flow<SyncProgress> = flow {
        emit(SyncProgress.Starting)

        if (!isAuthenticated()) {
            emit(SyncProgress.Error("Not authenticated"))
            return@flow
        }

        try {
            // Get the last sync timestamp
            val lastSync = prefs.getString(KEY_LAST_SYNC, null)

            emit(SyncProgress.FetchingChanges)

            // Fetch changes from the cloud
            val service = getApiService()
            val syncResult = service.syncProfiles(lastSync)

            syncResult.onFailure { error ->
                emit(SyncProgress.Error(error.message ?: "Sync failed"))
                return@flow
            }

            syncResult.onSuccess { result ->
                emit(SyncProgress.ProcessingChanges(result.updatedProfiles.size, result.deletedProfileIds.size))

                // Process updated profiles
                var processedCount = 0
                result.updatedProfiles.forEach { cloudProfile ->
                    emit(SyncProgress.ProcessingProfile(cloudProfile.id, processedCount, result.updatedProfiles.size))

                    // Add or update the profile locally
                    profileManager.addProfile(cloudProfile.pcpData)
                        .onSuccess {
                            // Update sync status
                            profileManager.updateSyncStatus(
                                cloudProfile.id,
                                SyncStatus.SYNCED,
                                Instant.parse(cloudProfile.updatedAt)
                            )
                        }

                    processedCount++
                }

                // Handle deleted profiles
                result.deletedProfileIds.forEach { profileId ->
                    profileManager.deleteProfile(profileId)
                }

                // Update last sync timestamp
                prefs.edit().putString(KEY_LAST_SYNC, result.lastSyncTimestamp).apply()

                // Upload local profiles that haven't been synced
                emit(SyncProgress.UploadingLocal)
                uploadUnsyncedProfiles()

                emit(SyncProgress.Completed)
            }
        } catch (e: Exception) {
            emit(SyncProgress.Error(e.message ?: "Sync error"))
        }
    }

    /**
     * Upload a specific profile to the cloud
     */
    suspend fun uploadProfile(file: PCPFile): Result<CloudProfile> {
        return try {
            if (!isAuthenticated()) {
                return Result.failure(IllegalStateException("Not authenticated"))
            }

            val service = getApiService()
            val result = service.createProfile(file)

            result.onSuccess { cloudProfile ->
                // Update sync status
                profileManager.updateSyncStatus(
                    file.id,
                    SyncStatus.SYNCED,
                    Instant.parse(cloudProfile.updatedAt)
                )
            }

            result
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Update a profile on the cloud
     */
    suspend fun updateProfileOnCloud(file: PCPFile): Result<CloudProfile> {
        return try {
            if (!isAuthenticated()) {
                return Result.failure(IllegalStateException("Not authenticated"))
            }

            val service = getApiService()
            val result = service.updateProfile(file.id, file)

            result.onSuccess { cloudProfile ->
                // Update sync status
                profileManager.updateSyncStatus(
                    file.id,
                    SyncStatus.SYNCED,
                    Instant.parse(cloudProfile.updatedAt)
                )
            }

            result
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Delete a profile from the cloud
     */
    suspend fun deleteProfileFromCloud(profileId: String): Result<Unit> {
        return try {
            if (!isAuthenticated()) {
                return Result.failure(IllegalStateException("Not authenticated"))
            }

            val service = getApiService()
            service.deleteProfile(profileId)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get all cloud profiles
     */
    suspend fun getCloudProfiles(): Result<List<CloudProfile>> {
        return try {
            if (!isAuthenticated()) {
                return Result.failure(IllegalStateException("Not authenticated"))
            }

            val service = getApiService()
            service.getProfiles()
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get user profile
     */
    suspend fun getUserProfile(): Result<UserProfile> {
        return try {
            if (!isAuthenticated()) {
                return Result.failure(IllegalStateException("Not authenticated"))
            }

            val service = getApiService()
            service.getUserProfile()
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== PRIVATE METHODS =====

    private fun getApiService(overrideToken: String? = null): PCPCloudApiService {
        if (apiService == null || overrideToken != null) {
            val token = overrideToken ?: getAccessToken()
            apiService = PCPCloudApiServiceImpl(
                baseUrl = config.baseUrl,
                authToken = token
            )
        }
        return apiService!!
    }

    private suspend fun uploadUnsyncedProfiles() {
        val unsyncedProfiles = profileManager.getProfilesNeedingSync()
            .getOrDefault(emptyList())

        unsyncedProfiles.forEach { file ->
            uploadProfile(file)
                .onFailure {
                    // Mark as error but continue with others
                    profileManager.updateSyncStatus(file.id, SyncStatus.ERROR)
                }
        }
    }

    companion object {
        private const val KEY_ACCESS_TOKEN = "access_token"
        private const val KEY_REFRESH_TOKEN = "refresh_token"
        private const val KEY_TOKEN_EXPIRES_AT = "token_expires_at"
        private const val KEY_LAST_SYNC = "last_sync"
    }
}

/**
 * Configuration for PCP Cloud
 */
data class PCPCloudConfig(
    val baseUrl: String,
    val enableAutoSync: Boolean = false,
    val syncIntervalMs: Long = 3600000L // 1 hour
)

/**
 * Sync progress states
 */
sealed class SyncProgress {
    data object Starting : SyncProgress()
    data object FetchingChanges : SyncProgress()
    data class ProcessingChanges(val updateCount: Int, val deleteCount: Int) : SyncProgress()
    data class ProcessingProfile(val profileId: String, val current: Int, val total: Int) : SyncProgress()
    data object UploadingLocal : SyncProgress()
    data object Completed : SyncProgress()
    data class Error(val message: String) : SyncProgress()
}
