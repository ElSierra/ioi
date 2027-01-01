package com.margelo.nitro.ioigoogle

import android.content.pm.PackageManager
import android.util.Base64
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.NoCredentialException
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise
import kotlinx.coroutines.CancellationException
import java.security.SecureRandom

class HybridIoiGoogle : HybridIoiGoogleSpec() {
  private var signingIn = false

  override fun signIn(): Promise<NativeSignInResponse> = Promise.async(NativeRuntime.scope) {
    if (signingIn) return@async signInFailure("SIGN_IN_BUSY", "Sign-in is already in progress.")
    val context = NitroModules.applicationContext
    val activity = context?.currentActivity
    if (context == null || activity == null) return@async signInFailure("ACTIVITY_MISSING", "Open the app to sign in.")
    signingIn = true
    try {
      val metadata = context.packageManager.getApplicationInfo(context.packageName, PackageManager.GET_META_DATA).metaData
      val serverId = metadata?.getString("com.ioi.google.SERVER_CLIENT_ID")
        ?: return@async signInFailure("NOT_CONFIGURED", "Google sign-in requires a configured development build.")
      val manager = CredentialManager.create(context)
      // Each attempt needs a fresh token; the backend rejects already-redeemed tokens.
      val sheet = GetGoogleIdOption.Builder()
        .setServerClientId(serverId).setFilterByAuthorizedAccounts(false)
        .setAutoSelectEnabled(false).setNonce(newNonce()).build()
      val response = try {
        manager.getCredential(activity, GetCredentialRequest.Builder().addCredentialOption(sheet).build())
      } catch (_: NoCredentialException) {
        // The full flow can add an account when none is available in the bottom sheet.
        val option = GetSignInWithGoogleOption.Builder(serverId).setNonce(newNonce()).build()
        manager.getCredential(activity, GetCredentialRequest.Builder().addCredentialOption(option).build())
      }
      val credential = response.credential
      check(credential is CustomCredential && credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL)
      val google = GoogleIdTokenCredential.createFrom(credential.data)
      check(google.idToken.isNotBlank())
      signInSuccess(google.idToken, pictureUrl = google.profilePictureUri?.toString())
    } catch (_: GetCredentialCancellationException) {
      signInCancelled()
    } catch (error: CancellationException) {
      throw error
    } catch (_: Exception) {
      signInFailure("PROVIDER_FAILED", "Google sign-in failed. Please try again.")
    } finally {
      signingIn = false
    }
  }

  override fun signOut(): Promise<Unit> = Promise.async(NativeRuntime.scope) {
    val context = NitroModules.applicationContext ?: error("Open the app to sign out.")
    try {
      CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest())
    } catch (error: CancellationException) {
      throw error
    } catch (_: Exception) {
      error("Google credential state could not be cleared.")
    }
  }

  private fun newNonce(): String {
    val bytes = ByteArray(32)
    SecureRandom().nextBytes(bytes)
    return Base64.encodeToString(bytes, Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
  }
}
