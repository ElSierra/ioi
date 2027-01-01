# @ioi/animated-splash

A Lottie overlay that waits for the app and intro animation to finish.

```sh
bun add ./ioi-animated-splash-0.1.0.tgz
bunx expo install lottie-react-native --bun
```

```tsx
import { AnimatedSplash } from '@ioi/animated-splash'

<AnimatedSplash source={require("./intro.json")} ready={ready} onLayoutReady={hideNativeSplash}>
  <App />
</AnimatedSplash>
```

Keep native launch configuration in the host. The overlay begins after JavaScript starts. Call your native splash hide function on layout. Animation failure or timeout (6000 ms by default) releases the animation wait. The app must still signal ready.

Targets React Native with React 19. The workspace uses Expo SDK 58. Rebuild the native app after installing new native dependencies.
