package com.margelo.nitro.ioigoogle

internal fun signInSuccess(idToken: String, pictureUrl: String? = null, graphToken: String? = null) =
  NativeSignInResponse("success", idToken, pictureUrl, graphToken, null, null)

internal fun signInCancelled() = NativeSignInResponse("cancelled", null, null, null, null, null)

internal fun signInFailure(code: String, message: String) =
  NativeSignInResponse("error", null, null, null, code, message)
