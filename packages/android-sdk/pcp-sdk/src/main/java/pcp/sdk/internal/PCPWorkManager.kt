package pcp.sdk.internal

import android.content.Context
import androidx.work.*
import androidx.work.Constraints
import androidx.work.NetworkType
import kotlinx.coroutines.coroutineScope
import pcp.sdk.PCPCloudSync
import pcp.sdk.PCPProfileManager
import java.util.concurrent.TimeUnit

/**
 * WorkManager integration for background PCP profile sync
 */
class PCPWorkManager private constructor(
    private val context: Context
) {

    companion object {
        @Volatile
        private var INSTANCE: PCPWorkManager? = null

        /**
         * Get the singleton instance
         */
        fun getInstance(context: Context): PCPWorkManager {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: PCPWorkManager(context.applicationContext).also { INSTANCE = it }
            }
        }

        private const val WORK_NAME_SYNC = "pcp_profile_sync"
        private const val WORK_NAME_CLEANUP = "pcp_cleanup"
        private const val WORK_NAME_BACKUP = "pcp_backup"

        private const val TAG_SYNC = "pcp_sync"
        private const val TAG_CLEANUP = "pcp_cleanup"
        private const val TAG_BACKUP = "pcp_backup"
    }

    private val workManager = WorkManager.getInstance(context)

    // ===== SYNC WORKER =====

    /**
     * Schedule periodic profile sync
     */
    fun schedulePeriodicSync(intervalHours: Int = 24): Result<Unit> {
        return try {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .setRequiresBatteryNotLow(true)
                .build()

            val syncRequest = PeriodicWorkRequestBuilder<PCPSyncWorker>(
                intervalHours.toLong(),
                TimeUnit.HOURS
            )
                .setConstraints(constraints)
                .addTag(TAG_SYNC)
                .setBackoffCriteria(
                    BackoffPolicy.LINEAR,
                    30,
                    TimeUnit.MINUTES
                )
                .build()

            workManager.enqueueUniquePeriodicWork(
                WORK_NAME_SYNC,
                ExistingPeriodicWorkPolicy.KEEP,
                syncRequest
            )

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Trigger an immediate sync
     */
    fun triggerImmediateSync(): Result<Unit> {
        return try {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val syncRequest = OneTimeWorkRequestBuilder<PCPSyncWorker>()
                .setConstraints(constraints)
                .addTag(TAG_SYNC)
                .setBackoffCriteria(
                    BackoffPolicy.LINEAR,
                    30,
                    TimeUnit.MINUTES
                )
                .build()

            workManager.enqueue(syncRequest)

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Cancel scheduled sync
     */
    fun cancelSync(): Result<Unit> {
        return try {
            workManager.cancelAllWorkByTag(TAG_SYNC)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== CLEANUP WORKER =====

    /**
     * Schedule periodic cleanup
     */
    fun schedulePeriodicCleanup(intervalDays: Int = 7): Result<Unit> {
        return try {
            val cleanupRequest = PeriodicWorkRequestBuilder<PCPCleanupWorker>(
                intervalDays.toLong(),
                TimeUnit.DAYS
            )
                .addTag(TAG_CLEANUP)
                .build()

            workManager.enqueueUniquePeriodicWork(
                WORK_NAME_CLEANUP,
                ExistingPeriodicWorkPolicy.KEEP,
                cleanupRequest
            )

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Trigger immediate cleanup
     */
    fun triggerImmediateCleanup(): Result<Unit> {
        return try {
            val cleanupRequest = OneTimeWorkRequestBuilder<PCPCleanupWorker>()
                .addTag(TAG_CLEANUP)
                .build()

            workManager.enqueue(cleanupRequest)

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== BACKUP WORKER =====

    /**
     * Schedule periodic backup
     */
    fun schedulePeriodicBackup(intervalDays: Int = 3): Result<Unit> {
        return try {
            val backupRequest = PeriodicWorkRequestBuilder<PCPBackupWorker>(
                intervalDays.toLong(),
                TimeUnit.DAYS
            )
                .addTag(TAG_BACKUP)
                .build()

            workManager.enqueueUniquePeriodicWork(
                WORK_NAME_BACKUP,
                ExistingPeriodicWorkPolicy.KEEP,
                backupRequest
            )

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Trigger immediate backup
     */
    fun triggerImmediateBackup(): Result<Unit> {
        return try {
            val backupRequest = OneTimeWorkRequestBuilder<PCPBackupWorker>()
                .addTag(TAG_BACKUP)
                .build()

            workManager.enqueue(backupRequest)

            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // ===== WORK STATUS =====

    /**
     * Get sync work info
     */
    fun getSyncWorkInfo(): WorkInfo? {
        val workInfos = workManager.getWorkInfosByTag(TAG_SYNC).get()
        return workInfos.firstOrNull()
    }

    /**
     * Check if sync is running
     */
    fun isSyncRunning(): Boolean {
        val workInfo = getSyncWorkInfo()
        return workInfo?.state == WorkInfo.State.RUNNING
    }

    /**
     * Check if sync is scheduled
     */
    fun isSyncScheduled(): Boolean {
        val workInfo = getSyncWorkInfo()
        return workInfo != null && workInfo.state == WorkInfo.State.ENQUEUED
    }

    /**
     * Cancel all PCP work
     */
    fun cancelAllWork(): Result<Unit> {
        return try {
            workManager.cancelAllWorkByTag(TAG_SYNC)
            workManager.cancelAllWorkByTag(TAG_CLEANUP)
            workManager.cancelAllWorkByTag(TAG_BACKUP)
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Prune all finished work
     */
    fun pruneWork(): Result<Unit> {
        return try {
            workManager.pruneWork()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

/**
 * Worker for profile sync
 */
class PCPSyncWorker(
    context: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(context, workerParams) {

    override suspend fun doWork(): Result {
        return coroutineScope {
            try {
                // Check if cloud sync is configured
                val syncConfig = getSyncConfig() ?: return@coroutineScope Result.success()

                val cloudSync = PCPCloudSync.getInstance(applicationContext, syncConfig)

                if (!cloudSync.isAuthenticated()) {
                    return@coroutineScope Result.failure(
                        Exception("Not authenticated for cloud sync")
                    )
                }

                // Perform sync
                cloudSync.sync().collect { progress ->
                    when (progress) {
                        is pcp.sdk.SyncProgress.Completed -> {
                            return@collect Result.success()
                        }
                        is pcp.sdk.SyncProgress.Error -> {
                            return@collect Result.failure(
                                Exception(progress.message)
                            )
                        }
                        else -> { /* Continue processing */ }
                    }
                }

                Result.success()
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    private fun getSyncConfig(): pcp.sdk.PCPCloudConfig? {
        val prefs = applicationContext.getSharedPreferences("pcp_config", Context.MODE_PRIVATE)
        val baseUrl = prefs.getString("cloud_base_url", null) ?: return null
        val enableAutoSync = prefs.getBoolean("enable_auto_sync", false)
        val syncInterval = prefs.getLong("sync_interval_ms", 3600000L)

        return pcp.sdk.PCPCloudConfig(
            baseUrl = baseUrl,
            enableAutoSync = enableAutoSync,
            syncIntervalMs = syncInterval
        )
    }
}

/**
 * Worker for cleanup tasks
 */
class PCPCleanupWorker(
    context: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(context, workerParams) {

    override suspend fun doWork(): Result {
        return try {
            val profileManager = PCPProfileManager.getInstance(applicationContext)

            // Remove old profiles marked for deletion
            val prefs = applicationContext.getSharedPreferences("pcp_cleanup", Context.MODE_PRIVATE)
            val profilesMarkedForDeletion = prefs.getStringSet("marked_for_deletion", emptySet()) ?: emptySet()

            profilesMarkedForDeletion.forEach { profileId ->
                profileManager.deleteProfile(profileId)
            }

            // Clear the marked set
            prefs.edit().remove("marked_for_deletion").apply()

            Result.success()
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

/**
 * Worker for backup tasks
 */
class PCPBackupWorker(
    context: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(context, workerParams) {

    override suspend fun doWork(): Result {
        return try {
            val profileManager = PCPProfileManager.getInstance(applicationContext)

            // Get all profiles
            val profiles = profileManager.getAllProfilesList().getOrThrow()

            // Create backup directory
            val backupDir = java.io.File(applicationContext.filesDir, "pcp_backups")
            if (!backupDir.exists()) {
                backupDir.mkdirs()
            }

            // Create timestamped backup
            val timestamp = System.currentTimeMillis()
            val backupFile = java.io.File(backupDir, "backup_$timestamp.json")

            // Export all profiles
            val backupData = BackupData(
                version = 1,
                timestamp = timestamp,
                profileCount = profiles.size,
                profiles = profiles
            )

            val json = com.squareup.moshi.Moshi.Builder()
                .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
                .setIndent("  ")
                .build()
                .adapter(BackupData::class.java)
                .toJson(backupData)

            backupFile.writeText(json)

            Result.success()
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    data class BackupData(
        val version: Int,
        val timestamp: Long,
        val profileCount: Int,
        val profiles: List<pcp.sdk.model.PCPFile>
    )
}
