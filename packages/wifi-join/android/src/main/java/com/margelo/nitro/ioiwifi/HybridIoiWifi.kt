package com.margelo.nitro.ioiwifi

import android.content.Context
import android.net.wifi.WifiManager
import android.net.wifi.WifiNetworkSuggestion
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.annotation.RequiresApi
import com.margelo.nitro.core.Promise
import com.margelo.nitro.NitroModules
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlin.coroutines.resume

// Offers the location's guest network as an app network suggestion. Unlike a network the user
// saves from the add-network dialog, a suggestion can be withdrawn again at checkout.
class HybridIoiWifi : HybridIoiWifiSpec() {
  override fun join(ssid: String, passphrase: String?): Promise<String> = Promise.async(NativeRuntime.scope) {
    withContext(Dispatchers.IO) {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return@withContext "unsupported"
      val wifi = wifiManager()
      if (!wifi.isWifiEnabled) return@withContext "wifiOff"
      when (wifi.addNetworkSuggestions(suggestions(wifi, ssid, passphrase))) {
        // Android 11+ updates an existing suggestion in place; Android 10 reports a duplicate.
        WifiManager.STATUS_NETWORK_SUGGESTIONS_SUCCESS,
        WifiManager.STATUS_NETWORK_SUGGESTIONS_ERROR_ADD_DUPLICATE ->
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) withContext(Dispatchers.Main.immediate) { approval(wifi) }
          else "saved"
        WifiManager.STATUS_NETWORK_SUGGESTIONS_ERROR_APP_DISALLOWED -> "denied"
        WifiManager.STATUS_NETWORK_SUGGESTIONS_ERROR_ADD_INVALID ->
          throw IllegalArgumentException("The guest network details are not valid.")
        else -> error("Could not join the guest network.")
      }
    }
  }

  override fun remove(ssid: String): Promise<Unit> = Promise.async(NativeRuntime.scope) {
    withContext(Dispatchers.IO) {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return@withContext
      val wifi = wifiManager()
      val ours = wifi.networkSuggestions.filter { it.ssid == ssid || it.ssid == "\"$ssid\"" }
      // An empty list would withdraw every suggestion this app has made.
      if (ours.isNotEmpty()) wifi.removeNetworkSuggestions(ours)
    }
  }

  private fun wifiManager(): WifiManager =
    NitroModules.applicationContext?.applicationContext?.getSystemService(Context.WIFI_SERVICE) as? WifiManager
      ?: throw IllegalStateException("Wi-Fi is unavailable on this device.")

  private fun suggestions(wifi: WifiManager, ssid: String, passphrase: String?): List<WifiNetworkSuggestion> {
    fun builder() = WifiNetworkSuggestion.Builder().setSsid(ssid).setIsAppInteractionRequired(false)
    if (passphrase == null) return listOf(builder().build())
    // "WPA" covers WPA2 and WPA3 personal; suggest both so a WPA3-only access point also matches.
    val wpa2 = builder().setWpa2Passphrase(passphrase).build()
    return if (wifi.isWpa3SaeSupported) listOf(wpa2, builder().setWpa3Passphrase(passphrase).build()) else listOf(wpa2)
  }

  // Android has no getter for the approval status; a listener reports the current status as soon
  // as it is added, so take that first callback and remove the listener again.
  @RequiresApi(Build.VERSION_CODES.S)
  private suspend fun approval(wifi: WifiManager): String = suspendCancellableCoroutine { continuation ->
    val main = Handler(Looper.getMainLooper())
    var settled = false
    lateinit var listener: WifiManager.SuggestionUserApprovalStatusListener
    fun cleanup() {
      main.removeCallbacksAndMessages(null)
      wifi.removeSuggestionUserApprovalStatusListener(listener)
    }
    fun settle(result: String) {
      if (settled) return
      settled = true
      cleanup()
      continuation.resume(result)
    }
    listener = WifiManager.SuggestionUserApprovalStatusListener { status ->
      settle(
        when (status) {
          WifiManager.STATUS_SUGGESTION_APPROVAL_APPROVED_BY_USER,
          WifiManager.STATUS_SUGGESTION_APPROVAL_APPROVED_BY_CARRIER_PRIVILEGE -> "saved"
          WifiManager.STATUS_SUGGESTION_APPROVAL_REJECTED_BY_USER -> "denied"
          else -> "pending"
        },
      )
    }
    wifi.addSuggestionUserApprovalStatusListener({ main.post(it) }, listener)
    // The first callback is immediate; never leave the visitor waiting if it does not arrive.
    main.postDelayed({ settle("pending") }, approvalTimeoutMs)
    continuation.invokeOnCancellation {
      main.post {
        if (!settled) {
          settled = true
          cleanup()
        }
      }
    }
  }

  private companion object {
    const val approvalTimeoutMs = 3000L
  }
}

