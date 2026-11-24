package idiomark.sdk.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

/**
 * Room database for Idiomark profiles
 */
@Database(
    entities = [IdiomarkEntity::class],
    version = 1,
    exportSchema = true
)
@TypeConverters(Converters::class)
abstract class IdiomarkDatabase : RoomDatabase() {

    /**
     * Get the Idiomark DAO
     */
    abstract fun idiomarkDao(): IdiomarkDao

    companion object {
        private const val DATABASE_NAME = "idiomark_profiles.db"

        @Volatile
        private var INSTANCE: IdiomarkDatabase? = null

        /**
         * Get the database instance
         */
        fun getInstance(context: Context): IdiomarkDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: buildDatabase(context).also { INSTANCE = it }
            }
        }

        /**
         * Build a new database instance
         */
        private fun buildDatabase(context: Context): IdiomarkDatabase {
            return Room.databaseBuilder(
                context.applicationContext,
                IdiomarkDatabase::class.java,
                DATABASE_NAME
            )
                .addCallback(DatabaseCallback())
                .addMigrations(Migrations())
                .build()
        }

        /**
         * Close the database instance
         */
        fun closeInstance() {
            INSTANCE?.close()
            INSTANCE = null
        }

        /**
         * Callback for database creation and opening
         */
        private class DatabaseCallback : RoomDatabase.Callback() {
            override fun onCreate(db: SupportSQLiteDatabase) {
                super.onCreate(db)
                // Initialize any default data here if needed
            }

            override fun onOpen(db: SupportSQLiteDatabase) {
                super.onOpen(db)
                // Perform any operations when database is opened
            }
        }

        /**
         * Database migrations for future schema changes
         */
        class Migrations {
            // Add migrations here as needed
            // Example:
            // val MIGRATION_1_2 = object : Migration(1, 2) {
            //     override fun migrate(database: SupportSQLiteDatabase) {
            //         // Migration logic
            //     }
            // }
        }
    }
}
