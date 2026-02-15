# Keep PCP SDK data classes
-keep class pcp.sdk.model.** { *; }
-keep class pcp.sdk.database.** { *; }

# Keep Moshi adapters
-keep @com.squareup.moshi.JsonClass class *
-keep class **$MoshiJsonAdapter { *; }

# Keep Room entities
-keep class * extends androidx.room.RoomDatabase
-keep @androidx.room.Entity class *
-dontwarn androidx.room.paging.**

# Keep serialization
-keepattributes Signature
-keepattributes *Annotation*
