package idiomark.sdk.internal

import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.logging.HttpLoggingInterceptor
import idiomark.sdk.model.IdiomarkFile
import java.io.IOException
import java.util.concurrent.TimeUnit

/**
 * Retrofit-style implementation of Idiomark Cloud API
 * Uses OkHttp for networking
 */
class IdiomarkCloudApiServiceImpl(
    private val baseUrl: String,
    private val authToken: String? = null
) : IdiomarkCloudApiService {

    private val client: OkHttpClient
    private val jsonMediaType = "application/json".toMediaType()
    private val moshi = com.squareup.moshi.Moshi.Builder()
        .add(com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory())
        .build()

    init {
        val builder = OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .writeTimeout(30, TimeUnit.SECONDS)

        // Add auth header if provided
        if (authToken != null) {
            builder.addInterceptor { chain ->
                val original = chain.request()
                val request = original.newBuilder()
                    .header("Authorization", "Bearer $authToken")
                    .method(original.method, original.body)
                    .build()
                chain.proceed(request)
            }
        }

        // Add logging interceptor for debug builds
        val loggingInterceptor = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        }
        builder.addInterceptor(loggingInterceptor)

        client = builder.build()
    }

    override suspend fun getProfiles(): Result<List<CloudProfile>> {
        return try {
            val request = Request.Builder()
                .url("$baseUrl/profiles")
                .get()
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(
                        com.squareup.moshi.Types.newParameterizedType(
                            List::class.java,
                            CloudProfile::class.java
                        )
                    )
                    val profiles = adapter.fromJson(body) ?: emptyList()
                    Result.success(profiles)
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getProfile(profileId: String): Result<CloudProfile> {
        return try {
            val request = Request.Builder()
                .url("$baseUrl/profiles/$profileId")
                .get()
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(CloudProfile::class.java)
                    val profile = adapter.fromJson(body)
                    if (profile != null) {
                        Result.success(profile)
                    } else {
                        Result.failure(IOException("Failed to parse profile"))
                    }
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun createProfile(file: IdiomarkFile): Result<CloudProfile> {
        return try {
            val jsonAdapter = moshi.adapter(IdiomarkFile::class.java)
            val json = jsonAdapter.toJson(file)

            val requestBody = json.toRequestBody(jsonMediaType)

            val request = Request.Builder()
                .url("$baseUrl/profiles")
                .post(requestBody)
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(CloudProfile::class.java)
                    val profile = adapter.fromJson(body)
                    if (profile != null) {
                        Result.success(profile)
                    } else {
                        Result.failure(IOException("Failed to parse response"))
                    }
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun updateProfile(profileId: String, file: IdiomarkFile): Result<CloudProfile> {
        return try {
            val jsonAdapter = moshi.adapter(IdiomarkFile::class.java)
            val json = jsonAdapter.toJson(file)

            val requestBody = json.toRequestBody(jsonMediaType)

            val request = Request.Builder()
                .url("$baseUrl/profiles/$profileId")
                .put(requestBody)
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(CloudProfile::class.java)
                    val profile = adapter.fromJson(body)
                    if (profile != null) {
                        Result.success(profile)
                    } else {
                        Result.failure(IOException("Failed to parse response"))
                    }
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun deleteProfile(profileId: String): Result<Unit> {
        return try {
            val request = Request.Builder()
                .url("$baseUrl/profiles/$profileId")
                .delete()
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                Result.success(Unit)
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun syncProfiles(lastSyncTimestamp: String?): Result<SyncResult> {
        return try {
            val url = if (lastSyncTimestamp != null) {
                "$baseUrl/sync?since=$lastSyncTimestamp"
            } else {
                "$baseUrl/sync"
            }

            val request = Request.Builder()
                .url(url)
                .get()
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(SyncResult::class.java)
                    val result = adapter.fromJson(body)
                    if (result != null) {
                        Result.success(result)
                    } else {
                        Result.failure(IOException("Failed to parse sync result"))
                    }
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun authenticate(credentials: AuthCredentials): Result<AuthToken> {
        return try {
            val json = when (credentials) {
                is AuthCredentials.ApiKey -> {
                    """{"api_key":"${credentials.apiKey}"}"""
                }
                is AuthCredentials.Password -> {
                    """{"email":"${credentials.email}","password":"${credentials.password}"}"""
                }
                is AuthCredentials.OAuth -> {
                    """{"provider":"${credentials.provider}","token":"${credentials.token}"}"""
                }
            }

            val requestBody = json.toRequestBody(jsonMediaType)

            val request = Request.Builder()
                .url("$baseUrl/auth")
                .post(requestBody)
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(AuthToken::class.java)
                    val token = adapter.fromJson(body)
                    if (token != null) {
                        Result.success(token)
                    } else {
                        Result.failure(IOException("Failed to parse auth token"))
                    }
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun refreshToken(refreshToken: String): Result<AuthToken> {
        return try {
            val json = """{"refresh_token":"$refreshToken"}"""
            val requestBody = json.toRequestBody(jsonMediaType)

            val request = Request.Builder()
                .url("$baseUrl/auth/refresh")
                .post(requestBody)
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(AuthToken::class.java)
                    val token = adapter.fromJson(body)
                    if (token != null) {
                        Result.success(token)
                    } else {
                        Result.failure(IOException("Failed to parse auth token"))
                    }
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    override suspend fun getUserProfile(): Result<UserProfile> {
        return try {
            val request = Request.Builder()
                .url("$baseUrl/user")
                .get()
                .build()

            val response = client.newCall(request).execute()

            if (response.isSuccessful) {
                val body = response.body?.string()
                if (body != null) {
                    val adapter = moshi.adapter(UserProfile::class.java)
                    val profile = adapter.fromJson(body)
                    if (profile != null) {
                        Result.success(profile)
                    } else {
                        Result.failure(IOException("Failed to parse user profile"))
                    }
                } else {
                    Result.failure(IOException("Empty response body"))
                }
            } else {
                Result.failure(IOException("HTTP ${response.code}: ${response.message}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
