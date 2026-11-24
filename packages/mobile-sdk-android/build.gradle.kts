plugins {
    id("com.android.library")
    kotlin("jvm")
}

android {
    namespace = "xyz.idiomark.sdk"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.idiomark.sdk"
        minSdk = 26
        targetSdk = 35
    versionCode = 1
        versionName = "1.0"
    testInstrumentation = "androidx.junit"
    // Kotlin
        sourceSets = ["main", "test"]
    }

    buildTypes {
        release {
            minifyEnabled = false
            proguardFiles.add("proguard-rules.pro")
        }
    }
}

dependencies {
    implementation("androidx.core.ktx")
    implementation("androidx.appcompat")
    implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.0")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines:1.9.0")

    // Idiomark dependencies
    api(project(":storage"))
    api(project(":sync"))
    api(project(":inference"))
}
