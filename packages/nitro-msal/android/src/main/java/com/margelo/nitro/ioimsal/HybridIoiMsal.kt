package com.margelo.nitro.ioimsal

import android.content.Context
import android.content.pm.PackageManager
import com.microsoft.identity.client.*
import com.microsoft.identity.client.exception.MsalException
import com.margelo.nitro.core.Promise
import com.margelo.nitro.NitroModules
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import java.util.concurrent.atomic.AtomicBoolean
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

class HybridIoiMsal : HybridIoiMsalSpec() {
  private val appLock = Mutex()
  private val signingIn = AtomicBoolean(false)
  private var application: IMultipleAccountPublicClientApplication? = null

  private fun configuration(context: Context): File {
    val metadata = context.packageManager.getApplicationInfo(context.packageName, PackageManager.GET_META_DATA).metaData
    val clientId = metadata?.getString("com.ioi.msal.CLIENT_ID") ?: error("Not configured")
    val directory = metadata.getString("com.ioi.msal.DIRECTORY") ?: error("Not configured")
    val redirect = metadata.getString("com.ioi.msal.REDIRECT_URI") ?: error("Not configured")
    val audience = when (directory.lowercase()) {
      "common" -> JSONObject().put("type", "AzureADandPersonalMicrosoftAccount")
      "organizations" -> JSONObject().put("type", "AzureADMultipleOrgs")
      "consumers" -> JSONObject().put("type", "PersonalMicrosoftAccount")
      else -> JSONObject().put("type", "AzureADMyOrg").put("tenant_id", directory)
    }
    val config = JSONObject()
      .put("client_id", clientId).put("redirect_uri", redirect)
      .put("broker_redirect_uri_registered", true).put("account_mode", "MULTIPLE")
      .put("authorization_user_agent", "DEFAULT")
      .put("authorities", JSONArray().put(JSONObject().put("type", "AAD").put("audience", audience)))
    val file = File(context.cacheDir, "ioimsal-msal.json")
    val temp = File.createTempFile("ioimsal-msal-", ".tmp", context.cacheDir)
    try {
      temp.writeText(config.toString(), Charsets.UTF_8)
      if (!temp.renameTo(file)) {
        file.writeText(config.toString(), Charsets.UTF_8)
        temp.delete()
      }
    } catch (error: Exception) {
      temp.delete()
      throw error
    }
    return file
  }

  // Blocking MSAL calls: never run on the main thread. A remembered account makes MSAL hand
  // back its cached ID token, which Ioi refuses as already used.
  private fun forgetAccounts(app: IMultipleAccountPublicClientApplication) {
    app.accounts.forEach { app.removeAccount(it) }
  }

  private suspend fun ensureApplication(context: Context): IMultipleAccountPublicClientApplication =
    appLock.withLock {
      application?.let { return@withLock it }
      val created = createApplication(context)
      application = created
      created
    }

  override fun signIn(): Promise<NativeSignInResponse> = Promise.async(NativeRuntime.scope) {
    if (!signingIn.compareAndSet(false, true)) {
      return@async signInFailure("SIGN_IN_BUSY", "Sign-in is already in progress.")
    }
    val context = NitroModules.applicationContext
    val activity = context?.currentActivity
    if (context == null || activity == null) {
      signingIn.set(false)
      return@async signInFailure("ACTIVITY_MISSING", "Open the app to sign in.")
    }
    try {
      val app = ensureApplication(context)
      // Start from an empty cache so Microsoft issues a new ID token. A failure here must not
      // block the sign-in itself; the visitor still chooses an account interactively.
      withContext(Dispatchers.IO) {
        appLock.withLock {
          try {
            forgetAccounts(app)
          } catch (_: Exception) {
          }
        }
      }
      suspendCancellableCoroutine { continuation ->
        val settled = AtomicBoolean(false)
        fun settle(result: NativeSignInResponse) {
          if (settled.compareAndSet(false, true)) continuation.resume(result)
        }
        val callback = object : AuthenticationCallback {
          override fun onSuccess(result: IAuthenticationResult) {
            val token = result.account.idToken
            if (token.isNullOrEmpty()) {
              settle(signInFailure("TOKEN_MISSING", "Microsoft did not return an identity token."))
            } else {
              // The User.Read token lets Ioi read the profile photo once.
              settle(signInSuccess(token, graphToken = result.accessToken))
            }
          }
          override fun onError(error: MsalException) {
            settle(signInFailure("MSAL_" + error.errorCode, "Microsoft sign-in failed. Please try again."))
          }
          override fun onCancel() { settle(signInCancelled()) }
        }
        try {
          app.acquireToken(AcquireTokenParameters.Builder()
            .startAuthorizationFromActivity(activity)
            .withScopes(listOf("User.Read", "email"))
            .withPrompt(Prompt.SELECT_ACCOUNT)
            .withCallback(callback).build())
        } catch (_: Exception) {
          settle(signInFailure("PROVIDER_FAILED", "Microsoft sign-in failed. Please try again."))
        }
      }
    } catch (error: CancellationException) {
      throw error
    } catch (error: MsalException) {
      signInFailure("MSAL_" + error.errorCode, "Microsoft sign-in failed. Please try again.")
    } catch (_: Exception) {
      signInFailure("PROVIDER_FAILED", "Microsoft sign-in failed. Please try again.")
    } finally {
      signingIn.set(false)
    }
  }

  private suspend fun createApplication(context: Context): IMultipleAccountPublicClientApplication {
    val configFile = withContext(Dispatchers.IO) { configuration(context) }
    return suspendCancellableCoroutine { continuation ->
      val settled = AtomicBoolean(false)
      try {
        PublicClientApplication.createMultipleAccountPublicClientApplication(context, configFile,
          object : IPublicClientApplication.IMultipleAccountApplicationCreatedListener {
            override fun onCreated(app: IMultipleAccountPublicClientApplication) {
              if (settled.compareAndSet(false, true)) continuation.resume(app)
            }
            override fun onError(error: MsalException) {
              if (settled.compareAndSet(false, true)) continuation.resumeWithException(error)
            }
          })
      } catch (error: Exception) {
        if (settled.compareAndSet(false, true)) continuation.resumeWithException(error)
      }
    }
  }

  override fun signOut(): Promise<Unit> = Promise.async(NativeRuntime.scope) {
    val context = NitroModules.applicationContext ?: return@async
    withContext(Dispatchers.IO) {
      appLock.withLock {
        val app = application
          ?: PublicClientApplication.createMultipleAccountPublicClientApplication(context, configuration(context))
        application = app
        forgetAccounts(app)
      }
    }
  }
}
