package idiomark.sdk.internal

import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass
import idiomark.sdk.model.IdiomarkFile

/**
 * API service interface for Idiomark Cloud
 */
interface IdiomarkCloudApiService {

    /**
     * Get all profiles for the authenticated user
     */
    suspend fun getProfiles(): Result<List<CloudProfile>>

    /**
     * Get a specific profile by ID
     */
    suspend fun getProfile(profileId: String): Result<CloudProfile>

    /**
     * Upload/create a new profile
     */
    suspend fun createProfile(file: IdiomarkFile): Result<CloudProfile>

    /**
     * Update an existing profile
     */
    suspend fun updateProfile(profileId: String, file: IdiomarkFile): Result<CloudProfile>

    /**
     * Delete a profile
     */
    suspend fun deleteProfile(profileId: String): Result<Unit>

    /**
     * Sync profiles - returns profiles that need to be downloaded
     */
    suspend fun syncProfiles(lastSyncTimestamp: String?): Result<SyncResult>

    /**
     * Authenticate with the API
     */
    suspend fun authenticate(credentials: AuthCredentials): Result<AuthToken>

    /**
     * Refresh authentication token
     */
    suspend fun refreshToken(refreshToken: String): Result<AuthToken>

    /**
     * Get user profile
     */
    suspend fun getUserProfile(): Result<UserProfile>
}

/**
 * Cloud profile wrapper
 */
@JsonClass(generateAdapter = true)
data class CloudProfile(
    @Json(name = "id")
    val id: String,

    @Json(name = "idiomark_data")
    val idiomarkData: IdiomarkFile,

    @Json(name = "created_at")
    val createdAt: String,

    @Json(name = "updated_at")
    val updatedAt: String,

    @Json(name = "is_public")
    val isPublic: Boolean = false,

    @Json(name = "tags")
    val tags: List<String> = emptyList(),

    @Json(name = "version")
    val version: Int = 1
)

/**
 * Sync result
 */
@JsonClass(generateAdapter = true)
data class SyncResult(
    @Json(name = "updated_profiles")
    val updatedProfiles: List<CloudProfile>,

    @Json(name = "deleted_profile_ids")
    val deletedProfileIds: List<String>,

    @Json(name = "last_sync_timestamp")
    val lastSyncTimestamp: String,

    @Json(name = "has_more")
    val hasMore: Boolean = false
)

/**
 * Authentication credentials
 */
sealed class AuthCredentials {
    data class ApiKey(
        val apiKey: String
    ) : AuthCredentials()

    data class Password(
        val email: String,
        val password: String
    ) : AuthCredentials()

    data class OAuth(
        val provider: String,
        val token: String
    ) : AuthCredentials()
}

/**
 * Authentication token response
 */
@JsonClass(generateAdapter = true)
data class AuthToken(
    @Json(name = "access_token")
    val accessToken: String,

    @Json(name = "refresh_token")
    val refreshToken: String,

    @Json(name = "expires_in")
    val expiresIn: Long,

    @Json(name = "token_type")
    val tokenType: String = "Bearer"
)

/**
 * User profile
 */
@JsonClass(generateAdapter = true)
data class UserProfile(
    @Json(name = "id")
    val id: String,

    @Json(name = "email")
    val email: String,

    @Json(name = "name")
    val name: String?,

    @Json(name = "avatar_url")
    val avatarUrl: String?,

    @Json(name = "subscription_tier")
    val subscriptionTier: String,

    @Json(name = "profile_count")
    val profileCount: Int,

    @Json(name = "storage_used")
    val storageUsed: Long,

    @Json(name = "storage_limit")
    val storageLimit: Long
)
