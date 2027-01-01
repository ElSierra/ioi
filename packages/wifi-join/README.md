# @ioi/wifi-join

Offer a Wi-Fi network and withdraw the app’s configuration.

```sh
bun add ./ioi-wifi-join-0.1.0.tgz
bun add react-native-nitro-modules@0.37.2
```

```tsx
import { join, remove } from '@ioi/wifi-join'

const status = await join("Studio", passphrase)
// On disconnect or checkout
await remove("Studio")
```

On iOS enable Hotspot Configuration. Expect joined or cancelled. Android 11+ uses network suggestions and returns saved, pending, denied or wifiOff. A saved suggestion does not guarantee connection. Earlier Android versions return unsupported. Omit the passphrase for open networks. Use 8–63 characters for personal networks.

Use React 19, React Native 0.83–0.88 with the New Architecture and a native development build. Run pod install for iOS (17+), then rebuild. Expo Go cannot load this module.
