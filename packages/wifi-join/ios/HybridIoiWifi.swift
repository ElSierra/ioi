import NitroModules
import Foundation
import NetworkExtension

// Saves the location's guest network through the system Hotspot Configuration API. iOS shows
// its own "Join network?" prompt; the saved network is removed again at checkout.
class HybridIoiWifi: HybridIoiWifiSpec {
  func join(ssid: String, passphrase: String?) throws -> Promise<String> {
    let promise = Promise<String>()
    DispatchQueue.main.async {
      let configuration = passphrase.map {
        NEHotspotConfiguration(ssid: ssid, passphrase: $0, isWEP: false)
      } ?? NEHotspotConfiguration(ssid: ssid)
      // Keep the network after the app leaves the foreground; checkout removes it.
      configuration.joinOnce = false
      NEHotspotConfigurationManager.shared.apply(configuration) { error in
        guard let error = error as NSError? else {
          promise.resolve(withResult: "joined")
          return
        }
        guard error.domain == NEHotspotConfigurationErrorDomain else {
          promise.reject(withError: RuntimeError.error(withMessage: "Could not join the guest network."))
          return
        }
        switch NEHotspotConfigurationError(rawValue: error.code) {
        case .alreadyAssociated:
          promise.resolve(withResult: "joined")
        case .userDenied:
          promise.resolve(withResult: "cancelled")
        case .invalidSSID, .invalidWPAPassphrase, .invalidSSIDPrefix:
          promise.reject(withError: RuntimeError.error(withMessage: "The guest network details are not valid."))
        default:
          promise.reject(withError: RuntimeError.error(withMessage: "Could not join the guest network."))
        }
      }
    }
    return promise
  }

  func remove(ssid: String) throws -> Promise<Void> {
    let promise = Promise<Void>()
    DispatchQueue.main.async {
      // Only removes a configuration this app added; networks the visitor saved stay untouched.
      NEHotspotConfigurationManager.shared.removeConfiguration(forSSID: ssid)
      promise.resolve(withResult: ())
    }
    return promise
  }
}
