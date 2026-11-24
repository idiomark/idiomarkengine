package idiomark.sdk.security

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import idiomark.sdk.model.IdiomarkFile
import java.io.File
import java.security.KeyStore
import javax.crypto.KeyGenerator

/**
 * Key manager for secure storage and retrieval of encryption keys
 * Handles Android KeyStore integration for secure key management
 */
class IdiomarkKeyManager private constructor(
    private val context: Context
) {

    private val encryption: IdiomarkEncryption by lazy {
        IdiomarkEncryption.getInstance(context)
    }

    private val masterKey: MasterKey by lazy {
        MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
    }

    private val securePrefs: EncryptedSharedPreferences by lazy {
        EncryptedSharedPreferences.create(
            context,
            PREFS_NAME,
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    companion object {
        @Volatile
        private var INSTANCE: IdiomarkKeyManager? = null

        /**
         * Get the singleton instance
         */
        fun getInstance(context: Context): IdiomarkKeyManager {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: IdiomarkKeyManager(context.applicationContext).also { INSTANCE = it }
            }
        }

        private const val PREFS_NAME = "idiomark_key_manager"
        private const val KEYSTORE_PROVIDER = "AndroidKeyStore"
        private const val ANDROID_KEYSTORE = "AndroidKeyStore"
    }

    // ===== PROFILE ENCRYPTION =====

    /**
     * Encrypt a Idiomark profile
     */
    fun encryptProfile(profile: IdiomarkFile): Result<EncryptedProfile> {
        return try {
            // Convert profile to JSON
            val json = serializeProfile(profile)

            // Encrypt the JSON
            val encryptedData = encryption.encryptString(json).getOrThrow()

            // Generate a profile-specific key ID
            val keyId = generateProfileKeyId(profile.id)

            Result.success(
                EncryptedProfile(
                    profileId = profile.id,
                    encryptedData = encryptedData.encryptedData,
                    iv = encryptedData.iv,
                    keyId = keyId,
                    version = 1
                )
            )
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Decrypt a Idiomark profile
     */
    fun decryptProfile(encryptedProfile: EncryptedProfile): Result<IdiomarkFile> {
        return try {
            val encryptedData = idiomark.sdk.security.EncryptedData(
                encryptedData = encryptedProfile.encryptedData,
                iv = encryptedProfile.iv
            )

            val json = encryption.decryptString(encryptedData).getOrThrow()
            val profile = deserializeProfile(json)

            Result.success(profile)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Encrypt and save a profile to storage
     */
    fun saveEncryptedProfile(profile: IdiomarkFile, file: File): Result<Unit> {
        return try {
            val encryptedProfile = encryptProfile(profile).getOrThrow()

            // Write to encrypted file
            val encryptedFile = encryption.getEncryptedFile(file).getOrThrow()
            encryptedFile.openFileOutput().use { stream ->
                stream.write(encryptedProfile.encryptedData)
                stream.write(encryptedProfile.iv)
            }

            // Store metadata
            saveEncryptedProfileMetadata(encryptedProfile)

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Load and decrypt a profile from storage
     */
    fun loadEncryptedProfile(file: File, profileId: String): Result<IdiomarkFile> {
        return try {
            val encryptedFile = encryption.getEncryptedFile(file).getOrThrow()

            val bytes = encryptedFile.openFileInput().use { stream ->
                stream.readBytes()
            }

            // Split IV from encrypted data
            val ivSize = 12 // GCM IV size
            val iv = bytes.takeLast(ivSize).toByteArray()
            val encryptedData = bytes.dropLast(ivSize).toByteArray()

            val encryptedProfile = EncryptedProfile(
                profileId = profileId,
                encryptedData = encryptedData,
                iv = iv,
                keyId = generateProfileKeyId(profileId),
                version = 1
            )

            decryptProfile(encryptedProfile)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== API KEY STORAGE =====

    /**
     * Store an API key securely
     */
    fun storeApiKey(service: String, apiKey: String): Result<Unit> {
        return try {
            securePrefs.edit()
                .putString("api_key_$service", apiKey)
                .apply()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Retrieve an API key
     */
    fun getApiKey(service: String): Result<String?> {
        return try {
            val key = securePrefs.getString("api_key_$service", null)
            Result.success(key)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Remove an API key
     */
    fun removeApiKey(service: String): Result<Unit> {
        return try {
            securePrefs.edit()
                .remove("api_key_$service")
                .apply()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Check if an API key exists
     */
    fun hasApiKey(service: String): Boolean {
        return securePrefs.contains("api_key_$service")
    }

    // ===== TOKEN STORAGE =====

    /**
     * Store auth token securely
     */
    fun storeAuthToken(token: AuthToken): Result<Unit> {
        return try {
            securePrefs.edit()
                .putString("auth_access_token", token.accessToken)
                .putString("auth_refresh_token", token.refreshToken)
                .putLong("auth_expires_at", System.currentTimeMillis() + token.expiresIn * 1000)
                .apply()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Retrieve auth token
     */
    fun getAuthToken(): Result<AuthToken?> {
        return try {
            val accessToken = securePrefs.getString("auth_access_token", null)
            val refreshToken = securePrefs.getString("auth_refresh_token", null)
            val expiresAt = securePrefs.getLong("auth_expires_at", 0)

            if (accessToken != null && refreshToken != null) {
                val expiresIn = (expiresAt - System.currentTimeMillis()) / 1000
                Result.success(
                    AuthToken(
                        accessToken = accessToken,
                        refreshToken = refreshToken,
                        expiresIn = expiresIn.coerceAtLeast(0)
                    )
                )
            } else {
                Result.success(null)
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Clear auth token
     */
    fun clearAuthToken(): Result<Unit> {
        return try {
            securePrefs.edit()
                .remove("auth_access_token")
                .remove("auth_refresh_token")
                .remove("auth_expires_at")
                .apply()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== CREDENTIAL STORAGE =====

    /**
     * Store credentials securely
     */
    fun storeCredentials(username: String, password: String): Result<Unit> {
        return try {
            // Hash the password before storing
            val hashedPassword = encryption.hashString(password).getOrThrow()

            securePrefs.edit()
                .putString("credentials_username", username)
                .putString("credentials_password_hash", hashedPassword)
                .apply()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Verify credentials
     */
    fun verifyCredentials(username: String, password: String): Result<Boolean> {
        return try {
            val storedUsername = securePrefs.getString("credentials_username", null)
            val storedHash = securePrefs.getString("credentials_password_hash", null)

            if (storedUsername != username || storedHash == null) {
                return Result.success(false)
            }

            val inputHash = encryption.hashString(password).getOrThrow()
            Result.success(inputHash == storedHash)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Clear credentials
     */
    fun clearCredentials(): Result<Unit> {
        return try {
            securePrefs.edit()
                .remove("credentials_username")
                .remove("credentials_password_hash")
                .apply()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== ANDROID KEYSTORE =====

    /**
     * Generate a key in Android KeyStore
     */
    fun generateKeyStoreKey(alias: String): Result<Unit> {
        return try {
            val keyGenerator = KeyGenerator.getInstance(
                KeyProperties.KEY_ALGORITHM_AES,
                ANDROID_KEYSTORE
            )

            val keyGenSpec = KeyGenParameterSpec.Builder(
                alias,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setUserAuthenticationRequired(false)
                .build()

            keyGenerator.init(keyGenSpec)
            keyGenerator.generateKey()

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Delete a key from Android KeyStore
     */
    fun deleteKeyStoreKey(alias: String): Result<Unit> {
        return try {
            val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE)
            keyStore.load(null)

            if (keyStore.containsAlias(alias)) {
                keyStore.deleteEntry(alias)
            }

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Check if a key exists in Android KeyStore
     */
    fun keyExists(alias: String): Boolean {
        return try {
            val keyStore = KeyStore.getInstance(ANDROID_KEYSTORE)
            keyStore.load(null)
            keyStore.containsAlias(alias)
        } catch (e: Exception) {
            false
        }
    }

    // ===== PRIVATE METHODS =====

    private fun serializeProfile(profile: IdiomarkFile): String {
        val moshi = com.squareup.moshi.Moshi.Builder()
            .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
            .setIndent("  ")
            .build()

        val adapter = moshi.adapter(IdiomarkFile::class.java)
        return adapter.toJson(profile)
    }

    private fun deserializeProfile(json: String): IdiomarkFile {
        val moshi = com.squareup.moshi.Moshi.Builder()
            .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
            .build()

        val adapter = moshi.adapter(IdiomarkFile::class.java)
        return adapter.fromJson(json)
            ?: throw IllegalArgumentException("Invalid Idiomark JSON")
    }

    private fun generateProfileKeyId(profileId: String): String {
        return "profile_key_$profileId"
    }

    private fun saveEncryptedProfileMetadata(encryptedProfile: EncryptedProfile) {
        // Store metadata about encrypted profiles
        val metadataJson = """
            {
                "profile_id": "${encryptedProfile.profileId}",
                "key_id": "${encryptedProfile.keyId}",
                "version": ${encryptedProfile.version},
                "created_at": ${System.currentTimeMillis()}
            }
        """.trimIndent()

        securePrefs.edit()
            .putString("encrypted_meta_${encryptedProfile.profileId}", metadataJson)
            .apply()
    }
}

/**
 * Encrypted profile data
 */
data class EncryptedProfile(
    val profileId: String,
    val encryptedData: ByteArray,
    val iv: ByteArray,
    val keyId: String,
    val version: Int
) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as EncryptedProfile

        if (profileId != other.profileId) return false
        if (!encryptedData.contentEquals(other.encryptedData)) return false
        if (!iv.contentEquals(other.iv)) return false
        if (keyId != other.keyId) return false
        if (version != other.version) return false

        return true
    }

    override fun hashCode(): Int {
        var result = profileId.hashCode()
        result = 31 * result + encryptedData.contentHashCode()
        result = 31 * result + iv.contentHashCode()
        result = 31 * result + keyId.hashCode()
        result = 31 * result + version
        return result
    }
}

/**
 * Auth token data class
 */
data class AuthToken(
    val accessToken: String,
    val refreshToken: String,
    val expiresIn: Long
)
