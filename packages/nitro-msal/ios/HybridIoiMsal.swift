import NitroModules
import Foundation
import MSAL

class HybridIoiMsal: HybridIoiMsalSpec {
  private var application: MSALPublicClientApplication?
  private var signingIn = false

  private func makeApplication() -> MSALPublicClientApplication? {
    guard let clientId = Bundle.main.object(forInfoDictionaryKey: "IoiMsalClientId") as? String,
          let authorityValue = Bundle.main.object(forInfoDictionaryKey: "IoiMsalAuthority") as? String,
          let authorityURL = URL(string: authorityValue),
          let bundleId = Bundle.main.bundleIdentifier,
          let authority = try? MSALAADAuthority(url: authorityURL) else {
      return nil
    }
    let config = MSALPublicClientApplicationConfig(
      clientId: clientId, redirectUri: "msauth.\(bundleId)://auth", authority: authority
    )
    return try? MSALPublicClientApplication(configuration: config)
  }

  // A remembered account can make MSAL hand back a cached ID token, which Ioi refuses
  // as already used.
  private func forgetAccounts(_ application: MSALPublicClientApplication) {
    for account in (try? application.allAccounts()) ?? [] {
      try? application.remove(account)
    }
  }

  func signIn() throws -> Promise<NativeSignInResponse> {
    let promise = Promise<NativeSignInResponse>()
    DispatchQueue.main.async {
      guard !self.signingIn else {
        promise.resolve(withResult: signInFailure("SIGN_IN_BUSY", "Sign-in is already in progress."))
        return
      }
      guard let presenter = NativePresenter.current(),
            let application = self.makeApplication() else {
        promise.resolve(withResult: signInFailure("NOT_CONFIGURED", "Microsoft sign-in requires a configured development build."))
        return
      }
      self.application = application
      // Start from an empty cache so Microsoft issues a new ID token.
      self.forgetAccounts(application)
      let web = MSALWebviewParameters(authPresentationViewController: presenter)
      let parameters = MSALInteractiveTokenParameters(scopes: ["User.Read", "email"], webviewParameters: web)
      parameters.promptType = .selectAccount
      self.signingIn = true
      application.acquireToken(with: parameters) { result, error in
        DispatchQueue.main.async {
          self.signingIn = false
          if let error = error as NSError? {
            if error.domain == MSALErrorDomain && error.code == MSALError.userCanceled.rawValue {
              promise.resolve(withResult: signInCancelled())
            } else {
              promise.resolve(withResult: signInFailure("PROVIDER_FAILED", "Microsoft sign-in failed. Please try again."))
            }
            return
          }
          guard let token = result?.idToken, !token.isEmpty else {
            promise.resolve(withResult: signInFailure("TOKEN_MISSING", "Microsoft did not return an identity token."))
            return
          }
          // The User.Read token lets Ioi read the profile photo once.
          promise.resolve(withResult: signInSuccess(token, graphToken: result?.accessToken))
        }
      }

    }
    return promise
  }

  func signOut() throws -> Promise<Void> {
    let promise = Promise<Void>()
    DispatchQueue.main.async {
      if let application = self.application ?? self.makeApplication() {
        self.application = application
        self.forgetAccounts(application)
      }
      promise.resolve(withResult: ())
    }
    return promise
  }
}
