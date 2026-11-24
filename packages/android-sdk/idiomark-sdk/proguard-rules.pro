# Keep Idiomark SDK data classes
-keep class idiomark.sdk.model.** { *; }
-keep class idiomark.sdk.database.** { *; }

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
