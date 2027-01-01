# @ioi/nitro-msal

Sign in with Microsoft using MSAL.

```sh
bun add ./ioi-nitro-msal-0.1.0.tgz
bun add react-native-nitro-modules@0.37.2
```

```tsx
import { signIn, signOut } from '@ioi/nitro-msal'

const result = await signIn()
if (result.type === "success" && result.idToken) {
  await verifyOnServer(result.idToken)
}
```

Add https://pkgs.dev.azure.com/MicrosoftDeviceSDK/DuoSDK-Public/_packaging/Duo-SDK-Feed/maven/v1 to the Android project's Maven repositories for the com.microsoft.device.display group. MSAL requires display-mask even before sign-in is configured. The gallery build in demo/build.ps1 shows the Gradle configuration.

Register the app in Microsoft Entra for User.Read and email. On Android set application metadata com.ioi.msal.CLIENT_ID, com.ioi.msal.DIRECTORY (such as organizations) and com.ioi.msal.REDIRECT_URI. Configure BrowserTabActivity with the matching package and signing hash.

On iOS set IoiMsalClientId and IoiMsalAuthority (full authority URL) in Info.plist. Register msauth.<bundle-id>://auth, enable MSAL keychain sharing and forward redirect URLs to MSAL. Handle cancellation and errors. Keep tokens out of logs.

Use React 19, React Native 0.83–0.88 with the New Architecture and a native development build. Run pod install for iOS (17+), then rebuild. Expo Go cannot load this module.
