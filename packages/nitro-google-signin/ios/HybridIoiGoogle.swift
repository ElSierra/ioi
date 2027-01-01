import NitroModules
import Foundation
import GoogleSignIn
import Security

class HybridIoiGoogle: HybridIoiGoogleSpec {
  private var signingIn = false

  func signOut() throws -> Promise<Void> {
    let promise = Promise<Void>()
    DispatchQueue.main.async {
      GIDSignIn.sharedInstance.signOut()
      promise.resolve(withResult: ())
    }
    return promise
  }

  func signIn() throws -> Promise<NativeSignInResponse> {
    let promise = Promise<NativeSignInResponse>()
    DispatchQueue.main.async {
      guard !self.signingIn else {
        promise.resolve(withResult: signInFailure("SIGN_IN_BUSY", "Sign-in is already in progress."))
        return
      }
      guard let clientId = Bundle.main.object(forInfoDictionaryKey: "GIDClientID") as? String,
            let serverId = Bundle.main.object(forInfoDictionaryKey: "GIDServerClientID") as? String,
            let presenter = NativePresenter.current() else {
        promise.resolve(withResult: signInFailure("NOT_CONFIGURED", "Google sign-in requires a configured development build."))
        return
      }
      let google = GIDSignIn.sharedInstance
      google.configuration = GIDConfiguration(clientID: clientId, serverClientID: serverId)
      google.signOut()
      self.signingIn = true
      // A fresh nonce per attempt guarantees a newly minted ID token, so a retry never replays
      // one the backend has already redeemed.
      google.signIn(
        withPresenting: presenter,
        hint: nil,
        additionalScopes: nil,
        nonce: Self.newNonce()
      ) { result, error in
        self.signingIn = false
        if let error = error as NSError? {
          if error.domain == kGIDSignInErrorDomain && error.code == GIDSignInError.canceled.rawValue {
            promise.resolve(withResult: signInCancelled())
          } else {
            promise.resolve(withResult: signInFailure("PROVIDER_FAILED", "Google sign-in failed. Please try again."))
          }
          return
        }
        guard let token = result?.user.idToken?.tokenString, !token.isEmpty else {
          promise.resolve(withResult: signInFailure("TOKEN_MISSING", "Google did not return an identity token."))
          return
        }
        // The ID token can omit the photo; the signed-in profile carries it separately.
        promise.resolve(withResult: signInSuccess(
          token, pictureUrl: result?.user.profile?.imageURL(withDimension: 512)?.absoluteString
        ))
      }

    }
    return promise
  }

  private static func newNonce() -> String {
    var bytes = [UInt8](repeating: 0, count: 32)
    _ = SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes)
    return Data(bytes).base64EncodedString()
      .replacingOccurrences(of: "+", with: "-")
      .replacingOccurrences(of: "/", with: "_")
      .replacingOccurrences(of: "=", with: "")
  }
}
