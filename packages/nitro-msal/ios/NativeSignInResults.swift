import Foundation

func signInSuccess(_ token: String, pictureUrl: String? = nil, graphToken: String? = nil) -> NativeSignInResponse {
  NativeSignInResponse(
    type: "success", idToken: token, pictureUrl: pictureUrl, graphToken: graphToken,
    errorCode: nil, errorMessage: nil
  )
}

func signInCancelled() -> NativeSignInResponse {
  NativeSignInResponse(
    type: "cancelled", idToken: nil, pictureUrl: nil, graphToken: nil,
    errorCode: nil, errorMessage: nil
  )
}

func signInFailure(_ code: String, _ message: String) -> NativeSignInResponse {
  NativeSignInResponse(
    type: "error", idToken: nil, pictureUrl: nil, graphToken: nil,
    errorCode: code, errorMessage: message
  )
}
