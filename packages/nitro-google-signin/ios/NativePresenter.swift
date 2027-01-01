import UIKit

enum NativePresenter {
  // SDK 58 creates windows through scenes; do not rely on an obsolete global keyWindow.
  static func current() -> UIViewController? {
    let window = UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .filter { $0.activationState == .foregroundActive }
      .flatMap(\.windows)
      .first(where: \.isKeyWindow)
    return top(window?.rootViewController)
  }

  private static func top(_ controller: UIViewController?) -> UIViewController? {
    if let presented = controller?.presentedViewController { return top(presented) }
    if let navigation = controller as? UINavigationController { return top(navigation.visibleViewController) }
    if let tabs = controller as? UITabBarController { return top(tabs.selectedViewController) }
    return controller
  }
}
