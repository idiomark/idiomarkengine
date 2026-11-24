package idiomark.sdk.security

import android.content.Context
import androidx.security.crypto.EncryptedFile
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import java.io.ByteArrayOutputStream
import java.io.File
import java.nio.charset.StandardCharsets
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.CipherInputStream
import javax.crypto.CipherOutputStream
import javax.crypto.spec.IvParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * Encryption service for Idiomark profiles
 * Uses AndroidX Security library for secure encryption
 */
class IdiomarkEncryption private constructor(
    private val context: Context
) {

    private val masterKey: MasterKey by lazy {
        MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
    }

    companion object {
        @Volatile
        private var INSTANCE: IdiomarkEncryption? = null

        /**
         * Get the singleton instance
         */
        fun getInstance(context: Context): IdiomarkEncryption {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: IdiomarkEncryption(context.applicationContext).also { INSTANCE = it }
            }
        }

        private const val ALGORITHM = "AES/GCM/NoPadding"
        private const val KEY_SIZE = 256
        private const val IV_SIZE = 12
        private const val TAG_SIZE = 128
    }

    /**
     * Encrypt a string
     */
    fun encryptString(data: String): Result<EncryptedData> {
        return try {
            val key = generateKey()
            val iv = generateIV()

            val cipher = Cipher.getInstance(ALGORITHM)
            val keySpec = SecretKeySpec(key, "AES")
            val ivSpec = IvParameterSpec(iv)

            cipher.init(Cipher.ENCRYPT_MODE, keySpec, ivSpec)

            val encryptedBytes = cipher.doFinal(data.toByteArray(StandardCharsets.UTF_8))
            val combined = iv + encryptedBytes

            Result.success(
                EncryptedData(
                    encryptedData = combined,
                    iv = iv
                )
            )
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Decrypt a string
     */
    fun decryptString(encryptedData: EncryptedData): Result<String> {
        return try {
            val cipher = Cipher.getInstance(ALGORITHM)
            val key = generateKey()
            val keySpec = SecretKeySpec(key, "AES")
            val ivSpec = IvParameterSpec(encryptedData.iv)

            cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec)

            val encryptedBytes = encryptedData.encryptedData.drop(IV_SIZE).toByteArray()
            val decryptedBytes = cipher.doFinal(encryptedBytes)

            Result.success(String(decryptedBytes, StandardCharsets.UTF_8))
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Encrypt bytes
     */
    fun encryptBytes(data: ByteArray): Result<EncryptedData> {
        return try {
            val key = generateKey()
            val iv = generateIV()

            val cipher = Cipher.getInstance(ALGORITHM)
            val keySpec = SecretKeySpec(key, "AES")
            val ivSpec = IvParameterSpec(iv)

            cipher.init(Cipher.ENCRYPT_MODE, keySpec, ivSpec)

            val encryptedBytes = cipher.doFinal(data)
            val combined = iv + encryptedBytes

            Result.success(
                EncryptedData(
                    encryptedData = combined,
                    iv = iv
                )
            )
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Decrypt bytes
     */
    fun decryptBytes(encryptedData: EncryptedData): Result<ByteArray> {
        return try {
            val cipher = Cipher.getInstance(ALGORITHM)
            val key = generateKey()
            val keySpec = SecretKeySpec(key, "AES")
            val ivSpec = IvParameterSpec(encryptedData.iv)

            cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec)

            val encryptedBytes = encryptedData.encryptedData.drop(IV_SIZE).toByteArray()
            val decryptedBytes = cipher.doFinal(encryptedBytes)

            Result.success(decryptedBytes)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Encrypt a file
     */
    fun encryptFile(inputFile: File, outputFile: File): Result<Unit> {
        return try {
            val key = generateKey()
            val iv = generateIV()

            val cipher = Cipher.getInstance(ALGORITHM)
            val keySpec = SecretKeySpec(key, "AES")
            val ivSpec = IvParameterSpec(iv)

            cipher.init(Cipher.ENCRYPT_MODE, keySpec, ivSpec)

            val inputStream = inputFile.inputStream()
            val fileOutputStream = outputFile.outputStream()
            val cipherOutputStream = CipherOutputStream(fileOutputStream, cipher)

            inputStream.copyTo(cipherOutputStream)

            cipherOutputStream.flush()
            cipherOutputStream.close()
            inputStream.close()

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Decrypt a file
     */
    fun decryptFile(inputFile: File, outputFile: File): Result<Unit> {
        return try {
            val key = generateKey()
            val iv = inputFile.inputStream().use { it.readNBytes(IV_SIZE) }

            val cipher = Cipher.getInstance(ALGORITHM)
            val keySpec = SecretKeySpec(key, "AES")
            val ivSpec = IvParameterSpec(iv)

            cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec)

            val inputStream = inputFile.inputStream()
            val cipherInputStream = CipherInputStream(inputStream, cipher)
            val fileOutputStream = outputFile.outputStream()

            cipherInputStream.copyTo(fileOutputStream)

            fileOutputStream.flush()
            fileOutputStream.close()
            cipherInputStream.close()
            inputStream.close()

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get encrypted shared preferences
     */
    fun getEncryptedSharedPreferences(name: String): Result<EncryptedSharedPreferences> {
        return try {
            val prefs = EncryptedSharedPreferences.create(
                context,
                name,
                masterKey,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            )
            Result.success(prefs)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Get encrypted file
     */
    fun getEncryptedFile(file: File): Result<EncryptedFile> {
        return try {
            val encryptedFile = EncryptedFile.Builder(
                file,
                context,
                masterKey,
                EncryptedFile.FileEncryptionScheme.AES256_GCM_HKDF_4KB
            ).build()

            Result.success(encryptedFile)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Hash a string (for verification, not encryption)
     */
    fun hashString(data: String): Result<String> {
        return try {
            val bytes = data.toByteArray(StandardCharsets.UTF_8)
            val hashed = hashBytes(bytes)
            Result.success(hashed)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Hash bytes (for verification, not encryption)
     */
    fun hashBytes(data: ByteArray): Result<String> {
        return try {
            val digest = java.security.MessageDigest.getInstance("SHA-256")
            val hashedBytes = digest.digest(data)
            val hexString = hashedBytes.joinToString("") { "%02x".format(it) }
            Result.success(hexString)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== PRIVATE METHODS =====

    private fun generateKey(): ByteArray {
        // Use the master key to derive a consistent key
        // In production, you might want to use a more sophisticated key derivation
        val keyBytes = ByteArray(KEY_SIZE / 8)
        val masterKeyBytes = masterKey.encoded
        System.arraycopy(masterKeyBytes, 0, keyBytes, 0, keyBytes.size.coerceAtMost(masterKeyBytes.size))
        return keyBytes
    }

    private fun generateIV(): ByteArray {
        val iv = ByteArray(IV_SIZE)
        SecureRandom().nextBytes(iv)
        return iv
    }
}

/**
 * Encrypted data container
 */
data class EncryptedData(
    val encryptedData: ByteArray,
    val iv: ByteArray
) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (javaClass != other?.javaClass) return false

        other as EncryptedData

        if (!encryptedData.contentEquals(other.encryptedData)) return false
        if (!iv.contentEquals(other.iv)) return false

        return true
    }

    override fun hashCode(): Int {
        var result = encryptedData.contentHashCode()
        result = 31 * result + iv.contentHashCode()
        return result
    }
}
