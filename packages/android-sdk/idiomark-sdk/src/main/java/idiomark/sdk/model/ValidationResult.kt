package idiomark.sdk.model

import android.os.Parcelable
import kotlinx.parcelize.Parcelize

/**
 * Result of Idiomark file validation
 */
@Parcelize
data class ValidationResult(
    val valid: Boolean,
    val version: String,
    val id: String,
    val created: String,
    val sources: List<String>,
    val errors: List<ValidationError>
) : Parcelable {

    /**
     * Get a human-readable error message
     */
    fun getErrorMessage(): String {
        if (valid) return "Profile is valid"
        return errors.joinToString("\n") { "- ${it.message}" }
    }

    /**
     * Check if there are critical errors (vs warnings)
     */
    fun hasCriticalErrors(): Boolean {
        return errors.any { it.code.startsWith("INVALID_") || it.code.startsWith("EMPTY_") }
    }
}

/**
 * A validation error detail
 */
@Parcelize
data class ValidationError(
    val field: String?,
    val message: String,
    val code: String
) : Parcelable {

    /**
     * Check if this is a critical error
     */
    fun isCritical(): Boolean {
        return code.startsWith("INVALID_") || code.startsWith("EMPTY_") || code.startsWith("NO_")
    }

    /**
     * Check if this is just a warning
     */
    fun isWarning(): Boolean = !isCritical()
}
