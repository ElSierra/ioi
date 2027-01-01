# @ioi/nitro-google-signin

Sign in with Google using Credential Manager and Google Sign-In.

```sh
bun add ./ioi-nitro-google-signin-0.1.0.tgz
bun add react-native-nitro-modules@0.37.2
```

```tsx
import { signIn, signOut } from '@ioi/nitro-google-signin'

const result = await signIn()
if (result.type === "success" && result.idToken) {
  await verifyOnServer(result.idToken)
}
```

Register the Android package and signing certificate. Set application metadata com.ioi.google.SERVER_CLIENT_ID to the web OAuth client ID.

On iOS set GIDClientID and GIDServerClientID in Info.plist. Add the reversed iOS client ID as a URL scheme and forward incoming sign-in URLs to GIDSignIn. Handle cancellation and errors. Verify token audience on your server.

Use React 19, React Native 0.83–0.88 with the New Architecture and a native development build. Run pod install for iOS (17+), then rebuild. Expo Go cannot load this module.
